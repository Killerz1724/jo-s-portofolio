param(
  [switch]$Seed,
  [switch]$SkipSeed,
  [switch]$Stop,
  [string]$WslDistro,
  [int]$DbPort = 55432
)

$ErrorActionPreference = "Stop"
$script:UseWslDocker = $false
$script:WslKeepAlive = $null

function Write-Step {
  param([string]$Message)
  Write-Host "`n==> $Message" -ForegroundColor Cyan
}

function Write-Ok {
  param([string]$Message)
  Write-Host "    [OK] $Message" -ForegroundColor Green
}

function Write-Warn {
  param([string]$Message)
  Write-Host "    [WARN] $Message" -ForegroundColor Yellow
}

function Write-Fail {
  param([string]$Message)
  Write-Host "    [ERROR] $Message" -ForegroundColor Red
}

function Read-DotEnv {
  param([string]$Path)
  $vars = @{}
  foreach ($rawLine in Get-Content -Path $Path -Encoding UTF8) {
    $line = $rawLine.Trim()
    if (-not $line -or $line.StartsWith("#")) { continue }
    $eqIndex = $line.IndexOf("=")
    if ($eqIndex -le 0) { continue }
    $key = $line.Substring(0, $eqIndex).Trim()
    $val = $line.Substring($eqIndex + 1).Trim()
    if (
      ($val.StartsWith('"') -and $val.EndsWith('"') -and $val.Length -ge 2) -or
      ($val.StartsWith("'") -and $val.EndsWith("'") -and $val.Length -ge 2)
    ) {
      $val = $val.Substring(1, $val.Length - 2)
    }
    $vars[$key] = $val
  }
  return $vars
}

function Invoke-Docker {
  param([string[]]$DockerArgs)

  if ($script:UseWslDocker) {
    $wslArgs = @()
    if (-not [string]::IsNullOrWhiteSpace($WslDistro)) {
      $wslArgs += @("-d", $WslDistro)
    }
    $wslArgs += @("--cd", $PSScriptRoot, "docker")
    $wslArgs += $DockerArgs
    & wsl @wslArgs
  } else {
    & docker @DockerArgs
  }
}

function Initialize-DockerRunner {
  # 1. Prefer native Windows Docker if available and responding
  if (Get-Command docker -ErrorAction SilentlyContinue) {
    $prevPref = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      $version = (& docker info --format "{{.ServerVersion}}" 2>$null)
      $dockerExit = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $prevPref
    }

    if ($dockerExit -eq 0) {
      $script:UseWslDocker = $false
      Write-Ok ("Using native Docker (Engine " + "$version".Trim() + ").")
      return
    }
  }

  # 2. Fall back to Docker Engine inside WSL
  if (Get-Command wsl -ErrorAction SilentlyContinue) {
    $wslArgs = @()
    if (-not [string]::IsNullOrWhiteSpace($WslDistro)) {
      $wslArgs += @("-d", $WslDistro)
    }
    $wslArgs += @("--cd", $PSScriptRoot, "docker", "info", "--format", "{{.ServerVersion}}")

    $prevPref = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      $version = (& wsl @wslArgs 2>$null)
      $wslExit = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $prevPref
    }

    if ($wslExit -eq 0) {
      $script:UseWslDocker = $true
      $distroLabel = if ([string]::IsNullOrWhiteSpace($WslDistro)) { "default WSL distro" } else { "WSL distro '$WslDistro'" }
      Write-Ok ("Using Docker inside $distroLabel (Engine " + "$version".Trim() + ").")
      return
    }

    Write-Fail "Docker daemon is not responding inside WSL."
    Write-Host "    Start it with: wsl sudo systemctl start docker" -ForegroundColor Gray
    Write-Host "    (or:           wsl sudo service docker start)" -ForegroundColor Gray
    exit 1
  }

  Write-Fail "Neither native Docker nor WSL was found on this machine."
  exit 1
}

function Assert-PortNotOccupiedByOtherProcess {
  param([int]$Port)

  $listeners = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  if (-not $listeners) { return }

  foreach ($listener in $listeners) {
    $proc = Get-Process -Id $listener.OwningProcess -ErrorAction SilentlyContinue
    $procName = if ($proc) { $proc.ProcessName } else { "unknown" }
    # Allow WSL relay / Docker Desktop backend if our container is already running
    if ($procName -notin @("wslrelay", "com.docker.backend", "vpnkit", "docker-proxy")) {
      Write-Fail "Port $Port is already in use by '$procName' (PID $($listener.OwningProcess))."
      Write-Host "    Re-run with a different port, e.g.: .\dev-local.ps1 -DbPort 55433" -ForegroundColor Gray
      exit 1
    }
  }
}

Push-Location $PSScriptRoot
try {
  if ($Seed -and $SkipSeed) {
    Write-Fail "Cannot pass both -Seed and -SkipSeed at the same time."
    exit 1
  }

  # Propagate chosen local port to docker compose (including inside WSL)
  $env:LOCAL_POSTGRES_PORT = "$DbPort"
  if ($env:WSLENV) {
    if (($env:WSLENV -split ":") -notcontains "LOCAL_POSTGRES_PORT") {
      $env:WSLENV = "$($env:WSLENV):LOCAL_POSTGRES_PORT"
    }
  } else {
    $env:WSLENV = "LOCAL_POSTGRES_PORT"
  }

  $composeArgs = @(
    "compose",
    "-f", "docker-compose.yaml",
    "-f", "docker-compose.local.yaml"
  )

  if ($Stop) {
    Write-Step "Stopping local PostgreSQL container"
    Initialize-DockerRunner
    Invoke-Docker -DockerArgs ($composeArgs + @("stop", "postgres"))
    if ($LASTEXITCODE -ne 0) {
      Write-Fail "Failed to stop local PostgreSQL container."
      exit $LASTEXITCODE
    }
    Write-Ok "Local PostgreSQL container stopped."
    exit 0
  }

  Write-Step "Checking environment file (.env)"
  $envPath = Join-Path $PSScriptRoot ".env"
  if (-not (Test-Path -Path $envPath)) {
    Write-Fail ".env not found. Copy .env.example to .env and fill in your values first."
    exit 1
  }
  $dotEnv = Read-DotEnv -Path $envPath
  Write-Ok ".env found."

  $requiredDbKeys = @("POSTGRES_DB", "POSTGRES_USER", "POSTGRES_PASSWORD", "DATABASE_URL")
  $missingDbKeys = @()
  foreach ($key in $requiredDbKeys) {
    if (-not $dotEnv.ContainsKey($key) -or [string]::IsNullOrWhiteSpace($dotEnv[$key])) {
      $missingDbKeys += $key
    }
  }

  if ($missingDbKeys.Count -gt 0) {
    Write-Fail ("Missing required database variables in .env: " + ($missingDbKeys -join ", "))
    Write-Host "    See .env.example for the expected format." -ForegroundColor Gray
    exit 1
  }

  Assert-PortNotOccupiedByOtherProcess -Port $DbPort

  # Point host CLI tools (drizzle-kit, seed) and next dev at the local Docker container port
  $dbUrl = $dotEnv["DATABASE_URL"]
  if ($dbUrl -match "@(?:localhost|127\.0\.0\.1|postgres)(?::\d+)?") {
    $env:DATABASE_URL = $dbUrl -replace "@(?:localhost|127\.0\.0\.1|postgres)(?::\d+)?", "@127.0.0.1:$DbPort"
    Write-Ok "Using DATABASE_URL host 127.0.0.1:$DbPort for this session (avoids native Postgres on 5432/5433)."
  } elseif (-not $env:DATABASE_URL) {
    $env:DATABASE_URL = $dbUrl
  }

  # Non-blocking warnings for Phase 2/3 OAuth & ImageKit variables
  $optionalChecks = @(
    @{ Key = "GOOGLE_CLIENT_ID"; Placeholder = "your-google-client-id" },
    @{ Key = "GOOGLE_CLIENT_SECRET"; Placeholder = "your-google-client-secret" },
    @{ Key = "ADMIN_EMAIL"; Placeholder = "your-email@gmail.com" },
    @{ Key = "IMAGEKIT_PRIVATE_KEY"; Placeholder = "private_your_imagekit" }
  )
  foreach ($check in $optionalChecks) {
    $k = $check.Key
    $val = if ($dotEnv.ContainsKey($k)) { $dotEnv[$k] } else { "" }
    if ([string]::IsNullOrWhiteSpace($val) -or $val.StartsWith($check.Placeholder)) {
      Write-Warn "$k is unset or still uses a placeholder (needed for /login or ImageKit uploads)."
    }
  }

  $authSecret = if ($dotEnv.ContainsKey("AUTH_SECRET")) { $dotEnv["AUTH_SECRET"] } else { "" }
  if ($authSecret.Length -lt 32 -or $authSecret.StartsWith("change-me")) {
    Write-Warn "AUTH_SECRET is missing, a placeholder, or shorter than 32 characters (needed for /login)."
  }

  Write-Step "Detecting Docker (Windows or WSL)"
  Initialize-DockerRunner

  Write-Step "Starting local PostgreSQL (127.0.0.1:$DbPort)"
  Invoke-Docker -DockerArgs ($composeArgs + @("up", "-d", "postgres"))
  if ($LASTEXITCODE -ne 0) {
    Write-Fail "Failed to start PostgreSQL container."
    exit $LASTEXITCODE
  }

  Write-Step "Waiting for PostgreSQL health check"
  $containerName = "postgres-jo-s-portofolio"
  $maxWaitSeconds = 60
  $isHealthy = $false

  for ($i = 1; $i -le $maxWaitSeconds; $i++) {
    $prevPref = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      $status = (Invoke-Docker -DockerArgs @("inspect", "-f", "{{.State.Health.Status}}", $containerName) 2>$null)
      $inspectExit = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $prevPref
    }

    if ($inspectExit -eq 0 -and "$status".Trim() -eq "healthy") {
      $isHealthy = $true
      break
    }
    Start-Sleep -Seconds 1
  }

  if (-not $isHealthy) {
    Write-Fail "PostgreSQL did not become healthy within $maxWaitSeconds seconds."
    $logHint = if ($script:UseWslDocker) { "wsl docker logs $containerName" } else { "docker logs $containerName" }
    Write-Host "    Check logs with: $logHint" -ForegroundColor Gray
    exit 1
  }
  Write-Ok "PostgreSQL is healthy."

  $shouldSeed = $false
  if ($Seed) {
    $shouldSeed = $true
  } elseif ($SkipSeed) {
    $shouldSeed = $false
  } else {
    Write-Step "Database schema & seed"
    while ($true) {
      $answer = (Read-Host "Run db:push and db:seed before starting dev server? [y/N]").Trim().ToLower()
      if ($answer -in @("y", "yes")) {
        $shouldSeed = $true
        break
      }
      if ($answer -in @("", "n", "no")) {
        $shouldSeed = $false
        break
      }
      Write-Warn "Please enter 'y' to seed or 'n' (or press Enter) to skip."
    }
  }

  if ($shouldSeed) {
    Write-Step "Pushing Drizzle schema to PostgreSQL"
    & npm run db:push
    if ($LASTEXITCODE -ne 0) {
      Write-Fail "npm run db:push failed."
      exit $LASTEXITCODE
    }

    Write-Step "Seeding default portfolio data (idempotent)"
    & npm run db:seed
    if ($LASTEXITCODE -ne 0) {
      Write-Fail "npm run db:seed failed."
      exit $LASTEXITCODE
    }
    Write-Ok "Database schema and default data are ready."
  } else {
    $skipNote = if ($SkipSeed) { " (-SkipSeed)" } else { "" }
    Write-Warn "Skipping db:push and db:seed$skipNote."
  }

  # Warn if another process is already bound to port 3000 (may use stale .env / DB URL)
  $port3000 = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue
  if ($port3000) {
    $existingPid = ($port3000 | Select-Object -First 1).OwningProcess
    Write-Warn "Port 3000 is already in use by PID $existingPid. Stop that terminal first if you see stale DB errors."
  }

  # Keep WSL2 VM alive while npm run dev runs (WSL2 otherwise auto-terminates after ~8s idle)
  if ($script:UseWslDocker) {
    $keepAliveArgs = @()
    if (-not [string]::IsNullOrWhiteSpace($WslDistro)) {
      $keepAliveArgs += @("-d", $WslDistro)
    }
    $keepAliveArgs += @("--exec", "sleep", "infinity")
    $script:WslKeepAlive = Start-Process -FilePath "wsl.exe" -ArgumentList $keepAliveArgs -WindowStyle Hidden -PassThru
    Write-Ok "WSL2 keep-alive active (PID $($script:WslKeepAlive.Id)) so Postgres stays running during dev."
  }

  Write-Step "Starting Next.js dev server"
  Write-Host "    Portfolio : http://localhost:3000/dashboard" -ForegroundColor Green
  Write-Host "    Login     : http://localhost:3000/login" -ForegroundColor Green
  Write-Host "    Admin CMS : http://localhost:3000/admin" -ForegroundColor Green
  Write-Host "    Postgres  : 127.0.0.1:$DbPort (Docker container)" -ForegroundColor Green
  Write-Host "    Press Ctrl+C to stop Next.js (Postgres keeps running until WSL shuts down; stop with .\dev-local.ps1 -Stop)." -ForegroundColor Gray
  Write-Host ""

  & npm run dev
  exit $LASTEXITCODE
} finally {
  if ($script:WslKeepAlive -and -not $script:WslKeepAlive.HasExited) {
    Stop-Process -Id $script:WslKeepAlive.Id -Force -ErrorAction SilentlyContinue
  }
  Pop-Location
}

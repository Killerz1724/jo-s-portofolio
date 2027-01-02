# Architectural Decisions & Resolved Pitfalls

## Architectural Decisions

### 1. Next.js 16 Migration (`src/proxy.ts` & `AGENTS.md`)
- Upgraded from Next.js `15.1.8` to `16.5.3` (React `19.3.1`).
- Replaced `src/middleware.ts` with `src/proxy.ts` (exporting both `proxy` and `middleware` for compatibility).
- Keep the auto-managed `<!-- BEGIN:nextjs-agent-rules -->` block in `AGENTS.md` untouched so `next dev` does not continuously dirty the Git diff.

### 2. Self-Hosted PostgreSQL + Drizzle ORM + ImageKit (Replacing Supabase SDK)
- Removed `@supabase/ssr` and `@supabase/supabase-js`.
- Chose PostgreSQL 16 (via Docker Compose) + Drizzle ORM for zero vendor lock-in, strong TypeScript inference, and simple VPS co-location.
- Chose ImageKit for media uploads (`src/lib/imagekit.ts`) behind a server-only API route (`/api/admin/upload`) so private credentials never reach the browser.
- **Transitional compatibility**: Kept `evqrdlwphgtlcoafoaas.supabase.co` in `next.config.ts` `images.remotePatterns` so existing seeded media URLs continue rendering until migrated to ImageKit.

### 3. Single-Owner Gmail OAuth + Nginx Basic Auth (No Password Table)
- Since only one owner edits the portfolio, skipped custom password storage/reset flows and third-party auth SaaS.
- Combined **Nginx Basic Auth + rate limiting** with **Google OAuth 2.0 (PKCE) + verified `ADMIN_EMAIL` allowlist + HS256 `HttpOnly` JWT session**.
- Public portfolio routes remain unauthenticated and cacheable.

### 4. Static Fallback Data Layer
- `src/lib/portfolio-data.ts` falls back to `src/db/defaults.ts` (derived from `src/constants/`) whenever `DATABASE_URL` is missing or PostgreSQL is offline.
- Prevents blank screens or build-time DB failures in fresh/preview environments.

### 5. Optional JSONB `CareerDocumentation.type` with URL Fallback
- Added optional `type?: "image" | "pdf"` to `CareerDocumentation` inside the `careers.documentations` JSONB column.
- `resolveCareerDocType()` checks explicit `type` first, then falls back to `/\.pdf(\?.*|#.*)?$/i` — zero destructive DB migration required for existing rows.

### 6. Dedicated Project `liveLink` & `isLiveAvailable`
- Added `live_link` (nullable text) and `is_live_available` (boolean, default `true`) columns to `projects`.
- Allows toggling a demo to **"Out of Service"** in `/admin/projects` without deleting the historical URL.

### 7. ATS PDF CV Builder (`pdf-lib` + `cv_documents`)
- Chose `pdf-lib` for lightweight, pure TypeScript vector PDF export matching the exact scanned A4 format (`CV_Tejo Rifqi Hananto.pdf`) with selectable ATS text and clickable URI links, avoiding React 19 / Next.js 16 Turbopack reconciler issues.
- Stores multiple renameable CV versions (`cv_documents.name`, `cv_documents.slug`, `cv_documents.file_name`, `cv_documents.data` JSONB) with portfolio-linked picks (Careers, Projects as `Hidden`/`Featured`/`Compact`, Skills, Profile sync) and non-destructive per-CV overrides so tailoring a CV never alters live portfolio records.
- Includes 1-click **Publish to Portfolio** reusing `POST /api/admin/upload` (`folder="cv"`) → `profile.cvUrl`.

### 8. Dual Deployment Compatibility (VPS Docker + Vercel/Neon Serverless)
- `src/db/client.ts` supports `DATABASE_URL` → `POSTGRES_URL` → `POSTGRES_PRISMA_URL`, trims whitespace and strips accidental wrapping quotes, and adapts `pg.Pool` (`max: process.env.VERCEL ? 5 : 10`, `connectionTimeoutMillis: 10_000`) to survive Neon free-tier cold wake-ups while keeping Docker/VPS behavior intact.
- `formatSafeDbError()` scrubs `postgresql://...` credentials before logging to server logs and rendering diagnostic reasons inside `<DbOfflineBanner />` / `/admin`.

---

## Resolved Environment & Code Pitfalls

| Pitfall | Root Cause | Fix |
| --- | --- | --- |
| Local Postgres `28P01 password authentication failed` on ports `5432`/`5433` | Native Windows PostgreSQL instances occupied `5432` and `5433`. | Mapped local Docker Postgres to `127.0.0.1:${LOCAL_POSTGRES_PORT:-55432}:5432` in `docker-compose.local.yaml` and passed `WSLENV=LOCAL_POSTGRES_PORT` in `dev-local.ps1`. |
| WSL2 Postgres dying ~8s after startup | WSL2 auto-shuts down idle distros after `wsl.exe` exits. | `dev-local.ps1` runs a hidden `wsl.exe --exec sleep infinity` keep-alive (cleaned up in `finally`), and `src/db/client.ts` registers `pool.on("error", ...)`. |
| Unexpected app appearing on `localhost:3000` | Another WSL Docker container (`product-social-campaign-app-frontend`) bound `0.0.0.0:3000`. | Inspect with `wsl docker ps` and stop conflicting containers before starting `dev:local`. |
| Zod v4 type mismatch in `src/lib/admin-schemas.ts` | `z.infer` reflects transformed/defaulted output types rather than optional input fields expected by Drizzle/forms. | Export `ProfileInput`, `SkillCategoryInput`, `CareerInput`, and `ProjectInput` using `z.input<typeof schema>`. |
| Mobile sidebar drawer clipped / overlapping | `backdrop-blur-md` on `<header>` creates a new CSS containing block that clamps `position: fixed` descendants. | Render backdrop and `<SideBar />` outside `<header>`, animated with Framer Motion `AnimatePresence` and swipe-left-to-close. |
| Broken `"Live Demo"` button when `liveLink` is `null`/`undefined` | Checking `liveLink !== ""` evaluates `true` for `null` and `undefined`. | Normalize with `liveLink?.trim()` (`normalizedLiveLink`) and check `isLiveAvailable` before rendering active vs `"Out of Service"` state. |
| Inconsistent skill icon sizes | Mixed aspect ratios and viewBox padding across PNG/WebP/SVG icons. | Normalized icons with per-icon optical frames and explicit `width`/`height` in `src/lib/asset-registry.ts` / `Skills.tsx`. |
| PowerShell 5.1 command chaining errors | Windows PowerShell 5.1 does not support bash `&&` or `||`. | Always use `;` and check `$LASTEXITCODE` / `$?`. |
| Accidental secret commits | Local `.env` and `nginx/.htpasswd` hold credentials. | Both `.env*` and `nginx/.htpasswd` are gitignored; always inspect staged filenames with `git diff --cached --name-only` before committing. |
| Harmless `gh` push warning | Git credential helper warning on Git < 2.46 (`cannot mark the expiring token as non-cacheable`). | Non-blocking; pushes complete normally. |
| Vercel `ERR_PNPM_OUTDATED_LOCKFILE` after `npm install` | Repo contains both `package-lock.json` (Docker) and `pnpm-lock.yaml` (Vercel preferred); installing with `npm` left `pnpm-lock.yaml` stale. | Always run `pnpm install --lockfile-only` and commit `pnpm-lock.yaml` alongside `package.json`/`package-lock.json` when dependencies change. |
| Vercel `/admin` offline despite Neon connected (`JO_STORAGE_*` prefix) | Custom Vercel Storage prefix created `JO_STORAGE_DATABASE_URL` instead of `DATABASE_URL`. | Set standard `DATABASE_URL` (or `POSTGRES_URL` fallback) scoped to both **Production** and **Preview**, redeploy, and surface sanitized `dbError` in `<DbOfflineBanner />`. |
| Vercel Preview `42P01: relation "profile" does not exist` after restoring `main` | Vercel + Neon integration auto-created an empty `preview/<branch>` database branch before `backup.sql` was restored into Neon `main`. | In Neon Console → **Branches** → select `preview/<branch>` → **Reset from parent** so it clones tables and data from `main`. |
| Stale ISR `/dashboard` showing defaults after DB recovery | `src/app/dashboard/page.tsx` caches static fallback output for `revalidate = 60` while the DB branch was empty. | Click **Save Profile** once in `/admin/profile` (triggers `revalidateTag("portfolio", { expire: 0 })` + `revalidatePath("/dashboard")`) and hard-refresh. |
| PowerShell `Out-File -Encoding utf8` BOM & `wsl docker` `&` URL splitting | PowerShell 5.1 `Out-File` writes a UTF-8 BOM that breaks `psql`; `wsl docker ...` passes `&` in Neon URLs through `/bin/bash`. | Dump inside the container + `docker cp` out for clean UTF-8, and use `wsl --exec` + `wslpath -a` for `psql` restore. |
| Vercel 4.5 MB Serverless body limit on `/api/admin/upload` | Vercel Serverless Functions cap request payloads at 4.5 MB (vs 25 MB on VPS Nginx). | Generated CV PDFs (~10–30 KB) work directly on Vercel; large videos/PDFs (>4.5 MB) require either VPS hosting or refactoring uploads to direct signed client-to-ImageKit uploads. |

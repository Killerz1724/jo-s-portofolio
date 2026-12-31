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

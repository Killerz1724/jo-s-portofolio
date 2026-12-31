# Progress Log

Chronological milestone history anchored to Git commits (newest first in summary, oldest-to-newest below).

## Milestone Timeline

### 1. Next.js 16 Upgrade & UI/UX Polish (`dev`)
- **`a1aeb1a`** — Upgraded Next.js `15.1.8` -> `16.4.3`.
- **`394042d`** — Adjusted packages, ESLint config, `Dockerfile`, `tsconfig.json`, `ThemeToggle.tsx`, and migrated `src/middleware.ts` -> `src/proxy.ts`.
- **`9712b20`** — `feat: upgrade Next.js to 16.5.3, fix UI bugs, and polish UX`
  - Upgraded `next` / `eslint-config-next` to `16.5.3`, `react` / `react-dom` to `19.3.1`, `@types/react` `19.3.4`, `@types/react-dom` `19.3.0`.
  - Fixed dark mode, clipboard copy, duration conversion, 404 page (`src/app/not-found.tsx`), hero LCP priority, tooltips, sidebar, header, footer, and career/project detail pages.
  - Added `src/components/ImageLightbox.tsx` and `src/components/ThemedToastContainer.tsx`.
  - Tightened `next.config.ts` `images.remotePatterns`.

### 2. Recruiter & Content Upgrade (`dev`)
- **`d6c11d7`** — `feat: upgrade hero, categorized skills, project cards, and mobile sidebar animation`
  - Upgraded hero positioning and polished copy.
  - Rebuilt `Skills.tsx` into 4 categories with optically normalized icon sizes and explicit dimensions.
  - Enhanced `ProjectCard.tsx` with tech stack tags and Live/GitHub actions.
  - Fixed mobile sidebar `backdrop-blur-md` clipping bug and added smooth Framer Motion slide + swipe-left-to-close animation.

### 3. PostgreSQL CMS, Google OAuth Admin & ImageKit (`admin-page`)
- **`b857ea3`** — `feat: add PostgreSQL CMS, Google OAuth admin, ImageKit uploads, and live demo controls` *(57 files, branched from `dev` at `d6c11d7`)*
  - Removed `@supabase/ssr` and `@supabase/supabase-js`.
  - Installed `drizzle-orm`, `pg`, `zod`, `server-only`, `jose`, `drizzle-kit`, `@types/pg`, `tsx`.
  - Added `src/db/*` (`schema.ts`, `client.ts`, `defaults.ts`, `load-env.ts`, `seed.ts`) and `drizzle.config.ts`.
  - Added `src/lib/asset-registry.ts`, `src/lib/portfolio-data.ts` (`unstable_cache` + static fallback), `src/lib/auth-constants.ts`, `src/lib/auth.ts`, `src/lib/imagekit.ts`, `src/lib/admin-data.ts`, `src/lib/admin-schemas.ts`.
  - Added `src/app/robots.ts`, `src/app/login/page.tsx`, `src/app/api/auth/*`, `src/app/api/admin/upload/route.ts`, `src/app/admin/*`, `src/components/admin/*`.
  - Added dedicated `liveLink` + `isLiveAvailable` ("Out of Service") controls across schema, admin, cards, and detail pages.
  - Added `docker-compose.yaml`, `docker-compose.local.yaml`, `nginx/nginx.conf`, and `dev-local.ps1` (WSL Docker auto-detect, port `55432`, keep-alive).

### 4. Local Dev Seeding Prompt (`admin-page`)
- **`b787e8a`** — `feat: added script run prompt for seeding and non seeding`
  - Added `[switch]$Seed`, conflict guard against passing both `-Seed` and `-SkipSeed`, and interactive `[y/N]` prompt for `db:push` / `db:seed` in `dev-local.ps1`.

### 5. Career PDF Docs, Latest Career Spotlight & Calendar Pickers (`admin-page`)
- **`340e7ee`** — `feat: add career PDF docs, latest career highlight, and calendar date pickers`
  - Distinguished `image` vs `pdf` in career documentation (`src/db/schema.ts`, `src/lib/admin-schemas.ts`, `CareerContent.tsx`, `CareersManager.tsx`) with inline PDF preview and `Open PDF` link.
  - Added `src/app/dashboard/LatestCareer.tsx` spotlighting the latest/current role directly below `<Headline />` and above `<Skills />`.
  - Replaced free-text start/end date inputs in `CareersManager.tsx` with `<input type="date">` calendar pickers, `"Currently working here (Present)"` checkbox, and live `Display:` preview.

### 6. Project Memory & Agent Docs Sync (current uncommitted update)
- Created `memories/` (`README.md`, `project-overview.md`, `architecture.md`, `decisions-and-pitfalls.md`, `progress-log.md`).
- Synchronized `.agents/rules/`, `.agents/workflows/`, and `prompt-bank/` to match Next.js 16 + `src/proxy.ts` + PostgreSQL/Drizzle + ImageKit + Google OAuth + Nginx.

---

## Current Status

- **Branch**: `admin-page` (latest pushed commit: `340e7ee`).
- **Build & Verification**: `npm run lint` (`0` errors/warnings), `npx tsc --noEmit` (`0` errors), and `npm run build` (Next.js `16.5.3` Turbopack) all passing.

## Open / Next Steps

1. Run end-to-end local smoke test with live `.env` values (Google OAuth login, ImageKit upload, CRUD across all 4 `/admin` sections, PDF & image career documentation, live demo toggle).
2. Merge `admin-page` into `dev` and then `main` once satisfied.
3. VPS production rollout:
   - Populate production `.env` (strong `POSTGRES_PASSWORD`, `AUTH_SECRET`, live `APP_URL`, OAuth callback URI, ImageKit keys).
   - Generate `nginx/.htpasswd` and configure TLS certs for `tejofolio.xyz`.
   - Deploy via `docker compose up -d --build`, run `db:push` and `db:seed`.
4. Optionally migrate remaining legacy Supabase Storage media assets into ImageKit and remove the Supabase hostname from `next.config.ts`.

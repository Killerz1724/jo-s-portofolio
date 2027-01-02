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

### 6. Project Memory & Agent Docs Sync (`admin-page` -> merged into `dev` via PR #7)
- Created `memories/` (`README.md`, `project-overview.md`, `architecture.md`, `decisions-and-pitfalls.md`, `progress-log.md`).
- Synchronized `.agents/rules/`, `.agents/workflows/`, and `prompt-bank/` to match Next.js 16 + `src/proxy.ts` + PostgreSQL/Drizzle + ImageKit + Google OAuth + Nginx.

### 7. Personal ATS PDF CV Builder (`my-pdf` — `138e2ee`)
- Installed `pdf-lib` for pure TypeScript vector ATS PDF export (`src/lib/cv-pdf-generator.ts`).
- Added `cv_documents` table and typed JSONB schema (`src/db/schema.ts`), exact scanned CV default seed (`src/db/defaults.ts`), and idempotent seeding (`src/db/seed.ts`).
- Added CV helpers (`src/lib/cv-helpers.ts`), Zod v4 validation (`src/lib/admin-schemas.ts`), `getAdminCvDocuments` with `42P01` missing-table fallback (`src/lib/admin-data.ts`), and `saveCvDocumentAction` / `deleteCvDocumentAction` / `publishCvToProfileAction` (`src/app/admin/actions.ts`).
- Added `/admin/cv-builder` (`src/app/admin/cv-builder/page.tsx`, `src/components/admin/cv/*`), `CV Builder` tab in `AdminNav.tsx`, `CV Versions` summary card in `src/app/admin/page.tsx`, and `"Open CV Builder"` shortcut in `ProfileEditor.tsx`.
- Supports multiple renameable CV versions, custom `.pdf` filenames, portfolio picking (Careers, Projects as `Hidden`/`Featured`/`Compact`, Skills, Profile sync), live scaled A4 HTML preview, compiled PDF preview, fullscreen modal, instant PDF download, and 1-click Publish to Live Portfolio (`POST /api/admin/upload` → `profile.cvUrl`).
- Tuned `src/db/client.ts` pool (`max: process.env.VERCEL ? 5 : 10`, `connectionTimeoutMillis: 10_000`) for serverless cold wake-ups.

### 8. Vercel Preview + Neon Postgres Migration & Live Verification (`my-pdf` — `0c30048`, `bc18b0c`)
- **`0c30048`** — Synced `pnpm-lock.yaml` (`lockfileVersion: '9.0'`) with `pdf-lib` so Vercel's frozen-lockfile install succeeds cleanly.
- **`bc18b0c`** — Added `getDatabaseUrl()` (`DATABASE_URL` → `POSTGRES_URL` → `POSTGRES_PRISMA_URL` fallback + quote/whitespace stripping), `hasDatabaseUrl()`, and `formatSafeDbError()` credential-scrubbed diagnostics across `src/db/client.ts`, `src/lib/portfolio-data.ts`, `src/lib/admin-data.ts`, `DbOfflineBanner.tsx`, `/admin`, `/admin/cv-builder`, and `/admin/profile`.
- Migrated existing portfolio PostgreSQL data into Neon Serverless Postgres (`ap-southeast-1`), pushed `cv_documents` + seeded default CV, reset Neon `preview/my-pdf` branch from `main`, and refreshed `/dashboard` cache.
- **Verified live on Vercel Preview (`my-pdf`)**: `/admin` shows PostgreSQL **Ready** with restored live data, and `/dashboard` reflects up-to-date database content.

---

## Current Status

- **Branch**: `my-pdf` (latest code commit: `bc18b0c`, synced to `origin/my-pdf`).
- **Build & Verification**: `npm run lint` (`0` errors/warnings), `npx tsc --noEmit` (`0` errors), and `npm run build` (Next.js `16.5.3` Turbopack) all passing. Generated test PDF verified visually as 2-page A4 matching original layout with 4 embedded clickable URI links.
- **Live Preview**: Vercel Preview (`my-pdf`) connected to Neon Serverless Postgres (`preview/my-pdf` synced from `main`) with `/admin` and `/dashboard` verified up to date.

## Open / Next Steps

1. Smoke test `/admin/cv-builder` live on Vercel Preview (create/rename/duplicate versions, pick portfolio entries, preview/download PDF, and test **Publish to Portfolio**).
2. Merge `my-pdf` → `dev` → `main` on GitHub so Vercel promotes the Next.js 16.5.3 upgrade, Admin CMS, and CV Builder to `tejofolio.xyz` (and clears the old security warning banner).
3. Rotate the Neon database password in Neon Console if it was shared during migration troubleshooting, and update `DATABASE_URL` in Vercel (Production & Preview).
4. Optional Vercel/media polish: refactor `POST /api/admin/upload` to direct client-to-ImageKit signed uploads if staying on Vercel and uploading videos/PDFs larger than 4.5 MB.
5. Optional VPS path: if migrating off Vercel later, deploy via GitHub Actions → GHCR + `docker compose pull` (no build on VPS needed) with `nginx/.htpasswd` and TLS certs for `tejofolio.xyz`.
6. Optionally migrate remaining legacy Supabase Storage media assets into ImageKit and remove the Supabase hostname from `next.config.ts`.

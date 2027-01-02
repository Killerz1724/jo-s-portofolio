# Architecture Reference

## 1. Routing & Request Pipeline

### Proxy (`src/proxy.ts`)
Next.js 16 replaces `src/middleware.ts` with `src/proxy.ts` (`export const middleware = proxy` is also exported for compatibility):
- Matcher: `["/", "/admin", "/admin/:path*"]`.
- `/` redirects to `/dashboard`.
- `/admin` and `/admin/*` perform an **optimistic** cookie-existence check (`SESSION_COOKIE_NAME`) and redirect unauthenticated requests to `/login?next=<pathname>`.
- Real cryptographic verification and owner email allowlist checks happen on the server inside `requireAdminPage()` and `requireAdminAction()`.

### Next.js Configuration (`next.config.ts`)
- `output: "standalone"` for minimal Docker runner image.
- Redirects:
  - `/` -> `/dashboard` (`permanent: true`).
  - `/linkedin` -> Tejo's LinkedIn profile (`permanent: false`, `basePath: false`).
- `images.remotePatterns` strictly scoped to:
  - `https://ik.imagekit.io/h8gwh0hf8/**` (active CDN)
  - `https://evqrdlwphgtlcoafoaas.supabase.co/storage/v1/object/public/**` (legacy read compatibility)

### App Router Map
- **Public Routes**:
  - `src/app/page.tsx` (redirect fallback)
  - `src/app/dashboard/page.tsx` (order: `Headline` -> `LatestCareer` -> `Skills` -> `Career` -> `Projects`)
  - `src/app/career-details/[pathname]/page.tsx`
  - `src/app/project-details/[pathname]/page.tsx`
  - `src/app/not-found.tsx`
  - `src/app/robots.ts`
- **Admin & Auth Routes**:
  - `src/app/login/page.tsx`
  - `src/app/api/auth/google/route.ts`
  - `src/app/api/auth/google/callback/route.ts`
  - `src/app/api/auth/logout/route.ts`
  - `src/app/api/admin/upload/route.ts`
  - `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`
  - `src/app/admin/profile/page.tsx`
  - `src/app/admin/cv-builder/page.tsx`
  - `src/app/admin/skills/page.tsx`
  - `src/app/admin/careers/page.tsx`
  - `src/app/admin/projects/page.tsx`
  - `src/app/admin/actions.ts` (all CRUD Server Actions, plus CV Builder save/delete/publish actions)

---

## 2. Database & Data Access Layer

### PostgreSQL Schema (`src/db/schema.ts`)
5 Drizzle tables:

| Table | Key Columns | JSONB / Special Fields |
| --- | --- | --- |
| `profile` | `id` (singleton PK default `1`), `greeting`, `full_name`, `role_subtitle`, `bio`, `photo_url`, `cv_url`, `linkedin_url`, `github_url`, `email`, `whatsapp_url`, `updated_at` | `proof_chips` (`ProofChipItem[]`) |
| `skill_categories` | `id` (serial), `slug` (unique), `title`, `subtitle`, `icon_key` (`code \| database \| brain \| wrench`), `sort_order`, `is_published`, `updated_at` | `skills` (`SkillEntry[]`) |
| `careers` | `id` (serial), `slug` (unique), `title`, `position`, `logo_url`, `logo_alt`, `start_date`, `end_date`, `description`, `sort_order`, `is_published`, `created_at`, `updated_at` | `achievements`, `additional_sections`, `tags`, `documentations` (`CareerDocumentation[]` with optional `type?: "image" \| "pdf"`), `related_links` |
| `projects` | `id` (serial), `slug` (unique), `title`, `thumbnail_url`, `description`, `live_link`, `is_live_available` (boolean default `true`), `sort_order`, `is_published`, `created_at`, `updated_at` | `tech_stack`, `highlights`, `features`, `documentation` (`ProjectDocumentation[]`), `related_links` |
| `cv_documents` | `id` (serial), `name`, `slug` (unique), `file_name`, `published_url`, `published_at`, `created_at`, `updated_at` | `data` (`CvDocumentData` — header, visibility, education, work, featured/compact projects, organisations, skills, certifications, custom rows) |

### Supporting DB Files
- `src/db/client.ts`: `pg.Pool` singleton with `pool.on("error", ...)` listener so transient WSL/DB disconnects do not crash the Node process. Exports `getDatabaseUrl()` (`DATABASE_URL` → `POSTGRES_URL` → `POSTGRES_PRISMA_URL` fallback + quote/whitespace trimming), `hasDatabaseUrl()`, and `formatSafeDbError()` (scrubs `postgresql://...` credentials for logs and `<DbOfflineBanner />`). Uses `max: process.env.VERCEL ? 5 : 10` and `connectionTimeoutMillis: 10_000` for serverless cold starts.
- `src/db/defaults.ts`: Static fallback records built from `src/constants/` (`projectconstant.tsx`, `careerdetailsconst.tsx`, `variable.ts`).
- `src/db/seed.ts`: Idempotent seeding script invoked via `npm run db:seed` or `SeedDefaultsButton`.
- `src/db/load-env.ts`: Env loader for CLI scripts (`drizzle-kit` / `tsx`).

### Cached Public Reads (`src/lib/portfolio-data.ts`)
- Marked `import "server-only"`.
- Uses `unstable_cache` with `CACHE_REVALIDATE_SECONDS = 60` and cache tags:
  - `PORTFOLIO_TAGS.all` (`"portfolio"`)
  - `PORTFOLIO_TAGS.profile` (`"portfolio:profile"`)
  - `PORTFOLIO_TAGS.skills` (`"portfolio:skills"`)
  - `PORTFOLIO_TAGS.careers` (`"portfolio:careers"`)
  - `PORTFOLIO_TAGS.projects` (`"portfolio:projects"`)
- Automatically returns `defaultProfile`, `defaultSkillCategories`, `defaultCareers`, or `defaultProjects` when `DATABASE_URL` is unset, DB throws, or tables are empty.

### Admin Data, Schemas & Mutations
- `src/lib/admin-data.ts`: Uncached admin queries plus DB connectivity status for `/admin`.
- `src/lib/admin-schemas.ts`: Zod v4 validation schemas (exports input types via `z.input<typeof ...>`).
- `src/app/admin/actions.ts`: Server Actions performing `requireAdminAction()` -> Zod validation -> Drizzle mutation -> cache tag revalidation.

---

## 3. Defense-in-Depth Admin Security (4 Layers)

1. **Nginx Layer (`nginx/nginx.conf`)**:
   - Basic Auth (`/etc/nginx/.htpasswd`) on `^/(login|api/auth)(/|$)` and `^/(admin|api/admin)(/|$)`.
   - Rate limits: `auth_limit` (`5r/m`, burst `10`) and `admin_limit` (`30r/m`, burst `20`), returning `429`.
   - `X-Robots-Tag: noindex, nofollow`, `client_max_body_size 25M`, HSTS, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`.
2. **Proxy Layer (`src/proxy.ts`)**:
   - Redirects requests to `/admin` and `/admin/*` lacking `SESSION_COOKIE_NAME` to `/login?next=...`.
3. **Auth & Session Layer (`src/lib/auth.ts` + `/api/auth/google*`)**:
   - Google OAuth 2.0 with PKCE (`S256`).
   - ID token verified cryptographically via Google JWKS (`jose` `createRemoteJWKSet` + `jwtVerify`).
   - Requires `payload.email_verified === true` and timing-safe match (`safeEqualString`) against `ADMIN_EMAIL` (case-insensitive).
   - Issues HS256 JWT signed with `AUTH_SECRET` (>= 32 chars), issuer `tejofolio`, audience `tejofolio-admin`, stored in `HttpOnly` cookie (`sameSite: "lax"`, `secure: true` when `APP_URL` starts with `https://`).
4. **Server Enforcement Layer**:
   - Every `/admin` layout/page calls `requireAdminPage()`.
   - Every Server Action and `POST /api/admin/upload` calls `requireAdminAction()`.

---

## 4. Media & UI Architecture

### ImageKit Uploads (`src/lib/imagekit.ts` + `src/app/api/admin/upload/route.ts`)
- Strictly server-only using `IMAGEKIT_PRIVATE_KEY` (never exposed to client bundles).
- Allowed destination folders: `profile`, `skills`, `careers`, `projects`, `cv` under `/jo-s-portfolio/{folder}`.
- MIME & size enforcement:
  - Images (`image/jpeg`, `image/png`, `image/webp`, `image/avif`): `<= 5 MB`
  - Documents (`application/pdf`): `<= 10 MB`
  - Videos (`video/webm`, `video/mp4`): `<= 25 MB`
- Sanitizes filenames and enables `useUniqueFileName`.

### Bundled Local Assets (`src/lib/asset-registry.ts`)
- Maps bundled images in `src/assets/` with per-icon optical frames and explicit dimensions to keep skill icons visually consistent.

### Notable UI Components & Patterns
- **`src/app/dashboard/LatestCareer.tsx`**: Async Server Component spotlighting `getPublishedCareers()[0]` directly below `<Headline />` and above `<Skills />`, showing `Current Role` (when `endDate` is `"Present"`) or `Latest Experience` badge, duration (`convertMonthDuration`), logo, summary, `Key Skills` tags, and CTAs.
- **`src/components/careerContentcComp/CareerContent.tsx`**: `resolveCareerDocType(doc)` inspects explicit `type` and falls back to `/\.pdf(\?.*|#.*)?$/i`. PDFs render a preview card (`PDF` badge, inline `<iframe>` with `#toolbar=0&navpanes=0&view=FitH`, caption, and `Open PDF` link); images render inside `<ImageLightbox />`.
- **`src/components/ProjectCard.tsx` & `src/components/projectContentComp/ProjectContent.tsx`**: Separate `liveLink` + `isLiveAvailable` fields render active Live Demo links, hide when empty, or show a disabled `"Out of Service"` state when unavailable.
- **`src/components/admin/CareersManager.tsx`**: Uses `<input type="date">` pickers with `toDateInputValue` / `fromDateInputValue`, `"Currently working here (Present)"` checkbox, live `Display:` preview, and PDF-aware `MediaUploader`.
- **`src/components/admin/cv/*`, `src/lib/cv-helpers.ts`, `src/lib/cv-pdf-generator.ts`**: ATS A4 CV Builder workspace with multiple renameable versions, custom `.pdf` filenames, portfolio pickers (`Careers`, `Projects` as `Hidden`/`Featured`/`Compact`, `Skills`, `Profile` sync), live scaled A4 HTML preview (`CvPreviewSheet`), compiled `pdf-lib` vector PDF preview (with WinAnsi sanitization & clickable URI annotations), fullscreen modal, and 1-click Publish to Portfolio.
- **`src/components/Header.tsx` & `src/components/SideBar.tsx`**: Mobile drawer backdrop and `<SideBar />` are rendered **outside** `<header>` so `backdrop-blur-md` cannot clip `position: fixed` elements; animated with Framer Motion `AnimatePresence` + swipe-left-to-close.
- **`src/components/ThemeToggle.tsx` & `src/components/ThemedToastContainer.tsx`**: Dark/light theme support synced with toast notifications.

---

## 5. Local Development & Deployment

### Docker Compose
- **`docker-compose.yaml`** (Production / VPS):
  - `postgres`: `postgres:16-alpine`, internal Docker network only (no host port exposed), healthcheck via `pg_isready`, persistent `pgdata` volume.
  - `frontend`: built from `Dockerfile`, binds `127.0.0.1:3000:3000`, `DATABASE_URL` points at `postgres:5432`.
  - Optional commented `nginx` service block for containerized Nginx.
- **`docker-compose.local.yaml`** (Local override):
  - Maps Postgres to `127.0.0.1:${LOCAL_POSTGRES_PORT:-55432}:5432` to avoid native Windows Postgres port collisions.

### Vercel + Neon Serverless (Verified on `my-pdf` Preview)
- **Lockfiles**: Repo ships both `package-lock.json` (used by Docker `npm ci`) and `pnpm-lock.yaml` (preferred by Vercel); keep both synced via `pnpm install --lockfile-only`.
- **Database**: Connects to Neon Serverless Postgres (`ap-southeast-1`) using `DATABASE_URL` (pooled URL for Vercel runtime; unpooled/direct URL for CLI `psql` / `db:push`). Avoid custom prefixes like `JO_STORAGE_*` or mirror the pooled URL into `DATABASE_URL` for both Production and Preview.
- **Neon Preview Branching**: Reset `preview/<branch>` from `main` in Neon Console after restoring data into `main` so Preview deployments see all tables and rows.
- **Serverless Body Limit**: Vercel Functions cap `POST /api/admin/upload` payloads at `4.5 MB` (generated CV PDFs work fine; >`4.5 MB` media requires VPS or direct signed ImageKit uploads).

### Local Launcher (`dev-local.ps1`)
- Parameters: `-Seed`, `-SkipSeed`, `-Stop`, `-WslDistro`, `-DbPort` (default `55432`).
- Guards against passing both `-Seed` and `-SkipSeed`.
- Prompts interactively: `Run db:push and db:seed before starting dev server? [y/N]` when neither switch is supplied.
- Auto-detects native Windows Docker vs Docker inside WSL; spawns a hidden `wsl.exe --exec sleep infinity` keep-alive (terminated in `finally`) so WSL2 does not shut down Postgres while idle.

### Required Environment Variables (names only — see `.env.example`)
- **PostgreSQL**: `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL` (`POSTGRES_URL` / `POSTGRES_PRISMA_URL` accepted as runtime fallbacks)
- **App URL**: `APP_URL`
- **Google OAuth & Session**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAIL`, `AUTH_SECRET`
- **ImageKit**: `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_URL_ENDPOINT`

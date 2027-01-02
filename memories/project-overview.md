# Project Overview

## Identity

- **Name**: Tejofolio (`jo-s-portofolio`)
- **Owner**: Tejo Rifqi Hananto
- **Purpose**: Personal engineering portfolio showcasing career experience, skills, and projects, paired with a single-owner Admin CMS for scaling content without code redeploys.
- **Repository Root**: `jo-s-portofolio/`
- **Production Domain**: `tejofolio.xyz` (`www.tejofolio.xyz`)

## Git Branches

| Branch | Status | Notes |
| --- | --- | --- |
| `main` | Stable / release | Tracks `origin/main`. |
| `dev` | Integration branch | Tracks `origin/dev` (Next.js 16 upgrade + UI/UX polish + recruiter upgrade + Admin CMS). |
| `my-pdf` | **Active feature branch** | Branched from `dev` at `85840aa` (ATS PDF CV Builder with multiple renameable versions & portfolio picking). |

## Tech Stack (from `package.json`)

### Framework & Runtime
- **Next.js**: `^16.5.3` (App Router, Turbopack, `output: "standalone"`)
- **React**: `^19.3.1` / **React DOM**: `^19.3.1`
- **TypeScript**: `^5` (Strict Mode)
- **ESLint**: `^9` with `eslint-config-next ^16.5.3`

### Styling, Animation & UI
- **Tailwind CSS**: `^3.4.1` with `tailwindcss-animated ^2.0.0` and `postcss ^8`
- **Animation**: `framer-motion ^12.23.12` (`AnimateOnScroll` & mobile drawer swipe)
- **Icons**: `@mdi/react ^1.6.1` + `@mdi/js ^7.4.47` (named imports only)
- **Utilities**: `clsx ^2.1.1`, `@riverfl0w/clsxm ^0.1.2`, `react-toastify ^11.0.5`
- **Font**: Google Font `Poppins` via `next/font/google`

### Data, Auth & Validation
- **Database**: PostgreSQL 16 (`postgres:16-alpine` via Docker Compose)
- **ORM & Driver**: `drizzle-orm ^0.45.4`, `pg ^8.23.1` (`@types/pg ^8.23.1`)
- **Migrations & Seeding**: `drizzle-kit ^0.31.11`, `tsx ^4.23.18`
- **Auth & Crypto**: `jose ^6.3.1` (Google JWKS verification + HS256 session JWT)
- **Validation**: `zod ^4.6.7`
- **PDF Generation**: `pdf-lib` (client/server pure TypeScript vector ATS PDF export matching scanned A4 CV format)
- **Server Boundary**: `server-only ^0.0.1`

### Media & Infrastructure
- **Primary Media CDN**: ImageKit (`https://ik.imagekit.io/h8gwh0hf8`) via server-only API route
- **Legacy Media Read Compatibility**: Supabase Storage host (`evqrdlwphgtlcoafoaas.supabase.co`) retained in `next.config.ts` `remotePatterns` during transition (Supabase SDK packages have been removed)
- **Deployment Targets**: Docker container on VPS (`Dockerfile`, `docker-compose.yaml`) behind Nginx (`nginx/nginx.conf`), or Vercel (Hobby/Pro) + Neon Serverless PostgreSQL (verified live on `my-pdf` preview)
- **Local Dev Stack**: `docker-compose.local.yaml` + `dev-local.ps1` (supports native Docker and WSL Docker)

## npm Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `dev` | `next dev` | Start Next.js development server. |
| `build` | `next build` | Build standalone production bundle (Turbopack). |
| `start` | `next start` | Serve production build. |
| `lint` | `eslint .` | Run ESLint across the repository. |
| `dev:local` | `powershell -ExecutionPolicy Bypass -File ./dev-local.ps1` | Start local Postgres (Docker/WSL), optional push/seed prompt, and Next.js dev server. |
| `db:generate` | `drizzle-kit generate` | Generate Drizzle SQL migration files. |
| `db:push` | `drizzle-kit push` | Push Drizzle schema directly to PostgreSQL. |
| `db:migrate` | `drizzle-kit migrate` | Apply generated migrations. |
| `db:seed` | `tsx src/db/seed.ts` | Idempotently seed default portfolio data from `src/db/defaults.ts`. |
| `db:studio` | `drizzle-kit studio` | Launch Drizzle Studio DB browser. |

## Feature Summary

### Public Portfolio
- **`/dashboard`**: Hero (`Headline`), highlighted latest role (`LatestCareer`), 4-category normalized skill matrix (`Skills`), career timeline (`Career`), and projects showcase (`Projects`).
- **`/career-details/[pathname]`**: Career detail page with achievements, additional sections, skill tags, related links, and documentation supporting both **images** (`<ImageLightbox />`) and **PDFs** (inline preview + `Open PDF`).
- **`/project-details/[pathname]`**: Project detail page with features, highlights, media documentation, tech stack, GitHub link, and dedicated **Live Demo** (`liveLink` + `isLiveAvailable` "Out of Service" state).
- **Graceful Offline Fallback**: When `DATABASE_URL` is absent or PostgreSQL is unreachable, public routes automatically fall back to static defaults in `src/db/defaults.ts` (derived from `src/constants/`).

### Single-Owner Admin CMS
- **`/login`**: Google OAuth 2.0 sign-in page (double-locked behind Nginx Basic Auth in production).
- **`/admin`**: Overview dashboard showing DB health banner (`DbOfflineBanner`), seed button (`SeedDefaultsButton`), CV versions card, and ImageKit upload tester (`MediaUploadTester`).
- **`/admin/profile`**: Edit greeting, name, role, bio, proof chips, social links, photo, and CV PDF (plus shortcut to CV Builder).
- **`/admin/cv-builder`**: ATS-friendly A4 PDF CV Editor supporting multiple renameable versions (`cv_documents`) with custom `.pdf` filenames, portfolio picking (Careers, Projects as Featured/Compact/Hidden, Skills, Profile sync), Education/Org/Certifications sections, live scaled A4 preview + compiled `pdf-lib` PDF preview, fullscreen modal, instant PDF download, and 1-click Publish to Live Portfolio (`/api/admin/upload` → `profile.cvUrl`).
- **`/admin/skills`**: Manage skill categories and entries (primary toggle, icon upload).
- **`/admin/careers`**: Full CRUD with `<input type="date">` calendar pickers, `"Currently working here (Present)"` toggle, `Display:` preview, image/PDF documentation uploader, achievements, and tags.
- **`/admin/projects`**: Full CRUD with tech stack tags, highlights, features, documentation media, dedicated `liveLink`, and `isLiveAvailable` toggle.

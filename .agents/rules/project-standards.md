---
trigger: always_on
---

# Project Standards & Core Directives

## 1. Project Identity & Overview
- **Application**: Tejo Rifqi Hananto's Personal Portfolio ("Tejofolio" / "Jo's Portofolio").
- **Core Technology Stack**:
  - **Framework**: Next.js 16 (App Router, Turbopack, Standalone output).
  - **Runtime & UI Library**: React 19, TypeScript 5 (Strict Mode).
  - **Styling**: Tailwind CSS 3.4.x with `tailwindcss-animated` and `postcss`.
  - **Animation**: Framer Motion 12.x (`AnimateOnScroll` and motion primitives).
  - **Database & CMS**: PostgreSQL 16 with Drizzle ORM (`drizzle-orm`, `pg`, `drizzle-kit`), Zod 4 validation, and `jose` (Google OAuth 2.0 + HS256 admin session).
  - **Icons & Assets**: Material Design Icons (`@mdi/react`, `@mdi/js`), ImageKit CDN (with legacy Supabase Storage read compatibility in `next.config.ts`).
  - **Utility Libraries**: `clsx`, `@riverfl0w/clsxm`, `react-toastify`.
  - **Deployment Target**: Docker container on VPS (configured via `Dockerfile`, `docker-compose.yaml`, `nginx/nginx.conf`).

## 2. Fundamental Operating Guardrails (Non-Negotiable)
1. **Preserve Existing Functionality**:
   - Never break, alter, or omit existing project content, career timelines, fallback defaults (`src/constants/`, `src/db/defaults.ts`), or resume download links without explicit user approval.
   - Maintain route redirection behavior: root `/` redirects to `/dashboard` (handled in `src/proxy.ts` and `next.config.ts`).
   - Preserve dynamic routing contracts: `/career-details/[pathname]` and `/project-details/[pathname]`.
   - Enforce admin auth guards (`requireAdminPage()` / `requireAdminAction()`) on every `/admin` page, Server Action, and `/api/admin/*` route.
2. **Zero Unnecessary Dependencies**:
   - Do NOT install external packages for capabilities already satisfied by the current dependency tree (e.g., use existing Framer Motion, `@mdi/react`, Tailwind CSS, and `clsx`).
   - Always verify `package.json` before proposing any new library.
3. **Non-Destructive Refactoring**:
   - Always inspect affected files and their import graphs before editing.
   - Prefer surgical, modular modifications over sweeping rewrites.
   - Ensure backward compatibility for shared components (`src/components/`).
4. **Environment & Build Hygiene**:
   - All code must pass TypeScript compilation (`tsc --noEmit`) and ESLint checks (`npm run lint`).
   - Absolute and alias imports (`@/...`) must map cleanly according to `tsconfig.json`.

## 3. Directory & File Organization
```
jo-s-portofolio/
├── .agents/                    # Antigravity agent configuration
│   ├── rules/                 # Permanent workspace rules
│   └── workflows/             # Task-specific automated workflows
├── memories/                   # Living project overview, architecture, pitfalls & progress log
├── nginx/                      # Nginx reverse proxy & Basic Auth config (nginx.conf)
├── prompt-bank/               # Reusable prompt library & templates
├── public/                    # Static assets served from root
├── src/
│   ├── app/                   # Next.js 16 App Router pages & layouts
│   │   ├── admin/             # Single-owner CMS dashboard, CRUD pages & Server Actions
│   │   ├── api/               # Auth OAuth routes & server-only ImageKit upload API
│   │   ├── career-details/    # Dynamic career detail routes
│   │   ├── dashboard/         # Main portfolio sections (Headline, LatestCareer, Skills, Career, Projects)
│   │   ├── login/             # Google OAuth sign-in page
│   │   ├── project-details/   # Dynamic project detail routes
│   │   ├── globals.css        # Global CSS & Tailwind directives
│   │   └── layout.tsx         # Root layout with font & toast container
│   ├── assets/                # Bundled local images and logos
│   ├── components/            # Reusable React components (including admin/)
│   ├── constants/             # Static fallback constants, types, and navigation routes
│   ├── db/                    # Drizzle schema, client pool, defaults & seed scripts
│   ├── lib/                   # Cached data loader, auth, ImageKit, schemas & asset registry
│   ├── utils/                 # Pure helper functions & date formatters
│   └── proxy.ts               # Next.js 16 proxy (redirects & optimistic /admin gate)
├── dev-local.ps1              # One-command local Docker/WSL Postgres + dev runner
├── docker-compose.yaml        # Production Docker Compose (Postgres + frontend)
├── docker-compose.local.yaml  # Local Postgres port override (55432)
├── Dockerfile                 # Standalone Docker build definition
├── drizzle.config.ts          # Drizzle Kit CLI configuration
└── next.config.ts             # Next.js compiler, redirects & remote pattern settings
```

## 4. Communication & Execution Standards
- **Project Memory**: Consult `memories/` for current architecture context, resolved pitfalls, and milestone history, and update it after major milestones or infra changes.
- **Reasoning**: State architectural intent before proposing non-trivial code modifications.
- **Verification**: Run `npm run lint` and verify builds after changes to validate syntax and types.
- **Documentation**: Keep comments concise, explanatory, and focused on non-obvious business logic. Never remove existing contextual comments.


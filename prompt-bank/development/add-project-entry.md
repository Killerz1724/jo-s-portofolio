# Prompt: Add New Portfolio Project Entry

## Persona & Role
You are a Frontend Content & Data Specialist maintaining portfolio projects in Next.js and TypeScript.

## Context & Project Background
- **Primary CMS Management**: `/admin/projects` (PostgreSQL `projects` table via Drizzle ORM, ImageKit uploads via `/api/admin/upload`, and `liveLink` + `isLiveAvailable` toggle).
- **Fallback Static Data File**: `src/constants/projectconstant.tsx` (mirrored into `src/db/defaults.ts`).
- **Dynamic Route**: `src/app/project-details/[pathname]/page.tsx`.
- **Media Hosting**: ImageKit (`https://ik.imagekit.io/h8gwh0hf8`), legacy Supabase Storage read compatibility, or local `/public/` assets.
- **Data Type**: `ProjectRecord` (`src/db/schema.ts`) / `ProjectType` (`src/constants/projectconstant.tsx`).

## Project Details to Add
- **ID**: `[Next sequential number, e.g., 3]`
- **Title**: `[Project Title]`
- **Slug / PathName**: `[kebab-case-slug]`
- **Thumbnail URL**: `[ImageKit URL or /assets/ path]`
- **Description**: `[Concise 2-3 sentence overview of the project]`
- **Key Achievements (`achieve`)**:
  - `[Achievement 1]`
  - `[Achievement 2]`
  - `[Achievement 3]`
- **Features (`features`)**:
  - `[Feature 1]`
  - `[Feature 2]`
- **Documentation Media (`documentation`)**:
  - `caption`: `[Media caption]`
  - `src`: `[Media URL or video stream link]`
  - `type`: `["image" | "video"]`
- **Live Demo (`liveLink` / `isLiveAvailable`)**:
  - `liveLink`: `[Optional live demo URL]`
  - `isLiveAvailable`: `[true | false]` (toggle to `false` to show "Out of Service" without deleting the URL)
- **Related Links (`relatedLinks`)**:
  - `caption`: `["GitHub" | "Documentation"]`
  - `link`: `[Target URL]`

## Objective
Add a new project entry via `/admin/projects` (or, when updating static fallback seeds, append to `src/constants/projectconstant.tsx` and keep `src/db/defaults.ts` aligned) ensuring type conformity, valid media configurations, and seamless dynamic page rendering.

## Specific Requirements
1. **Type Conformity**:
   - Ensure the new object strictly satisfies `ProjectRecord` / `projectSchema` (`src/lib/admin-schemas.ts`) or `ProjectType[number]` for fallback constants.
   - Ensure all required properties (`slug`/`pathName`, `title`, `thumbnailUrl`/`thumbnail`, `description`, `highlights`/`achieve`, `features`, `documentation`, `techStack`) are populated.
2. **Next.js Image / Remote Pattern Validation**:
   - If using remote ImageKit or external storage URLs, verify that the host domain matches `remotePatterns` in `next.config.ts`.
3. **Dynamic Route Verification**:
   - Verify that `/project-details/[pathname]` dynamically resolves the new `pathName` without runtime errors.
4. **Preservation**:
   - Do NOT modify or delete existing project entries (`Keeper App`, `Tejoflow App`).

## Expected Output
1. The formatted TypeScript object ready to be added to `Projects` in `src/constants/projectconstant.tsx`.
2. Any necessary updates to `next.config.ts` if a new remote domain is introduced.
3. Verification confirmation: `npx tsc --noEmit` and build test.


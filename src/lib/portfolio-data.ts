import "server-only";

import { getDb } from "@/db/client";
import {
  defaultCareers,
  defaultProfile,
  defaultProjects,
  defaultSkillCategories,
} from "@/db/defaults";
import {
  careers,
  profile,
  projects,
  skillCategories,
  type CareerRecord,
  type ProfileRecord,
  type ProjectRecord,
  type SkillCategoryRecord,
} from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

export const PORTFOLIO_TAGS = {
  all: "portfolio",
  profile: "portfolio:profile",
  skills: "portfolio:skills",
  careers: "portfolio:careers",
  projects: "portfolio:projects",
} as const;

const CACHE_REVALIDATE_SECONDS = 60;

const fetchProfileCached = unstable_cache(
  async (): Promise<ProfileRecord | null> => {
    const db = getDb();
    if (!db) throw new Error("DATABASE_URL is not configured");

    const rows = await db
      .select()
      .from(profile)
      .where(eq(profile.id, 1))
      .limit(1);

    return rows[0] ?? null;
  },
  ["portfolio-profile"],
  {
    tags: [PORTFOLIO_TAGS.all, PORTFOLIO_TAGS.profile],
    revalidate: CACHE_REVALIDATE_SECONDS,
  }
);

const fetchSkillCategoriesCached = unstable_cache(
  async (): Promise<SkillCategoryRecord[]> => {
    const db = getDb();
    if (!db) throw new Error("DATABASE_URL is not configured");

    return db
      .select()
      .from(skillCategories)
      .where(eq(skillCategories.isPublished, true))
      .orderBy(asc(skillCategories.sortOrder), asc(skillCategories.id));
  },
  ["portfolio-skill-categories"],
  {
    tags: [PORTFOLIO_TAGS.all, PORTFOLIO_TAGS.skills],
    revalidate: CACHE_REVALIDATE_SECONDS,
  }
);

const fetchCareersCached = unstable_cache(
  async (): Promise<CareerRecord[]> => {
    const db = getDb();
    if (!db) throw new Error("DATABASE_URL is not configured");

    return db
      .select()
      .from(careers)
      .where(eq(careers.isPublished, true))
      .orderBy(asc(careers.sortOrder), asc(careers.id));
  },
  ["portfolio-careers"],
  {
    tags: [PORTFOLIO_TAGS.all, PORTFOLIO_TAGS.careers],
    revalidate: CACHE_REVALIDATE_SECONDS,
  }
);

const fetchProjectsCached = unstable_cache(
  async (): Promise<ProjectRecord[]> => {
    const db = getDb();
    if (!db) throw new Error("DATABASE_URL is not configured");

    return db
      .select()
      .from(projects)
      .where(eq(projects.isPublished, true))
      .orderBy(asc(projects.sortOrder), asc(projects.id));
  },
  ["portfolio-projects"],
  {
    tags: [PORTFOLIO_TAGS.all, PORTFOLIO_TAGS.projects],
    revalidate: CACHE_REVALIDATE_SECONDS,
  }
);

export async function getProfile(): Promise<ProfileRecord> {
  if (!process.env.DATABASE_URL) return defaultProfile;

  try {
    const row = await fetchProfileCached();
    return row ?? defaultProfile;
  } catch {
    return defaultProfile;
  }
}

export async function getPublishedSkillCategories(): Promise<
  SkillCategoryRecord[]
> {
  if (!process.env.DATABASE_URL) return defaultSkillCategories;

  try {
    const rows = await fetchSkillCategoriesCached();
    return rows.length > 0 ? rows : defaultSkillCategories;
  } catch {
    return defaultSkillCategories;
  }
}

export async function getPublishedCareers(): Promise<CareerRecord[]> {
  if (!process.env.DATABASE_URL) return defaultCareers;

  try {
    const rows = await fetchCareersCached();
    return rows.length > 0 ? rows : defaultCareers;
  } catch {
    return defaultCareers;
  }
}

export async function getPublishedCareerBySlug(
  slug: string
): Promise<CareerRecord | null> {
  const list = await getPublishedCareers();
  return list.find((item) => item.slug === slug) ?? null;
}

export async function getPublishedProjects(): Promise<ProjectRecord[]> {
  if (!process.env.DATABASE_URL) return defaultProjects;

  try {
    const rows = await fetchProjectsCached();
    return rows.length > 0 ? rows : defaultProjects;
  } catch {
    return defaultProjects;
  }
}

export async function getPublishedProjectBySlug(
  slug: string
): Promise<ProjectRecord | null> {
  const list = await getPublishedProjects();
  return list.find((item) => item.slug === slug) ?? null;
}

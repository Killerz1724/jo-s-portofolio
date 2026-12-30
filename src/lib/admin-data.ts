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

export async function getAdminProfile(): Promise<{
  data: ProfileRecord;
  dbConnected: boolean;
}> {
  const db = getDb();
  if (!db) {
    return { data: defaultProfile, dbConnected: false };
  }

  try {
    const rows = await db
      .select()
      .from(profile)
      .where(eq(profile.id, 1))
      .limit(1);

    return {
      data: rows[0] ?? defaultProfile,
      dbConnected: true,
    };
  } catch {
    return { data: defaultProfile, dbConnected: false };
  }
}

export async function getAdminSkillCategories(): Promise<{
  data: SkillCategoryRecord[];
  dbConnected: boolean;
}> {
  const db = getDb();
  if (!db) {
    return { data: defaultSkillCategories, dbConnected: false };
  }

  try {
    const rows = await db
      .select()
      .from(skillCategories)
      .orderBy(asc(skillCategories.sortOrder), asc(skillCategories.id));

    return { data: rows, dbConnected: true };
  } catch {
    return { data: defaultSkillCategories, dbConnected: false };
  }
}

export async function getAdminCareers(): Promise<{
  data: CareerRecord[];
  dbConnected: boolean;
}> {
  const db = getDb();
  if (!db) {
    return { data: defaultCareers, dbConnected: false };
  }

  try {
    const rows = await db
      .select()
      .from(careers)
      .orderBy(asc(careers.sortOrder), asc(careers.id));

    return { data: rows, dbConnected: true };
  } catch {
    return { data: defaultCareers, dbConnected: false };
  }
}

export async function getAdminProjects(): Promise<{
  data: ProjectRecord[];
  dbConnected: boolean;
}> {
  const db = getDb();
  if (!db) {
    return { data: defaultProjects, dbConnected: false };
  }

  try {
    const rows = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.sortOrder), asc(projects.id));

    return { data: rows, dbConnected: true };
  } catch {
    return { data: defaultProjects, dbConnected: false };
  }
}

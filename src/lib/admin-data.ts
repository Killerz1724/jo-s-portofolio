import "server-only";

import { formatSafeDbError, getDb } from "@/db/client";
import {
  defaultCareers,
  defaultCvDocuments,
  defaultProfile,
  defaultProjects,
  defaultSkillCategories,
} from "@/db/defaults";
import {
  careers,
  cvDocuments,
  profile,
  projects,
  skillCategories,
  type CareerRecord,
  type CvDocumentRecord,
  type ProfileRecord,
  type ProjectRecord,
  type SkillCategoryRecord,
} from "@/db/schema";
import { asc, desc, eq } from "drizzle-orm";

const MISSING_DB_ENV_ERROR =
  "Missing DATABASE_URL / POSTGRES_URL environment variable for this environment (check Preview vs Production scope in Vercel).";

function extractPgCode(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  if ("code" in error && typeof error.code === "string") return error.code;
  if (
    "cause" in error &&
    error.cause &&
    typeof error.cause === "object" &&
    "code" in error.cause &&
    typeof error.cause.code === "string"
  ) {
    return error.cause.code;
  }
  return null;
}

export async function getAdminProfile(): Promise<{
  data: ProfileRecord;
  dbConnected: boolean;
  dbError?: string;
}> {
  const db = getDb();
  if (!db) {
    return {
      data: defaultProfile,
      dbConnected: false,
      dbError: MISSING_DB_ENV_ERROR,
    };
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
  } catch (error) {
    const safeReason = formatSafeDbError(error);
    console.error("[admin-data:profile]", safeReason);
    return { data: defaultProfile, dbConnected: false, dbError: safeReason };
  }
}

export async function getAdminSkillCategories(): Promise<{
  data: SkillCategoryRecord[];
  dbConnected: boolean;
  dbError?: string;
}> {
  const db = getDb();
  if (!db) {
    return {
      data: defaultSkillCategories,
      dbConnected: false,
      dbError: MISSING_DB_ENV_ERROR,
    };
  }

  try {
    const rows = await db
      .select()
      .from(skillCategories)
      .orderBy(asc(skillCategories.sortOrder), asc(skillCategories.id));

    return { data: rows, dbConnected: true };
  } catch (error) {
    const safeReason = formatSafeDbError(error);
    console.error("[admin-data:skills]", safeReason);
    return {
      data: defaultSkillCategories,
      dbConnected: false,
      dbError: safeReason,
    };
  }
}

export async function getAdminCareers(): Promise<{
  data: CareerRecord[];
  dbConnected: boolean;
  dbError?: string;
}> {
  const db = getDb();
  if (!db) {
    return {
      data: defaultCareers,
      dbConnected: false,
      dbError: MISSING_DB_ENV_ERROR,
    };
  }

  try {
    const rows = await db
      .select()
      .from(careers)
      .orderBy(asc(careers.sortOrder), asc(careers.id));

    return { data: rows, dbConnected: true };
  } catch (error) {
    const safeReason = formatSafeDbError(error);
    console.error("[admin-data:careers]", safeReason);
    return { data: defaultCareers, dbConnected: false, dbError: safeReason };
  }
}

export async function getAdminProjects(): Promise<{
  data: ProjectRecord[];
  dbConnected: boolean;
  dbError?: string;
}> {
  const db = getDb();
  if (!db) {
    return {
      data: defaultProjects,
      dbConnected: false,
      dbError: MISSING_DB_ENV_ERROR,
    };
  }

  try {
    const rows = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.sortOrder), asc(projects.id));

    return { data: rows, dbConnected: true };
  } catch (error) {
    const safeReason = formatSafeDbError(error);
    console.error("[admin-data:projects]", safeReason);
    return { data: defaultProjects, dbConnected: false, dbError: safeReason };
  }
}

export async function getAdminCvDocuments(): Promise<{
  data: CvDocumentRecord[];
  dbConnected: boolean;
  tableMissing?: boolean;
  dbError?: string;
}> {
  const db = getDb();
  if (!db) {
    return {
      data: defaultCvDocuments,
      dbConnected: false,
      dbError: MISSING_DB_ENV_ERROR,
    };
  }

  try {
    const rows = await db
      .select()
      .from(cvDocuments)
      .orderBy(desc(cvDocuments.updatedAt), asc(cvDocuments.id));

    return {
      data: rows.length > 0 ? rows : defaultCvDocuments,
      dbConnected: true,
    };
  } catch (error) {
    const isMissingTable = extractPgCode(error) === "42P01";
    const safeReason = formatSafeDbError(error);
    console.error("[admin-data:cv-documents]", safeReason);
    return {
      data: defaultCvDocuments,
      dbConnected: false,
      tableMissing: isMissingTable,
      dbError: safeReason,
    };
  }
}

"use server";

import { getDb } from "@/db/client";
import {
  defaultCareers,
  defaultProfile,
  defaultProjects,
  defaultSkillCategories,
} from "@/db/defaults";
import { careers, profile, projects, skillCategories } from "@/db/schema";
import {
  careerInputSchema,
  idSchema,
  profileInputSchema,
  projectInputSchema,
  skillCategoryInputSchema,
  toggleProjectLiveSchema,
  togglePublishSchema,
  type CareerInput,
  type ProfileInput,
  type ProjectInput,
  type SkillCategoryInput,
} from "@/lib/admin-schemas";
import {
  clearAdminSessionCookie,
  requireAdminAction,
  UnauthorizedError,
} from "@/lib/auth";
import { PORTFOLIO_TAGS } from "@/lib/portfolio-data";
import { eq } from "drizzle-orm";
import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

export async function logoutAction() {
  await clearAdminSessionCookie();
  redirect("/login");
}

function revalidatePortfolio(entityTag: string, extraPaths: string[] = []) {
  revalidateTag(PORTFOLIO_TAGS.all, { expire: 0 });
  revalidateTag(entityTag, { expire: 0 });
  revalidatePath("/dashboard");
  revalidatePath("/admin", "layout");
  for (const path of extraPaths) {
    revalidatePath(path, "page");
  }
}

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

function formatDbError(error: unknown, fallback: string): string {
  if (error instanceof UnauthorizedError) {
    return error.message;
  }
  if (extractPgCode(error) === "23505") {
    return "A record with this slug already exists. Choose a unique slug.";
  }
  return fallback;
}

function formatValidationError(
  issues: { path: PropertyKey[]; message: string }[]
): string {
  const first = issues[0];
  if (!first) return "Validation failed. Please check your inputs.";
  const path = first.path.length > 0 ? `${first.path.join(".")}: ` : "";
  return `${path}${first.message}`;
}

export async function seedDefaultsAction(): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const db = getDb();
    if (!db) {
      return {
        ok: false,
        error: "DATABASE_URL is not configured. Start PostgreSQL first.",
      };
    }

    const insertedProfile = await db
      .insert(profile)
      .values({
        id: defaultProfile.id,
        greeting: defaultProfile.greeting,
        fullName: defaultProfile.fullName,
        roleSubtitle: defaultProfile.roleSubtitle,
        bio: defaultProfile.bio,
        photoUrl: defaultProfile.photoUrl,
        cvUrl: defaultProfile.cvUrl,
        proofChips: defaultProfile.proofChips,
        linkedinUrl: defaultProfile.linkedinUrl,
        githubUrl: defaultProfile.githubUrl,
        email: defaultProfile.email,
        whatsappUrl: defaultProfile.whatsappUrl,
      })
      .onConflictDoNothing({ target: profile.id })
      .returning({ id: profile.id });

    const insertedSkills = await db
      .insert(skillCategories)
      .values(
        defaultSkillCategories.map(({ id: _id, updatedAt: _u, ...rest }) => rest)
      )
      .onConflictDoNothing({ target: skillCategories.slug })
      .returning({ slug: skillCategories.slug });

    const insertedCareers = await db
      .insert(careers)
      .values(
        defaultCareers.map(
          ({ id: _id, createdAt: _c, updatedAt: _u, ...rest }) => rest
        )
      )
      .onConflictDoNothing({ target: careers.slug })
      .returning({ slug: careers.slug });

    const insertedProjects = await db
      .insert(projects)
      .values(
        defaultProjects.map(
          ({ id: _id, createdAt: _c, updatedAt: _u, ...rest }) => rest
        )
      )
      .onConflictDoNothing({ target: projects.slug })
      .returning({ slug: projects.slug });

    revalidateTag(PORTFOLIO_TAGS.all, { expire: 0 });
    revalidateTag(PORTFOLIO_TAGS.profile, { expire: 0 });
    revalidateTag(PORTFOLIO_TAGS.skills, { expire: 0 });
    revalidateTag(PORTFOLIO_TAGS.careers, { expire: 0 });
    revalidateTag(PORTFOLIO_TAGS.projects, { expire: 0 });
    revalidatePath("/dashboard");
    revalidatePath("/career-details/[pathname]", "page");
    revalidatePath("/project-details/[pathname]", "page");
    revalidatePath("/admin", "layout");

    return {
      ok: true,
      message: `Seed complete: profile +${insertedProfile.length}, skills +${insertedSkills.length}, careers +${insertedCareers.length}, projects +${insertedProjects.length}.`,
    };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to seed default records."),
    };
  }
}

export async function saveProfileAction(
  input: ProfileInput
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = profileInputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    const now = new Date();
    const payload = parsed.data;

    await db
      .insert(profile)
      .values({ id: 1, ...payload, updatedAt: now })
      .onConflictDoUpdate({
        target: profile.id,
        set: { ...payload, updatedAt: now },
      });

    revalidatePortfolio(PORTFOLIO_TAGS.profile);
    return { ok: true, message: "Profile updated and live cache refreshed." };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to save profile."),
    };
  }
}

export async function saveSkillCategoryAction(
  input: SkillCategoryInput
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = skillCategoryInputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    const { id, ...fields } = parsed.data;
    const now = new Date();

    if (id) {
      const updated = await db
        .update(skillCategories)
        .set({ ...fields, updatedAt: now })
        .where(eq(skillCategories.id, id))
        .returning({ id: skillCategories.id });

      if (updated.length === 0) {
        return { ok: false, error: "Skill category not found." };
      }
    } else {
      await db.insert(skillCategories).values({ ...fields, updatedAt: now });
    }

    revalidatePortfolio(PORTFOLIO_TAGS.skills);
    return {
      ok: true,
      message: id
        ? "Skill category updated."
        : "New skill category created.",
    };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to save skill category."),
    };
  }
}

export async function deleteSkillCategoryAction(
  id: number
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = idSchema.safeParse(id);
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    await db.delete(skillCategories).where(eq(skillCategories.id, parsed.data));
    revalidatePortfolio(PORTFOLIO_TAGS.skills);
    return { ok: true, message: "Skill category deleted." };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to delete skill category."),
    };
  }
}

export async function toggleSkillCategoryPublishAction(
  id: number,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = togglePublishSchema.safeParse({ id, isPublished });
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    await db
      .update(skillCategories)
      .set({ isPublished: parsed.data.isPublished, updatedAt: new Date() })
      .where(eq(skillCategories.id, parsed.data.id));

    revalidatePortfolio(PORTFOLIO_TAGS.skills);
    return {
      ok: true,
      message: parsed.data.isPublished
        ? "Category published."
        : "Category moved to draft.",
    };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to update publish status."),
    };
  }
}

export async function saveCareerAction(
  input: CareerInput
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = careerInputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    const { id, ...fields } = parsed.data;
    const now = new Date();

    if (id) {
      const updated = await db
        .update(careers)
        .set({ ...fields, updatedAt: now })
        .where(eq(careers.id, id))
        .returning({ id: careers.id });

      if (updated.length === 0) {
        return { ok: false, error: "Career entry not found." };
      }
    } else {
      await db
        .insert(careers)
        .values({ ...fields, createdAt: now, updatedAt: now });
    }

    revalidatePortfolio(PORTFOLIO_TAGS.careers, ["/career-details/[pathname]"]);
    return {
      ok: true,
      message: id ? "Career entry updated." : "New career entry created.",
    };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to save career entry."),
    };
  }
}

export async function deleteCareerAction(id: number): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = idSchema.safeParse(id);
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    await db.delete(careers).where(eq(careers.id, parsed.data));
    revalidatePortfolio(PORTFOLIO_TAGS.careers, ["/career-details/[pathname]"]);
    return { ok: true, message: "Career entry deleted." };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to delete career entry."),
    };
  }
}

export async function toggleCareerPublishAction(
  id: number,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = togglePublishSchema.safeParse({ id, isPublished });
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    await db
      .update(careers)
      .set({ isPublished: parsed.data.isPublished, updatedAt: new Date() })
      .where(eq(careers.id, parsed.data.id));

    revalidatePortfolio(PORTFOLIO_TAGS.careers, ["/career-details/[pathname]"]);
    return {
      ok: true,
      message: parsed.data.isPublished
        ? "Career published."
        : "Career moved to draft.",
    };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to update publish status."),
    };
  }
}

export async function saveProjectAction(
  input: ProjectInput
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = projectInputSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    const { id, ...fields } = parsed.data;
    const now = new Date();

    if (id) {
      const updated = await db
        .update(projects)
        .set({ ...fields, updatedAt: now })
        .where(eq(projects.id, id))
        .returning({ id: projects.id });

      if (updated.length === 0) {
        return { ok: false, error: "Project not found." };
      }
    } else {
      await db
        .insert(projects)
        .values({ ...fields, createdAt: now, updatedAt: now });
    }

    revalidatePortfolio(PORTFOLIO_TAGS.projects, [
      "/project-details/[pathname]",
    ]);
    return {
      ok: true,
      message: id ? "Project updated." : "New project created.",
    };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to save project."),
    };
  }
}

export async function deleteProjectAction(id: number): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = idSchema.safeParse(id);
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    await db.delete(projects).where(eq(projects.id, parsed.data));
    revalidatePortfolio(PORTFOLIO_TAGS.projects, [
      "/project-details/[pathname]",
    ]);
    return { ok: true, message: "Project deleted." };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to delete project."),
    };
  }
}

export async function toggleProjectPublishAction(
  id: number,
  isPublished: boolean
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = togglePublishSchema.safeParse({ id, isPublished });
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    await db
      .update(projects)
      .set({ isPublished: parsed.data.isPublished, updatedAt: new Date() })
      .where(eq(projects.id, parsed.data.id));

    revalidatePortfolio(PORTFOLIO_TAGS.projects, [
      "/project-details/[pathname]",
    ]);
    return {
      ok: true,
      message: parsed.data.isPublished
        ? "Project published."
        : "Project moved to draft.",
    };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to update publish status."),
    };
  }
}

export async function toggleProjectLiveAction(
  id: number,
  isLiveAvailable: boolean
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = toggleProjectLiveSchema.safeParse({ id, isLiveAvailable });
    if (!parsed.success) {
      return { ok: false, error: formatValidationError(parsed.error.issues) };
    }

    const db = getDb();
    if (!db) {
      return { ok: false, error: "Database is not connected." };
    }

    await db
      .update(projects)
      .set({ isLiveAvailable: parsed.data.isLiveAvailable, updatedAt: new Date() })
      .where(eq(projects.id, parsed.data.id));

    revalidatePortfolio(PORTFOLIO_TAGS.projects, [
      "/project-details/[pathname]",
    ]);
    return {
      ok: true,
      message: parsed.data.isLiveAvailable
        ? "Live demo marked as online."
        : "Live demo marked as out of service.",
    };
  } catch (error) {
    return {
      ok: false,
      error: formatDbError(error, "Failed to update live demo status."),
    };
  }
}

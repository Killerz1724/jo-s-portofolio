import { getDb, getPool } from "./client";
import {
  defaultCareers,
  defaultCvDocuments,
  defaultProfile,
  defaultProjects,
  defaultSkillCategories,
} from "./defaults";
import { loadEnv } from "./load-env";
import {
  careers,
  cvDocuments,
  profile,
  projects,
  skillCategories,
} from "./schema";

async function seed() {
  loadEnv();

  const db = getDb();
  const pool = getPool();
  if (!db || !pool) {
    console.error(
      "DATABASE_URL is not set. Add it to .env (see .env.example) before running db:seed."
    );
    process.exit(1);
  }

  try {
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

    const insertedCvs = await db
      .insert(cvDocuments)
      .values(
        defaultCvDocuments.map(
          ({ id: _id, createdAt: _c, updatedAt: _u, ...rest }) => rest
        )
      )
      .onConflictDoNothing({ target: cvDocuments.slug })
      .returning({ slug: cvDocuments.slug });

    console.log("Seed complete:");
    console.log(`  profile: ${insertedProfile.length} inserted (skipped existing)`);
    console.log(
      `  skill_categories: ${insertedSkills.length}/${defaultSkillCategories.length} inserted`
    );
    console.log(
      `  careers: ${insertedCareers.length}/${defaultCareers.length} inserted`
    );
    console.log(
      `  projects: ${insertedProjects.length}/${defaultProjects.length} inserted`
    );
    console.log(
      `  cv_documents: ${insertedCvs.length}/${defaultCvDocuments.length} inserted`
    );
  } finally {
    await pool.end();
  }
}

seed().catch((error) => {
  console.error("Failed to seed database:", error);
  process.exit(1);
});

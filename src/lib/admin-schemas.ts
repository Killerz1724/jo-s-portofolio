import { z } from "zod";

export const TAG_COLORS = [
  "darkBlue",
  "lightBlue",
  "red",
  "green",
  "purple",
  "orange",
] as const;

export const SKILL_ICON_CATEGORY_KEYS = [
  "code",
  "database",
  "brain",
  "wrench",
] as const;

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(80, "Slug must be 80 characters or fewer.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and hyphens only (e.g. my-project)."
  );

export const safeUrlOrPathSchema = z
  .string()
  .trim()
  .min(1, "URL or path is required.")
  .refine(
    (value) =>
      value.startsWith("https://") ||
      value.startsWith("http://") ||
      (value.startsWith("/") && !value.startsWith("//")) ||
      value.startsWith("asset:"),
    "Must start with https://, http://, /, or asset:"
  );

const optionalSafeUrlOrPathSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((value) => (value ? value : null))
  .refine(
    (value) =>
      value === null ||
      value.startsWith("https://") ||
      value.startsWith("http://") ||
      (value.startsWith("/") && !value.startsWith("//")) ||
      value.startsWith("asset:"),
    "Must start with https://, http://, /, or asset:"
  );

export const tagColorSchema = z.enum(TAG_COLORS);

export const skillTagSchema = z.object({
  text: z.string().trim().min(1, "Tag text is required.").max(40),
  color: tagColorSchema,
});

export const proofChipSchema = z.object({
  label: z.string().trim().min(1, "Chip label is required.").max(60),
  iconKey: z.enum(["check"]).nullable().optional(),
});

export const profileInputSchema = z.object({
  greeting: z.string().trim().min(1, "Greeting is required.").max(80),
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  roleSubtitle: z.string().trim().min(2, "Role subtitle is required.").max(160),
  bio: z.string().trim().min(10, "Bio must be at least 10 characters.").max(1000),
  photoUrl: safeUrlOrPathSchema,
  cvUrl: safeUrlOrPathSchema,
  proofChips: z.array(proofChipSchema).max(6),
  linkedinUrl: safeUrlOrPathSchema,
  githubUrl: safeUrlOrPathSchema,
  email: z.string().trim().email("Enter a valid email address."),
  whatsappUrl: safeUrlOrPathSchema,
});

export type ProfileInput = z.input<typeof profileInputSchema>;

export const skillEntrySchema = z.object({
  name: z.string().trim().min(1, "Skill name is required.").max(60),
  iconUrl: optionalSafeUrlOrPathSchema,
  isPrimary: z.boolean(),
});

export const skillCategoryInputSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: slugSchema,
  title: z.string().trim().min(2, "Category title is required.").max(80),
  subtitle: z.string().trim().min(2, "Subtitle is required.").max(200),
  iconKey: z.enum(SKILL_ICON_CATEGORY_KEYS),
  skills: z.array(skillEntrySchema).min(1, "Add at least one skill."),
  sortOrder: z.number().int().min(0).max(9999),
  isPublished: z.boolean(),
});

export type SkillCategoryInput = z.input<typeof skillCategoryInputSchema>;

export const careerAdditionalSectionSchema = z.object({
  titleSection: z.string().trim().min(1, "Section title is required.").max(100),
  content: z
    .array(z.string().trim().min(1, "Bullet cannot be empty."))
    .min(1, "Add at least one bullet."),
});

export const careerDocumentationSchema = z.object({
  caption: z.string().trim().min(1, "Caption is required.").max(120),
  link: safeUrlOrPathSchema,
  type: z.enum(["image", "pdf"]).optional(),
});

export const careerRelatedLinkSchema = z.object({
  caption: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
  link: safeUrlOrPathSchema,
  embededLink: z.boolean().optional(),
});

export const careerInputSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: slugSchema,
  title: z.string().trim().min(2, "Title is required.").max(140),
  position: z.string().trim().min(2, "Position is required.").max(100),
  logoUrl: optionalSafeUrlOrPathSchema,
  logoAlt: z.string().trim().min(1, "Logo alt text is required.").max(120),
  startDate: z.string().trim().min(3, "Start date is required.").max(40),
  endDate: z.string().trim().min(3, "End date is required.").max(40),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2000),
  achievements: z.array(z.string().trim().min(1, "Achievement cannot be empty.")),
  additionalSections: z.array(careerAdditionalSectionSchema),
  tags: z.array(skillTagSchema),
  documentations: z.array(careerDocumentationSchema),
  relatedLinks: z.array(careerRelatedLinkSchema),
  sortOrder: z.number().int().min(0).max(9999),
  isPublished: z.boolean(),
});

export type CareerInput = z.input<typeof careerInputSchema>;

export const projectDocumentationSchema = z.object({
  caption: z.string().trim().min(1, "Caption is required.").max(120),
  src: safeUrlOrPathSchema,
  type: z.enum(["image", "video"]),
});

export const projectRelatedLinkSchema = z.object({
  caption: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
  link: safeUrlOrPathSchema,
});

export const projectInputSchema = z.object({
  id: z.number().int().positive().optional(),
  slug: slugSchema,
  title: z.string().trim().min(2, "Title is required.").max(120),
  thumbnailUrl: safeUrlOrPathSchema,
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2000),
  techStack: z.array(skillTagSchema),
  highlights: z.array(z.string().trim().min(1, "Highlight cannot be empty.")),
  features: z.array(z.string().trim().min(1, "Feature cannot be empty.")),
  documentation: z.array(projectDocumentationSchema),
  relatedLinks: z.array(projectRelatedLinkSchema),
  liveLink: optionalSafeUrlOrPathSchema,
  isLiveAvailable: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  isPublished: z.boolean(),
});

export type ProjectInput = z.input<typeof projectInputSchema>;

export const idSchema = z.number().int().positive("Invalid record ID.");

export const togglePublishSchema = z.object({
  id: idSchema,
  isPublished: z.boolean(),
});

export const toggleProjectLiveSchema = z.object({
  id: idSchema,
  isLiveAvailable: z.boolean(),
});

export const cvBulletItemSchema = z.object({
  id: z.string().trim().min(1).max(120),
  text: z.string().max(1000),
  included: z.boolean(),
});

export const cvHeaderDataSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required.").max(120),
  phone: z.string().max(60),
  email: z.string().max(160),
  linkedinDisplay: z.string().max(200),
  linkedinUrl: z.string().max(300),
  githubUrl: z.string().max(300),
  websiteUrl: z.string().max(300),
  location: z.string().max(180),
  summary: z.string().max(2000),
});

export const cvEducationEntrySchema = z.object({
  id: z.string().trim().min(1).max(120),
  institution: z.string().max(200),
  location: z.string().max(120),
  degree: z.string().max(200),
  dateRange: z.string().max(80),
  bullets: z.array(cvBulletItemSchema).max(30),
  included: z.boolean(),
});

export const cvWorkEntrySchema = z.object({
  id: z.string().trim().min(1).max(120),
  sourceCareerSlug: z.string().max(120).nullable().optional(),
  organization: z.string().max(200),
  location: z.string().max(120),
  role: z.string().max(160),
  dateRange: z.string().max(80),
  description: z.string().max(2000),
  bullets: z.array(cvBulletItemSchema).max(30),
  included: z.boolean(),
});

export const cvFeaturedProjectEntrySchema = z.object({
  id: z.string().trim().min(1).max(120),
  sourceProjectSlug: z.string().max(120).nullable().optional(),
  title: z.string().max(200),
  subtitle: z.string().max(160),
  dateRange: z.string().max(80),
  description: z.string().max(2000),
  bullets: z.array(cvBulletItemSchema).max(30),
  included: z.boolean(),
});

export const cvCompactProjectEntrySchema = z.object({
  id: z.string().trim().min(1).max(120),
  sourceProjectSlug: z.string().max(120).nullable().optional(),
  title: z.string().max(160),
  url: z.string().max(300),
  included: z.boolean(),
});

export const cvOrgEntrySchema = z.object({
  id: z.string().trim().min(1).max(120),
  organization: z.string().max(200),
  location: z.string().max(120),
  role: z.string().max(160),
  dateRange: z.string().max(80),
  description: z.string().max(2000),
  bullets: z.array(cvBulletItemSchema).max(30),
  included: z.boolean(),
});

export const cvCertificationEntrySchema = z.object({
  id: z.string().trim().min(1).max(120),
  title: z.string().max(200),
  issuer: z.string().max(160),
  year: z.string().max(20),
  included: z.boolean(),
});

export const cvCustomOtherRowSchema = z.object({
  id: z.string().trim().min(1).max(120),
  label: z.string().max(80),
  content: z.string().max(1500),
  included: z.boolean(),
});

export const cvSectionVisibilitySchema = z.object({
  education: z.boolean(),
  work: z.boolean(),
  projects: z.boolean(),
  organisation: z.boolean(),
  skillsAndOther: z.boolean(),
});

export const cvDocumentDataSchema = z.object({
  header: cvHeaderDataSchema,
  sectionVisibility: cvSectionVisibilitySchema,
  education: z.array(cvEducationEntrySchema).max(20),
  workExperiences: z.array(cvWorkEntrySchema).max(30),
  featuredProjects: z.array(cvFeaturedProjectEntrySchema).max(20),
  compactProjects: z.array(cvCompactProjectEntrySchema).max(30),
  organisations: z.array(cvOrgEntrySchema).max(20),
  hardSkills: z.array(z.string().max(80)).max(120),
  certifications: z.array(cvCertificationEntrySchema).max(40),
  customOtherRows: z.array(cvCustomOtherRowSchema).max(20),
});

export const cvDocumentInputSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z
    .string()
    .trim()
    .min(1, "CV version name is required.")
    .max(100, "CV version name must be 100 characters or fewer."),
  slug: z.string().trim().max(80).optional(),
  fileName: z
    .string()
    .trim()
    .min(1, "PDF filename is required.")
    .max(100, "PDF filename must be 100 characters or fewer."),
  data: cvDocumentDataSchema,
});

export type CvDocumentInput = z.input<typeof cvDocumentInputSchema>;

export const publishCvToProfileSchema = z.object({
  cvId: z.number().int().positive().optional(),
  cvUrl: safeUrlOrPathSchema,
});

export type PublishCvToProfileInput = z.input<typeof publishCvToProfileSchema>;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

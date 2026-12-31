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

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

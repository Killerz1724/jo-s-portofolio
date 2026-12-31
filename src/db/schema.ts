import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type TagColor =
  | "darkBlue"
  | "red"
  | "green"
  | "purple"
  | "orange"
  | "lightBlue";

export type SkillTagItem = {
  text: string;
  color: TagColor;
};

export type ProofChipItem = {
  label: string;
  iconKey?: "check" | null;
};

export type SkillIconCategoryKey = "code" | "database" | "brain" | "wrench";

export type SkillEntry = {
  name: string;
  iconUrl?: string | null;
  isPrimary: boolean;
};

export type CareerAdditionalSection = {
  titleSection: string;
  content: string[];
};

export type CareerDocumentationType = "image" | "pdf";

export type CareerDocumentation = {
  caption: string;
  link: string;
  type?: CareerDocumentationType;
};

export type CareerRelatedLink = {
  caption?: string;
  link: string;
  embededLink?: boolean;
};

export type ProjectDocumentation = {
  caption: string;
  src: string;
  type: "video" | "image";
};

export type ProjectRelatedLink = {
  caption?: string;
  link: string;
};

export const profile = pgTable("profile", {
  id: integer("id").primaryKey().default(1),
  greeting: text("greeting").notNull(),
  fullName: text("full_name").notNull(),
  roleSubtitle: text("role_subtitle").notNull(),
  bio: text("bio").notNull(),
  photoUrl: text("photo_url").notNull(),
  cvUrl: text("cv_url").notNull(),
  proofChips: jsonb("proof_chips").$type<ProofChipItem[]>().notNull().default([]),
  linkedinUrl: text("linkedin_url").notNull(),
  githubUrl: text("github_url").notNull(),
  email: text("email").notNull(),
  whatsappUrl: text("whatsapp_url").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const skillCategories = pgTable("skill_categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  iconKey: text("icon_key").$type<SkillIconCategoryKey>().notNull(),
  skills: jsonb("skills").$type<SkillEntry[]>().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const careers = pgTable("careers", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  position: text("position").notNull(),
  logoUrl: text("logo_url"),
  logoAlt: text("logo_alt").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  description: text("description").notNull(),
  achievements: jsonb("achievements").$type<string[]>().notNull().default([]),
  additionalSections: jsonb("additional_sections")
    .$type<CareerAdditionalSection[]>()
    .notNull()
    .default([]),
  tags: jsonb("tags").$type<SkillTagItem[]>().notNull().default([]),
  documentations: jsonb("documentations")
    .$type<CareerDocumentation[]>()
    .notNull()
    .default([]),
  relatedLinks: jsonb("related_links")
    .$type<CareerRelatedLink[]>()
    .notNull()
    .default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  thumbnailUrl: text("thumbnail_url").notNull(),
  description: text("description").notNull(),
  techStack: jsonb("tech_stack").$type<SkillTagItem[]>().notNull().default([]),
  highlights: jsonb("highlights").$type<string[]>().notNull().default([]),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  documentation: jsonb("documentation")
    .$type<ProjectDocumentation[]>()
    .notNull()
    .default([]),
  relatedLinks: jsonb("related_links")
    .$type<ProjectRelatedLink[]>()
    .notNull()
    .default([]),
  liveLink: text("live_link"),
  isLiveAvailable: boolean("is_live_available").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type ProfileRecord = typeof profile.$inferSelect;
export type NewProfileRecord = typeof profile.$inferInsert;

export type SkillCategoryRecord = typeof skillCategories.$inferSelect;
export type NewSkillCategoryRecord = typeof skillCategories.$inferInsert;

export type CareerRecord = typeof careers.$inferSelect;
export type NewCareerRecord = typeof careers.$inferInsert;

export type ProjectRecord = typeof projects.$inferSelect;
export type NewProjectRecord = typeof projects.$inferInsert;

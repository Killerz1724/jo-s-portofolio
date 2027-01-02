import type {
  CareerRecord,
  CvBulletItem,
  CvCompactProjectEntry,
  CvDocumentData,
  CvFeaturedProjectEntry,
  CvWorkEntry,
  ProfileRecord,
  ProjectRecord,
  SkillCategoryRecord,
} from "@/db/schema";

const MONTH_ABBR: Record<string, string> = {
  january: "Jan",
  february: "Feb",
  march: "Mar",
  april: "Apr",
  may: "May",
  june: "Jun",
  july: "July",
  august: "Aug",
  september: "Sep",
  october: "Oct",
  november: "Nov",
  december: "Dec",
};

export function createClientId(prefix: string): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return `${prefix}-${globalThis.crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export function sanitizePdfFileName(raw: string): string {
  const withoutExt = raw.trim().replace(/\.pdf$/i, "");
  const cleaned = withoutExt
    .replace(/[^a-zA-Z0-9._\-\s]+/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^[_.-]+|[_.-]+$/g, "")
    .slice(0, 80);

  return cleaned || "CV_Tejo_Rifqi_Hananto";
}

export function formatPdfDownloadName(raw: string): string {
  return `${sanitizePdfFileName(raw)}.pdf`;
}

function abbreviateDateToken(token: string): string {
  const trimmed = token.trim();
  if (!trimmed) return "";
  if (trimmed.toLowerCase() === "present") return "Present";

  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    const abbr = MONTH_ABBR[parts[0].toLowerCase()];
    if (abbr) {
      return `${abbr} ${parts.slice(1).join(" ")}`;
    }
  }
  return trimmed;
}

export function formatShortDateRange(
  startDate: string,
  endDate: string
): string {
  const start = abbreviateDateToken(startDate);
  const end = abbreviateDateToken(endDate);
  if (start && end) return `${start} - ${end}`;
  return start || end || "";
}

export function extractPhoneFromWhatsapp(whatsappUrl: string): string {
  const match = /wa\.me\/(\d+)/i.exec(whatsappUrl.trim());
  if (!match) return "";
  const digits = match[1];
  if (digits.startsWith("62") && digits.length > 5) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

export function stripUrlProtocol(url: string): string {
  return url
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .replace(/\/+$/, "");
}

export function ensureAbsoluteUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  if (trimmed.startsWith("/linkedin")) {
    return "https://www.linkedin.com/in/tejo-rifqi-hananto-56760620a";
  }
  if (trimmed.startsWith("/")) {
    return `https://tejofolio.xyz${trimmed}`;
  }
  return `https://${trimmed}`;
}

export function makeBullets(
  texts: string[],
  prefix: string
): CvBulletItem[] {
  return texts
    .map((t) => t.trim())
    .filter(Boolean)
    .map((text, index) => ({
      id: createClientId(`${prefix}-${index}`),
      text,
      included: true,
    }));
}

export function careerToCvWorkEntry(
  career: CareerRecord,
  existing?: CvWorkEntry
): CvWorkEntry {
  return {
    id: existing?.id ?? createClientId(`work-${career.slug}`),
    sourceCareerSlug: career.slug,
    organization: existing?.organization?.trim()
      ? existing.organization
      : career.title,
    location: existing?.location ?? "",
    role: career.position,
    dateRange: formatShortDateRange(career.startDate, career.endDate),
    description: career.description,
    bullets: makeBullets(career.achievements, `work-${career.slug}`),
    included: existing?.included ?? true,
  };
}

export function projectToCvFeaturedEntry(
  project: ProjectRecord,
  existing?: CvFeaturedProjectEntry
): CvFeaturedProjectEntry {
  return {
    id: existing?.id ?? createClientId(`proj-${project.slug}`),
    sourceProjectSlug: project.slug,
    title: project.title,
    subtitle: existing?.subtitle ?? "",
    dateRange: existing?.dateRange ?? "",
    description: project.description,
    bullets: makeBullets(project.highlights, `proj-${project.slug}`),
    included: existing?.included ?? true,
  };
}

export function pickProjectUrl(project: ProjectRecord): string {
  const githubLink = project.relatedLinks.find((link) =>
    /github\.com/i.test(link.link)
  );
  if (githubLink?.link) {
    return stripUrlProtocol(githubLink.link);
  }
  if (project.relatedLinks[0]?.link) {
    return stripUrlProtocol(project.relatedLinks[0].link);
  }
  if (project.liveLink?.trim()) {
    return stripUrlProtocol(project.liveLink);
  }
  return "";
}

export function projectToCvCompactEntry(
  project: ProjectRecord,
  existing?: CvCompactProjectEntry
): CvCompactProjectEntry {
  return {
    id: existing?.id ?? createClientId(`cproj-${project.slug}`),
    sourceProjectSlug: project.slug,
    title: existing?.title?.trim() ? existing.title : project.title,
    url: pickProjectUrl(project) || existing?.url || "",
    included: existing?.included ?? true,
  };
}

export function moveArrayItem<T>(
  items: T[],
  fromIndex: number,
  toIndex: number
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items;
  }
  const next = items.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function buildFreshCvFromPortfolio(
  profile: ProfileRecord,
  skillCategories: SkillCategoryRecord[],
  careers: CareerRecord[],
  projects: ProjectRecord[]
): CvDocumentData {
  const resolvedLinkedin = ensureAbsoluteUrl(profile.linkedinUrl);
  const primarySkills = skillCategories
    .filter((category) => category.isPublished)
    .flatMap((category) =>
      category.skills.filter((skill) => skill.isPrimary).map((s) => s.name)
    );

  const uniqueSkills = Array.from(new Set(primarySkills));
  const publishedCareers = careers.filter((c) => c.isPublished);
  const publishedProjects = projects.filter((p) => p.isPublished);

  return {
    header: {
      fullName: profile.fullName,
      phone: extractPhoneFromWhatsapp(profile.whatsappUrl),
      email: profile.email,
      linkedinDisplay: stripUrlProtocol(resolvedLinkedin),
      linkedinUrl: resolvedLinkedin,
      githubUrl: ensureAbsoluteUrl(profile.githubUrl),
      websiteUrl: "https://tejofolio.xyz",
      location: "",
      summary: profile.bio,
    },
    sectionVisibility: {
      education: true,
      work: true,
      projects: true,
      organisation: false,
      skillsAndOther: true,
    },
    education: [],
    workExperiences: publishedCareers.map((career) => careerToCvWorkEntry(career)),
    featuredProjects: publishedProjects
      .slice(0, 1)
      .map((project) => projectToCvFeaturedEntry(project)),
    compactProjects: publishedProjects
      .slice(1)
      .map((project) => projectToCvCompactEntry(project)),
    organisations: [],
    hardSkills: uniqueSkills,
    certifications: [],
    customOtherRows: [],
  };
}

export function buildCompactProjectsLine(
  compactProjects: CvCompactProjectEntry[]
): string {
  return compactProjects
    .filter((p) => p.included && p.title.trim())
    .map((p) => {
      const cleanUrl = p.url.trim();
      return cleanUrl ? `"${p.title.trim()}" - ${cleanUrl}` : `"${p.title.trim()}"`;
    })
    .join(", ");
}

export function buildCertificationsLine(
  certifications: { title: string; issuer: string; year: string; included: boolean }[]
): string {
  return certifications
    .filter((c) => c.included && c.title.trim())
    .map((c) => {
      const title = c.title.trim();
      const issuer = c.issuer.trim();
      const year = c.year.trim();
      if (issuer && year) return `${title} - ${issuer}(${year})`;
      if (issuer) return `${title} - ${issuer}`;
      if (year) return `${title} (${year})`;
      return title;
    })
    .join(", ");
}

export function cloneCvData(data: CvDocumentData): CvDocumentData {
  return JSON.parse(JSON.stringify(data)) as CvDocumentData;
}

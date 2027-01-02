import DbOfflineBanner from "@/components/admin/DbOfflineBanner";
import MediaUploadTester from "@/components/admin/MediaUploadTester";
import SeedDefaultsButton from "@/components/admin/SeedDefaultsButton";
import {
  getAdminCareers,
  getAdminCvDocuments,
  getAdminProfile,
  getAdminProjects,
  getAdminSkillCategories,
} from "@/lib/admin-data";
import { isAuthConfigured, requireAdminPage } from "@/lib/auth";
import { isImageKitConfigured } from "@/lib/imagekit";
import {
  mdiAlertCircleOutline,
  mdiArrowRight,
  mdiCheckCircleOutline,
  mdiDatabaseCheck,
  mdiImageOutline,
  mdiShieldLock,
} from "@mdi/js";
import Icon from "@mdi/react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdminPage("/admin");

  const [profileRes, skillsRes, careersRes, projectsRes, cvsRes] =
    await Promise.all([
      getAdminProfile(),
      getAdminSkillCategories(),
      getAdminCareers(),
      getAdminProjects(),
      getAdminCvDocuments(),
    ]);

  const dbConnected =
    profileRes.dbConnected &&
    skillsRes.dbConnected &&
    careersRes.dbConnected &&
    projectsRes.dbConnected;
  const dbError =
    profileRes.dbError ||
    skillsRes.dbError ||
    careersRes.dbError ||
    projectsRes.dbError ||
    cvsRes.dbError;
  const authReady = isAuthConfigured();
  const imageKitReady = isImageKitConfigured();

  const publishedSkills = skillsRes.data.filter((s) => s.isPublished).length;
  const publishedCareers = careersRes.data.filter((c) => c.isPublished).length;
  const publishedProjects = projectsRes.data.filter((p) => p.isPublished).length;
  const liveCvCount = cvsRes.data.filter(
    (cv) => cv.publishedUrl && cv.publishedUrl === profileRes.data.cvUrl
  ).length;

  const statusItems = [
    {
      label: "Google OAuth",
      ok: authReady,
      detail: authReady
        ? "Verified single-owner session active"
        : "Missing OAuth environment variables",
      icon: mdiShieldLock,
    },
    {
      label: "PostgreSQL",
      ok: dbConnected,
      detail: dbConnected
        ? "Connected and responding"
        : dbError
          ? `Offline — ${dbError}`
          : "Offline — serving static fallback data",
      icon: mdiDatabaseCheck,
    },
    {
      label: "ImageKit",
      ok: imageKitReady,
      detail: imageKitReady
        ? "Server-side upload API configured"
        : "Missing IMAGEKIT_PRIVATE_KEY in .env",
      icon: mdiImageOutline,
    },
  ];

  const summaryItems = [
    {
      href: "/admin/profile",
      label: "Profile & CV",
      value: "1",
      note: profileRes.data.fullName,
    },
    {
      href: "/admin/cv-builder",
      label: "CV Versions",
      value: String(cvsRes.data.length),
      note: liveCvCount > 0 ? "1 live on site" : "ATS PDF Builder",
    },
    {
      href: "/admin/skills",
      label: "Skill Categories",
      value: String(skillsRes.data.length),
      note: `${publishedSkills} published`,
    },
    {
      href: "/admin/careers",
      label: "Careers",
      value: String(careersRes.data.length),
      note: `${publishedCareers} published`,
    },
    {
      href: "/admin/projects",
      label: "Projects",
      value: String(projectsRes.data.length),
      note: `${publishedProjects} published`,
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full">
      {!dbConnected && <DbOfflineBanner detail={dbError} />}

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              Admin Overview
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Manage Profile, Skills, Careers, Projects, and tailored ATS PDF CV
              versions with instant live cache revalidation and ImageKit uploads.
            </p>
          </div>
          {dbConnected && <SeedDefaultsButton />}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statusItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Icon
                    path={item.icon}
                    size={0.8}
                    className="text-blue-600 dark:text-blue-400"
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className={
                    item.ok
                      ? "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50"
                      : "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50"
                  }
                >
                  <Icon
                    path={item.ok ? mdiCheckCircleOutline : mdiAlertCircleOutline}
                    size={0.55}
                  />
                  <span>{item.ok ? "Ready" : "Check"}</span>
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {summaryItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 p-5 shadow-sm hover:shadow-md transition-all duration-200 space-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <Icon
                path={mdiArrowRight}
                size={0.7}
                className="text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all"
              />
            </div>
            <p className="font-black text-3xl text-slate-900 dark:text-white">
              {item.value}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {item.note}
            </p>
          </Link>
        ))}
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 className="font-bold text-xl text-slate-900 dark:text-white">
            ImageKit Media Upload Tool
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Quickly upload assets directly through{" "}
            <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
              POST /api/admin/upload
            </code>
            .
          </p>
        </div>

        <MediaUploadTester />
      </section>
    </div>
  );
}

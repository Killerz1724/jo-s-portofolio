import CvBuilderWorkspace from "@/components/admin/cv/CvBuilderWorkspace";
import DbOfflineBanner from "@/components/admin/DbOfflineBanner";
import {
  getAdminCareers,
  getAdminCvDocuments,
  getAdminProfile,
  getAdminProjects,
  getAdminSkillCategories,
} from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";
import { mdiDatabaseAlertOutline } from "@mdi/js";
import Icon from "@mdi/react";

export const dynamic = "force-dynamic";

export default async function AdminCvBuilderPage() {
  await requireAdminPage("/admin/cv-builder");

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
    projectsRes.dbConnected &&
    cvsRes.dbConnected;
  const dbError =
    profileRes.dbError ||
    skillsRes.dbError ||
    careersRes.dbError ||
    projectsRes.dbError ||
    cvsRes.dbError;

  return (
    <div className="flex flex-col gap-5 w-full">
      {!dbConnected && !cvsRes.tableMissing && (
        <DbOfflineBanner detail={dbError} />
      )}
      {cvsRes.tableMissing && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-sm text-amber-800 dark:text-amber-200"
        >
          <Icon
            path={mdiDatabaseAlertOutline}
            size={0.9}
            className="flex-shrink-0 mt-0.5"
          />
          <div className="space-y-1">
            <p className="font-bold">CV versions table not pushed yet</p>
            <p className="text-xs leading-relaxed">
              Run <code className="font-mono font-semibold">npm run db:push</code>{" "}
              (and optionally{" "}
              <code className="font-mono font-semibold">npm run db:seed</code>) to
              persist multiple CV versions in PostgreSQL. You can still edit,
              preview, and download PDFs locally right now.
            </p>
          </div>
        </div>
      )}

      <CvBuilderWorkspace
        initialVersions={cvsRes.data}
        profile={profileRes.data}
        skillCategories={skillsRes.data}
        careers={careersRes.data}
        projects={projectsRes.data}
        dbConnected={dbConnected}
        tableMissing={cvsRes.tableMissing}
      />
    </div>
  );
}

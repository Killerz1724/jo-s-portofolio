import DbOfflineBanner from "@/components/admin/DbOfflineBanner";
import ProjectsManager from "@/components/admin/ProjectsManager";
import { getAdminProjects } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireAdminPage("/admin/projects");
  const { data, dbConnected } = await getAdminProjects();

  return (
    <div className="flex flex-col gap-5 w-full">
      {!dbConnected && <DbOfflineBanner />}
      <ProjectsManager initialProjects={data} dbConnected={dbConnected} />
    </div>
  );
}

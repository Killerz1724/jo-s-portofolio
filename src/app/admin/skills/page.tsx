import DbOfflineBanner from "@/components/admin/DbOfflineBanner";
import SkillsManager from "@/components/admin/SkillsManager";
import { getAdminSkillCategories } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage() {
  await requireAdminPage("/admin/skills");
  const { data, dbConnected } = await getAdminSkillCategories();

  return (
    <div className="flex flex-col gap-5 w-full">
      {!dbConnected && <DbOfflineBanner />}
      <SkillsManager initialCategories={data} dbConnected={dbConnected} />
    </div>
  );
}

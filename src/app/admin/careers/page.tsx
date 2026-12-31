import CareersManager from "@/components/admin/CareersManager";
import DbOfflineBanner from "@/components/admin/DbOfflineBanner";
import { getAdminCareers } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminCareersPage() {
  await requireAdminPage("/admin/careers");
  const { data, dbConnected } = await getAdminCareers();

  return (
    <div className="flex flex-col gap-5 w-full">
      {!dbConnected && <DbOfflineBanner />}
      <CareersManager initialCareers={data} dbConnected={dbConnected} />
    </div>
  );
}

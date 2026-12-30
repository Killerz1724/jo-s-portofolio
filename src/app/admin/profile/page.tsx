import DbOfflineBanner from "@/components/admin/DbOfflineBanner";
import ProfileEditor from "@/components/admin/ProfileEditor";
import { getAdminProfile } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  await requireAdminPage("/admin/profile");
  const { data, dbConnected } = await getAdminProfile();

  return (
    <div className="flex flex-col gap-5 w-full">
      {!dbConnected && <DbOfflineBanner />}
      <ProfileEditor initialProfile={data} dbConnected={dbConnected} />
    </div>
  );
}

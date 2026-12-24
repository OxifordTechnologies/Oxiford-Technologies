import { requireDashboardUser } from "@/lib/auth/require-admin";
import { MediaClient } from "@/components/admin/media-client";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const user = await requireDashboardUser();
  return <MediaClient isAdmin={user.role === "admin"} />;
}

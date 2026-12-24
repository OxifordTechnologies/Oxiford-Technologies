import { requireDashboardUser } from "@/lib/auth/require-admin";
import { NotificationsClient } from "@/components/admin/notifications-client";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const user = await requireDashboardUser();
  return <NotificationsClient isAdmin={user.role === "admin"} />;
}

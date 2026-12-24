import { requireDashboardUser } from "@/lib/auth/require-admin";
import { SettingsClient } from "@/components/admin/settings-client";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const user = await requireDashboardUser();
  return <SettingsClient isAdmin={user.role === "admin"} />;
}

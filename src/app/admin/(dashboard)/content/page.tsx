import { requireDashboardUser } from "@/lib/auth/require-admin";
import { ContentClient } from "@/components/admin/content-client";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const user = await requireDashboardUser();
  return <ContentClient isAdmin={user.role === "admin"} />;
}

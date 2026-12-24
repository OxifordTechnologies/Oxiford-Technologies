import { requireDashboardUser } from "@/lib/auth/require-admin";
import { EnquiriesClient } from "@/components/admin/enquiries-client";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const user = await requireDashboardUser();
  const params = await searchParams;
  return <EnquiriesClient isAdmin={user.role === "admin"} initialSelectedId={params.id} />;
}

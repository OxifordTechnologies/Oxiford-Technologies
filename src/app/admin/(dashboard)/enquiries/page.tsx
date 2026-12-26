import { requireDashboardSession } from "@/lib/auth/require-admin";
import { EnquiriesClient } from "@/components/admin/enquiries-client";
import type { EnquiryRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const [{ user, supabase }, params] = await Promise.all([
    requireDashboardSession(),
    searchParams,
  ]);

  const limit = 15;
  const { data, count } = await supabase
    .from("enquiries")
    .select("*", { count: "exact" })
    .eq("is_archived", false)
    .order("created_at", { ascending: false })
    .range(0, limit - 1);

  const total = count ?? 0;
  return (
    <EnquiriesClient
      isAdmin={user.role === "admin"}
      initialSelectedId={params.id}
      initialData={{
        items: (data ?? []) as EnquiryRow[],
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }}
    />
  );
}

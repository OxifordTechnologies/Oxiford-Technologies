import { requireDashboardSession } from "@/lib/auth/require-admin";
import { CustomersClient } from "@/components/admin/customers-client";
import type { CustomerRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const { supabase } = await requireDashboardSession();
  const limit = 15;
  const { data, count } = await supabase
    .from("customers")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, limit - 1);

  const total = count ?? 0;
  return (
    <CustomersClient
      initialData={{
        items: (data ?? []) as CustomerRow[],
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }}
    />
  );
}

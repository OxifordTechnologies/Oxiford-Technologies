import { createClient } from "@/lib/supabase/server";
import { requireDashboardUser } from "@/lib/auth/require-admin";
import { FinanceClient } from "@/components/admin/finance-client";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage() {
  const user = await requireDashboardUser();
  const supabase = await createClient();
  const [{ data: customers }, { data: projects }] = await Promise.all([
    supabase.from("customers").select("id,full_name,company_name").order("full_name", { ascending: true }),
    supabase.from("client_projects").select("id,title").eq("is_archived", false).order("title", { ascending: true }),
  ]);
  return <FinanceClient isAdmin={user.role === "admin"} customers={customers ?? []} projects={projects ?? []} />;
}

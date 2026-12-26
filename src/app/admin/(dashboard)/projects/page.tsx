import { requireDashboardSession } from "@/lib/auth/require-admin";
import { ProjectsClient } from "@/components/admin/projects-client";
import type { ClientProjectRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const { supabase } = await requireDashboardSession();
  const limit = 15;
  const [{ data: customers }, { data: projects, count }] = await Promise.all([
    supabase.from("customers").select("id,full_name,company_name").order("full_name", { ascending: true }),
    supabase
      .from("client_projects")
      .select("*, customer:customers(id,full_name,company_name)", { count: "exact" })
      .eq("is_archived", false)
      .order("created_at", { ascending: false })
      .range(0, limit - 1),
  ]);

  const total = count ?? 0;
  return (
    <ProjectsClient
      customers={customers ?? []}
      initialData={{
        items: (projects ?? []) as ClientProjectRow[],
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }}
    />
  );
}

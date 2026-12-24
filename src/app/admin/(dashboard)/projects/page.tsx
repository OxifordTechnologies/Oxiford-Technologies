import { createClient } from "@/lib/supabase/server";
import { requireDashboardUser } from "@/lib/auth/require-admin";
import { ProjectsClient } from "@/components/admin/projects-client";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireDashboardUser();
  const supabase = await createClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("id,full_name,company_name")
    .order("full_name", { ascending: true });
  return <ProjectsClient customers={customers ?? []} />;
}

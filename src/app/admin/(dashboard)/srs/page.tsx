import { requireDashboardSession } from "@/lib/auth/require-admin";
import { getSiteSettings } from "@/services/settings";
import { SrsClient } from "@/components/admin/srs/srs-client";
import type { SrsDocumentRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminSrsPage() {
  const [{ user, supabase }, siteSettings] = await Promise.all([
    requireDashboardSession(),
    getSiteSettings(),
  ]);

  const [docsRes, customersRes, projectsRes, profileRes] = await Promise.all([
    supabase
      .from("srs_documents")
      .select(
        "id,doc_id,customer_id,client_project_id,title,customer_name,status,current_step,completion,dirty,data,srs,agreement_signatures,created_by,updated_by,created_at,updated_at,customer:customers(id,full_name,company_name),client_project:client_projects(id,title)",
      )
      .order("updated_at", { ascending: false })
      .limit(200),
    supabase
      .from("customers")
      .select("id,full_name,company_name,email,phone,website,address")
      .order("full_name", { ascending: true })
      .limit(200),
    supabase
      .from("client_projects")
      .select("id,title,customer_id,description,requirements")
      .order("updated_at", { ascending: false })
      .limit(200),
    supabase
      .from("profiles")
      .select("job_title")
      .eq("id", user.userId)
      .maybeSingle(),
  ]);

  const migrationMissing = Boolean(
    docsRes.error &&
      (docsRes.error.code === "42P01" ||
        docsRes.error.code === "PGRST205" ||
        /does not exist|schema cache/i.test(docsRes.error.message ?? "")),
  );

  const jobTitle = (profileRes.data as { job_title?: string | null } | null)?.job_title?.trim() || "";

  return (
    <SrsClient
      isAdmin={user.role === "admin"}
      migrationMissing={migrationMissing}
      initialDocs={(docsRes.data ?? []) as unknown as SrsDocumentRow[]}
      customers={customersRes.data ?? []}
      clientProjects={projectsRes.data ?? []}
      logoUrl={siteSettings.logoUrl || "/logo/oxiford-full.jpg"}
      companyName={siteSettings.companyName || "Oxiford Technologies"}
      signerDefaults={{
        name: user.fullName || "",
        designation: jobTitle || "Authorized Signatory",
      }}
    />
  );
}

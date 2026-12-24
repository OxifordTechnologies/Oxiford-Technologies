import { notFound } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";
import { ProjectDetailClient } from "@/components/admin/project-detail-client";
import type { ClientProjectRow, MediaAssetRow, MilestoneRow, ProjectMemberRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireDashboardUser();
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: project }, milestones, members, documents, customers, staff] = await Promise.all([
    supabase.from("client_projects").select("*, customer:customers(id,full_name,company_name)").eq("id", id).maybeSingle(),
    supabase.from("project_milestones").select("*").eq("client_project_id", id).order("display_order", { ascending: true }),
    supabase.from("client_project_members").select("*, profile:profiles(id,full_name,email,job_title,role)").eq("client_project_id", id),
    supabase.from("media_assets").select("*").eq("client_project_id", id).order("created_at", { ascending: false }),
    supabase.from("customers").select("id,full_name,company_name").order("full_name", { ascending: true }),
    supabase.from("profiles").select("id,full_name,email,role").in("role", ["admin", "staff"]).eq("is_active", true),
  ]);

  if (!project) notFound();

  return (
    <ProjectDetailClient
      isAdmin={user.role === "admin"}
      initialProject={project as ClientProjectRow}
      initialMilestones={(milestones.data ?? []) as MilestoneRow[]}
      initialMembers={(members.data ?? []) as ProjectMemberRow[]}
      initialDocuments={(documents.data ?? []) as MediaAssetRow[]}
      customers={customers.data ?? []}
      staffList={staff.data ?? []}
    />
  );
}

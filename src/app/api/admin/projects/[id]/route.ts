import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { clientProjectSchema, uuidSchema } from "@/lib/validation/admin";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid project ID." }, { status: 400 });

  const [{ data: project, error }, milestones, members, documents] = await Promise.all([
    auth.supabase.from("client_projects").select("*, customer:customers(id,full_name,company_name)").eq("id", id).maybeSingle(),
    auth.supabase.from("project_milestones").select("*").eq("client_project_id", id).order("display_order", { ascending: true }),
    auth.supabase
      .from("client_project_members")
      .select("*, profile:profiles(id,full_name,email,job_title,role)")
      .eq("client_project_id", id),
    auth.supabase.from("media_assets").select("*").eq("client_project_id", id).order("created_at", { ascending: false }),
  ]);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!project) return NextResponse.json({ ok: false, error: "Project not found." }, { status: 404 });

  return NextResponse.json({
    ok: true,
    data: {
      project,
      milestones: milestones.data ?? [],
      members: members.data ?? [],
      documents: documents.data ?? [],
    },
  });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid project ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = clientProjectSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project update." }, { status: 422 });
  }

  const update: Record<string, unknown> = { ...parsed.data };
  for (const k of ["customer_id", "start_date", "deadline", "budget"]) {
    if (k in update && update[k] === "") update[k] = null;
  }

  const { data, error } = await auth.supabase
    .from("client_projects")
    .update(update)
    .eq("id", id)
    .select("*, customer:customers(id,full_name,company_name)")
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "Project not found." }, { status: 404 });

  await logAuditEvent(auth.supabase, auth.user.userId, "project.updated", "client_project", id, { status: data.status, progress: data.progress });
  return NextResponse.json({ ok: true, data });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid project ID." }, { status: 400 });

  const { error } = await auth.supabase.from("client_projects").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, "project.deleted", "client_project", id);
  return NextResponse.json({ ok: true });
}

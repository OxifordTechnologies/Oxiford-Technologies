import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { createNotification, logAuditEvent } from "@/lib/audit";
import { projectMemberSchema, uuidSchema } from "@/lib/validation/admin";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid project ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = projectMemberSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid staff assignment." }, { status: 422 });

  const { data: project } = await auth.supabase.from("client_projects").select("title").eq("id", id).maybeSingle();
  const { data, error } = await auth.supabase
    .from("client_project_members")
    .upsert(
      { client_project_id: id, profile_id: parsed.data.profile_id, member_role: parsed.data.member_role },
      { onConflict: "client_project_id,profile_id" },
    )
    .select("*, profile:profiles(id,full_name,email,job_title,role)")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await createNotification(auth.supabase, {
    recipient_id: parsed.data.profile_id,
    type: "project",
    title: "New project assignment",
    message: `You were assigned to "${project?.title ?? "a project"}" as ${parsed.data.member_role}.`,
    link: `/admin/projects/${id}`,
  });

  await logAuditEvent(auth.supabase, auth.user.userId, "project.member_assigned", "client_project", id, {
    profile_id: parsed.data.profile_id,
  });

  return NextResponse.json({ ok: true, data }, { status: 201 });
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const profileId = request.nextUrl.searchParams.get("profile_id");
  if (!profileId || !uuidSchema.safeParse(profileId).success) {
    return NextResponse.json({ ok: false, error: "Invalid profile ID." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("client_project_members")
    .delete()
    .eq("client_project_id", id)
    .eq("profile_id", profileId);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { milestoneSchema, uuidSchema } from "@/lib/validation/admin";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid project ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = milestoneSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid milestone." }, { status: 422 });

  const { data, error } = await auth.supabase
    .from("project_milestones")
    .insert({
      client_project_id: id,
      title: parsed.data.title,
      description: parsed.data.description || "",
      due_date: parsed.data.due_date || null,
      status: parsed.data.status,
      display_order: parsed.data.display_order,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  await logAuditEvent(auth.supabase, auth.user.userId, "milestone.created", "client_project", id, { title: data.title });
  return NextResponse.json({ ok: true, data }, { status: 201 });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { milestone_id?: string } & Record<string, unknown> | null;
  if (!body?.milestone_id || !uuidSchema.safeParse(body.milestone_id).success) {
    return NextResponse.json({ ok: false, error: "Invalid milestone ID." }, { status: 400 });
  }
  const parsed = milestoneSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid milestone update." }, { status: 422 });

  const update: Record<string, unknown> = { ...parsed.data };
  if (update.due_date === "") update.due_date = null;

  const { data, error } = await auth.supabase
    .from("project_milestones")
    .update(update)
    .eq("id", body.milestone_id)
    .eq("client_project_id", id)
    .select("*")
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "Milestone not found." }, { status: 404 });
  return NextResponse.json({ ok: true, data });
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const milestoneId = request.nextUrl.searchParams.get("milestone_id");
  if (!milestoneId || !uuidSchema.safeParse(milestoneId).success) {
    return NextResponse.json({ ok: false, error: "Invalid milestone ID." }, { status: 400 });
  }
  const { error } = await auth.supabase
    .from("project_milestones")
    .delete()
    .eq("id", milestoneId)
    .eq("client_project_id", id);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

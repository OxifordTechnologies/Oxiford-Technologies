import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { enquiryUpdateSchema, uuidSchema } from "@/lib/validation/admin";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid enquiry ID." }, { status: 400 });

  const [{ data: enquiry, error }, { data: notes }] = await Promise.all([
    auth.supabase.from("enquiries").select("*").eq("id", id).maybeSingle(),
    auth.supabase
      .from("enquiry_notes")
      .select("*, author:profiles(full_name,email)")
      .eq("enquiry_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!enquiry) return NextResponse.json({ ok: false, error: "Enquiry not found." }, { status: 404 });

  return NextResponse.json({ ok: true, data: { enquiry, notes: notes ?? [] } });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid enquiry ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = enquiryUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid update payload." }, { status: 422 });

  const { data, error } = await auth.supabase
    .from("enquiries")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "Enquiry not found." }, { status: 404 });

  await logAuditEvent(auth.supabase, auth.user.userId, "enquiry.updated", "enquiry", id, parsed.data);
  return NextResponse.json({ ok: true, data });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid enquiry ID." }, { status: 400 });

  const { error } = await auth.supabase.from("enquiries").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, "enquiry.deleted", "enquiry", id);
  return NextResponse.json({ ok: true });
}

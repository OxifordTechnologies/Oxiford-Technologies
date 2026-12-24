import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { enquiryNoteSchema, uuidSchema } from "@/lib/validation/admin";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid enquiry ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = enquiryNoteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Note cannot be empty." }, { status: 422 });

  const { data, error } = await auth.supabase
    .from("enquiry_notes")
    .insert({ enquiry_id: id, author_id: auth.user.userId, note: parsed.data.note })
    .select("*, author:profiles(full_name,email)")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, "enquiry.note_added", "enquiry", id);
  return NextResponse.json({ ok: true, data }, { status: 201 });
}

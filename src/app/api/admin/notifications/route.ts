import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { uuidSchema } from "@/lib/validation/admin";

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const filter = request.nextUrl.searchParams.get("filter") ?? "all";
  let query = auth.supabase
    .from("notifications")
    .select("*", { count: "exact" })
    .or(`recipient_id.is.null,recipient_id.eq.${auth.user.userId}`)
    .order("created_at", { ascending: false })
    .limit(100);

  if (filter === "unread") query = query.eq("is_read", false);
  else if (["enquiry", "project", "deadline", "payment", "system"].includes(filter)) {
    query = query.eq("type", filter);
  }

  const [{ data, error }, { count: unreadCount }] = await Promise.all([
    query,
    auth.supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .or(`recipient_id.is.null,recipient_id.eq.${auth.user.userId}`)
      .eq("is_read", false),
  ]);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, data: { items: data ?? [], unreadCount: unreadCount ?? 0 } });
}

export async function PATCH(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as { id?: string; all?: boolean; is_read?: boolean } | null;
  if (body?.all) {
    const { error } = await auth.supabase
      .from("notifications")
      .update({ is_read: true })
      .or(`recipient_id.is.null,recipient_id.eq.${auth.user.userId}`)
      .eq("is_read", false);
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (!body?.id || !uuidSchema.safeParse(body.id).success) {
    return NextResponse.json({ ok: false, error: "Invalid notification ID." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("notifications")
    .update({ is_read: body.is_read ?? true })
    .eq("id", body.id);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const id = request.nextUrl.searchParams.get("id");
  if (!id || !uuidSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "Invalid notification ID." }, { status: 400 });
  }
  const { error } = await auth.supabase.from("notifications").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

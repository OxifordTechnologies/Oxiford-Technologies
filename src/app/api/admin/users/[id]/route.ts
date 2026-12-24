import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { userRoleUpdateSchema, uuidSchema } from "@/lib/validation/admin";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid user ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = userRoleUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid update payload." }, { status: 422 });

  // Prevent locking out the last active administrator.
  if (parsed.data.role !== "admin" || parsed.data.is_active === false) {
    const { data: target } = await auth.supabase.from("profiles").select("role,is_active").eq("id", id).maybeSingle();
    if (target?.role === "admin" && target.is_active) {
      const { count } = await auth.supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "admin")
        .eq("is_active", true);
      if ((count ?? 0) <= 1) {
        return NextResponse.json({ ok: false, error: "Cannot demote or deactivate the last active admin." }, { status: 409 });
      }
    }
  }

  const { data, error } = await auth.supabase
    .from("profiles")
    .update(parsed.data)
    .eq("id", id)
    .select("id,email,full_name,role,is_active,job_title,phone")
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "User not found." }, { status: 404 });

  await logAuditEvent(auth.supabase, auth.user.userId, "user.role_updated", "profile", id, parsed.data);
  return NextResponse.json({ ok: true, data });
}

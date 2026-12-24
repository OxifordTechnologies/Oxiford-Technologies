import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { getEmailConfigStatus } from "@/lib/email/notify";
import { profileUpdateSchema } from "@/lib/validation/admin";

export async function GET() {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const [{ data: profile }, { data: settings }, { data: auditLogs }] = await Promise.all([
    auth.supabase.from("profiles").select("*").eq("id", auth.user.userId).maybeSingle(),
    auth.supabase.from("site_settings").select("*"),
    auth.supabase
      .from("admin_audit_logs")
      .select("*, actor:profiles(full_name,email)")
      .order("created_at", { ascending: false })
      .limit(40),
  ]);

  return NextResponse.json({
    ok: true,
    data: {
      profile,
      settings: settings ?? [],
      auditLogs: auditLogs ?? [],
      emailStatus: getEmailConfigStatus(),
    },
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid profile data." }, { status: 422 });
  }

  const update: Record<string, unknown> = { ...parsed.data };
  if (update.job_title === "") update.job_title = null;
  if (update.phone === "") update.phone = null;

  const { data, error } = await auth.supabase
    .from("profiles")
    .update(update)
    .eq("id", auth.user.userId)
    .select("*")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, "profile.updated", "profile", auth.user.userId);
  return NextResponse.json({ ok: true, data });
}

import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/admin";
import { logAuditEvent } from "@/lib/audit";
import { inviteUserSchema } from "@/lib/validation/admin";

export async function GET() {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("profiles")
    .select("id,email,full_name,role,is_active,job_title,phone,created_at,updated_at")
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, data: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;

  if (!isServiceConfigured()) {
    return NextResponse.json(
      { ok: false, error: "SUPABASE_SERVICE_ROLE_KEY is required on the server to create user accounts." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = inviteUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid user details." }, { status: 422 });
  }

  const service = createServiceClient();
  const { data: created, error: createErr } = await service.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name },
  });

  if (createErr || !created.user) {
    return NextResponse.json({ ok: false, error: createErr?.message ?? "Could not create user." }, { status: 400 });
  }

  await service
    .from("profiles")
    .update({ full_name: parsed.data.full_name, role: parsed.data.role, is_active: true })
    .eq("id", created.user.id);

  await logAuditEvent(auth.supabase, auth.user.userId, "user.created", "profile", created.user.id, {
    email: parsed.data.email,
    role: parsed.data.role,
  });

  return NextResponse.json({ ok: true, data: { id: created.user.id, email: parsed.data.email, role: parsed.data.role } }, { status: 201 });
}

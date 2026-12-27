import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/admin";
import { userRoleUpdateSchema, uuidSchema } from "@/lib/validation/admin";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "Invalid user ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = userRoleUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
      { status: 422 },
    );
  }

  const { password, ...profilePatch } = parsed.data;
  const newPassword = password && password.length > 0 ? password : undefined;

  // Verify the target user exists and inspect current role/email.
  const { data: target, error: targetErr } = await auth.supabase
    .from("profiles")
    .select("id,email,role,is_active")
    .eq("id", id)
    .maybeSingle();

  if (targetErr) return NextResponse.json({ ok: false, error: targetErr.message }, { status: 500 });
  if (!target) return NextResponse.json({ ok: false, error: "User not found." }, { status: 404 });

  // Prevent locking out the last active administrator.
  const demotingRole = profilePatch.role !== undefined && profilePatch.role !== "admin";
  const deactivating = profilePatch.is_active === false;
  if ((demotingRole || deactivating) && target.role === "admin" && target.is_active) {
    const { count } = await auth.supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("is_active", true);
    if ((count ?? 0) <= 1) {
      return NextResponse.json(
        { ok: false, error: "Cannot demote or deactivate the last active admin." },
        { status: 409 },
      );
    }
  }

  const normalizedNewEmail = profilePatch.email?.toLowerCase();
  const normalizedCurrentEmail = (target.email ?? "").toLowerCase();
  const emailChanged = Boolean(normalizedNewEmail && normalizedNewEmail !== normalizedCurrentEmail);

  // Sync auth.users when updating password or email.
  if (newPassword || emailChanged) {
    if (!isServiceConfigured()) {
      return NextResponse.json(
        { ok: false, error: "SUPABASE_SERVICE_ROLE_KEY is required on the server to update email or password." },
        { status: 503 },
      );
    }
    const authPatch: {
      password?: string;
      email?: string;
      email_confirm?: boolean;
      user_metadata?: { full_name: string };
    } = {};
    if (newPassword) authPatch.password = newPassword;
    if (emailChanged && profilePatch.email) {
      authPatch.email = profilePatch.email;
      authPatch.email_confirm = true;
    }
    if (profilePatch.full_name) {
      authPatch.user_metadata = { full_name: profilePatch.full_name };
    }

    const service = createServiceClient();
    const { error: authErr } = await service.auth.admin.updateUserById(id, authPatch);
    if (authErr) {
      return NextResponse.json({ ok: false, error: authErr.message }, { status: 400 });
    }
  }

  const dbPatch: Record<string, unknown> = {};
  if (profilePatch.full_name !== undefined) dbPatch.full_name = profilePatch.full_name;
  if (profilePatch.email !== undefined) dbPatch.email = profilePatch.email;
  if (profilePatch.job_title !== undefined) dbPatch.job_title = profilePatch.job_title || null;
  if (profilePatch.phone !== undefined) dbPatch.phone = profilePatch.phone || null;
  if (profilePatch.role !== undefined) dbPatch.role = profilePatch.role;
  if (profilePatch.is_active !== undefined) dbPatch.is_active = profilePatch.is_active;

  let updatedData = target;
  if (Object.keys(dbPatch).length > 0) {
    const { data, error } = await auth.supabase
      .from("profiles")
      .update(dbPatch)
      .eq("id", id)
      .select("id,email,full_name,role,is_active,job_title,phone")
      .maybeSingle();

    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    if (!data) return NextResponse.json({ ok: false, error: "User not found." }, { status: 404 });
    updatedData = data;
  } else {
    const { data } = await auth.supabase
      .from("profiles")
      .select("id,email,full_name,role,is_active,job_title,phone")
      .eq("id", id)
      .maybeSingle();
    if (data) updatedData = data;
  }

  // Never store plaintext passwords in audit logs.
  await logAuditEvent(auth.supabase, auth.user.userId, "user.updated", "profile", id, {
    ...dbPatch,
    password_changed: Boolean(newPassword),
  });

  return NextResponse.json({ ok: true, data: updatedData });
}

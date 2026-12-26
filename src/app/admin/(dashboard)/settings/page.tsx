import { requireDashboardSession } from "@/lib/auth/require-admin";
import { getEmailConfigStatus } from "@/lib/email/notify";
import { SettingsClient, type SettingsInitialData } from "@/components/admin/settings-client";
import type { AuditLogRow, ProfileRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const { user, supabase } = await requireDashboardSession();
  const [{ data: profile }, { data: settings }, { data: auditLogs }, { data: users }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.userId).maybeSingle(),
    supabase.from("site_settings").select("*"),
    supabase
      .from("admin_audit_logs")
      .select("*, actor:profiles(full_name,email)")
      .order("created_at", { ascending: false })
      .limit(40),
    supabase
      .from("profiles")
      .select("id,email,full_name,role,is_active,job_title,phone,created_at,updated_at")
      .order("created_at", { ascending: true }),
  ]);

  const initialData: SettingsInitialData = {
    profile: (profile ?? null) as ProfileRow | null,
    settings: (settings ?? []) as SettingsInitialData["settings"],
    auditLogs: (auditLogs ?? []) as AuditLogRow[],
    users: (users ?? []) as ProfileRow[],
    emailStatus: getEmailConfigStatus(),
  };

  return <SettingsClient isAdmin={user.role === "admin"} initialData={initialData} />;
}

import { AdminShell } from "@/components/admin/ui/admin-shell";
import { requireDashboardUser } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";
import type { NotificationRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDashboardUser();
  const supabase = await createClient();

  const [{ count }, { data: recent }, { data: companyRow }] = await Promise.all([
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .or(`recipient_id.is.null,recipient_id.eq.${user.userId}`)
      .eq("is_read", false),
    supabase
      .from("notifications")
      .select("*")
      .or(`recipient_id.is.null,recipient_id.eq.${user.userId}`)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("site_settings").select("value").eq("key", "company").maybeSingle(),
  ]);

  const companyName =
    companyRow && typeof companyRow.value === "object" && companyRow.value && "name" in companyRow.value
      ? String((companyRow.value as { name?: unknown }).name || "Oxiford Technologies")
      : "Oxiford Technologies";

  return (
    <AdminShell
      user={user}
      companyName={companyName}
      initialUnreadCount={count ?? 0}
      initialNotifications={(recent ?? []) as NotificationRow[]}
    >
      {children}
    </AdminShell>
  );
}

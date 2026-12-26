import { AdminShell } from "@/components/admin/ui/admin-shell";
import { requireDashboardSession } from "@/lib/auth/require-admin";
import type { NotificationRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, supabase } = await requireDashboardSession();

  const [{ count }, { data: recent }, { data: companyRow }] = await Promise.all([
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .or(`recipient_id.is.null,recipient_id.eq.${user.userId}`)
      .eq("is_read", false),
    supabase
      .from("notifications")
      .select("id,recipient_id,type,title,message,link,is_read,created_at")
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

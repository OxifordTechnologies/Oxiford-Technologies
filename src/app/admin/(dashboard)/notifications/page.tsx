import { requireDashboardSession } from "@/lib/auth/require-admin";
import { NotificationsClient } from "@/components/admin/notifications-client";
import type { NotificationRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const { user, supabase } = await requireDashboardSession();
  const [{ data }, { count: unreadCount }] = await Promise.all([
    supabase
      .from("notifications")
      .select("*")
      .or(`recipient_id.is.null,recipient_id.eq.${user.userId}`)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .or(`recipient_id.is.null,recipient_id.eq.${user.userId}`)
      .eq("is_read", false),
  ]);

  return (
    <NotificationsClient
      isAdmin={user.role === "admin"}
      initialItems={(data ?? []) as NotificationRow[]}
      initialUnread={unreadCount ?? 0}
    />
  );
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, RefreshCw, Trash2 } from "lucide-react";
import { apiJson, adminBtnPrimary, adminBtnSecondary, adminCardClass, relativeTime } from "@/lib/admin/format";
import type { NotificationRow } from "@/types/admin";
import { Badge } from "@/components/admin/ui/badge";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { useToast } from "@/components/admin/ui/toast-context";

export function NotificationsClient({
  isAdmin,
  initialItems,
  initialUnread,
}: {
  isAdmin: boolean;
  initialItems?: NotificationRow[];
  initialUnread?: number;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState<NotificationRow[]>(initialItems ?? []);
  const [unread, setUnread] = useState(initialUnread ?? 0);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(!initialItems);
  const [syncing, setSyncing] = useState(false);
  const loadedKeyRef = useRef<string | null>(initialItems ? "all" : null);
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async (force = false) => {
    if (!force && loadedKeyRef.current === filter) return;
    loadedKeyRef.current = filter;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    const res = await apiJson<{ items: NotificationRow[]; unreadCount: number }>(`/api/admin/notifications?filter=${filter}`, {
      signal: controller.signal,
    });
    if (controller.signal.aborted) return;
    if (res.ok) {
      setItems(res.data.items);
      setUnread(res.data.unreadCount);
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    void load();
    return () => abortRef.current?.abort();
  }, [load]);

  async function markAllRead() {
    const res = await apiJson("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
    if (res.ok) { toast("All notifications marked as read"); void load(true); }
  }

  async function markRead(id: string) {
    await apiJson("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_read: true }),
    });
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    setUnread((c) => Math.max(0, c - 1));
  }

  async function syncAlerts() {
    setSyncing(true);
    const res = await apiJson<{ checked: number }>("/api/admin/notifications/sync", { method: "POST" });
    setSyncing(false);
    if (res.ok) { toast(`Checked ${res.data.checked} upcoming deadlines & pending payments`); void load(true); }
    else toast(res.error, "error");
  }

  async function remove(id: string) {
    const res = await apiJson(`/api/admin/notifications?id=${id}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">Alerts</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{unread} unread alerts for enquiries, deadlines, assignments, and payments.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={syncAlerts} disabled={syncing} className={adminBtnSecondary}>
            <RefreshCw className={`size-4 ${syncing ? "animate-spin" : ""}`} /> Sync Deadlines & Payments
          </button>
          <button type="button" onClick={markAllRead} disabled={unread === 0} className={adminBtnPrimary}>
            <CheckCheck className="size-4" /> Mark All Read
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "unread", "enquiry", "project", "deadline", "payment", "system"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${filter === f ? "bg-blue text-white dark:bg-cyan dark:text-midnight" : "border border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className={`${adminCardClass} overflow-hidden`}>
        {loading ? (
          <TableSkeleton />
        ) : items.length === 0 ? (
          <div className="p-6"><EmptyState icon={Bell} title="All caught up" description="No notifications match this filter." /></div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-white/5">
            {items.map((n) => (
              <li key={n.id} className={`flex items-start justify-between gap-4 p-4 ${!n.is_read ? "bg-blue/[0.04] dark:bg-cyan/[0.07]" : ""}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={n.type === "payment" ? "amber" : n.type === "deadline" ? "red" : n.type === "enquiry" ? "cyan" : "blue"}>{n.type}</Badge>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{n.title}</p>
                    <span className="text-[11px] text-slate-400">{relativeTime(n.created_at)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{n.message}</p>
                  {n.link && <Link href={n.link} className="mt-1.5 inline-block text-xs font-semibold text-blue hover:underline dark:text-cyan">Open related record →</Link>}
                </div>
                <div className="flex shrink-0 gap-1">
                  {!n.is_read && <button type="button" onClick={() => void markRead(n.id)} className={adminBtnSecondary}>Read</button>}
                  {isAdmin && <button type="button" onClick={() => void remove(n.id)} className="inline-flex size-10 items-center justify-center rounded-xl text-red-500 hover:bg-red-50"><Trash2 className="size-4" /></button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

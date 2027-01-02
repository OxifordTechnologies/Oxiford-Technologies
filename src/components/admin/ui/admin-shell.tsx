"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Bot,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  FileText,
  FolderOpen,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Users,
  X,
} from "lucide-react";
import type { AdminContext } from "@/lib/auth/require-admin";
import type { NotificationRow } from "@/types/admin";
import { relativeTime } from "@/lib/admin/format";
import { cn } from "@/lib/utils/cn";
import { ToastProvider } from "./toast-context";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/projects", label: "Projects", icon: Briefcase },
  { href: "/admin/srs", label: "SRS Studio", icon: FileCheck2 },
  { href: "/admin/finance", label: "Quotes & Invoices", icon: FileText },
  { href: "/admin/content", label: "Website Content", icon: Globe },
  { href: "/admin/festivals", label: "Festival Themes", icon: Sparkles },
  { href: "/admin/chatbot", label: "Oxiford Buddy", icon: Bot },
  { href: "/admin/media", label: "Media Library", icon: FolderOpen },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({
  user,
  companyName,
  initialUnreadCount,
  initialNotifications,
  children,
}: {
  user: AdminContext;
  companyName: string;
  initialUnreadCount: number;
  initialNotifications: NotificationRow[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [notifications, setNotifications] = useState(initialNotifications);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem("oxiford-admin-theme") : null;
    if (saved === "dark") setDark(true);
    else if (saved === "light") setDark(false);
    else if (user.themePreference === "dark") setDark(true);
    else setDark(false);
  }, [user.themePreference]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  function toggleTheme() {
    setDark((prev) => {
      const next = !prev;
      window.localStorage.setItem("oxiford-admin-theme", next ? "dark" : "light");
      return next;
    });
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function markAllRead() {
    const res = await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
    if (res.ok) {
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  }

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const sidebarContent = (mobile = false) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between gap-2 border-b border-mist px-4 dark:border-zinc-800">
        <Link href="/admin" className="flex items-center gap-2.5 overflow-hidden">
          <Image src="/logo/oxiford-mark.png" alt="Oxiford" width={36} height={32} className="size-8 shrink-0 object-contain" />
          {(!collapsed || mobile) && (
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-navy dark:text-white">{companyName}</p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">Admin Suite</p>
            </div>
          )}
        </Link>
        {mobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);
          const Icon = item.icon;
          const badge = item.href === "/admin/notifications" && unreadCount > 0 ? unreadCount : 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed && !mobile ? item.label : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-navy text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-charcoal/70 hover:bg-paper hover:text-navy dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white",
                collapsed && !mobile && "justify-center px-0",
              )}
            >
              <Icon className="size-4.5 shrink-0" aria-hidden />
              {(!collapsed || mobile) && <span className="truncate">{item.label}</span>}
              {badge > 0 && (!collapsed || mobile) && (
                <span
                  className={cn(
                    "ml-auto inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    active ? "bg-white/20 text-white dark:bg-midnight/20 dark:text-midnight" : "bg-red-500 text-white",
                  )}
                >
                  {badge > 99 ? "99+" : badge}
                </span>
              )}
              {badge > 0 && collapsed && !mobile && (
                <span className="absolute right-2 top-2 size-2 rounded-full bg-red-500" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3 dark:border-white/10">
        <Link
          href="/"
          target="_blank"
          className={cn(
            "mb-1 flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10",
            collapsed && !mobile && "justify-center px-0",
          )}
        >
          <ExternalLink className="size-4 shrink-0" aria-hidden />
          {(!collapsed || mobile) && <span>View live website</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10",
            collapsed && !mobile && "justify-center px-0",
          )}
        >
          <LogOut className="size-4 shrink-0" aria-hidden />
          {(!collapsed || mobile) && <span>Sign out</span>}
        </button>
        {!mobile && (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="mt-2 hidden w-full items-center justify-center rounded-xl border border-slate-200 py-1.5 text-slate-500 transition hover:bg-slate-100 lg:flex dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10"
          >
            {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className={cn(dark && "dark")}>
      <ToastProvider>
        <div className="flex min-h-screen bg-paper text-charcoal transition-colors dark:bg-zinc-950 dark:text-zinc-100">
          {/* Desktop sidebar */}
          <aside
            className={cn(
              "sticky top-0 hidden h-screen shrink-0 border-r border-mist bg-white transition-[width] duration-200 lg:block dark:border-zinc-800 dark:bg-zinc-900",
              collapsed ? "w-18" : "w-64",
            )}
          >
            {sidebarContent(false)}
          </aside>

          {/* Mobile drawer */}
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-midnight/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
              <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-mist bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
                {sidebarContent(true)}
              </aside>
            </div>
          )}

          {/* Main content column */}
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-mist bg-white/95 px-4 backdrop-blur-md sm:px-6 dark:border-zinc-800 dark:bg-zinc-900/95">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open navigation menu"
                  className="flex size-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden dark:border-white/10 dark:text-slate-200"
                >
                  <Menu className="size-5" />
                </button>
                <span className="hidden text-xs font-medium uppercase tracking-[0.16em] text-slate-500 sm:inline dark:text-slate-400">
                  Oxiford Control Center
                </span>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                  className="flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </button>

                {/* Notification popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((o) => !o)}
                    aria-label="Notifications"
                    aria-expanded={notifOpen}
                    className="relative flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <Bell className="size-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-white/10 dark:bg-navy">
                      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-white/10">
                        <span className="text-sm font-semibold">Notifications</span>
                        {unreadCount > 0 && (
                          <button type="button" onClick={markAllRead} className="text-xs font-medium text-blue hover:underline dark:text-cyan">
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
                        {notifications.length === 0 ? (
                          <p className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">No notifications yet.</p>
                        ) : (
                          notifications.map((n) => (
                            <Link
                              key={n.id}
                              href={n.link || "/admin/notifications"}
                              className={cn(
                                "block px-4 py-3 transition hover:bg-slate-50 dark:hover:bg-white/5",
                                !n.is_read && "bg-blue/5 dark:bg-cyan/10",
                              )}
                            >
                              <p className="text-xs font-semibold text-slate-900 dark:text-white">{n.title}</p>
                              <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{n.message}</p>
                              <p className="mt-1 text-[10px] text-slate-400">{relativeTime(n.created_at)}</p>
                            </Link>
                          ))
                        )}
                      </div>
                      <Link
                        href="/admin/notifications"
                        className="block border-t border-slate-200 px-4 py-2.5 text-center text-xs font-semibold text-blue hover:bg-slate-50 dark:border-white/10 dark:text-cyan dark:hover:bg-white/5"
                      >
                        View all notifications
                      </Link>
                    </div>
                  )}
                </div>

                {/* User badge */}
                <Link
                  href="/admin/settings"
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1 pl-1.5 pr-3 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                >
                  <span className="flex size-7 items-center justify-center rounded-lg bg-navy text-xs font-bold text-cyan dark:bg-cyan dark:text-midnight">
                    {(user.fullName || user.email || "A").slice(0, 1).toUpperCase()}
                  </span>
                  <div className="hidden text-left sm:block">
                    <p className="max-w-32 truncate text-xs font-semibold leading-tight text-slate-900 dark:text-white">
                      {user.fullName || user.email}
                    </p>
                    <p className="text-[10px] capitalize text-slate-500 dark:text-slate-400">{user.role}</p>
                  </div>
                </Link>
              </div>
            </header>

            <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
          </div>
        </div>
      </ToastProvider>
    </div>
  );
}

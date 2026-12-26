import Link from "next/link";
import {
  Activity,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  FolderOpen,
  Inbox,
  MailWarning,
  MessageSquare,
  Plus,
  Users,
} from "lucide-react";
import { requireDashboardSession } from "@/lib/auth/require-admin";
import { formatCurrency, formatShortDate, getMonthBuckets, relativeTime } from "@/lib/admin/format";
import { StatCard } from "@/components/admin/ui/stat-card";
import { Badge, statusTone } from "@/components/admin/ui/badge";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { BarChart } from "@/components/admin/ui/charts";
import type { AuditLogRow, ClientProjectRow, EnquiryRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const { user, supabase } = await requireDashboardSession();

  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setUTCMonth(sixMonthsAgo.getUTCMonth() - 5, 1);
  sixMonthsAgo.setUTCHours(0, 0, 0, 0);

  const [
    totalEnqRes,
    todayEnqRes,
    unreadEnqRes,
    totalCustomersRes,
    activeProjectsRes,
    completedProjectsRes,
    invoicesRes,
    paymentsRes,
    enqTrendRes,
    recentEnqRes,
    recentProjRes,
    recentActivityRes,
  ] = await Promise.all([
    supabase.from("enquiries").select("id", { count: "exact", head: true }),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).gte("created_at", startOfToday.toISOString()),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("is_read", false).eq("is_archived", false),
    supabase.from("customers").select("id", { count: "exact", head: true }),
    supabase
      .from("client_projects")
      .select("id", { count: "exact", head: true })
      .eq("is_archived", false)
      .in("status", [
        "New Enquiry",
        "Requirements & Discussion",
        "Model / Prototype",
        "Quotation & Approval",
        "Development",
        "On Hold",
      ]),
    supabase
      .from("client_projects")
      .select("id", { count: "exact", head: true })
      .in("status", ["Deployment & Delivery", "Maintenance & Support"]),
    supabase
      .from("invoices")
      .select("total_amount,amount_paid,status")
      .neq("status", "Cancelled")
      .neq("status", "Paid"),
    supabase.from("payments").select("amount,payment_date"),
    supabase
      .from("enquiries")
      .select("created_at")
      .gte("created_at", sixMonthsAgo.toISOString())
      .order("created_at", { ascending: false })
      .limit(2000),
    supabase
      .from("enquiries")
      .select("id,full_name,subject,project_type,status,is_read,created_at")
      .eq("is_archived", false)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("client_projects")
      .select("id,title,status,progress,deadline,customer:customers(id,full_name,company_name)")
      .eq("is_archived", false)
      .order("updated_at", { ascending: false })
      .limit(5),
    supabase
      .from("admin_audit_logs")
      .select("id,action,created_at,actor:profiles(full_name,email)")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const invoices = invoicesRes.data ?? [];
  const pendingPayments = invoices
    .filter((i) => i.status !== "Cancelled" && i.status !== "Paid")
    .reduce((sum, i) => sum + Math.max(0, Number(i.total_amount) - Number(i.amount_paid)), 0);

  const payments = paymentsRes.data ?? [];
  const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);

  const buckets = getMonthBuckets(6);
  const enqMap = new Map<string, number>();
  for (const row of enqTrendRes.data ?? []) {
    const k = String(row.created_at).slice(0, 7);
    enqMap.set(k, (enqMap.get(k) ?? 0) + 1);
  }
  const monthlyEnquiries = buckets.map((b) => ({ label: b.label, value: enqMap.get(b.key) ?? 0 }));

  const revMap = new Map<string, number>();
  for (const p of payments) {
    const k = String(p.payment_date).slice(0, 7);
    revMap.set(k, (revMap.get(k) ?? 0) + Number(p.amount));
  }
  const monthlyRevenue = buckets.map((b) => ({ label: b.label, value: revMap.get(b.key) ?? 0 }));

  const recentEnquiries = (recentEnqRes.data ?? []) as Pick<
    EnquiryRow,
    "id" | "full_name" | "subject" | "project_type" | "status" | "is_read" | "created_at"
  >[];
  const recentProjects = (recentProjRes.data ?? []) as unknown as Pick<
    ClientProjectRow,
    "id" | "title" | "status" | "progress" | "deadline" | "customer"
  >[];
  const recentActivity = (recentActivityRes.data ?? []) as unknown as Pick<
    AuditLogRow,
    "id" | "action" | "created_at" | "actor"
  >[];

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">Dashboard</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-slate-900 sm:text-3xl dark:text-white">
            Welcome back{user.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Live overview of enquiries, customers, projects, and revenue from Supabase.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/customers"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Plus className="size-3.5" /> Customer
          </Link>
          <Link
            href="/admin/projects"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Briefcase className="size-3.5" /> Project
          </Link>
          <Link
            href="/admin/finance"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-blue px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-navy dark:bg-cyan dark:text-midnight"
          >
            <FileText className="size-3.5" /> Quote / Invoice
          </Link>
        </div>
      </div>

      {/* 8 Summary Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Enquiries" value={totalEnqRes.count ?? 0} icon={MessageSquare} href="/admin/enquiries" tone="blue" />
        <StatCard label="New Today" value={todayEnqRes.count ?? 0} icon={Inbox} href="/admin/enquiries" tone="cyan" />
        <StatCard label="Unread Messages" value={unreadEnqRes.count ?? 0} icon={MailWarning} href="/admin/enquiries" tone={unreadEnqRes.count ? "red" : "green"} />
        <StatCard label="Total Customers" value={totalCustomersRes.count ?? 0} icon={Users} href="/admin/customers" tone="blue" />
        <StatCard label="Active Projects" value={activeProjectsRes.count ?? 0} icon={Briefcase} href="/admin/projects" tone="amber" />
        <StatCard label="Completed Projects" value={completedProjectsRes.count ?? 0} icon={CheckCircle2} href="/admin/projects" tone="green" />
        <StatCard label="Pending Payments" value={formatCurrency(pendingPayments)} icon={Clock} href="/admin/finance" tone={pendingPayments > 0 ? "amber" : "green"} />
        <StatCard label="Recorded Revenue" value={formatCurrency(totalRevenue)} icon={DollarSign} href="/admin/finance" tone="green" />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-navy/70">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Monthly Enquiries</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Last 6 months of submitted website leads</p>
            </div>
          </div>
          <div className="mt-4">
            <BarChart
              data={monthlyEnquiries}
              emptyTitle="No enquiries recorded yet"
              emptyDescription="New contact form submissions from your website will appear in this chart."
            />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-navy/70">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recorded Revenue</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Payments recorded over the last 6 months</p>
            </div>
          </div>
          <div className="mt-4">
            <BarChart
              data={monthlyRevenue}
              color="#059669"
              valueFormat="currency"
              emptyTitle="No payment records yet"
              emptyDescription="Revenue appears here automatically once invoice payments are recorded."
            />
          </div>
        </section>
      </div>

      {/* Recent Enquiries, Projects, Activity */}
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-1 dark:border-white/10 dark:bg-navy/70">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs font-semibold text-blue hover:underline dark:text-cyan">View all</Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <EmptyState icon={Inbox} title="No enquiries yet" description="Incoming messages will appear here." />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-white/5">
              {recentEnquiries.map((e) => (
                <li key={e.id} className="py-3">
                  <Link href={`/admin/enquiries?id=${e.id}`} className="group block">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue dark:text-white dark:group-hover:text-cyan">
                        {!e.is_read && <span className="mr-1.5 inline-block size-2 rounded-full bg-cyan" />}
                        {e.full_name}
                      </p>
                      <Badge tone={statusTone(e.status)}>{e.status}</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{e.subject || e.project_type}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{relativeTime(e.created_at)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-1 dark:border-white/10 dark:bg-navy/70">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Projects</h2>
            <Link href="/admin/projects" className="text-xs font-semibold text-blue hover:underline dark:text-cyan">View all</Link>
          </div>
          {recentProjects.length === 0 ? (
            <EmptyState icon={FolderOpen} title="No projects yet" description="Create your first client project to track progress." />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-white/5">
              {recentProjects.map((p) => (
                <li key={p.id} className="py-3">
                  <Link href={`/admin/projects/${p.id}`} className="group block">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue dark:text-white dark:group-hover:text-cyan">
                        {p.title}
                      </p>
                      <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {p.customer?.company_name || p.customer?.full_name || "Internal / unassigned"}
                      {p.deadline ? ` · Due ${formatShortDate(p.deadline)}` : ""}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                        <div className="h-full rounded-full bg-blue dark:bg-cyan" style={{ width: `${p.progress}%` }} />
                      </div>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{p.progress}%</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-1 dark:border-white/10 dark:bg-navy/70">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Activity</h2>
            <Link href="/admin/settings" className="text-xs font-semibold text-blue hover:underline dark:text-cyan">Audit log</Link>
          </div>
          {recentActivity.length === 0 ? (
            <EmptyState icon={Activity} title="No activity yet" description="Actions taken inside the admin suite are logged here." />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-white/5">
              {recentActivity.map((log) => (
                <li key={log.id} className="py-3">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{log.action.replace(/\./g, " · ")}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {log.actor?.full_name || log.actor?.email || "System"} · {relativeTime(log.created_at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

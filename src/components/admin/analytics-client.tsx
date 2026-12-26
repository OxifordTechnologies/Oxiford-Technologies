"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BarChart3, Eye, Globe, MousePointerClick, TrendingUp, Users } from "lucide-react";
import { apiJson, adminCardClass } from "@/lib/admin/format";
import type { AnalyticsSummary } from "@/types/admin";
import { Badge } from "@/components/admin/ui/badge";
import { DualBarChart } from "@/components/admin/ui/charts";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { DashboardSkeleton } from "@/components/admin/ui/skeletons";
import { StatCard } from "@/components/admin/ui/stat-card";

export function AnalyticsClient({ initialData }: { initialData?: AnalyticsSummary }) {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState<AnalyticsSummary | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);
  const loadedKeyRef = useRef<string | null>(initialData ? "30d" : null);
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    if (loadedKeyRef.current === range) return;
    loadedKeyRef.current = range;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    const res = await apiJson<AnalyticsSummary>(`/api/admin/analytics?range=${range}`, { signal: controller.signal });
    if (controller.signal.aborted) return;
    if (res.ok) setData(res.data);
    setLoading(false);
  }, [range]);

  useEffect(() => {
    void load();
    return () => abortRef.current?.abort();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">Insights</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Website Analytics</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Real first-party page views recorded in Supabase — zero invented numbers.</p>
        </div>
        <div className="flex gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-navy">
          {([["7d", "7 Days"], ["30d", "30 Days"], ["90d", "90 Days"], ["all", "All Time"]] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setRange(val)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${range === val ? "bg-blue text-white dark:bg-cyan dark:text-midnight" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading || !data ? (
        <DashboardSkeleton />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Page Views" value={data.totalViews} icon={Eye} tone="blue" />
            <StatCard label="Unique Visitors" value={data.uniqueVisitors} icon={Users} tone="cyan" hint="Daily privacy-hashed count" />
            <StatCard label="Enquiries" value={data.enquiriesCount} icon={MousePointerClick} tone="green" />
            <StatCard label="Conversion Rate" value={`${data.conversionRate}%`} icon={TrendingUp} tone="amber" hint="Enquiries ÷ unique visitors" />
          </div>

          <section className={`${adminCardClass} p-6`}>
            <h2 className="text-base font-semibold">Monthly Traffic & Enquiry Trends</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Comparison of real page views and submitted leads across the last 6 months</p>
            <div className="mt-4">
              <DualBarChart data={data.monthlyTrends} />
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className={`${adminCardClass} p-6`}>
              <h2 className="text-base font-semibold">Popular Pages</h2>
              {data.topPages.length === 0 ? (
                <div className="mt-4"><EmptyState icon={Globe} title="No page views yet" description="Views appear automatically as visitors navigate the public website." /></div>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-white/5">
                  {data.topPages.map((p) => (
                    <li key={p.path} className="flex items-center justify-between py-2.5">
                      <span className="truncate font-mono text-xs">{p.path}</span>
                      <span className="font-semibold">{p.views}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={`${adminCardClass} p-6`}>
              <h2 className="text-base font-semibold">Traffic Sources</h2>
              {data.topReferrers.length === 0 ? (
                <div className="mt-4"><EmptyState icon={BarChart3} title="No referrer data yet" description="External referrer hostnames appear when visitors click through from search or social." /></div>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-white/5">
                  {data.topReferrers.map((r) => (
                    <li key={r.host} className="flex items-center justify-between py-2.5">
                      <span className="truncate">{r.host}</span>
                      <span className="font-semibold">{r.visits}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className={`${adminCardClass} flex flex-wrap items-center justify-between gap-4 p-5`}>
            <div>
              <h2 className="text-sm font-semibold">Vercel Analytics Integration</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                First-party Supabase tracking is active. Set <code className="rounded bg-slate-100 px-1 dark:bg-white/10">NEXT_PUBLIC_VERCEL_ANALYTICS_ENABLED=true</code> when enabling Vercel Web Analytics in your Vercel dashboard.
              </p>
            </div>
            <Badge tone={data.vercelAnalyticsEnabled ? "green" : "neutral"}>
              {data.vercelAnalyticsEnabled ? "Enabled" : "Not enabled"}
            </Badge>
          </section>
        </>
      )}
    </div>
  );
}

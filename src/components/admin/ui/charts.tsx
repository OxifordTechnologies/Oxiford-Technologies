import { BarChart3 } from "lucide-react";
import { formatCurrency } from "@/lib/admin/format";
import type { MonthlyPoint } from "@/types/admin";
import { EmptyState } from "./empty-state";

export function BarChart({
  data,
  color = "#0b57c9",
  darkColor = "#00a8f0",
  valueFormat = "number",
  currency = "INR",
  emptyTitle = "No data yet",
  emptyDescription = "Data will appear here once records are created.",
}: {
  data: MonthlyPoint[];
  color?: string;
  darkColor?: string;
  valueFormat?: "number" | "currency";
  currency?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 0);
  if (!data.length || max === 0) {
    return <EmptyState icon={BarChart3} title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="w-full">
      <div className="flex h-48 items-end justify-between gap-2 pt-6 sm:gap-4" role="img" aria-label="Monthly bar chart">
        {data.map((point) => {
          const pct = Math.max(4, Math.round((point.value / max) * 100));
          return (
            <div key={point.label} className="group flex flex-1 flex-col items-center gap-2">
              <div className="relative flex h-40 w-full max-w-12 items-end justify-center">
                <span className="pointer-events-none absolute -top-6 rounded-md bg-navy px-1.5 py-0.5 text-[11px] font-medium text-white opacity-0 shadow-sm transition group-hover:opacity-100 dark:bg-cyan dark:text-midnight">
                  {valueFormat === "currency" ? formatCurrency(point.value, currency) : String(point.value)}
                </span>
                <div
                  className="w-full rounded-t-lg transition-all duration-300 group-hover:opacity-90"
                  style={{
                    height: `${point.value > 0 ? pct : 2}%`,
                    backgroundColor: point.value > 0 ? color : "rgba(148,163,184,0.25)",
                  }}
                  data-dark-color={darkColor}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{point.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DualBarChart({
  data,
  primaryLabel = "Views",
  secondaryLabel = "Enquiries",
}: {
  data: Array<{ label: string; views: number; enquiries: number }>;
  primaryLabel?: string;
  secondaryLabel?: string;
}) {
  const maxViews = Math.max(...data.map((d) => d.views), 0);
  const maxEnq = Math.max(...data.map((d) => d.enquiries), 0);
  if (!data.length || (maxViews === 0 && maxEnq === 0)) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No traffic trends recorded yet"
        description="Page views and enquiry trends populate automatically as visitors browse the public site."
      />
    );
  }
  const safeMax = Math.max(maxViews, maxEnq, 1);
  return (
    <div>
      <div className="mb-4 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-blue dark:bg-cyan" />{primaryLabel}</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-emerald-500" />{secondaryLabel}</span>
      </div>
      <div className="flex h-48 items-end justify-between gap-2 sm:gap-4">
        {data.map((d) => (
          <div key={d.label} className="group flex flex-1 flex-col items-center gap-2">
            <div className="relative flex h-40 w-full max-w-14 items-end justify-center gap-1">
              <div
                title={`${primaryLabel}: ${d.views}`}
                className="w-1/2 rounded-t-md bg-blue transition-all dark:bg-cyan"
                style={{ height: `${d.views > 0 ? Math.max(4, Math.round((d.views / safeMax) * 100)) : 2}%` }}
              />
              <div
                title={`${secondaryLabel}: ${d.enquiries}`}
                className="w-1/2 rounded-t-md bg-emerald-500 transition-all"
                style={{ height: `${d.enquiries > 0 ? Math.max(4, Math.round((d.enquiries / safeMax) * 100)) : 2}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

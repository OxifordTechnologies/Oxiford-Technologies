import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  tone = "blue",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  href?: string;
  tone?: "blue" | "cyan" | "green" | "amber" | "red";
}) {
  const iconWrap = {
    blue: "bg-blue/10 text-blue dark:bg-blue/20 dark:text-sky-300",
    cyan: "bg-cyan/15 text-sky-700 dark:bg-cyan/20 dark:text-cyan",
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    red: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  }[tone];

  const body = (
    <div
      className={cn(
        "group flex h-full flex-col justify-between rounded-2xl border border-mist bg-white p-5 shadow-[0_1px_3px_rgba(11,31,74,0.04)] transition dark:border-zinc-800 dark:bg-zinc-900",
        href && "hover:-translate-y-0.5 hover:border-blue/30 hover:shadow-md dark:hover:border-zinc-700",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">{label}</p>
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", iconWrap)}>
          <Icon className="size-4.5" aria-hidden />
        </span>
      </div>
      <div className="mt-4">
        <p className="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{value}</p>
        {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      </div>
    </div>
  );

  return href ? <Link href={href} className="block h-full">{body}</Link> : body;
}

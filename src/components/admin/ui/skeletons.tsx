export function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-56 rounded-xl bg-slate-200 dark:bg-white/10" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-slate-200/80 dark:bg-white/10" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-64 rounded-2xl bg-slate-200/80 dark:bg-white/10" />
        <div className="h-64 rounded-2xl bg-slate-200/80 dark:bg-white/10" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="animate-pulse divide-y divide-slate-100 p-4 dark:divide-white/5" role="status" aria-label="Loading records">
      <div className="flex gap-4 pb-3">
        <div className="h-3.5 w-1/4 rounded bg-slate-200 dark:bg-white/10" />
        <div className="h-3.5 w-1/4 rounded bg-slate-200 dark:bg-white/10" />
        <div className="h-3.5 w-1/6 rounded bg-slate-200 dark:bg-white/10" />
        <div className="ml-auto h-3.5 w-16 rounded bg-slate-200 dark:bg-white/10" />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-3.5">
          <div className="flex-1 space-y-1.5">
            <div className="h-3.5 w-44 max-w-[70%] rounded bg-slate-200/90 dark:bg-white/10" />
            <div className="h-3 w-32 max-w-[50%] rounded bg-slate-100 dark:bg-white/5" />
          </div>
          <div className="hidden h-5 w-24 rounded-full bg-slate-200/80 sm:block dark:bg-white/10" />
          <div className="h-3.5 w-20 rounded bg-slate-100 dark:bg-white/5" />
        </div>
      ))}
    </div>
  );
}

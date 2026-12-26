"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (next: number) => void;
}) {
  if (totalPages <= 1) {
    return (
      <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-white/10">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {total} {total === 1 ? "record" : "records"}
        </p>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-between gap-4 border-t border-slate-200 px-4 py-3 dark:border-white/10">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Page {page} of {totalPages} ({total} total)
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

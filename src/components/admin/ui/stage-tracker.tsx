"use client";
import { Check, PauseCircle } from "lucide-react";
import { mainPipelineStages } from "@/lib/validation/admin";
import type { PipelineStatus } from "@/types/admin";
import { cn } from "@/lib/utils/cn";

export function StageTracker({
  status,
  onSelect,
}: {
  status: PipelineStatus;
  onSelect?: (next: PipelineStatus) => void;
}) {
  const activeIndex = mainPipelineStages.findIndex((s) => s.value === status);
  const isInactive = activeIndex === -1;
  const activeStage = !isInactive ? mainPipelineStages[activeIndex] : null;

  return (
    <div className="rounded-2xl border border-mist bg-white p-4 shadow-[0_1px_3px_rgba(11,31,74,0.04)] sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-charcoal/55 dark:text-zinc-400">
          Project &amp; Customer Stage
        </p>
        {isInactive ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
            <PauseCircle className="size-3.5" aria-hidden /> Inactive: {status}
          </span>
        ) : (
          <span className="text-xs font-medium text-blue dark:text-cyan">
            Stage {activeIndex + 1} of {mainPipelineStages.length}
          </span>
        )}
      </div>

      {/* 7-Stage Stepper */}
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {mainPipelineStages.map((stage, idx) => {
          const completed = !isInactive && idx < activeIndex;
          const current = !isInactive && idx === activeIndex;
          return (
            <li key={stage.value}>
              <button
                type="button"
                onClick={() => onSelect?.(stage.value)}
                title={stage.description}
                className={cn(
                  "flex h-full w-full flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left transition",
                  current
                    ? "border-blue bg-blue/5 text-navy shadow-2xs ring-1 ring-blue/20 dark:border-cyan dark:bg-cyan/10 dark:text-white"
                    : completed
                      ? "border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:border-emerald-300 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200"
                      : "border-mist bg-paper/50 text-charcoal/65 hover:border-blue/30 hover:bg-white hover:text-navy dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400 dark:hover:border-zinc-700",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full text-[10px] font-bold",
                    current
                      ? "bg-blue text-white dark:bg-cyan dark:text-midnight"
                      : completed
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300",
                  )}
                >
                  {completed ? <Check className="size-3" strokeWidth={3} /> : stage.step}
                </span>
                <span className="text-[11px] font-semibold leading-tight">{stage.value}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {activeStage && (
        <p className="mt-3 text-xs text-charcoal/65 dark:text-zinc-400">
          <strong className="text-navy dark:text-white">{activeStage.value}:</strong> {activeStage.description}
        </p>
      )}
    </div>
  );
}

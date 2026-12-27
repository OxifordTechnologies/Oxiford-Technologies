"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { industries } from "@/data/industries";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export function IndustrySelector({ dark = true }: { dark?: boolean }) {
  const reduceMotion = useReducedMotion();
  const [id, setId] = useState(industries[0]!.id);
  const [shortlisted, setShortlisted] = useState<Record<string, string[]>>({});

  const currentIndex = Math.max(0, industries.findIndex((i) => i.id === id));
  const current = industries[currentIndex]!;
  const selectedFeatures = shortlisted[current.id] ?? [];

  function step(delta: number) {
    const next = (currentIndex + delta + industries.length) % industries.length;
    setId(industries[next]!.id);
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  }

  function toggleFeature(feature: string) {
    setShortlisted((prev) => {
      const list = prev[current.id] ?? [];
      const exists = list.includes(feature);
      return {
        ...prev,
        [current.id]: exists ? list.filter((f) => f !== feature) : [...list, feature],
      };
    });
  }

  const contactHref = selectedFeatures.length > 0 ? `/contact?industry=${current.id}` : "/contact";

  return (
    <div className="grid gap-8 lg:grid-cols-[270px_1fr] lg:items-start lg:gap-12">
      {/* Left Architectural Index Rail */}
      <div
        role="tablist"
        aria-label="Industries"
        aria-orientation="vertical"
        className={cn(
          "-mx-5 flex gap-1 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-y lg:px-0 lg:pb-0 lg:divide-y",
          dark ? "lg:border-white/10 lg:divide-white/10" : "lg:border-mist lg:divide-mist",
        )}
      >
        {industries.map((item, idx) => {
          const active = item.id === id;
          const pickedCount = (shortlisted[item.id] ?? []).length;
          const num = String(idx + 1).padStart(2, "0");

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={active}
              aria-controls="industry-panel"
              onClick={() => setId(item.id)}
              onKeyDown={handleTabKeyDown}
              className={cn(
                "group relative flex shrink-0 items-center gap-3 whitespace-nowrap px-3.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan lg:w-full lg:px-4 lg:py-4",
                active
                  ? dark
                    ? "text-white"
                    : "text-navy"
                  : dark
                    ? "text-softwhite/55 hover:text-softwhite/90"
                    : "text-charcoal/55 hover:text-navy",
              )}
            >
              {/* Active indicator bar */}
              {active && (
                <motion.span
                  layoutId="industry-active-bar"
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 34 }}
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-0.5 lg:inset-y-0 lg:left-0 lg:right-auto lg:h-auto lg:w-[2px]",
                    dark ? "bg-cyan" : "bg-blue",
                  )}
                />
              )}

              <span
                className={cn(
                  "font-mono text-xs tabular-nums transition-colors",
                  active
                    ? dark
                      ? "text-cyan"
                      : "text-blue"
                    : dark
                      ? "text-softwhite/35 group-hover:text-softwhite/60"
                      : "text-charcoal/35 group-hover:text-charcoal/60",
                )}
              >
                {num}
              </span>

              <span className="flex-1 font-display text-sm font-medium tracking-tight lg:text-[15px]">
                {item.name}
              </span>

              {pickedCount > 0 && (
                <span
                  className={cn(
                    "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                    dark ? "bg-cyan/15 text-cyan" : "bg-blue/10 text-blue",
                  )}
                >
                  {pickedCount}
                </span>
              )}

              <ArrowRight
                aria-hidden="true"
                className={cn(
                  "hidden size-3.5 transition-all lg:block",
                  active
                    ? dark
                      ? "translate-x-0 text-cyan opacity-100"
                      : "translate-x-0 text-blue opacity-100"
                    : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-50",
                )}
              />
            </button>
          );
        })}
      </div>

      {/* Right High-Contrast White Editorial Dossier */}
      <div
        id="industry-panel"
        role="tabpanel"
        aria-labelledby={`tab-${id}`}
        className={cn(
          "overflow-hidden rounded-2xl border bg-white text-charcoal",
          dark ? "border-white/15 shadow-2xl shadow-black/30" : "border-mist shadow-sm",
        )}
      >
        {/* Top Metadata & Navigation Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-mist px-6 py-3.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-semibold tabular-nums text-navy">
              {String(currentIndex + 1).padStart(2, "0")} / {String(industries.length).padStart(2, "0")}
            </span>
            <span className="h-3 w-px bg-mist" aria-hidden="true" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal/55">
              Industry Focus
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous industry"
              className="flex size-8 items-center justify-center rounded-lg border border-mist bg-white text-charcoal/70 transition hover:border-navy/30 hover:text-navy active:scale-95"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next industry"
              className="flex size-8 items-center justify-center rounded-lg border border-mist bg-white text-charcoal/70 transition hover:border-navy/30 hover:text-navy active:scale-95"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={id}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Dossier Header */}
            <div className="px-6 pb-6 pt-7 sm:px-8">
              <h3 className="font-display text-3xl font-semibold tracking-tight text-navy sm:text-4xl">
                {current.name}
              </h3>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-charcoal/75 sm:text-lg">
                {current.solution}
              </p>
            </div>

            {/* 2-Column Hairline-Divided Split */}
            <div className="grid border-t border-mist sm:grid-cols-2 sm:divide-x sm:divide-mist">
              {/* Left: Common bottlenecks */}
              <div className="p-6 sm:p-8">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal/50">
                  Common bottlenecks
                </h4>
                <ul className="mt-4 divide-y divide-mist/70">
                  {current.problems.map((problem) => (
                    <li
                      key={problem}
                      className="flex items-start gap-3 py-3 text-sm leading-relaxed text-charcoal/80 first:pt-0 last:pb-0"
                    >
                      <span aria-hidden="true" className="mt-0.5 shrink-0 font-mono text-charcoal/35">
                        —
                      </span>
                      <span>{problem}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right: Interactive feature shortlist */}
              <div className="border-t border-mist bg-paper/60 p-6 sm:border-t-0 sm:p-8">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue">
                    What we build
                  </h4>
                  <span className="text-[11px] text-charcoal/45">Select to shortlist</span>
                </div>
                <ul className="mt-4 divide-y divide-mist/80">
                  {current.features.map((feature) => {
                    const picked = selectedFeatures.includes(feature);
                    return (
                      <li key={feature} className="first:pt-0 last:pb-0">
                        <button
                          type="button"
                          aria-pressed={picked}
                          onClick={() => toggleFeature(feature)}
                          className="group flex w-full items-center justify-between gap-3 py-3 text-left text-sm transition-colors hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                        >
                          <span className={cn("transition-colors", picked ? "font-semibold text-navy" : "text-charcoal/80 group-hover:text-navy")}>
                            {feature}
                          </span>
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex size-5 shrink-0 items-center justify-center rounded-md border transition",
                              picked
                                ? "border-navy bg-navy text-white"
                                : "border-charcoal/25 bg-white text-transparent group-hover:border-navy/50",
                            )}
                          >
                            <Check className="size-3 stroke-[3]" />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-mist bg-paper/80 px-6 py-4 sm:px-8">
              <div className="flex flex-wrap items-center gap-4">
                <ButtonLink href={contactHref} variant="primary" className="group">
                  <span>Discuss your {current.name.toLowerCase()} project</span>
                  <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </ButtonLink>
                {selectedFeatures.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShortlisted((prev) => ({ ...prev, [current.id]: [] }))}
                    className="text-xs font-medium text-charcoal/60 underline-offset-4 transition hover:text-navy hover:underline"
                  >
                    Clear shortlist ({selectedFeatures.length})
                  </button>
                )}
              </div>

              <span className="text-xs font-medium text-charcoal/50">
                {selectedFeatures.length > 0
                  ? `${selectedFeatures.length} selected for scope`
                  : "Use arrow keys to browse sectors"}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

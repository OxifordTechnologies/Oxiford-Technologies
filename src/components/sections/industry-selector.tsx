"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Home,
  Rocket,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { industries } from "@/data/industries";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  restaurants: UtensilsCrossed,
  hotels: Building2,
  education: GraduationCap,
  healthcare: Stethoscope,
  retail: ShoppingBag,
  "real-estate": Home,
  "service-businesses": Wrench,
  startups: Rocket,
};

export function IndustrySelector({ dark = false }: { dark?: boolean }) {
  const reduceMotion = useReducedMotion();
  const [id, setId] = useState(industries[0]!.id);
  const [shortlisted, setShortlisted] = useState<Record<string, string[]>>({});
  const panelRef = useRef<HTMLDivElement>(null);

  const currentIndex = Math.max(0, industries.findIndex((i) => i.id === id));
  const current = industries[currentIndex]!;
  const CurrentIcon = INDUSTRY_ICONS[current.id] ?? Sparkles;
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

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!panelRef.current || e.pointerType !== "mouse") return;
    const rect = panelRef.current.getBoundingClientRect();
    panelRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    panelRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  const contactHref = selectedFeatures.length > 0 ? `/contact?industry=${current.id}` : "/contact";

  return (
    <div className="grid gap-6 lg:grid-cols-[290px_1fr] lg:gap-8">
      {/* Left Interactive Selector Rail */}
      <div
        role="tablist"
        aria-label="Industries"
        aria-orientation="vertical"
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:gap-2 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {industries.map((item) => {
          const active = item.id === id;
          const ItemIcon = INDUSTRY_ICONS[item.id] ?? Sparkles;
          const pickedCount = (shortlisted[item.id] ?? []).length;

          return (
            <button
              key={item.id}
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={active}
              aria-controls="industry-panel"
              onClick={() => setId(item.id)}
              onKeyDown={handleTabKeyDown}
              className={cn(
                "group relative flex min-h-12 shrink-0 items-center gap-3 whitespace-nowrap rounded-full border px-4 py-2.5 text-left text-sm font-semibold transition-colors duration-200 lg:w-full lg:rounded-2xl lg:px-3.5 lg:py-3 lg:text-[15px]",
                active
                  ? "border-transparent text-white"
                  : dark
                    ? "border-white/10 bg-white/[0.02] text-softwhite/70 hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
                    : "border-mist bg-white text-charcoal/75 hover:border-blue/35 hover:text-navy",
              )}
            >
              {active && (
                <motion.span
                  layoutId="industry-active-pill"
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 32 }}
                  className={cn(
                    "absolute inset-0 -z-0 rounded-full border lg:rounded-2xl",
                    dark
                      ? "border-cyan/45 bg-gradient-to-r from-blue/35 via-navy/85 to-cyan/25 shadow-lg"
                      : "border-navy bg-navy shadow-md",
                  )}
                />
              )}

              <span
                className={cn(
                  "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-xl transition-all duration-200",
                  active
                    ? "bg-cyan/15 text-cyan"
                    : dark
                      ? "bg-white/[0.06] text-softwhite/60 group-hover:bg-white/10 group-hover:text-cyan"
                      : "bg-paper text-navy/65 group-hover:bg-blue/[0.08] group-hover:text-blue",
                )}
              >
                <ItemIcon className="size-4" aria-hidden />
              </span>

              <span className="relative z-10 flex-1">{item.name}</span>

              {pickedCount > 0 && (
                <span className="relative z-10 inline-flex min-w-5 items-center justify-center rounded-full bg-cyan px-1.5 py-0.5 text-[10px] font-bold text-midnight">
                  {pickedCount}
                </span>
              )}

              {active && (
                <ChevronRight
                  aria-hidden
                  className="relative z-10 hidden size-4 text-cyan transition-transform lg:block"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Right Interactive Showcase Panel */}
      <div
        ref={panelRef}
        id="industry-panel"
        role="tabpanel"
        aria-labelledby={`tab-${id}`}
        onPointerMove={handlePointerMove}
        className={cn(
          "group/panel relative isolate min-h-[26rem] overflow-hidden rounded-[28px] border p-6 sm:p-8 lg:p-10",
          dark
            ? "border-white/12 bg-navy shadow-xl"
            : "border-mist bg-white shadow-[0_18px_45px_-18px_rgba(11,31,74,0.14)]",
        )}
      >
        {/* Crisp Oxiford top accent stripe */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-navy via-blue to-cyan"
        />

        {/* Subtle blue pointer spotlight on dark mode only */}
        {dark && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/panel:opacity-100"
            style={{
              background:
                "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgb(0 168 240 / 0.1), transparent 70%)",
            }}
          />
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={id}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full flex-col"
          >
            {/* Header row */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <motion.span
                  initial={reduceMotion ? false : { scale: 0.85, rotate: -6 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  className={cn(
                    "flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-sm sm:size-14",
                    dark ? "bg-cyan/15 text-cyan ring-1 ring-cyan/30" : "bg-navy text-cyan",
                  )}
                >
                  <CurrentIcon className="size-6 sm:size-7" aria-hidden />
                </motion.span>
                <div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em]",
                      dark
                        ? "border-cyan/25 bg-cyan/10 text-cyan"
                        : "border-blue/15 bg-blue/[0.06] text-blue",
                    )}
                  >
                    {String(currentIndex + 1).padStart(2, "0")} / {String(industries.length).padStart(2, "0")} · Industry Solution
                  </span>
                  <h3 className={cn("mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl", dark ? "text-white" : "text-navy")}>
                    {current.name}
                  </h3>
                </div>
              </div>

              {/* Prev / Next step controls */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous industry"
                  className={cn(
                    "flex size-9 items-center justify-center rounded-xl border transition active:scale-95",
                    dark
                      ? "border-white/15 bg-white/5 text-white/80 hover:border-cyan/50 hover:bg-cyan/15 hover:text-cyan"
                      : "border-mist bg-paper text-navy/75 hover:border-blue hover:bg-white hover:text-blue",
                  )}
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next industry"
                  className={cn(
                    "flex size-9 items-center justify-center rounded-xl border transition active:scale-95",
                    dark
                      ? "border-white/15 bg-white/5 text-white/80 hover:border-cyan/50 hover:bg-cyan/15 hover:text-cyan"
                      : "border-mist bg-paper text-navy/75 hover:border-blue hover:bg-white hover:text-blue",
                  )}
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>

            <p className={cn("mt-5 max-w-2xl text-base leading-relaxed sm:text-lg", dark ? "text-softwhite/85" : "text-charcoal/80")}>
              {current.solution}
            </p>

            {/* Two interactive cards */}
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              {/* Problems */}
              <div
                className={cn(
                  "rounded-2xl border p-5",
                  dark ? "border-white/10 bg-white/[0.04]" : "border-mist bg-paper/80",
                )}
              >
                <h4
                  className={cn(
                    "flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.08em]",
                    dark ? "text-cyan" : "text-navy",
                  )}
                >
                  <AlertCircle className={cn("size-4 shrink-0", dark ? "text-cyan" : "text-blue")} aria-hidden />
                  Problems we address
                </h4>
                <ul className="mt-4 space-y-2.5">
                  {current.problems.map((problem, idx) => (
                    <motion.li
                      key={problem}
                      initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.24, delay: idx * 0.06 }}
                      className={cn(
                        "flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-sm leading-snug",
                        dark ? "border-white/[0.06] bg-white/[0.03] text-softwhite/85" : "border-mist bg-white text-charcoal/85",
                      )}
                    >
                      <span aria-hidden className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", dark ? "bg-cyan" : "bg-blue/60")} />
                      <span>{problem}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Interactive Features Shortlist */}
              <div
                className={cn(
                  "rounded-2xl border p-5",
                  dark ? "border-cyan/20 bg-cyan/[0.04]" : "border-blue/15 bg-blue/[0.03]",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className={cn("flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.08em]", dark ? "text-cyan" : "text-blue")}>
                    <Sparkles className="size-4 shrink-0" aria-hidden />
                    Features we build
                  </h4>
                  <span className={cn("text-[11px] font-medium", dark ? "text-softwhite/55" : "text-charcoal/55")}>
                    Tap to shortlist
                  </span>
                </div>
                <ul className="mt-4 space-y-2">
                  {current.features.map((feature, idx) => {
                    const picked = selectedFeatures.includes(feature);
                    return (
                      <motion.li
                        key={feature}
                        initial={reduceMotion ? false : { opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.24, delay: idx * 0.06 }}
                      >
                        <motion.button
                          type="button"
                          whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                          aria-pressed={picked}
                          onClick={() => toggleFeature(feature)}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition",
                            picked
                              ? dark
                                ? "border-cyan/60 bg-cyan/15 font-semibold text-white"
                                : "border-blue bg-blue/[0.08] font-semibold text-navy"
                              : dark
                                ? "border-white/[0.08] bg-white/[0.03] text-softwhite/85 hover:border-cyan/40 hover:bg-cyan/[0.08] hover:text-white"
                                : "border-mist bg-white text-charcoal/85 hover:border-blue/40 hover:text-navy",
                          )}
                        >
                          <span>{feature}</span>
                          <span
                            aria-hidden
                            className={cn(
                              "flex size-5 shrink-0 items-center justify-center rounded-full border transition",
                              picked
                                ? dark
                                  ? "border-cyan bg-cyan text-midnight"
                                  : "border-blue bg-blue text-white"
                                : dark
                                  ? "border-white/25 text-transparent"
                                  : "border-charcoal/25 text-transparent",
                            )}
                          >
                            <Check className="size-3 stroke-[3]" />
                          </span>
                        </motion.button>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Footer CTA row */}
            <div
              className={cn(
                "mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-6",
                dark ? "border-white/10" : "border-mist",
              )}
            >
              <div className="flex flex-wrap items-center gap-3">
                <ButtonLink href={contactHref} variant={dark ? "primary" : "solid"} className="group">
                  <span>Discuss your {current.name.toLowerCase()} project</span>
                  <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </ButtonLink>
                {selectedFeatures.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShortlisted((prev) => ({ ...prev, [current.id]: [] }))}
                    className={cn(
                      "text-xs font-medium underline-offset-4 transition hover:underline",
                      dark ? "text-softwhite/60 hover:text-white" : "text-charcoal/60 hover:text-navy",
                    )}
                  >
                    Clear ({selectedFeatures.length})
                  </button>
                )}
              </div>

              <span className={cn("text-xs font-medium", dark ? "text-softwhite/55" : "text-charcoal/55")}>
                {selectedFeatures.length > 0
                  ? `${selectedFeatures.length} feature${selectedFeatures.length === 1 ? "" : "s"} shortlisted`
                  : "Use ← → keys or arrows to browse"}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

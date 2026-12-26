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

type AccentConfig = {
  icon: LucideIcon;
  glow: string;
  chip: string;
};

const INDUSTRY_ACCENTS: Record<string, AccentConfig> = {
  restaurants: {
    icon: UtensilsCrossed,
    glow: "rgb(249 115 22 / 0.22)",
    chip: "from-amber-400/20 to-orange-500/15 text-amber-300 ring-amber-400/30",
  },
  hotels: {
    icon: Building2,
    glow: "rgb(0 168 240 / 0.24)",
    chip: "from-cyan/25 to-blue/20 text-cyan ring-cyan/35",
  },
  education: {
    icon: GraduationCap,
    glow: "rgb(99 102 241 / 0.24)",
    chip: "from-indigo-400/25 to-blue/20 text-indigo-300 ring-indigo-400/35",
  },
  healthcare: {
    icon: Stethoscope,
    glow: "rgb(16 185 129 / 0.22)",
    chip: "from-emerald-400/20 to-cyan/15 text-emerald-300 ring-emerald-400/35",
  },
  retail: {
    icon: ShoppingBag,
    glow: "rgb(56 189 248 / 0.24)",
    chip: "from-sky-400/25 to-blue/20 text-sky-300 ring-sky-400/35",
  },
  "real-estate": {
    icon: Home,
    glow: "rgb(14 165 233 / 0.24)",
    chip: "from-cyan/20 to-teal-400/15 text-cyan ring-cyan/30",
  },
  "service-businesses": {
    icon: Wrench,
    glow: "rgb(59 130 246 / 0.24)",
    chip: "from-blue/30 to-cyan/20 text-sky-200 ring-sky-300/35",
  },
  startups: {
    icon: Rocket,
    glow: "rgb(168 85 247 / 0.22)",
    chip: "from-violet-400/25 to-cyan/20 text-violet-200 ring-violet-400/35",
  },
};

const DEFAULT_ACCENT: AccentConfig = {
  icon: Sparkles,
  glow: "rgb(0 168 240 / 0.24)",
  chip: "from-cyan/25 to-blue/20 text-cyan ring-cyan/35",
};

export function IndustrySelector({ dark = true }: { dark?: boolean }) {
  const reduceMotion = useReducedMotion();
  const [id, setId] = useState(industries[0]!.id);
  const [shortlisted, setShortlisted] = useState<Record<string, string[]>>({});
  const panelRef = useRef<HTMLDivElement>(null);

  const currentIndex = Math.max(0, industries.findIndex((i) => i.id === id));
  const current = industries[currentIndex]!;
  const accent = INDUSTRY_ACCENTS[current.id] ?? DEFAULT_ACCENT;
  const CurrentIcon = accent.icon;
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
          const itemAccent = INDUSTRY_ACCENTS[item.id] ?? DEFAULT_ACCENT;
          const ItemIcon = itemAccent.icon;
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
                  ? dark
                    ? "border-transparent text-white"
                    : "border-transparent text-navy"
                  : dark
                    ? "border-white/10 bg-white/[0.02] text-softwhite/70 hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
                    : "border-mist bg-white/80 text-charcoal/70 hover:border-blue/30 hover:text-blue",
              )}
            >
              {active && (
                <motion.span
                  layoutId="industry-active-pill"
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 32 }}
                  className={cn(
                    "absolute inset-0 -z-0 rounded-full border shadow-lg lg:rounded-2xl",
                    dark
                      ? "border-cyan/45 bg-gradient-to-r from-blue/30 via-navy/80 to-cyan/20 shadow-[0_10px_28px_-10px_rgba(0,168,240,0.45)]"
                      : "border-blue/25 bg-blue/5 shadow-sm",
                  )}
                />
              )}

              <span
                className={cn(
                  "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-xl transition-all duration-200",
                  active
                    ? dark
                      ? `bg-gradient-to-br ${itemAccent.chip} ring-1`
                      : "bg-blue text-white"
                    : dark
                      ? "bg-white/[0.06] text-softwhite/60 group-hover:bg-white/10 group-hover:text-cyan"
                      : "bg-paper text-charcoal/60 group-hover:text-blue",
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
                  className={cn(
                    "relative z-10 hidden size-4 transition-transform lg:block",
                    dark ? "text-cyan" : "text-blue",
                  )}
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
            ? "border-white/12 bg-gradient-to-br from-[#0d1f44]/95 via-[#091734]/95 to-[#07132b] shadow-[0_28px_60px_-20px_rgba(0,0,0,0.65)]"
            : "border-mist bg-white shadow-sm",
        )}
      >
        {/* Top shimmer line */}
        {dark && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/70 to-transparent"
          />
        )}

        {/* Ambient color glow per industry */}
        {dark && (
          <motion.div
            aria-hidden
            animate={{ background: `radial-gradient(circle at 85% 15%, ${accent.glow}, transparent 58%)` }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.55 }}
            className="pointer-events-none absolute inset-0 -z-10"
          />
        )}

        {/* Zero-rerender pointer spotlight */}
        {dark && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/panel:opacity-100"
            style={{
              background:
                "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgb(0 168 240 / 0.11), transparent 70%)",
            }}
          />
        )}

        {/* Subtle architectural grid */}
        {dark && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgb(255_255_255/0.025)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.025)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_80%_20%,#000_20%,transparent_75%)]"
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
                    "flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 shadow-lg sm:size-14",
                    accent.chip,
                  )}
                >
                  <CurrentIcon className="size-6 sm:size-7" aria-hidden />
                </motion.span>
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/25 bg-cyan/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan">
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
                      : "border-mist bg-paper text-charcoal hover:border-blue hover:text-blue",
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
                      : "border-mist bg-paper text-charcoal hover:border-blue hover:text-blue",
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
              <div className={cn("rounded-2xl border p-5 backdrop-blur-sm", dark ? "border-white/10 bg-white/[0.04]" : "border-mist bg-paper")}>
                <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.08em] text-amber-300">
                  <AlertCircle className="size-4 shrink-0" aria-hidden />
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
                      <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-300" />
                      <span>{problem}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              {/* Interactive Features Shortlist */}
              <div className={cn("rounded-2xl border p-5 backdrop-blur-sm", dark ? "border-cyan/20 bg-cyan/[0.04]" : "border-blue/15 bg-blue/[0.03]")}>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.08em] text-cyan">
                    <Sparkles className="size-4 shrink-0" aria-hidden />
                    Features we build
                  </h4>
                  <span className="text-[11px] font-medium text-softwhite/55">Tap to shortlist</span>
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
                              ? "border-cyan/60 bg-cyan/15 font-semibold text-white shadow-[0_0_20px_-8px_rgba(0,168,240,0.6)]"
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
                                ? "border-cyan bg-cyan text-midnight"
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
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <div className="flex flex-wrap items-center gap-3">
                <ButtonLink href={contactHref} variant="primary" className="group">
                  <span>Discuss your {current.name.toLowerCase()} project</span>
                  <ArrowRight className="ml-2 size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </ButtonLink>
                {selectedFeatures.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShortlisted((prev) => ({ ...prev, [current.id]: [] }))}
                    className="text-xs font-medium text-softwhite/60 underline-offset-4 transition hover:text-white hover:underline"
                  >
                    Clear ({selectedFeatures.length})
                  </button>
                )}
              </div>

              <span className="text-xs font-medium text-softwhite/55">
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

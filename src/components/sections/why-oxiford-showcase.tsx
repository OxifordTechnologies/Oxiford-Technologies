"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Layers,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { reasons } from "@/data/site";
import { cn } from "@/lib/utils/cn";

type ReasonMeta = {
  icon: LucideIcon;
  badge: string;
  outcomes: [string, string, string];
};

const REASON_META: Record<string, ReasonMeta> = {
  "Built around your workflow": {
    icon: Workflow,
    badge: "Tailored Fit",
    outcomes: [
      "Designed around your daily operations",
      "No bloated cookie-cutter templates",
      "Direct communication with the builders",
    ],
  },
  "Honest scope and communication": {
    icon: MessageSquare,
    badge: "Transparency",
    outcomes: [
      "Clear written milestones before coding",
      "Plain-language updates with no jargon",
      "Predictable scope with zero hidden surprises",
    ],
  },
  "Secure by default": {
    icon: ShieldCheck,
    badge: "Built-In Security",
    outcomes: [
      "Server-side validation & access control",
      "Encrypted HTTPS & protected data storage",
      "Spam and abuse protection on public forms",
    ],
  },
  "Modern, maintainable stack": {
    icon: Layers,
    badge: "Future-Proof",
    outcomes: [
      "Fast Next.js, React & TypeScript architecture",
      "Clean, well-structured codebase",
      "Easy for any future engineer to extend",
    ],
  },
  "Room to grow": {
    icon: TrendingUp,
    badge: "Scalable",
    outcomes: [
      "Launch a focused v1 quickly",
      "Add modules, roles & automation over time",
      "Built to scale as your business grows",
    ],
  },
};

const DEFAULT_META: ReasonMeta = {
  icon: Check,
  badge: "Core Principle",
  outcomes: [
    "Practical engineering focused on results",
    "Direct, honest collaboration",
    "Built to last and easy to maintain",
  ],
};

export function WhyOxifordShowcase() {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const current = reasons[activeIndex] ?? reasons[0]!;
  const currentMeta = REASON_META[current.title] ?? DEFAULT_META;
  const CurrentIcon = currentMeta.icon;
  const num = String(activeIndex + 1).padStart(2, "0");

  return (
    <div className="grid gap-10 lg:grid-cols-[0.95fr_1.25fr] lg:items-start lg:gap-14">
      {/* Left Sticky Heading + Live Spotlight Card */}
      <div className="lg:sticky lg:top-28">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">Why Oxiford</p>
        <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-navy sm:text-4xl">
          Why work with Oxiford
        </h2>
        <p className="mt-3 max-w-md text-base leading-relaxed text-charcoal/75">
          Hover or select any pillar to see what working with our team actually looks like from day one to launch.
        </p>

        {/* Desktop Spotlight Card */}
        <div className="relative mt-7 hidden overflow-hidden rounded-[26px] border border-cyan/25 bg-gradient-to-br from-[#07132b] via-[#0b1f4a] to-[#0b3375] p-6 text-white shadow-[0_24px_54px_-18px_rgba(7,19,43,0.45)] lg:block">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/75 to-transparent"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-[radial-gradient(circle,rgb(0_168_240/0.24),transparent_68%)]"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={current.title}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/30 bg-cyan/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan">
                  {num} / {String(reasons.length).padStart(2, "0")} · {currentMeta.badge}
                </span>
                <span className="flex size-11 items-center justify-center rounded-xl bg-white/10 text-cyan ring-1 ring-white/15">
                  <CurrentIcon className="size-5" aria-hidden />
                </span>
              </div>

              <h3 className="mt-5 font-display text-xl font-semibold text-white">{current.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-softwhite/80">{current.text}</p>

              <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan/80">
                What this means for you
              </p>
              <ul className="mt-2.5 space-y-2">
                {currentMeta.outcomes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-softwhite/90">
                    <span
                      aria-hidden
                      className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-cyan/20 text-cyan"
                    >
                      <Check className="size-2.5 stroke-[3]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>

          <div className="relative mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Spotlight pillar selector">
              {reasons.map((reason, i) => (
                <button
                  key={reason.title}
                  type="button"
                  role="tab"
                  aria-selected={i === activeIndex}
                  aria-label={`View ${reason.title}`}
                  onClick={() => setActiveIndex(i)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-200",
                    i === activeIndex ? "w-6 bg-cyan" : "w-2 bg-white/25 hover:bg-white/50",
                  )}
                />
              ))}
            </div>
            <Link
              href="/contact"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-cyan transition hover:text-white"
            >
              <span>Start a project</span>
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      {/* Right Interactive Pillar Cards */}
      <div className="space-y-3.5">
        {reasons.map((reason, i) => {
          const meta = REASON_META[reason.title] ?? DEFAULT_META;
          const Icon = meta.icon;
          const active = i === activeIndex;
          const stepNum = String(i + 1).padStart(2, "0");

          return (
            <motion.button
              key={reason.title}
              type="button"
              onMouseEnter={() => setActiveIndex(i)}
              onFocus={() => setActiveIndex(i)}
              onClick={() => setActiveIndex(i)}
              aria-expanded={active}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "group relative w-full overflow-hidden rounded-2xl border p-5 text-left transition duration-300 sm:p-6",
                active
                  ? "border-cyan/50 bg-white shadow-[0_18px_38px_-16px_rgba(11,87,201,0.22)] ring-1 ring-cyan/20 lg:-translate-x-1"
                  : "border-navy/8 bg-white/85 shadow-2xs hover:border-blue/25 hover:bg-white hover:shadow-md",
              )}
            >
              {active && (
                <motion.span
                  layoutId="why-oxiford-bar"
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-navy via-blue to-cyan"
                />
              )}

              <div className="flex items-start gap-4 pl-1">
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 sm:size-12",
                    active
                      ? "bg-gradient-to-br from-navy via-[#0c2d6b] to-blue text-cyan shadow-[0_8px_18px_-6px_rgba(11,87,201,0.5)] ring-1 ring-cyan/30"
                      : "bg-blue/[0.07] text-blue ring-1 ring-blue/10 group-hover:bg-blue/12",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue/80">
                      {stepNum} · {meta.badge}
                    </span>
                    <ChevronRight
                      aria-hidden
                      className={cn(
                        "size-4 transition-transform duration-200",
                        active ? "rotate-90 text-cyan lg:rotate-0 lg:translate-x-0.5" : "text-charcoal/30 group-hover:text-blue",
                      )}
                    />
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-navy sm:text-xl">
                    {reason.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-charcoal/75 sm:text-[15px]">
                    {reason.text}
                  </p>

                  {/* Mobile / Tablet inline expandable outcomes */}
                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.div
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden lg:hidden"
                      >
                        <ul className="mt-4 space-y-2 border-t border-mist pt-3.5">
                          {meta.outcomes.map((item) => (
                            <li key={item} className="flex items-start gap-2.5 text-sm text-navy/85">
                              <span
                                aria-hidden
                                className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-cyan/15 text-blue"
                              >
                                <Check className="size-2.5 stroke-[3]" />
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

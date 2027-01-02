"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import {
  Check,
  Code2,
  Compass,
  Map as MapIcon,
  Palette,
  Rocket,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { processSteps } from "@/data/site";

type StepMeta = {
  icon: LucideIcon;
  phase: string;
  deliverables: [string, string];
};

const STEP_META: Record<string, StepMeta> = {
  Discover: {
    icon: Compass,
    phase: "Alignment",
    deliverables: ["Goal & user mapping", "Success criteria"],
  },
  Plan: {
    icon: MapIcon,
    phase: "Architecture",
    deliverables: ["Clear scope & roadmap", "Milestone plan"],
  },
  Design: {
    icon: Palette,
    phase: "Experience",
    deliverables: ["Key screen designs", "User flow review"],
  },
  Build: {
    icon: Code2,
    phase: "Engineering",
    deliverables: ["Iterative builds", "Early working demos"],
  },
  Test: {
    icon: ShieldCheck,
    phase: "Quality & Security",
    deliverables: ["Real-device testing", "Security checks"],
  },
  "Launch and support": {
    icon: Rocket,
    phase: "Delivery",
    deliverables: ["Production launch", "Ongoing support"],
  },
};

const DEFAULT_META: StepMeta = {
  icon: Compass,
  phase: "Step",
  deliverables: ["Clear milestones", "Direct updates"],
};

export function ProcessTimeline() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative ml-3.5 pl-8 sm:ml-6 sm:pl-14">
      {/* Background track */}
      <span
        aria-hidden
        className="absolute left-0 top-5 bottom-5 w-[3px] -translate-x-1/2 rounded-full bg-mist"
      />
      {/* Animated gradient scroll-progress beam */}
      <motion.span
        aria-hidden
        style={{ scaleY: reduce ? 1 : progress }}
        className="absolute left-0 top-5 bottom-5 w-[3px] -translate-x-1/2 origin-top rounded-full bg-gradient-to-b from-navy via-blue to-cyan shadow-[0_0_14px_rgba(0,168,240,0.55)]"
      />

      {processSteps.map((step, i) => {
        const meta = STEP_META[step.title] ?? DEFAULT_META;
        const StepIcon = meta.icon;
        const num = String(i + 1).padStart(2, "0");

        return (
          <motion.li
            key={step.title}
            initial={reduce ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="group relative pb-6 last:pb-0 sm:pb-7"
          >
            {/* Numbered gradient node centered on the track */}
            <span className="absolute -left-8 top-6 z-10 flex size-8 -translate-x-1/2 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-navy via-[#0c2d6b] to-blue text-xs font-bold text-white shadow-[0_8px_20px_-4px_rgba(11,87,201,0.45)] ring-1 ring-cyan/30 transition duration-300 group-hover:scale-110 group-hover:shadow-[0_12px_26px_-4px_rgba(0,168,240,0.55)] motion-reduce:transform-none sm:-left-14 sm:top-7 sm:size-11 sm:text-sm">
              {i + 1}
            </span>

            {/* Horizontal connector tick */}
            <span
              aria-hidden
              className="pointer-events-none absolute -left-5 top-[2.65rem] hidden h-px w-5 bg-gradient-to-r from-cyan/60 to-mist transition-colors group-hover:from-cyan group-hover:to-blue/40 sm:-left-8 sm:top-[3.1rem] sm:block sm:w-8"
            />

            {/* Elevated process card */}
            <div className="relative overflow-hidden rounded-[22px] border border-navy/10 bg-gradient-to-br from-white via-white to-[#f5f9ff] p-5 pl-6 shadow-[0_12px_30px_-16px_rgba(11,31,74,0.14)] ring-1 ring-inset ring-white transition duration-300 group-hover:-translate-y-1 group-hover:border-cyan/40 group-hover:shadow-[0_20px_40px_-18px_rgba(11,87,201,0.22)] motion-reduce:transform-none sm:p-6 sm:pl-7">
              {/* Left gradient accent bar */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-navy via-blue to-cyan opacity-75 transition-opacity group-hover:opacity-100"
              />
              {/* Subtle top-right radial glow */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-[radial-gradient(circle,rgb(0_168_240/0.12),transparent_68%)] opacity-80 transition-opacity group-hover:opacity-100"
              />
              {/* Editorial faint watermark number */}
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-3 right-5 select-none font-display text-7xl font-bold leading-none text-navy/[0.035] transition-colors group-hover:text-blue/[0.06] sm:text-8xl"
              >
                {num}
              </span>

              <div className="relative grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-8">
                {/* Left content zone */}
                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue/[0.08] text-blue ring-1 ring-blue/15 transition duration-300 group-hover:bg-navy group-hover:text-cyan group-hover:ring-cyan/30 sm:size-12 sm:rounded-2xl">
                    <StepIcon className="size-5 sm:size-6" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue">
                      Step {num} · {meta.phase}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-navy sm:text-[1.35rem]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-charcoal/75 sm:text-[15px]">
                      {step.text}
                    </p>
                  </div>
                </div>

                {/* Right balanced deliverables zone */}
                <div className="rounded-2xl border border-navy/[0.07] bg-white/80 p-3.5 shadow-2xs backdrop-blur-xs lg:min-w-[235px]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-charcoal/50">
                    Key deliverables
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {meta.deliverables.map((item) => (
                      <li key={item} className="flex items-center gap-2 text-xs font-medium text-navy/85">
                        <span
                          aria-hidden
                          className="flex size-4 shrink-0 items-center justify-center rounded-full bg-cyan/15 text-blue"
                        >
                          <Check className="size-2.5 stroke-[3]" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

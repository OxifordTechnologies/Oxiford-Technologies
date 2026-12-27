"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  Layers,
  Lightbulb,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils/cn";

type TabId = "overview" | "features" | "deliverables";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: Lightbulb },
  { id: "features", label: "Key Features", icon: Sparkles },
  { id: "deliverables", label: "Deliverables & Scope", icon: Layers },
];

export function ProjectDetailsTabs({ project }: { project: Project }) {
  const reduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const challenge =
    project.challenge ||
    `Creating a fast, clear, and trustworthy ${project.category.toLowerCase()} experience that helps visitors immediately understand the value and take action without friction.`;
  const solution =
    project.solution ||
    project.description ||
    project.summary;
  const deliverables =
    project.deliverables && project.deliverables.length > 0
      ? project.deliverables
      : [
          "Responsive UI crafted for mobile, tablet, and desktop",
          "Structured user journeys focused on clarity and ease of use",
          "Performance-minded frontend architecture and clean assets",
          "Production-ready deployment and quality checks",
        ];
  const tags = project.highlights?.length ? project.highlights : project.tech;

  return (
    <div className="rounded-3xl border border-mist bg-paper/60 p-5 shadow-xs sm:p-7">
      {/* Pill Tabs */}
      <div
        role="tablist"
        aria-label="Project details sections"
        className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-mist bg-white p-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue",
                active ? "text-white" : "text-navy/75 hover:bg-paper hover:text-navy",
              )}
            >
              {active && (
                <motion.span
                  layoutId="project-detail-tab-pill"
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-navy shadow-sm"
                />
              )}
              <Icon className="relative z-10 size-4" aria-hidden="true" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          role="tabpanel"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-mist bg-white p-5 shadow-2xs">
                  <div className="mb-3 inline-flex size-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/70">
                    <Target className="size-4.5" aria-hidden="true" />
                  </div>
                  <h2 className="font-display text-base font-semibold text-navy">The Challenge</h2>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{challenge}</p>
                </div>

                <div className="rounded-2xl border border-mist bg-white p-5 shadow-2xs">
                  <div className="mb-3 inline-flex size-9 items-center justify-center rounded-xl bg-cyan/10 text-blue ring-1 ring-cyan/25">
                    <Rocket className="size-4.5" aria-hidden="true" />
                  </div>
                  <h2 className="font-display text-base font-semibold text-navy">Our Solution</h2>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{solution}</p>
                </div>
              </div>

              {project.audience && (
                <div className="flex items-start gap-3 rounded-2xl border border-blue/15 bg-gradient-to-r from-white to-cyan/[0.06] p-4">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy text-cyan">
                    <Users className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue">Ideal For / Audience</p>
                    <p className="mt-0.5 text-sm font-medium text-navy">{project.audience}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "features" && (
            <div className="grid gap-3.5 sm:grid-cols-2">
              {project.features.map((feature, idx) => (
                <div
                  key={feature}
                  className="group rounded-2xl border border-mist bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-cyan/45 hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-xs font-bold text-navy transition group-hover:bg-navy group-hover:text-cyan">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-sm font-semibold leading-snug text-navy">{feature}</p>
                      <p className="mt-1 text-xs leading-relaxed text-charcoal/65">
                        Designed for smooth usability across phones, tablets, and desktops.
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "deliverables" && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-mist bg-white p-5">
                <div className="mb-3 flex items-center gap-2">
                  <ShieldCheck className="size-4.5 text-emerald-600" aria-hidden="true" />
                  <h2 className="font-display text-base font-semibold text-navy">Included Deliverables</h2>
                </div>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-charcoal/80">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {tags.length > 0 && (
                <div className="rounded-2xl border border-mist bg-white p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-blue">
                    {project.tech.length > 0 ? "Technologies & Tools" : "Key Highlights"}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tags.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-blue/15 bg-paper px-3 py-1 text-xs font-semibold text-navy"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

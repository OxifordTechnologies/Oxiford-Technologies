"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Sparkles,
} from "lucide-react";
import type { Service } from "@/data/services";
import type { Project } from "@/data/projects";
import { ButtonLink } from "@/components/ui/button";
import { ServiceIcon } from "@/components/ui/service-icon";
import { cn } from "@/lib/utils/cn";

export function ServicesShowcase({
  services,
  projects,
}: {
  services: Service[];
  projects: Project[];
}) {
  const reduceMotion = useReducedMotion();
  const [activeSlug, setActiveSlug] = useState(services[0]?.slug ?? "");
  const [shortlisted, setShortlisted] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash && services.some((s) => s.slug === hash)) {
        setActiveSlug(hash);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [services]);

  if (services.length === 0) return null;

  const currentIndex = Math.max(
    0,
    services.findIndex((s) => s.slug === activeSlug),
  );
  const current = services[currentIndex]!;
  const selectedFeatures = shortlisted[current.slug] ?? [];
  const relatedProjects = current.examples
    .map((slug) => projects.find((p) => p.slug === slug))
    .filter((p): p is Project => Boolean(p));

  const selectService = (slug: string, scrollToExplorer = false) => {
    setActiveSlug(slug);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${slug}`);
      if (scrollToExplorer) {
        const el = document.getElementById("services-explorer");
        el?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    }
  };

  const step = (delta: number) => {
    const next = (currentIndex + delta + services.length) % services.length;
    selectService(services[next]!.slug);
  };

  const toggleFeature = (feature: string) => {
    setShortlisted((prev) => {
      const existing = prev[current.slug] ?? [];
      const next = existing.includes(feature)
        ? existing.filter((f) => f !== feature)
        : [...existing, feature];
      return { ...prev, [current.slug]: next };
    });
  };

  const clearSelected = () => {
    setShortlisted((prev) => ({ ...prev, [current.slug]: [] }));
  };

  return (
    <>
      {/* Interactive Services Explorer */}
      <section
        id="services-explorer"
        className="scroll-mt-24 bg-white pb-8 pt-4 sm:pb-10 sm:pt-5 lg:pb-12 lg:pt-6"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-7">
            {/* Left Interactive Selector */}
            <div
              role="tablist"
              aria-label="Choose a service"
              className="flex gap-2 overflow-x-auto pb-1 lg:col-span-4 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {services.map((s) => {
                const active = s.slug === current.slug;
                const pickedCount = shortlisted[s.slug]?.length ?? 0;
                return (
                  <button
                    key={s.slug}
                    id={`service-tab-${s.slug}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls="service-detail-panel"
                    onClick={() => selectService(s.slug)}
                    className={cn(
                      "group relative flex shrink-0 items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue lg:w-full",
                      active
                        ? "border-navy bg-gradient-to-r from-[#07132B] via-[#0B1F4A] to-[#0B3D91] text-white shadow-[0_14px_30px_-14px_rgba(11,31,74,0.55)]"
                        : "border-mist/90 bg-white text-navy hover:translate-x-0.5 hover:border-blue/35 hover:shadow-sm",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                        active
                          ? "bg-white/12 text-cyan ring-1 ring-white/15"
                          : "bg-blue/10 text-blue group-hover:bg-navy group-hover:text-white",
                      )}
                    >
                      <ServiceIcon name={s.icon} className="size-4.5" />
                    </span>

                    <span className="flex-1 whitespace-nowrap lg:whitespace-normal">{s.title}</span>

                    {pickedCount > 0 && (
                      <span
                        className={cn(
                          "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                          active ? "bg-cyan text-midnight" : "bg-blue text-white",
                        )}
                      >
                        {pickedCount}
                      </span>
                    )}

                    {active && (
                      <ChevronRight
                        aria-hidden
                        className="hidden size-4 shrink-0 text-cyan lg:block"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Interactive Detail Panel */}
            <div
              id="service-detail-panel"
              role="tabpanel"
              aria-labelledby={`service-tab-${current.slug}`}
              className="relative overflow-hidden rounded-2xl border border-mist/90 bg-white shadow-[0_20px_50px_-24px_rgba(11,31,74,0.18)] lg:col-span-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-navy via-blue to-cyan"
              />

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.slug}
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="p-5 sm:p-7"
                >
                  {/* Panel Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-mist/80 pb-5">
                    <div className="flex items-start gap-3.5">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-navy to-blue text-white shadow-md shadow-blue/20">
                        <ServiceIcon name={current.icon} className="size-5.5" />
                      </span>
                      <div>
                        <h2 className="font-display text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
                          {current.title}
                        </h2>
                        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-charcoal/80 sm:text-base">
                          {current.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => step(-1)}
                        aria-label="Previous service"
                        className="flex size-9 items-center justify-center rounded-xl border border-mist bg-paper text-navy/75 transition hover:border-blue hover:bg-white hover:text-blue active:scale-95"
                      >
                        <ChevronLeft className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => step(1)}
                        aria-label="Next service"
                        className="flex size-9 items-center justify-center rounded-xl border border-mist bg-paper text-navy/75 transition hover:border-blue hover:bg-white hover:text-blue active:scale-95"
                      >
                        <ChevronRight className="size-4" />
                      </button>
                    </div>
                  </div>

                  {/* Problems & Interactive Feature Shortlist */}
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-mist/80 bg-paper/65 p-4">
                      <div className="flex items-center gap-2">
                        <AlertCircle aria-hidden className="size-4 text-amber-600" />
                        <h3 className="text-sm font-semibold text-navy">Problems we solve</h3>
                      </div>
                      <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-charcoal/80">
                        {current.problems.map((problem) => (
                          <li key={problem} className="flex items-start gap-2.5">
                            <span
                              aria-hidden
                              className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-500"
                            />
                            <span>{problem}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-mist/80 bg-paper/65 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles aria-hidden className="size-4 text-blue" />
                          <h3 className="text-sm font-semibold text-navy">Key features</h3>
                        </div>
                        <span className="text-[11px] font-medium text-charcoal/55">
                          Click to select
                        </span>
                      </div>
                      <ul className="mt-3 space-y-2">
                        {current.features.map((feature) => {
                          const picked = selectedFeatures.includes(feature);
                          return (
                            <li key={feature}>
                              <button
                                type="button"
                                onClick={() => toggleFeature(feature)}
                                aria-pressed={picked}
                                className={cn(
                                  "flex w-full items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-sm transition-all duration-200",
                                  picked
                                    ? "border-blue/40 bg-blue/[0.08] font-medium text-navy shadow-2xs"
                                    : "border-mist/80 bg-white text-charcoal/85 hover:border-blue/30 hover:bg-blue/[0.03]",
                                )}
                              >
                                <span
                                  aria-hidden
                                  className={cn(
                                    "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                                    picked
                                      ? "border-blue bg-blue text-white"
                                      : "border-slate-300 bg-white text-transparent",
                                  )}
                                >
                                  <Check className="size-3" />
                                </span>
                                <span className="leading-snug">{feature}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>

                  {/* Our Approach */}
                  <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue/15 bg-gradient-to-r from-paper to-cyan/[0.06] p-4">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy text-cyan">
                      <Compass aria-hidden className="size-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue">
                        Our approach
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-charcoal/80">
                        {current.approach}
                      </p>
                    </div>
                  </div>

                  {/* Related Projects */}
                  {relatedProjects.length > 0 && (
                    <div className="mt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal/55">
                        Related projects
                      </p>
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {relatedProjects.map((project) => (
                          <li key={project.slug}>
                            <Link
                              href={`/projects/${project.slug}`}
                              className="inline-flex min-h-8.5 items-center gap-1 rounded-full border border-blue/15 bg-paper px-3.5 text-xs font-semibold text-blue transition hover:border-blue/40 hover:bg-blue/5"
                            >
                              {project.name}
                              <ArrowUpRight aria-hidden className="size-3.5" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Bottom CTA Bar */}
                  <div className="mt-6 flex flex-col gap-3 border-t border-mist/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-xs text-charcoal/65 sm:text-sm">
                      {selectedFeatures.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-navy">
                            {selectedFeatures.length} {selectedFeatures.length === 1 ? "feature" : "features"} shortlisted
                          </span>
                          <button
                            type="button"
                            onClick={clearSelected}
                            className="font-semibold text-blue underline-offset-4 hover:underline"
                          >
                            Clear
                          </button>
                        </div>
                      ) : (
                        <span>Select features above or share your custom goals with our team.</span>
                      )}
                    </div>
                    <ButtonLink href="/contact" variant="primary" className="shrink-0">
                      Discuss {current.title}
                    </ButtonLink>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive All Services Overview Grid */}
      <section className="bg-paper py-10 sm:py-12 lg:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-display text-2xl font-semibold leading-tight text-navy sm:text-3xl">
              All services at a glance
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/75 sm:text-base">
              Click any service to explore its workflow, features, and related work.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => {
              const active = s.slug === current.slug;
              return (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => selectService(s.slug, true)}
                  className={cn(
                    "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:border-blue/40 hover:shadow-[0_14px_28px_-14px_rgba(11,87,201,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue",
                    active ? "border-blue/50 ring-1 ring-blue/20 shadow-sm" : "border-mist/90 shadow-2xs",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-blue via-cyan to-blue/40 transition-transform duration-300 ease-out",
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                  <span
                    className={cn(
                      "flex size-10 items-center justify-center rounded-xl transition-all duration-300",
                      active
                        ? "bg-gradient-to-br from-navy to-blue text-white shadow-sm"
                        : "bg-blue/10 text-blue group-hover:scale-105 group-hover:bg-navy group-hover:text-white",
                    )}
                  >
                    <ServiceIcon name={s.icon} className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-navy transition-colors group-hover:text-blue">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75">{s.short}</p>
                  <span
                    aria-hidden
                    className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-blue"
                  >
                    <span>{active ? "Viewing now" : "Explore"}</span>
                    <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

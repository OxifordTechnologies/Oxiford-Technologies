"use client";
import { useMemo, useState } from "react";
import type { Project } from "@/data/projects";
import { ProjectCard } from "./project-card";
import { cn } from "@/lib/utils/cn";

export function ProjectsExplorer({ projects }: { projects: Project[] }) {
  const categories = useMemo(() => {
    const preferred = ["Full-Stack", "Web Apps", "Games", "E-Commerce"];
    const available = new Set(projects.map((project) => project.category));
    return [
      "All Projects",
      ...preferred.filter((category) => available.has(category)),
      ...Array.from(available).filter((category) => !preferred.includes(category)),
    ];
  }, [projects]);
  const [active, setActive] = useState("All Projects");
  const shown = active === "All Projects" ? projects : projects.filter((p) => p.category === active);

  return (
    <div>
      <div className="flex flex-col gap-3 pb-1 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter projects by category" className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActive(c)}
              aria-pressed={c === active}
              className={cn(
                "min-h-9 shrink-0 rounded-full border px-4 text-xs font-semibold transition duration-200 sm:text-sm",
                c === active
                  ? "border-cyan/60 bg-cyan/15 text-white shadow-[0_0_18px_-6px_rgba(0,168,240,0.55)]"
                  : "border-white/12 bg-white/[0.04] text-softwhite/75 hover:border-white/25 hover:bg-white/[0.08] hover:text-white",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="shrink-0 text-xs font-medium text-softwhite/60 sm:text-sm" aria-live="polite">
          {shown.length === projects.length
            ? `${projects.length} ${projects.length === 1 ? "project" : "projects"}`
            : `${shown.length} of ${projects.length} projects`}
        </p>
      </div>
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {shown.map((p) => <li key={p.slug} className="relative"><ProjectCard project={p} /></li>)}
      </ul>
    </div>
  );
}

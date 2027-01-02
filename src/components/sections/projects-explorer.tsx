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
      <div role="group" aria-label="Filter projects by category" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3 sm:mx-0 sm:flex-wrap sm:px-0">
        {categories.map((c) => (
          <button key={c} type="button" onClick={() => setActive(c)} aria-pressed={c === active}
            className={cn("min-h-10 shrink-0 rounded-full border px-5 text-sm font-semibold transition duration-200",
              c === active ? "border-cyan bg-cyan/10 text-cyan shadow-md shadow-blue/15" : "border-white/15 bg-white/[0.03] text-softwhite/75 hover:-translate-y-0.5 hover:border-cyan/40 hover:text-cyan")}>
            {c}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-softwhite/55" aria-live="polite">{shown.length} {shown.length === 1 ? "project" : "projects"}</p>
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {shown.map((p) => <li key={p.slug} className="relative"><ProjectCard project={p} /></li>)}
      </ul>
    </div>
  );
}

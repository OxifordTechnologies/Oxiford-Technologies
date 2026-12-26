import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { isAllowedImage } from "@/lib/utils/content";
import type { Project } from "@/data/projects";

/** Placeholder interface preview until a real image is uploaded for the project. */
export function ProjectVisual({
  project,
  aspectClass = "aspect-[2.32/1]",
}: {
  project: Project;
  aspectClass?: string;
}) {
  if (isAllowedImage(project.image)) {
    return (
      <Image
        src={project.image}
        alt={`${project.name} project screenshot`}
        width={1920}
        height={828}
        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
        className={`${aspectClass} w-full object-cover object-top`}
      />
    );
  }
  return (
    <div role="img" aria-label={`${project.name} project preview`} className={`relative ${aspectClass} w-full overflow-hidden bg-navy`}>
      <div className="absolute inset-4 flex gap-3">
        <div className="hidden w-1/5 flex-col gap-2 sm:flex">
          <span className="h-3 w-3/4 bg-cyan" /><span className="h-2 bg-blue/70" /><span className="h-2 bg-blue/70" /><span className="h-2 bg-blue/70" />
        </div>
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex gap-2"><span className="h-10 flex-1 bg-blue/40" /><span className="h-10 flex-1 bg-blue/40" /><span className="h-10 flex-1 bg-cyan/50" /></div>
          <div className="flex-1 bg-midnight/60 p-3">
            <span className="block text-xl font-semibold text-white/90">{project.name}</span>
            <span className="mt-2 block h-2 w-2/3 bg-blue/60" /><span className="mt-2 block h-2 w-1/2 bg-blue/40" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy/75 shadow-xl shadow-black/25 transition duration-300 hover:-translate-y-1 hover:border-cyan/45 hover:shadow-2xl focus-within:-translate-y-1 motion-reduce:transform-none">
      <div className="relative overflow-hidden border-b border-white/10 bg-midnight">
        <div className="transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transform-none">
          <ProjectVisual project={project} aspectClass="aspect-[2.32/1]" />
        </div>
        <span className="pointer-events-none absolute right-2.5 top-2.5 z-20 rounded-full border border-white/15 bg-midnight/75 px-2.5 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-md">
          {project.status}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-4">
        <div className="min-w-0">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan">
            {project.category}
          </span>
          <h3 className="truncate text-[15px] font-semibold leading-snug text-white sm:text-base">
            <Link
              href={`/projects/${project.slug}`}
              className="rounded-sm transition-colors after:absolute after:inset-0 after:z-10 hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
            >
              {project.name}
            </Link>
          </h3>
        </div>

        <div className="relative z-20 flex shrink-0 items-center gap-2.5">
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-softwhite/85 transition hover:border-cyan/50 hover:text-cyan"
            >
              Live <ArrowUpRight aria-hidden="true" className="size-3" />
            </a>
          )}
          {project.projectUrl && (
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-softwhite/85 transition hover:border-cyan/50 hover:text-cyan"
            >
              Site <ArrowUpRight aria-hidden="true" className="size-3" />
            </a>
          )}
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan transition group-hover:text-white"
          >
            View <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

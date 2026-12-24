import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { isAllowedImage } from "@/lib/utils/content";
import type { Project } from "@/data/projects";

/** Placeholder interface preview until a real image is uploaded for the project. */
export function ProjectVisual({
  project,
  aspectClass = "aspect-[22/10]",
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
        height={873}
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
  const details = project.tech.length > 0
    ? { items: project.tech.slice(0, 3), label: `${project.name} technologies` }
    : { items: (project.highlights ?? []).slice(0, 3), label: `${project.name} highlights` };

  return (
    <article className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy/70 shadow-xl shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-cyan/40 hover:shadow-2xl focus-within:-translate-y-1 motion-reduce:transform-none">
      <div className="overflow-hidden border-b border-white/10 bg-midnight">
        <div className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none">
          <ProjectVisual project={project} aspectClass="aspect-[22/10]" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan">{project.category}</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-softwhite/70">{project.status}</span>
        </div>
        <h3 className="mt-1.5 text-lg font-semibold leading-snug text-white">
          <Link
            href={`/projects/${project.slug}`}
            className="rounded-sm transition-colors after:absolute after:inset-0 after:z-10 hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
          >
            {project.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-xs leading-normal text-softwhite/75">{project.summary}</p>
        {details.items.length > 0 && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label={details.label}>
            {details.items.map((item) => (
              <li key={item} className="rounded-full border border-cyan/15 bg-white/5 px-2 py-0.5 text-[11px] text-softwhite/75">{item}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
            <span aria-hidden="true" className="inline-flex items-center gap-1 text-xs font-semibold text-cyan transition group-hover:text-white">
              View project <ArrowUpRight className="size-3.5" />
            </span>
            {(project.demoUrl || project.projectUrl) && (
              <div className="relative z-20 flex flex-wrap items-center gap-2.5">
                {project.demoUrl && (
                  <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-softwhite/70 transition hover:text-cyan">
                    Live demo <ArrowUpRight aria-hidden="true" className="size-3" />
                  </a>
                )}
                {project.projectUrl && (
                  <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-softwhite/70 transition hover:text-white">
                    Project site <ArrowUpRight aria-hidden="true" className="size-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

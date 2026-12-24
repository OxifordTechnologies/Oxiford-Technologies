import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Github } from "lucide-react";
import { isAllowedImage } from "@/lib/utils/content";
import type { Project } from "@/data/projects";

/** Placeholder interface preview until a real image is uploaded for the project. */
export function ProjectVisual({ project }: { project: Project }) {
  if (isAllowedImage(project.image)) {
    return (
      <Image
        src={project.image}
        alt={`${project.name} project screenshot`}
        width={1000}
        height={500}
        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
        className="aspect-[2/1] w-full object-cover object-center"
      />
    );
  }
  return (
    <div role="img" aria-label={`${project.name} project preview`} className="relative aspect-[2/1] w-full overflow-hidden bg-navy">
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
    ? { items: project.tech.slice(0, 4), label: `${project.name} technologies` }
    : { items: project.highlights ?? [], label: `${project.name} highlights` };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy/70 shadow-xl shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-cyan/40 hover:shadow-2xl focus-within:-translate-y-1 motion-reduce:transform-none">
      <div className="overflow-hidden border-b border-white/10 bg-midnight">
        <div className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none">
          <ProjectVisual project={project} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan">{project.category}</span>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-softwhite/70">{project.status}</span>
        </div>
        <h3 className="mt-3 text-2xl font-semibold text-white">
          <Link href={`/projects/${project.slug}`} className="rounded-sm transition-colors hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan">{project.name}</Link>
        </h3>
        <p className="mt-3 h-12 flex-none line-clamp-2 text-sm leading-relaxed text-softwhite/75">{project.summary}</p>
        {details.items.length > 0 && (
          <ul className="mt-5 flex min-h-[3.75rem] flex-wrap content-start gap-2" aria-label={details.label}>
            {details.items.map((item) => (
              <li key={item} className="rounded-full border border-cyan/15 bg-white/5 px-2.5 py-1 text-xs text-softwhite/75">{item}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan transition hover:text-white">
            View project <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            {project.repositoryUrl && (
              <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-softwhite/70 transition hover:text-white" aria-label={`View ${project.name} source code on GitHub`}>
                <Github aria-hidden="true" className="size-4" /> GitHub
              </a>
            )}
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-softwhite/70 transition hover:text-cyan">
                Live demo <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            )}
            {project.projectUrl && (
              <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-softwhite/70 transition hover:text-white">
                Project site <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { isAllowedImage } from "@/lib/utils/content";
import type { Project } from "@/data/projects";

/** Placeholder interface preview until a real image is uploaded for the project. */
export function ProjectVisual({
  project,
  aspectClass = "aspect-[2/1]",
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
        height={960}
        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
        className={`${aspectClass} w-full bg-midnight object-contain object-center`}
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

function statusDotClass(status: Project["status"]): string {
  if (status === "Live Product") return "bg-emerald-400";
  if (status === "Client Project") return "bg-cyan";
  return "bg-sky-300";
}

export function ProjectCard({ project }: { project: Project }) {
  const tags = (project.highlights?.length ? project.highlights : project.tech).slice(0, 3);

  return (
    <article className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-navy/90 via-navy/85 to-midnight/95 shadow-xl shadow-black/25 ring-1 ring-inset ring-white/5 transition duration-300 hover:-translate-y-1.5 hover:border-cyan/45 hover:shadow-[0_22px_50px_rgba(0,0,0,0.45)] focus-within:-translate-y-1.5 motion-reduce:transform-none">
      <div className="relative overflow-hidden border-b border-white/10 bg-midnight">
        <div className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none">
          <ProjectVisual project={project} aspectClass="aspect-[2/1]" />
        </div>
        <span className="pointer-events-none absolute right-2.5 top-2.5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-midnight/75 px-2.5 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-md">
          <span aria-hidden="true" className={`size-1.5 rounded-full ${statusDotClass(project.status)}`} />
          {project.status}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="min-w-0">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan">
            {project.category}
          </span>
          <h3 className="mt-1 truncate font-display text-lg font-semibold leading-snug tracking-tight text-white">
            <Link
              href={`/projects/${project.slug}`}
              className="rounded-sm transition-colors after:absolute after:inset-0 after:z-10 hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
            >
              {project.name}
            </Link>
          </h3>
        </div>

        <p className="line-clamp-2 text-[13.5px] leading-relaxed text-softwhite/75">
          {project.summary}
        </p>

        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Project highlights">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-softwhite/80"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-3.5">
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1 text-xs font-semibold text-cyan transition group-hover:text-white"
          >
            View project
            <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>

          <div className="relative z-20 flex shrink-0 items-center gap-2">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-softwhite/85 transition hover:border-cyan/50 hover:text-cyan"
              >
                Live demo <ArrowUpRight aria-hidden="true" className="size-3" />
              </a>
            )}
            {project.projectUrl && (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-softwhite/85 transition hover:border-cyan/50 hover:text-cyan"
              >
                Visit site <ArrowUpRight aria-hidden="true" className="size-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

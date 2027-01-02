import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { isAllowedImage } from "@/lib/utils/content";
import type { Project } from "@/data/projects";

/** Placeholder interface preview until a real image is uploaded for the project. */
export function ProjectVisual({
  project,
  aspectClass = "aspect-[19/9]",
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
        sizes="(min-width: 1280px) 420px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className={`${aspectClass} w-full bg-midnight object-cover object-top`}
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
  if (status === "Client Project") return "bg-[#60A5FA]";
  return "bg-slate-400";
}

export function ProjectCard({ project }: { project: Project }) {
  const tags = (project.highlights?.length ? project.highlights : project.tech).slice(0, 3);

  return (
    <article className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-white/[0.09] bg-gradient-to-b from-[#0A1633] to-[#060E21] shadow-[0_12px_32px_-16px_rgba(0,0,0,0.65)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-white/25 hover:shadow-[0_20px_44px_-16px_rgba(2,8,23,0.85)] focus-within:-translate-y-1 focus-within:border-blue/60 motion-reduce:transform-none">
      {/* Clean full-bleed screenshot preview */}
      <div className="relative overflow-hidden border-b border-white/[0.08] bg-[#050C1C]">
        <div className="transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none">
          <ProjectVisual project={project} aspectClass="aspect-[16/9]" />
        </div>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#060E21]/55 to-transparent" />
      </div>

      {/* Editorial content body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#7DA8E8]">
            {project.category}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-slate-300/85">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${statusDotClass(project.status)}`} />
            {project.status}
          </span>
        </div>

        <h3 className="mt-2.5 truncate font-display text-[19px] font-semibold leading-snug tracking-tight text-white">
          <Link
            href={`/projects/${project.slug}`}
            className="rounded-sm transition-colors after:absolute after:inset-0 after:z-10 group-hover:text-[#93C5FD] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue"
          >
            {project.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-slate-300/75">
          {project.summary}
        </p>

        {tags.length > 0 && (
          <ul className="mb-5 mt-4 flex flex-wrap gap-1.5" aria-label="Project highlights">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-slate-300/85"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex min-h-10 items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white/90 transition-colors group-hover:text-[#93C5FD]"
          >
            <span>View project</span>
            <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>

          <div className="relative z-20 flex shrink-0 items-center gap-3">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-300/80 underline-offset-4 transition hover:text-white hover:underline"
              >
                Live demo <ArrowUpRight aria-hidden="true" className="size-3" />
              </a>
            )}
            {project.projectUrl && (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-300/80 underline-offset-4 transition hover:text-white hover:underline"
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

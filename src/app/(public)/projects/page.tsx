import type { Metadata } from "next";
import { Section } from "@/components/ui/section";
import { ProjectsExplorer } from "@/components/sections/projects-explorer";
import { CtaBand } from "@/components/sections/home-sections";
import { getProjects } from "@/services/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "A selection of web applications, full-stack platforms and games built by Anwarsha N S.",
  alternates: { canonical: "/projects" },
};

export const revalidate = 300;

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <Section tone="dark" className="project-showcase">
        <div className="mb-12 max-w-3xl sm:mb-14">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-cyan">
            <span aria-hidden className="h-px w-11 bg-cyan" />
            Projects
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">What I&apos;ve Built</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-softwhite/75">
            Selected work by Anwarsha N S, from full-stack applications and web experiences to browser games.
          </p>
        </div>
        <ProjectsExplorer projects={projects} />
      </Section>
      <CtaBand heading="Want something like this for your business?" />
    </>
  );
}

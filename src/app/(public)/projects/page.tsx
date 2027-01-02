import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/section";
import { BackButton } from "@/components/ui/back-button";
import { ProjectsExplorer } from "@/components/sections/projects-explorer";
import { CtaBand } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { getProjects } from "@/services/projects";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

const pageTitle = "Web Development & Software Projects";
const pageDescription = "Explore web applications, full-stack platforms and digital projects built by Oxiford Technologies.";

export const metadata = createPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: "/projects",
});

export const revalidate = 300;

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <>
      <Section tone="dark" className="project-showcase pb-16 pt-6 sm:pb-20 sm:pt-8 lg:pb-24 lg:pt-9">
        <div className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <BackButton href="/#projects" label="Back to Featured Projects" dark />
            <p className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-cyan">
              <span aria-hidden className="size-1.5 rounded-full bg-cyan" />
              Projects
            </p>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-8">
              <h1 className="font-display text-3xl font-semibold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
                Selected Projects
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-softwhite/75 sm:text-base">
                Selected work by Oxiford Technologies, from full-stack applications and web experiences to browser games.
              </p>
            </div>
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href="/contact"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 text-sm font-semibold text-white transition hover:border-cyan hover:bg-cyan/10"
              >
                Start a project <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
        <ProjectsExplorer projects={projects} />
      </Section>
      <CtaBand heading="Want something like this for your business?" />
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: pageTitle,
            description: pageDescription,
            path: "/projects",
            type: "CollectionPage",
          }),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects" },
          ]),
        ]}
      />
    </>
  );
}

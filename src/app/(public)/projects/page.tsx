import { Section } from "@/components/ui/section";
import { BackButton } from "@/components/ui/back-button";
import { ProjectsExplorer } from "@/components/sections/projects-explorer";
import { CtaBand } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { getProjects } from "@/services/projects";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

const pageTitle = "Web Development & Software Projects";
const pageDescription = "Explore web applications, full-stack platforms and digital projects built by Oxiford Technologies and founder Anwarsha N S.";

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
      <Section tone="dark" className="project-showcase">
        <div className="mb-12 max-w-3xl sm:mb-14">
          <BackButton href="/#projects" label="Back to Featured Projects" dark className="mb-6" />
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-cyan">
            <span aria-hidden className="h-px w-11 bg-cyan" />
            Projects
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">Selected Projects</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-softwhite/75">
            Selected work by Oxiford Technologies and founder Anwarsha N S, from full-stack applications and web experiences to browser games.
          </p>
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

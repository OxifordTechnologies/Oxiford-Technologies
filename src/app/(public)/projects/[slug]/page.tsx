import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { ProjectVisual } from "@/components/sections/project-card";
import { CtaBand } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { site } from "@/data/site";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildProjectJsonLd } from "@/lib/seo/structured-data";
import { isAllowedImage } from "@/lib/utils/content";
import { getProject, getProjects } from "@/services/projects";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

export async function generateStaticParams() { return (await getProjects()).map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return {};
  const image = isAllowedImage(p.image) ? p.image : undefined;
  return createPageMetadata({
    title: p.name,
    description: p.summary,
    path: `/projects/${p.slug}`,
    image,
    imageAlt: `${p.name} — Oxiford Technologies project`,
    keywords: [p.name, p.category, ...p.tech, site.name],
  });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) notFound();
  const gallery = (p.gallery ?? []).filter(isAllowedImage);

  return (
    <>
      <Section tone="light" className="pb-10 sm:pb-12">
        <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-medium text-blue transition hover:gap-3 hover:underline">← All projects</Link>
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-charcoal/70">{p.category}</span>
          <span className="rounded-full bg-cyan/15 px-3 py-1 font-medium text-blue">{p.status}</span>
        </div>
        <h1 className="mt-3 text-4xl font-semibold text-navy sm:text-5xl">{p.name}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-charcoal/80">{p.description}</p>
      </Section>
      <Section tone="white" className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <div className="overflow-hidden rounded-3xl border border-mist shadow-lg"><ProjectVisual project={p} /></div>
            {gallery.length > 0 && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {gallery.map((image, index) => (
                  <div key={image} className="overflow-hidden rounded-2xl border border-mist shadow-sm">
                    <Image src={image} alt={`${p.name} project screenshot ${index + 2}`} width={1000} height={500} className="aspect-[2/1] w-full object-cover object-center" />
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-5">
            <div className="rounded-3xl border border-mist bg-paper p-6"><h2 className="text-lg font-semibold text-navy">Key features</h2>
              <ul className="mt-3 space-y-2 text-charcoal/80">{p.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
            {p.tech.length > 0 && (
              <div className="rounded-3xl border border-mist bg-paper p-6"><h2 className="text-lg font-semibold text-navy">Technology</h2>
                <div className="mt-3 flex flex-wrap gap-2">{p.tech.map((item) => <span key={item} className="rounded-full border border-blue/15 bg-white px-3 py-1 text-sm text-blue">{item}</span>)}</div></div>
            )}
            {(p.demoUrl || p.repositoryUrl || p.projectUrl) && (
              <div className="flex flex-wrap gap-3">
                {p.demoUrl && <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-full bg-navy px-4 text-sm font-semibold text-white transition hover:bg-blue">Live demo ↗</a>}
                {p.repositoryUrl && <a href={p.repositoryUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-full border border-navy/20 px-4 text-sm font-semibold text-navy transition hover:border-blue hover:text-blue">GitHub ↗</a>}
                {p.projectUrl && <a href={p.projectUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-full border border-navy/20 px-4 text-sm font-semibold text-navy transition hover:border-blue hover:text-blue">Project site ↗</a>}
              </div>
            )}
            <ButtonLink href="/contact">Build something similar</ButtonLink>
          </div>
        </div>
      </Section>
      <CtaBand />
      <JsonLd
        data={[
          buildProjectJsonLd(p),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects" },
            { name: p.name, path: `/projects/${p.slug}` },
          ]),
        ]}
      />
    </>
  );
}

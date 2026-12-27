import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Layers,
  MessageSquare,
  Rocket,
  Smartphone,
  Wrench,
} from "lucide-react";
import { Section } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { BackButton } from "@/components/ui/back-button";
import { ProjectCard } from "@/components/sections/project-card";
import { ProjectGallery } from "@/components/sections/project-gallery";
import { ProjectDetailsTabs } from "@/components/sections/project-details-tabs";
import { CtaBand } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { site } from "@/data/site";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildProjectJsonLd } from "@/lib/seo/structured-data";
import { isAllowedImage } from "@/lib/utils/content";
import { getProject, getProjects } from "@/services/projects";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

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

function statusDotClass(status: string): string {
  if (status === "Live Product") return "bg-emerald-400";
  if (status === "Client Project") return "bg-cyan";
  return "bg-sky-300";
}

const DELIVERY_STEPS = [
  { step: "01", title: "Discovery", text: "Clarify goals, target audience, and must-have features before writing code.", icon: Compass },
  { step: "02", title: "Design", text: "Craft a clean, mobile-first layout aligned with your brand identity.", icon: Layers },
  { step: "03", title: "Engineering", text: "Build fast, secure workflows with clean structure and thorough testing.", icon: Wrench },
  { step: "04", title: "Launch", text: "Deploy smoothly, verify responsiveness, and prepare for real users.", icon: Rocket },
];

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [p, allProjects] = await Promise.all([getProject(slug), getProjects()]);
  if (!p) notFound();

  // Deduplicate cover + gallery images so clicking any thumbnail brings it to the front.
  const rawImages = [p.image, ...(p.gallery ?? [])].filter(isAllowedImage);
  const images = Array.from(new Set(rawImages));

  const tags = p.highlights?.length ? p.highlights : p.tech;
  const relatedProjects = allProjects.filter((item) => item.slug !== p.slug).slice(0, 3);

  return (
    <>
      {/* Branded Midnight Hero */}
      <Section tone="dark" className="relative overflow-hidden pb-14 pt-10 sm:pb-16 sm:pt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-cyan/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 size-[320px] rounded-full bg-blue/20 blur-3xl"
        />

        <div className="relative">
          <BackButton href="/projects" label="Back to Projects" dark />

          <div className="mt-7 flex flex-wrap items-center gap-3 text-xs font-semibold sm:text-sm">
            <span className="uppercase tracking-[0.16em] text-cyan">{p.category}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-white/90 backdrop-blur-md">
              <span aria-hidden="true" className={`size-1.5 rounded-full ${statusDotClass(p.status)}`} />
              {p.status}
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            {p.name}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-softwhite/80 sm:text-lg">
            {p.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {p.projectUrl && (
              <a
                href={p.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-midnight transition hover:bg-cyan hover:text-midnight"
              >
                Visit Live Site <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
            {p.demoUrl && (
              <a
                href={p.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cyan px-5 text-sm font-semibold text-midnight transition hover:bg-white"
              >
                Open Live Demo <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            )}
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 text-sm font-semibold text-white transition hover:border-cyan hover:bg-cyan/10"
            >
              Build Something Similar <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {/* 4-Tile Project Snapshot */}
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-softwhite/55">Category</p>
              <p className="mt-1 font-display text-base font-semibold text-white">{p.category}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-softwhite/55">Status</p>
              <p className="mt-1 font-display text-base font-semibold text-white">{p.status}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-softwhite/55">Platform</p>
              <p className="mt-1 font-display text-base font-semibold text-white">Responsive Web</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-softwhite/55">Core Highlights</p>
              <p className="mt-1 font-display text-base font-semibold text-white">
                {p.features.length} features · {images.length || 1} {images.length === 1 ? "view" : "views"}
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Main Showcase & Sticky Sidebar */}
      <Section tone="white" className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Gallery + Interactive Tabs */}
          <div className="space-y-8 lg:col-span-8">
            <ProjectGallery project={p} images={images} />
            <ProjectDetailsTabs project={p} />
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
            <div className="rounded-3xl border border-mist bg-paper p-6 shadow-xs">
              <h2 className="font-display text-lg font-semibold text-navy">Project Quick Facts</h2>
              <dl className="mt-4 space-y-3 border-t border-mist pt-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-charcoal/65">Category</dt>
                  <dd className="font-semibold text-navy">{p.category}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-charcoal/65">Status</dt>
                  <dd className="inline-flex items-center gap-1.5 font-semibold text-navy">
                    <span aria-hidden="true" className={`size-2 rounded-full ${statusDotClass(p.status)}`} />
                    {p.status}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-charcoal/65">Experience</dt>
                  <dd className="inline-flex items-center gap-1.5 font-semibold text-navy">
                    <Smartphone className="size-3.5 text-blue" aria-hidden="true" />
                    Mobile &amp; Desktop
                  </dd>
                </div>
                {p.audience && (
                  <div className="border-t border-mist pt-3">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal/55">Audience</dt>
                    <dd className="mt-1 font-medium text-navy">{p.audience}</dd>
                  </div>
                )}
              </dl>

              {tags.length > 0 && (
                <div className="mt-5 border-t border-mist pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal/55">
                    {p.tech.length > 0 ? "Technology Stack" : "Highlights"}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {tags.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-blue/15 bg-white px-3 py-1 text-xs font-semibold text-blue"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 border-t border-mist pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal/55">Included Focus</h3>
                <ul className="mt-2.5 space-y-2 text-xs text-charcoal/80">
                  {p.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                {p.projectUrl && (
                  <a
                    href={p.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-navy/20 bg-white px-4 text-sm font-semibold text-navy transition hover:border-blue hover:text-blue"
                  >
                    Visit live site <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                )}
                {p.demoUrl && (
                  <a
                    href={p.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-navy/20 bg-white px-4 text-sm font-semibold text-navy transition hover:border-blue hover:text-blue"
                  >
                    Open live demo <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                )}
                <ButtonLink href="/contact" className="w-full justify-center">
                  Build something similar
                </ButtonLink>
              </div>
            </div>

            {/* Midnight Consultation Card */}
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-midnight p-6 text-white shadow-lg">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-cyan/20 blur-2xl"
              />
              <div className="relative">
                <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-cyan/15 text-cyan ring-1 ring-cyan/25">
                  <MessageSquare className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-display text-lg font-semibold text-white">
                  Planning something like {p.name}?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-softwhite/75">
                  Share your business goals, required features, and timeline — we&apos;ll help shape a practical solution tailored to you.
                </p>
                <Link
                  href="/contact"
                  className="mt-5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-cyan px-4 text-sm font-semibold text-midnight transition hover:bg-white"
                >
                  Start a conversation <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Section>

      {/* 4-Step Delivery Strip */}
      <Section tone="light" className="py-14 sm:py-16">
        <div className="mb-8 max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-blue">How we deliver</span>
          <h2 className="mt-2 font-display text-2xl font-semibold text-navy sm:text-3xl">
            From idea to launch in four focused stages
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERY_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-mist bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-cyan/40 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-navy text-cyan">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-bold text-charcoal/35">{item.step}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-navy">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75">{item.text}</p>
              </div>
            );
          })}
        </div>
      </Section>

      {/* More Projects */}
      {relatedProjects.length > 0 && (
        <Section tone="dark" className="py-16 sm:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan">More work</span>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                Explore other projects
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 text-sm font-semibold text-white transition hover:border-cyan hover:text-cyan"
            >
              View all projects <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {relatedProjects.map((item) => (
              <ProjectCard key={item.slug} project={item} />
            ))}
          </div>
        </Section>
      )}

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

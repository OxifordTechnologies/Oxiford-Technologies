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
      {/* Compact Branded Midnight Hero */}
      <section className="relative overflow-hidden bg-midnight text-softwhite">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(48% 80% at 88% 12%, var(--festival-glow-a, rgb(11 87 201 / 0.28)), transparent 70%), radial-gradient(36% 70% at 10% 95%, var(--festival-glow-b, rgb(0 168 240 / 0.14)), transparent 72%), linear-gradient(rgb(0 168 240 / 0.03) 1px, transparent 1px), linear-gradient(90deg, rgb(0 168 240 / 0.03) 1px, transparent 1px)",
            backgroundSize: "auto, auto, 56px 56px, 56px 56px",
          }}
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-8 pt-6 sm:px-8 sm:pb-9 sm:pt-7 lg:px-12 lg:pb-10 lg:pt-8">
          {/* Row 1: Back link & Category / Status */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <BackButton href="/projects" label="Back to Projects" dark />

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
              <span className="uppercase tracking-[0.16em] text-cyan">{p.category}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-white/90 backdrop-blur-md">
                <span aria-hidden="true" className={`size-1.5 rounded-full ${statusDotClass(p.status)}`} />
                {p.status}
              </span>
            </div>
          </div>

          {/* Row 2: Title + description on left, CTAs + compact meta on right */}
          <div className="mt-5 grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-8">
            <div className="lg:col-span-8">
              <h1 className="max-w-3xl font-display text-3xl font-semibold leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
                {p.name}
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-softwhite/78 sm:text-base">
                {p.description}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2.5 lg:col-span-4 lg:items-end">
              <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                {p.projectUrl && (
                  <a
                    href={p.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-midnight shadow-sm transition hover:bg-cyan hover:text-midnight"
                  >
                    Visit Live Site <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                )}
                {p.demoUrl && (
                  <a
                    href={p.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-cyan px-4 text-sm font-semibold text-midnight shadow-sm transition hover:bg-white"
                  >
                    Open Live Demo <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                )}
                <Link
                  href="/contact"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 text-sm font-semibold text-white transition hover:border-cyan hover:bg-cyan/10"
                >
                  Build Similar <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
              <p className="text-xs font-medium text-softwhite/60">
                Responsive Web · {p.features.length} features · {images.length || 1} {images.length === 1 ? "view" : "views"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Showcase & Sticky Sidebar */}
      <section className="relative bg-paper py-8 sm:py-10 lg:py-12">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="grid gap-7 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* Left Column: Gallery + Interactive Tabs */}
            <div className="space-y-7 lg:col-span-8">
              <ProjectGallery project={p} images={images} />
              <ProjectDetailsTabs project={p} />
            </div>

            {/* Right Sticky Sidebar */}
            <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-2xl border border-mist/90 bg-white p-5 shadow-[0_18px_45px_-22px_rgba(11,31,74,0.18)] sm:p-6">
                <h2 className="font-display text-lg font-semibold text-navy">Project Overview</h2>
                <dl className="mt-4 space-y-3 border-t border-mist/80 pt-4 text-sm">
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
                    <dt className="text-charcoal/65">Platform</dt>
                    <dd className="inline-flex items-center gap-1.5 font-semibold text-navy">
                      <Smartphone className="size-3.5 text-blue" aria-hidden="true" />
                      Mobile &amp; Desktop
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-charcoal/65">Scope</dt>
                    <dd className="font-semibold text-navy">
                      {p.features.length} features · {images.length || 1} {images.length === 1 ? "view" : "views"}
                    </dd>
                  </div>
                  {p.audience && (
                    <div className="border-t border-mist/80 pt-3">
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-charcoal/55">Audience</dt>
                      <dd className="mt-1 font-medium leading-snug text-navy">{p.audience}</dd>
                    </div>
                  )}
                </dl>

                {tags.length > 0 && (
                  <div className="mt-5 border-t border-mist/80 pt-4">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal/55">
                      {p.tech.length > 0 ? "Technology Stack" : "Highlights"}
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {tags.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-blue/15 bg-paper px-3 py-1 text-xs font-semibold text-blue"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-5 border-t border-mist/80 pt-4">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal/55">Included Focus</h3>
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
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-navy/15 bg-paper px-4 text-sm font-semibold text-navy transition hover:border-blue hover:bg-white hover:text-blue"
                    >
                      Visit live site <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  )}
                  {p.demoUrl && (
                    <a
                      href={p.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-navy/15 bg-paper px-4 text-sm font-semibold text-navy transition hover:border-blue hover:bg-white hover:text-blue"
                    >
                      Open live demo <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  )}
                  <ButtonLink href="/contact" className="w-full justify-center">
                    Build something similar
                  </ButtonLink>
                </div>
              </div>

              {/* Refined Midnight Consultation Card */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#0A1633] to-[#060E21] p-5 text-white shadow-[0_18px_40px_-20px_rgba(7,19,43,0.5)] sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-cyan/15 blur-2xl"
                />
                <div className="relative">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-cyan/15 text-cyan ring-1 ring-cyan/25">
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
        </div>
      </section>

      {/* 4-Step Delivery Strip */}
      <Section tone="white" className="py-12 sm:py-16 lg:py-16">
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
                className="group rounded-2xl border border-mist/90 bg-paper/50 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue/35 hover:bg-white hover:shadow-[0_14px_30px_-14px_rgba(11,87,201,0.22)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-blue/10 text-blue transition-all duration-300 group-hover:scale-105 group-hover:bg-navy group-hover:text-white">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-bold text-charcoal/35 transition-colors group-hover:text-blue/60">{item.step}</span>
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-navy transition-colors group-hover:text-blue">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal/75">{item.text}</p>
              </div>
            );
          })}
        </div>
      </Section>

      {/* More Projects */}
      {relatedProjects.length > 0 && (
        <Section tone="dark" className="py-14 sm:py-16 lg:py-18">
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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

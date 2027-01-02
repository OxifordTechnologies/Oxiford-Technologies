import { Building2, Compass, Handshake, MapPin, ShieldCheck, Sparkles, Target } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Section, SectionHeading } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { CtaBand, Process } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { site } from "@/data/site";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

const pageTitle = "About";
const pageDescription = "Learn about Oxiford Technologies (Oxiford Technologies Private Limited) in Thodupuzha, Kerala, India — building practical websites, web applications and custom software.";

export const metadata = createPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: "/about",
  keywords: [
    "Oxiford Technologies",
    "Oxiford Technologies Private Limited",
    "Oxiford Technologies Pvt Ltd",
    "Oxiford Technologies Kerala",
    "Oxiford Technologies Thodupuzha",
  ],
});

export const revalidate = 300;

const values = [
  { title: "Clarity", text: "Plain language, clear scope and honest timelines.", icon: Sparkles },
  { title: "Quality", text: "Work that is tested, secure and maintainable.", icon: ShieldCheck },
  { title: "Partnership", text: "We treat your goals as ours and keep you involved at every step.", icon: Handshake },
  { title: "Integrity", text: "We say what we can and cannot do, and we label demonstrations as demonstrations.", icon: Target },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="About Oxiford Technologies"
        text="A software development company focused on solving real-world problems with modern, practical technology."
        eyebrow="Who We Are"
        backHref="/#about"
        backLabel="Back to About"
        actions={
          <ButtonLink href="/contact" variant="primary" className="min-h-10 px-5 text-sm">
            Start a project
          </ButtonLink>
        }
      />
      <Section tone="light" className="py-8 sm:py-10 lg:py-12">
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          <div className="group rounded-2xl border border-mist/90 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue/35 hover:shadow-[0_14px_28px_-14px_rgba(11,87,201,0.2)]">
            <span className="flex size-10 items-center justify-center rounded-xl bg-blue/10 text-blue transition-all duration-300 group-hover:bg-navy group-hover:text-white">
              <Target aria-hidden className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-navy transition-colors group-hover:text-blue">
              Our vision
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/80 sm:text-base">
              To help businesses of every size use well-built software to work better and reach more people.
            </p>
          </div>
          <div className="group rounded-2xl border border-mist/90 bg-white p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue/35 hover:shadow-[0_14px_28px_-14px_rgba(11,87,201,0.2)]">
            <span className="flex size-10 items-center justify-center rounded-xl bg-blue/10 text-blue transition-all duration-300 group-hover:bg-navy group-hover:text-white">
              <Compass aria-hidden className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-navy transition-colors group-hover:text-blue">
              Our mission
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/80 sm:text-base">
              To turn ideas into reliable digital solutions, delivered with clear communication and a focus on what the business actually needs.
            </p>
          </div>
        </div>
      </Section>
      <Section tone="white" className="py-12 sm:py-14 lg:py-16">
        <SectionHeading title="Our values" />
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                className="group rounded-2xl border border-mist/90 bg-paper/55 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue/35 hover:bg-white hover:shadow-[0_14px_28px_-14px_rgba(11,87,201,0.2)]"
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-blue/10 text-blue transition-all duration-300 group-hover:bg-navy group-hover:text-white">
                  <Icon aria-hidden className="size-4.5" />
                </span>
                <dt className="mt-4 font-display text-base font-semibold text-navy transition-colors group-hover:text-blue">
                  {v.title}
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-charcoal/75">{v.text}</dd>
              </div>
            );
          })}
        </dl>
      </Section>
      <Process />
      <Section tone="light" className="py-12 sm:py-14 lg:py-16">
        <div className="flex flex-col gap-5 rounded-2xl border border-mist/90 bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy text-cyan shadow-sm">
              <Building2 aria-hidden className="size-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue">Our Company</p>
              <h2 className="mt-1 font-display text-xl font-semibold text-navy sm:text-2xl">{site.name}</h2>
              <p className="mt-1 text-sm text-charcoal/75">
                {site.legalName} ({site.shortLegalName})
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-mist bg-paper px-3.5 py-2 text-xs font-semibold text-navy/80">
              <MapPin aria-hidden className="size-3.5 text-blue" />
              {site.location.city}, {site.location.region}, {site.location.country}
            </span>
            <ButtonLink href="/contact" variant="outline" className="min-h-9.5 px-4 text-sm">
              Get in touch
            </ButtonLink>
          </div>
        </div>
      </Section>
      <CtaBand />
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: "About Oxiford Technologies",
            description: pageDescription,
            path: "/about",
            type: "AboutPage",
          }),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
    </>
  );
}

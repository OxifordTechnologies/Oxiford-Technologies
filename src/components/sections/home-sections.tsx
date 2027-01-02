import dynamic from "next/dynamic";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Section, SectionHeading } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { faqs as localFaqs, technologies, toWhatsAppHref } from "@/data/site";
import type { FaqItem } from "@/types/content";
import type { Project } from "@/data/projects";
import type { Testimonial } from "@/types/content";
import { getSiteSettings } from "@/services/settings";
import { ProjectCard } from "./project-card";

const IndustrySelector = dynamic(() =>
  import("./industry-selector").then((m) => m.IndustrySelector),
);
const ProcessTimeline = dynamic(() =>
  import("./process-timeline").then((m) => m.ProcessTimeline),
);
const WhyOxifordShowcase = dynamic(() =>
  import("./why-oxiford-showcase").then((m) => m.WhyOxifordShowcase),
);

export function Intro() {
  return (
    <Section id="about" tone="light" className="relative z-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-blue">Built around your business</p>
          <h2 className="text-2xl font-semibold leading-tight text-navy sm:text-3xl lg:text-4xl">Websites and software by Oxiford Technologies, built around your business.</h2>
        </div>
        <div className="space-y-5 text-lg leading-relaxed text-charcoal/80">
          <p>Oxiford Technologies builds modern websites, web applications, custom software and business platforms for startups, entrepreneurs and small businesses in Thodupuzha, Kerala and across India.</p>
          <p>We are a new company, and we work closely with each client: you talk directly to the people building your product.</p>
          <Link href="/about" className="inline-flex items-center gap-2 font-semibold text-blue underline-offset-4 transition hover:gap-3 hover:underline">About Oxiford <span aria-hidden>→</span></Link>
        </div>
      </div>
    </Section>
  );
}

export function Industries() {
  return (
    <Section id="solutions" tone="light">
      <SectionHeading title="Solutions for the businesses we serve" text="Choose an industry to see the problems we address and the features we would build." />
      <IndustrySelector />
    </Section>
  );
}

export function FeaturedProjects({ projects }: { projects: Project[] }) {
  const featured = (projects.some((p) => p.featured) ? projects.filter((p) => p.featured) : projects).slice(0, 3);
  return (
    <Section id="projects" tone="dark" className="cv-auto">
      <SectionHeading dark title="Featured projects" text="Selected work by Oxiford Technologies across full-stack applications, web experiences and games." />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {featured.map((p) => <li key={p.slug} className="relative"><ProjectCard project={p} /></li>)}
      </ul>
      <div className="mt-10"><ButtonLink href="/projects" variant="light">View all projects</ButtonLink></div>
    </Section>
  );
}

export function Process() {
  return (
    <Section id="process" tone="white">
      <SectionHeading title="How we work" text="A clear process, so you always know what is happening and what comes next." />
      <ProcessTimeline />
    </Section>
  );
}

export function WhyOxiford() {
  return (
    <Section tone="light">
      <WhyOxifordShowcase />
    </Section>
  );
}

export function Technologies() {
  return (
    <Section tone="navy" className="cv-auto">
      <SectionHeading dark title="Technologies we use" text="A modern, well-supported stack that keeps your software fast, secure and easy to extend." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {technologies.map((g) => (
          <div key={g.group} className="rounded-2xl border border-white/10 bg-white/5 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan/40 hover:bg-white/10">
            <h3 className="text-base font-semibold text-cyan">{g.group}</h3>
            <ul className="mt-3 space-y-2 text-sm text-softwhite/85">{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null; // never shown until real testimonials are published
  return (
    <Section tone="white">
      <SectionHeading title="What clients say" />
      <ul className="grid gap-8 md:grid-cols-2">
        {items.map((t) => (
          <li key={t.id} className="rounded-2xl border border-mist bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
            <blockquote className="border-l-2 border-cyan pl-5">
              <p className="text-lg leading-relaxed text-charcoal">{t.quote}</p>
              <footer className="mt-4 text-sm text-charcoal/70">
                <span className="font-semibold text-navy">{t.authorName}</span>
                {(t.authorRole || t.company) && <span>, {[t.authorRole, t.company].filter(Boolean).join(", ")}</span>}
              </footer>
            </blockquote>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function FaqSection({ items }: { items?: FaqItem[] }) {
  const list = items && items.length > 0 ? items : localFaqs;
  return (
    <Section tone="light" className="cv-auto">
      <SectionHeading title="Frequently asked questions" text="Common questions about working with Oxiford Technologies." />
      <div className="mx-auto max-w-3xl space-y-4">
        {list.map((faq) => (
          <details key={faq.question} className="group rounded-2xl border border-mist bg-white p-6 shadow-sm">
            <summary className="cursor-pointer list-none text-lg font-semibold text-navy marker:content-none flex items-center justify-between gap-4">
              <span>{faq.question}</span>
              <span aria-hidden className="shrink-0 text-xl font-normal text-blue transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 leading-relaxed text-charcoal/80">{faq.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

export async function CtaBand({ heading, id }: { heading?: string; id?: string }) {
  const settings = await getSiteSettings();
  const whatsappHref = toWhatsAppHref(settings.phone);
  return (
    <Section id={id} tone="dark" className="cv-auto py-12 sm:py-16">
      <div className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-blue/40 via-navy to-midnight p-6 shadow-2xl sm:p-10 lg:p-14">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-32 -z-10 size-96 rounded-full bg-cyan/15 blur-3xl" />
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-cyan">Have an idea?</p>
          <h2 className="max-w-2xl text-2xl font-semibold text-white sm:text-3xl lg:text-4xl">{heading ?? settings.ctaHeading}</h2>
          <p className="mt-3 text-lg text-softwhite/75">
            Tell us about your project via the enquiry form, email {settings.email}
            {settings.phone ? `, or call ${settings.phone}` : ""}.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <ButtonLink href="/contact" variant="primary">Start a project</ButtonLink>
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-cyan/50 hover:bg-white/15"
            >
              <MessageCircle className="size-4 text-cyan" aria-hidden />
              <span>WhatsApp us</span>
            </a>
          )}
        </div>
        </div>
      </div>
    </Section>
  );
}

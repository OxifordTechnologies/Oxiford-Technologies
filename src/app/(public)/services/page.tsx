import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { ServiceIcon } from "@/components/ui/service-icon";
import { CtaBand } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { getServices } from "@/services/services";
import { getProjects } from "@/services/projects";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildServicesJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

const pageTitle = "Web & Software Development Services in Kerala";
const pageDescription = "Website development, custom software, web applications, SaaS and business automation for startups and businesses in Kerala and across India.";

export const metadata = createPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: "/services",
});

export const revalidate = 300;

export default async function ServicesPage() {
  const [services, projects] = await Promise.all([getServices(), getProjects()]);
  return (
    <>
      <PageHero
        title="Web & Software Development Services"
        text="Website development, custom software, web applications and business automation for startups and businesses in Kerala and across India."
        backHref="/#services"
        backLabel="Back to Services"
      />
      <Section tone="white" className="pb-4 sm:pb-8">
        <nav aria-label="Services" className="flex flex-wrap gap-2">
          {services.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="inline-flex min-h-10 items-center rounded-full border border-mist bg-white px-4 text-sm font-medium text-charcoal transition duration-200 hover:-translate-y-0.5 hover:border-blue/40 hover:text-blue hover:shadow-sm">{s.title}</a>
          ))}
        </nav>
      </Section>
      {services.map((s, idx) => (
        <Section key={s.slug} id={s.slug} tone={idx % 2 ? "light" : "white"} className="py-14 sm:py-20">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:gap-12">
            <div>
              <span className="flex size-14 items-center justify-center rounded-2xl bg-navy text-cyan shadow-lg shadow-blue/15 transition duration-300 hover:rotate-3 hover:scale-105"><ServiceIcon name={s.icon} className="size-6" /></span>
              <h2 className="mt-5 text-3xl font-semibold text-navy">{s.title}</h2>
              <p className="mt-3 text-lg leading-relaxed text-charcoal/80">{s.description}</p>
              <ButtonLink href="/contact" className="mt-7">Discuss this service</ButtonLink>
            </div>
            <div className="grid gap-5 rounded-3xl border border-mist bg-white p-6 shadow-sm sm:grid-cols-2 sm:p-8">
              <div className="rounded-2xl bg-paper p-5"><h3 className="text-base font-semibold text-navy">Problems we solve</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-charcoal/80">{s.problems.map((p) => <li key={p}>{p}</li>)}</ul></div>
              <div className="rounded-2xl bg-paper p-5"><h3 className="text-base font-semibold text-navy">Key features</h3>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-charcoal/80">{s.features.map((p) => <li key={p}>{p}</li>)}</ul></div>
              <div className="sm:col-span-2"><h3 className="text-base font-semibold text-navy">Our approach</h3>
                <p className="mt-3 max-w-xl text-charcoal/80">{s.approach}</p></div>
              {s.examples.length > 0 && (
                <div className="sm:col-span-2"><h3 className="text-base font-semibold text-navy">Related projects</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {s.examples.map((slug) => { const p = projects.find((x) => x.slug === slug); return p && (
                      <li key={slug}><Link href={`/projects/${slug}`} className="inline-flex min-h-9 items-center rounded-full border border-blue/15 bg-white px-4 text-sm font-medium text-blue transition hover:border-blue/40 hover:bg-blue/5">{p.name}</Link></li>); })}
                  </ul></div>
              )}
            </div>
          </div>
        </Section>
      ))}
      <CtaBand />
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: pageTitle,
            description: pageDescription,
            path: "/services",
          }),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
          ]),
          buildServicesJsonLd(services),
        ]}
      />
    </>
  );
}

import { PageHero } from "@/components/layout/page-hero";
import { Section, SectionHeading } from "@/components/ui/section";
import { CtaBand, Process } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { site } from "@/data/site";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

const pageTitle = "About";
const pageDescription = "Learn about Oxiford Technologies (Oxiford Technologies Private Limited) in Thodupuzha, Kerala, India — founded by Anwarsha N S to build practical websites, web applications and custom software.";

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
  { title: "Clarity", text: "Plain language, clear scope and honest timelines." },
  { title: "Quality", text: "Work that is tested, secure and maintainable." },
  { title: "Partnership", text: "We treat your goals as ours and keep you involved at every step." },
  { title: "Integrity", text: "We say what we can and cannot do, and we label demonstrations as demonstrations." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="About Oxiford Technologies"
        text="A software development company focused on solving real-world problems with modern, practical technology."
        backHref="/#about"
        backLabel="Back to About"
      />
      <Section tone="light">
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          <div className="rounded-3xl border border-mist bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-9"><h2 className="text-2xl font-semibold text-navy">Our vision</h2>
            <p className="mt-3 text-lg leading-relaxed text-charcoal/80">To help businesses of every size use well-built software to work better and reach more people.</p></div>
          <div className="rounded-3xl border border-mist bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-9"><h2 className="text-2xl font-semibold text-navy">Our mission</h2>
            <p className="mt-3 text-lg leading-relaxed text-charcoal/80">To turn ideas into reliable digital solutions, delivered with clear communication and a focus on what the business actually needs.</p></div>
        </div>
      </Section>
      <Section tone="white">
        <SectionHeading title="Our values" />
        <dl className="grid gap-8 sm:grid-cols-2">
          {values.map((v, i) => (<div key={v.title} className="rounded-2xl border border-mist bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue/25 hover:shadow-lg">
            <span className="text-sm font-semibold tracking-[0.16em] text-blue/65">{String(i + 1).padStart(2, "0")}</span>
            <dt className="mt-3 text-lg font-semibold text-navy">{v.title}</dt><dd className="mt-1 text-charcoal/75">{v.text}</dd>
          </div>))}
        </dl>
      </Section>
      <Process />
      <Section tone="light">
        <div className="rounded-3xl border border-mist bg-white p-7 shadow-sm sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">The person behind the work</p>
          <h2 className="mt-3 text-2xl font-semibold text-navy">Founder</h2>
          <p className="mt-4 text-xl font-semibold text-charcoal">{site.founder.name}</p>
          <p className="text-charcoal/70">{site.founder.title}, {site.name}</p>
          <p className="mt-3 text-sm text-charcoal/65">{site.legalName} ({site.shortLegalName}) · {site.location.city}, {site.location.region}, {site.location.country}</p>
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

import { PageHero } from "@/components/layout/page-hero";
import { Section, SectionHeading } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { IndustrySelector } from "@/components/sections/industry-selector";
import { CtaBand } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { industries } from "@/data/industries";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildIndustriesJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

const pageTitle = "Digital Solutions by Industry";
const pageDescription = "Custom digital solutions for restaurants, hotels, education, healthcare, retail, real estate, service businesses and startups.";

export const metadata = createPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: "/solutions",
});

export const revalidate = 300;

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        title="Solutions by industry"
        text="Every business has different problems. Select your industry to see what we would build."
        eyebrow="Industry Solutions"
        backHref="/#solutions"
        backLabel="Back to Solutions"
        actions={
          <ButtonLink href="/contact" variant="primary" className="min-h-10 px-5 text-sm">
            Discuss your industry
          </ButtonLink>
        }
      />
      <Section tone="white" className="pb-10 pt-4 sm:pb-12 sm:pt-5 lg:pb-14 lg:pt-6"><IndustrySelector /></Section>
      <Section tone="light" className="py-12 sm:py-14 lg:py-16">
        <SectionHeading
          title="All industry solutions at a glance"
          text="Practical software solutions built by Oxiford Technologies across key industries in Kerala and India."
        />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {industries.map((industry) => (
            <article
              key={industry.id}
              className="group rounded-2xl border border-mist/90 bg-white p-5 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue/35 hover:shadow-[0_14px_28px_-14px_rgba(11,87,201,0.2)]"
            >
              <h3 className="text-lg font-semibold text-navy transition-colors group-hover:text-blue">
                {industry.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{industry.solution}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-charcoal/75">
                {industry.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-blue" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>
      <CtaBand heading="Not sure which solution fits?" />
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: pageTitle,
            description: pageDescription,
            path: "/solutions",
          }),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Solutions", path: "/solutions" },
          ]),
          buildIndustriesJsonLd(industries),
        ]}
      />
    </>
  );
}

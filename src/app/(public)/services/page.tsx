import { PageHero } from "@/components/layout/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { ServicesShowcase } from "@/components/sections/services-showcase";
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
        eyebrow="What We Build"
        backHref="/#services"
        backLabel="Back to Services"
        actions={
          <ButtonLink href="/contact" variant="primary" className="min-h-10 px-5 text-sm">
            Start a project
          </ButtonLink>
        }
      />
      <ServicesShowcase services={services} projects={projects} />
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

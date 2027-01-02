import { Hero } from "@/components/hero/hero";
import { ServicesOverview } from "@/components/sections/services-overview";
import {
  Intro,
  Industries,
  FeaturedProjects,
  Process,
  WhyOxiford,
  Testimonials,
  Technologies,
  FaqSection,
  CtaBand,
} from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { getServices } from "@/services/services";
import { getProjects } from "@/services/projects";
import { getTestimonials } from "@/services/testimonials";
import { getFaqs } from "@/services/faqs";
import { site } from "@/data/site";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildFaqJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

const homeTitle = "Oxiford Technologies | Software & Web Development in Thodupuzha, Kerala";

export const metadata = createPageMetadata({
  title: homeTitle,
  absoluteTitle: true,
  description: site.description,
  path: "/",
  keywords: [
    "Oxiford Technologies",
    "Oxiford Technologies Private Limited",
    "Oxiford Technologies Pvt Ltd",
    "Oxiford Technologies Kerala",
    "Oxiford Technologies Thodupuzha",
  ],
});

export const revalidate = 300; // pick up admin changes within 5 minutes

export default async function HomePage() {
  const [services, projects, testimonials, faqItems] = await Promise.all([
    getServices(),
    getProjects(),
    getTestimonials(),
    getFaqs(),
  ]);
  return (
    <>
      <Hero />
      <div className="relative z-10">
        <Intro />
        <ServicesOverview services={services} />
        <Industries />
        <FeaturedProjects projects={projects} />
        <Process />
        <WhyOxiford />
        <Testimonials items={testimonials} />
        <Technologies />
        <FaqSection items={faqItems} />
        <CtaBand id="contact" />
      </div>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: homeTitle,
            description: site.description,
            path: "/",
          }),
          buildFaqJsonLd(faqItems),
        ]}
      />
    </>
  );
}

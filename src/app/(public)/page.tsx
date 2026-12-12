import { Hero } from "@/components/hero/hero";
import { ServicesOverview } from "@/components/sections/services-overview";
import { Intro, Industries, FeaturedProjects, Process, WhyOxiford, Testimonials, Technologies, CtaBand } from "@/components/sections/home-sections";
import { getServices } from "@/services/services";
import { getProjects } from "@/services/projects";
import { getTestimonials } from "@/services/testimonials";

export const revalidate = 300; // pick up admin changes within 5 minutes

export default async function HomePage() {
  const [services, projects, testimonials] = await Promise.all([getServices(), getProjects(), getTestimonials()]);
  return (
    <>
      <Hero />
      <Intro />
      <ServicesOverview services={services} />
      <Industries />
      <FeaturedProjects projects={projects} />
      <Process />
      <WhyOxiford />
      <Testimonials items={testimonials} />
      <Technologies />
      <CtaBand />
    </>
  );
}

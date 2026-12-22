import type { Metadata } from "next";
import { Hero } from "@/components/hero/hero";
import { ServicesOverview } from "@/components/sections/services-overview";
import { Intro, Industries, FeaturedProjects, Process, WhyOxiford, Testimonials, Technologies, CtaBand } from "@/components/sections/home-sections";
import { getServices } from "@/services/services";
import { getProjects } from "@/services/projects";
import { getTestimonials } from "@/services/testimonials";
import { site } from "@/data/site";

export const metadata: Metadata = {
  description:
    "Oxiford Technologies builds professional websites, custom software, mobile applications and business automation solutions for businesses in Kerala and across India.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    title: "Oxiford Technologies | Web Development & Software Solutions",
    description:
      "Oxiford Technologies builds professional websites, custom software, mobile applications and business automation solutions for businesses in Kerala and across India.",
    url: site.url,
    images: [
      {
        url: "/images/oxiford-laptop-hq.png",
        width: 1495,
        height: 1052,
        alt: "Oxiford Technologies digital solutions displayed on a laptop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Oxiford Technologies | Web Development & Software Solutions",
    description:
      "Oxiford Technologies builds professional websites, custom software, mobile applications and business automation solutions for businesses in Kerala and across India.",
    images: ["/images/oxiford-laptop-hq.png"],
  },
};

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

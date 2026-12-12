import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/ui/section";
import { IndustrySelector } from "@/components/sections/industry-selector";
import { CtaBand } from "@/components/sections/home-sections";

export const metadata: Metadata = {
  title: "Solutions by industry",
  description: "Software solutions for restaurants, hotels, education, healthcare, retail, real estate, service businesses and startups.",
  alternates: { canonical: "/solutions" },
};

export default function SolutionsPage() {
  return (
    <>
      <PageHero title="Solutions by industry" text="Every business has different problems. Select your industry to see what we would build." />
      <Section tone="dark"><IndustrySelector /></Section>
      <CtaBand heading="Not sure which solution fits?" />
    </>
  );
}

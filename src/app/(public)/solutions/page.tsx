import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/ui/section";
import { IndustrySelector } from "@/components/sections/industry-selector";
import { CtaBand } from "@/components/sections/home-sections";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Digital Solutions by Industry",
  description: "Custom digital solutions for restaurants, hotels, education, healthcare, retail, real estate, service businesses and startups.",
  path: "/solutions",
});

export default function SolutionsPage() {
  return (
    <>
      <PageHero title="Solutions by industry" text="Every business has different problems. Select your industry to see what we would build." />
      <Section tone="dark"><IndustrySelector /></Section>
      <CtaBand heading="Not sure which solution fits?" />
    </>
  );
}

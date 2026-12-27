import { Section, SectionHeading } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import type { Service } from "@/data/services";
import { ServiceCard } from "./service-card";

export function ServicesOverview({ services }: { services: Service[] }) {
  return (
    <Section id="services" tone="white">
      <SectionHeading title="What we build" text="From a first website to a full software platform, we cover the whole path from idea to launch and support." />
      <Reveal>
        <ul className="grid gap-4 md:auto-rows-fr md:grid-cols-2 md:gap-5 lg:grid-cols-4">
          {services.map((service, index) => (
            <li key={service.slug} className="h-full"><ServiceCard service={service} index={index} /></li>
          ))}
        </ul>
      </Reveal>
      <div className="mt-10 flex justify-center">
        <ButtonLink href="/services" variant="outline">Explore all services</ButtonLink>
      </div>
    </Section>
  );
}

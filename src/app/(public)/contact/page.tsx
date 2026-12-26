import { Instagram } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/ui/section";
import { ContactForm } from "@/components/forms/contact-form";
import { JsonLd } from "@/components/seo/json-ld";
import { getSiteSettings } from "@/services/settings";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

const pageTitle = "Contact";
const pageDescription = "Contact Oxiford Technologies in Thodupuzha, Kerala to discuss your website, custom software, web application or mobile app project.";

export const metadata = createPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: "/contact",
  keywords: [
    "Oxiford Technologies",
    "Oxiford Technologies Private Limited",
    "Oxiford Technologies Pvt Ltd",
    "Oxiford Technologies Kerala",
    "Oxiford Technologies Thodupuzha",
  ],
});

export const revalidate = 300;

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const socials = Object.entries(settings.social).filter(([, u]) => u);
  return (
    <>
      <PageHero
        title="Start a project"
        text="Tell us what you want to build. The more detail you share, the more useful our first reply will be."
        backHref="/#contact"
        backLabel="Back to Home"
      />
      <Section tone="light">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.5fr] lg:gap-10">
          <aside className="space-y-5">
            <div className="rounded-3xl border border-mist bg-white p-6 shadow-sm">
            <div><h2 className="text-lg font-semibold text-navy">Email</h2>
              <a href={`mailto:${settings.email}`} className="mt-2 inline-block break-all text-blue underline-offset-4 hover:underline">{settings.email}</a>
              {settings.phone && <p className="mt-1 text-charcoal/80">{settings.phone}</p>}
              <p className="mt-2 text-sm text-charcoal/70">{settings.address || "Thodupuzha, Kerala, India"}</p></div>
            </div>
            <div className="rounded-3xl border border-mist bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold text-navy">What to include</h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-charcoal/80">
                <li>What the project should do</li><li>Who will use it</li><li>Any deadline you have in mind</li><li>Examples you like, if any</li></ul></div>
            {socials.length > 0 && (
              <div className="rounded-3xl border border-mist bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-navy">Social media</h2>
                <ul className="mt-3 space-y-2">
                  {socials.map(([n, u]) => {
                    const igMatch = n === "instagram" ? u.match(/instagram\.com\/([^/?#]+)/i) : null;
                    const label = n === "instagram" ? (igMatch?.[1] ? `@${igMatch[1]}` : "Instagram") : n;
                    return (
                      <li key={n}>
                        <a
                          href={u}
                          rel="noopener noreferrer"
                          target="_blank"
                          className={`inline-flex items-center gap-2 text-blue hover:underline ${n === "instagram" ? "" : "capitalize"}`}
                        >
                          {n === "instagram" && <Instagram className="size-4 shrink-0" aria-hidden />}
                          <span>{label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </aside>
          <div className="rounded-3xl border border-mist bg-white p-5 shadow-sm sm:p-8"><ContactForm /></div>
        </div>
      </Section>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: "Contact Oxiford Technologies",
            description: pageDescription,
            path: "/contact",
            type: "ContactPage",
          }),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ]}
      />
    </>
  );
}

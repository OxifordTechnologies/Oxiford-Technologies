import { Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { toTelHref, toWhatsAppHref } from "@/data/site";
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
  const displayLocation =
    !settings.address || /thodupuzha/i.test(settings.address) ? "Kerala, India" : settings.address;
  const telHref = toTelHref(settings.phone);
  const whatsappHref = toWhatsAppHref(settings.phone);
  return (
    <>
      <PageHero
        title="Start a project"
        text="Tell us what you want to build. The more detail you share, the more useful our first reply will be."
        eyebrow="Direct Engineering Team"
        backHref="/#contact"
        backLabel="Back to Home"
      />
      <Section tone="light" className="py-8 sm:py-10 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.5fr] lg:gap-10">
          <aside className="space-y-5">
            <div className="rounded-3xl border border-mist bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-navy">Direct contact</h2>
              <ul className="mt-4 space-y-4">
                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy" aria-hidden>
                    <Mail className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-charcoal/55">Email</p>
                    <a href={`mailto:${settings.email}`} className="mt-0.5 inline-block break-all text-sm font-medium text-blue underline-offset-4 hover:underline">
                      {settings.email}
                    </a>
                  </div>
                </li>
                {settings.phone && telHref && (
                  <li className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy" aria-hidden>
                      <Phone className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-wider text-charcoal/55">Phone</p>
                      <a href={telHref} className="mt-0.5 inline-block text-sm font-medium text-blue underline-offset-4 hover:underline">
                        {settings.phone}
                      </a>
                    </div>
                  </li>
                )}
                <li className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy" aria-hidden>
                    <MapPin className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-charcoal/55">Location</p>
                    <p className="mt-0.5 text-sm font-medium text-charcoal/85">{displayLocation}</p>
                  </div>
                </li>
              </ul>
              {whatsappHref && (
                <div className="mt-5 border-t border-mist pt-4">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:border-emerald-300 hover:bg-emerald-100/80"
                  >
                    <MessageCircle className="size-4 shrink-0" aria-hidden />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              )}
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
                    const label = n === "instagram" ? (igMatch?.[1] ? igMatch[1] : "Instagram") : n;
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

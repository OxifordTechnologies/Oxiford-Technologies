import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { site } from "@/data/site";
import { getSiteSettings } from "@/services/settings";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  const socialLinks = Object.values(settings.social).filter((url) => url.startsWith("https://"));
  const alternateNames = [
    "Oxiford",
    "Oxiford Technologies Private Limited",
    "Oxiford Technologies Pvt Ltd",
  ];
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site.url}/#organization`,
        name: site.name,
        alternateName: alternateNames,
        url: site.url,
        logo: `${site.url}/logo/oxiford-mark.png`,
        email: settings.email,
        ...(settings.phone ? { telephone: settings.phone } : {}),
        slogan: site.tagline,
        founder: { "@type": "Person", name: site.founder.name },
        areaServed: [
          { "@type": "AdministrativeArea", name: "Kerala" },
          { "@type": "Country", name: "India" },
        ],
        ...(socialLinks.length ? { sameAs: socialLinks } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        name: site.name,
        alternateName: alternateNames,
        url: site.url,
        inLanguage: "en-IN",
        publisher: { "@id": `${site.url}/#organization` },
      },
    ],
  };
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-white focus:px-4 focus:py-2 focus:text-navy">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}

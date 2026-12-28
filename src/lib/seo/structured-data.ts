import { site } from "@/data/site";
import type { Industry } from "@/data/industries";
import type { Project } from "@/data/projects";
import type { Service } from "@/data/services";
import type { BlogPost, SiteSettings } from "@/types/content";
import { isAllowedImage } from "@/lib/utils/content";
import { DEFAULT_SOCIAL_IMAGE, toAbsoluteUrl } from "./metadata";

const ORGANIZATION_ID = () => `${site.url}/#organization`;
const LOCAL_BUSINESS_ID = () => `${site.url}/#localbusiness`;
const WEBSITE_ID = () => `${site.url}/#website`;

const ALTERNATE_NAMES = [
  "Oxiford Technologies Private Limited",
  "Oxiford Technologies Pvt Ltd",
  "Oxiford Technologies Kerala",
  "Oxiford Technologies Thodupuzha",
  "Oxiford Technologies Thodupuzha Kerala",
  "Oxiford",
];

const AREA_SERVED = [
  { "@type": "City", name: site.location.city },
  { "@type": "AdministrativeArea", name: site.location.district },
  { "@type": "AdministrativeArea", name: site.location.region },
  { "@type": "Country", name: site.location.country },
];

export function buildSiteGraph(settings: SiteSettings): Record<string, unknown> {
  const socialLinks = Object.values(settings.social).filter((url) => url.startsWith("https://"));
  const mapsUrl = site.googleMapsUrl.startsWith("https://") ? site.googleMapsUrl : "";
  const localSameAs = mapsUrl && !socialLinks.includes(mapsUrl) ? [...socialLinks, mapsUrl] : socialLinks;
  const logoImage = {
    "@type": "ImageObject",
    url: toAbsoluteUrl("/logo/oxiford-mark.png"),
    width: 657,
    height: 574,
  };
  const address = {
    "@type": "PostalAddress",
    ...(settings.address ? { streetAddress: settings.address } : {}),
    addressLocality: site.location.city,
    addressRegion: site.location.region,
    addressCountry: site.location.countryCode,
  };
  const primaryImage = {
    "@type": "ImageObject",
    url: toAbsoluteUrl(DEFAULT_SOCIAL_IMAGE.url),
    width: DEFAULT_SOCIAL_IMAGE.width,
    height: DEFAULT_SOCIAL_IMAGE.height,
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION_ID(),
        name: site.name,
        legalName: site.legalName,
        alternateName: ALTERNATE_NAMES,
        url: site.url,
        description: site.description,
        logo: logoImage,
        image: primaryImage,
        email: settings.email,
        ...(settings.phone ? { telephone: settings.phone } : {}),
        slogan: site.tagline,
        address,
        areaServed: AREA_SERVED,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: settings.email,
          ...(settings.phone ? { telephone: settings.phone } : {}),
          areaServed: site.location.countryCode,
          availableLanguage: ["English", "Malayalam"],
        },
        knowsAbout: [
          "Website Development",
          "Custom Software Development",
          "Web Applications",
          "Mobile Application Development",
          "SaaS Development",
          "Business Automation",
          "AI Applications",
          "Next.js",
          "React",
          "TypeScript",
        ],
        ...(socialLinks.length ? { sameAs: socialLinks } : {}),
      },
      {
        "@type": "ProfessionalService",
        "@id": LOCAL_BUSINESS_ID(),
        name: site.name,
        legalName: site.legalName,
        alternateName: ALTERNATE_NAMES,
        url: site.url,
        description: site.description,
        image: primaryImage,
        logo: logoImage,
        email: settings.email,
        ...(settings.phone ? { telephone: settings.phone } : {}),
        address,
        geo: {
          "@type": "GeoCoordinates",
          latitude: 9.8959,
          longitude: 76.7184,
        },
        ...(mapsUrl ? { hasMap: mapsUrl } : {}),
        areaServed: AREA_SERVED,
        parentOrganization: { "@id": ORGANIZATION_ID() },
        ...(localSameAs.length ? { sameAs: localSameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID(),
        name: site.name,
        alternateName: ALTERNATE_NAMES,
        url: site.url,
        description: site.description,
        inLanguage: "en-IN",
        publisher: { "@id": ORGANIZATION_ID() },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildWebPageJsonLd({
  name,
  description,
  path,
  type = "WebPage",
}: {
  name: string;
  description: string;
  path: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
}): Record<string, unknown> {
  const url = toAbsoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID() },
    about: { "@id": ORGANIZATION_ID() },
  };
}

export function buildFaqJsonLd(items: ReadonlyArray<{ question: string; answer: string }>): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildServicesJsonLd(services: Service[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": services.map((service) => ({
      "@type": "Service",
      name: service.title,
      description: service.description,
      provider: { "@id": ORGANIZATION_ID() },
      areaServed: AREA_SERVED,
      url: toAbsoluteUrl(`/services#${service.slug}`),
    })),
  };
}

export function buildIndustriesJsonLd(items: Industry[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${site.name} Industry Solutions`,
    itemListElement: items.map((industry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${industry.name} Software Solutions`,
      description: industry.solution,
    })),
  };
}

export function buildProjectJsonLd(project: Project): Record<string, unknown> {
  const url = toAbsoluteUrl(`/projects/${project.slug}`);
  const sameAs = [project.demoUrl, project.projectUrl].filter(
    (link): link is string => Boolean(link && /^https?:\/\//i.test(link)),
  );

  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.description,
    url,
    ...(isAllowedImage(project.image) ? { image: toAbsoluteUrl(project.image) } : {}),
    creator: { "@id": ORGANIZATION_ID() },
    author: { "@id": ORGANIZATION_ID() },
    ...(project.tech.length ? { keywords: project.tech.join(", ") } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function buildArticleJsonLd(post: BlogPost): Record<string, unknown> {
  const url = toAbsoluteUrl(`/blog/${post.slug}`);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.seoDescription ?? post.excerpt,
    datePublished: post.publishedAt,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(isAllowedImage(post.coverImage) ? { image: toAbsoluteUrl(post.coverImage) } : {}),
    author: { "@id": ORGANIZATION_ID() },
    publisher: { "@id": ORGANIZATION_ID() },
  };
}

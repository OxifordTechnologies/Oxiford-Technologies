import { describe, expect, it } from "vitest";
import manifest from "../../app/manifest";
import robots from "../../app/robots";
import { faqs, site } from "../../data/site";
import { createPageMetadata, toAbsoluteUrl } from "./metadata";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProjectJsonLd,
  buildSiteGraph,
} from "./structured-data";

const BASE = "https://www.oxifordtechnologies.in";

describe("toAbsoluteUrl", () => {
  it("normalizes root, relative paths, and absolute URLs to the canonical www host", () => {
    expect(site.url).toBe(BASE);
    expect(toAbsoluteUrl("/")).toBe(BASE);
    expect(toAbsoluteUrl("/services")).toBe(`${BASE}/services`);
    expect(toAbsoluteUrl("projects/skillera")).toBe(`${BASE}/projects/skillera`);
    expect(toAbsoluteUrl("https://example.com/cover.png")).toBe("https://example.com/cover.png");
  });
});

describe("createPageMetadata", () => {
  it("populates canonical, complete openGraph, and twitter metadata", () => {
    const meta = createPageMetadata({
      title: "About",
      description: "About Oxiford Technologies",
      path: "/about",
    });

    expect(meta.title).toBe("About");
    expect(meta.alternates?.canonical).toBe(`${BASE}/about`);
    expect(meta.openGraph).toMatchObject({
      type: "website",
      locale: "en_IN",
      siteName: site.name,
      title: `About | ${site.name}`,
      description: "About Oxiford Technologies",
      url: `${BASE}/about`,
      images: [{ url: `${BASE}/images/oxiford-laptop-hq.png` }],
    });
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      title: `About | ${site.name}`,
      description: "About Oxiford Technologies",
      images: [`${BASE}/images/oxiford-laptop-hq.png`],
    });
  });

  it("supports absoluteTitle and article metadata", () => {
    const meta = createPageMetadata({
      title: "Oxiford Technologies | Custom Software",
      absoluteTitle: true,
      description: "Article summary",
      path: "/blog/hello",
      type: "article",
      publishedTime: "2026-12-24T00:00:00Z",
      image: "/images/oxiford-laptop-hq.png",
      imageAlt: "Cover",
    });

    expect(meta.title).toEqual({ absolute: "Oxiford Technologies | Custom Software" });
    expect(meta.openGraph).toMatchObject({
      type: "article",
      title: "Oxiford Technologies | Custom Software",
      url: `${BASE}/blog/hello`,
      publishedTime: "2026-12-24T00:00:00Z",
      images: [{ url: `${BASE}/images/oxiford-laptop-hq.png`, alt: "Cover" }],
    });
  });
});

describe("structured-data helpers", () => {
  it("builds Organization, Person, and WebSite graph with absolute www URLs", () => {
    const graph = buildSiteGraph({
      email: "oxifordtechnologies@gmail.com",
      phone: "",
      address: "",
      social: { linkedin: "https://linkedin.com/company/oxiford", empty: "" },
      footerText: null,
      ctaHeading: "Start",
    });

    expect(graph["@context"]).toBe("https://schema.org");
    const entities = graph["@graph"] as Array<Record<string, unknown>>;
    expect(entities.map((e) => e["@type"])).toEqual(["Organization", "ProfessionalService", "WebSite"]);
    const org = entities[0]!;
    expect(org.url).toBe(BASE);
    expect(org.legalName).toBe("Oxiford Technologies Private Limited");
    expect(org.address).toMatchObject({ addressLocality: "Thodupuzha", addressRegion: "Kerala", addressCountry: "IN" });
    expect(org.alternateName).toEqual(
      expect.arrayContaining([
        "Oxiford Technologies Private Limited",
        "Oxiford Technologies Pvt Ltd",
        "Oxiford Technologies Kerala",
        "Oxiford Technologies Thodupuzha",
      ]),
    );
    expect(org.sameAs).toEqual(["https://linkedin.com/company/oxiford"]);
    expect(org.logo).toMatchObject({ "@type": "ImageObject", url: `${BASE}/logo/oxiford-mark.png` });
  });

  it("includes telephone on Organization and ProfessionalService when phone is configured", () => {
    const graph = buildSiteGraph({
      email: "oxifordtechnologies@gmail.com",
      phone: "+91 9188228991",
      address: "",
      social: {},
      footerText: null,
      ctaHeading: "Start",
    });

    const entities = graph["@graph"] as Array<Record<string, unknown>>;
    const org = entities.find((e) => e["@type"] === "Organization")!;
    const service = entities.find((e) => e["@type"] === "ProfessionalService")!;
    expect(org.telephone).toBe("+91 9188228991");
    expect(service.telephone).toBe("+91 9188228991");
    expect(service.geo).toEqual({
      "@type": "GeoCoordinates",
      latitude: 9.8959,
      longitude: 76.7184,
    });
    expect(service.logo).toMatchObject({ "@type": "ImageObject", url: `${BASE}/logo/oxiford-mark.png` });
  });

  it("builds valid BreadcrumbList and FAQPage schemas", () => {
    const breadcrumbs = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
    ]);
    expect(breadcrumbs["@type"]).toBe("BreadcrumbList");
    expect(breadcrumbs.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: BASE },
      { "@type": "ListItem", position: 2, name: "Services", item: `${BASE}/services` },
    ]);

    const faqSchema = buildFaqJsonLd(faqs);
    expect(faqSchema["@type"]).toBe("FAQPage");
    expect((faqSchema.mainEntity as unknown[]).length).toBe(faqs.length);
  });

  it("builds CreativeWork and Article schemas with absolute URLs", () => {
    const project = buildProjectJsonLd({
      slug: "skillera",
      name: "Skillera",
      category: "Full-Stack",
      status: "Product Demo",
      summary: "E-learning platform",
      description: "An e-learning platform",
      features: ["Courses"],
      tech: ["Python", "Django"],
      image: "/images/oxiford-laptop-hq.png",
      demoUrl: "https://skillera.example.com",
      repositoryUrl: "https://github.com/anwarshans/Skillera",
    });
    expect(project["@type"]).toBe("CreativeWork");
    expect(project.url).toBe(`${BASE}/projects/skillera`);
    expect(project.image).toBe(`${BASE}/images/oxiford-laptop-hq.png`);
    expect(project.sameAs).toEqual(["https://skillera.example.com"]);

    const article = buildArticleJsonLd({
      slug: "launch-post",
      title: "Launch Post",
      excerpt: "Summary",
      content: "Body",
      coverImage: "/images/oxiford-laptop-hq.png",
      category: "News",
      publishedAt: "2026-12-24T00:00:00Z",
      seoTitle: null,
      seoDescription: null,
    });
    expect(article["@type"]).toBe("Article");
    expect(article.url).toBe(`${BASE}/blog/launch-post`);
    expect(article.image).toBe(`${BASE}/images/oxiford-laptop-hq.png`);
  });
});

describe("robots and manifest routes", () => {
  it("points robots.txt sitemap to canonical www URL", () => {
    expect(robots().sitemap).toBe(`${BASE}/sitemap.xml`);
  });

  it("includes 192x192 and 512x512 icons in manifest", () => {
    const m = manifest();
    expect(m.name).toBe(site.name);
    expect(m.icons).toEqual([
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ]);
  });
});

import "server-only";
import { cache } from "react";
import { PUBLIC_CACHE_TAGS, cachedPublicQuery } from "@/lib/cache/public-cache";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import { site } from "@/data/site";
import { DEFAULT_BUDDY_CONFIG, normalizeBuddyConfig } from "@/lib/chat/buddy-config";
import { DEFAULT_FESTIVAL_THEME_CONFIG, normalizeFestivalThemeConfig } from "@/lib/festivals/themes";
import type { SiteSettings } from "@/types/content";

const defaults: SiteSettings = {
  email: site.email,
  phone: site.phone,
  address: "",
  social: site.social,
  footerText: null,
  ctaHeading: "Have an idea? Let us build it.",
  companyName: site.name,
  tagline: site.tagline,
  logoUrl: "/logo/oxiford-full.jpg",
  heroBadge: "Oxiford Technologies · Innovate. Develop. Deliver.",
  heroSubtext:
    "Oxiford Technologies designs and develops modern websites, web applications, mobile apps and custom software that transform business ideas into practical digital experiences.",
  introHeading: "Websites and software by Oxiford Technologies, built around your business.",
  seoTitle: "Oxiford Technologies | Web Development & Custom Software Solutions",
  seoDescription: site.description,
  festivalTheme: DEFAULT_FESTIVAL_THEME_CONFIG,
  buddyConfig: DEFAULT_BUDDY_CONFIG,
};

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

const fetchSiteSettings = cachedPublicQuery(
  ["public:settings"],
  [PUBLIC_CACHE_TAGS.settings],
  300,
  async (): Promise<SiteSettings> => {
    if (!isSupabaseConfigured()) return defaults;
    const { data, error } = await createPublicClient().from("site_settings").select("key,value");
    if (error || !data) {
      console.error("[settings] Supabase query failed, using defaults:", error?.message);
      return defaults;
    }
    const get = (key: string): Record<string, unknown> => {
      const row = (data as { key: string; value: unknown }[]).find((r) => r.key === key);
      return row && typeof row.value === "object" && row.value ? (row.value as Record<string, unknown>) : {};
    };
    const company = get("company");
    const contact = get("contact");
    const social = get("social");
    const footer = get("footer");
    const cta = get("home_cta");
    const home = get("home");
    const seo = get("seo");
    return {
      email: str(contact.email) || defaults.email,
      phone: str(contact.phone) || defaults.phone,
      address: str(contact.address),
      social: {
        ...defaults.social,
        ...Object.fromEntries(
          Object.entries(social)
            .map(([k, v]) => [k, str(v)] as const)
            .filter(([, v]) => Boolean(v)),
        ),
      },
      footerText: str(footer.text) || null,
      ctaHeading: str(cta.heading) || defaults.ctaHeading,
      companyName: str(company.name) || defaults.companyName,
      tagline: str(company.tagline) || defaults.tagline,
      logoUrl: str(company.logo_url) || defaults.logoUrl,
      heroBadge: str(home.hero_badge) || defaults.heroBadge,
      heroSubtext: str(home.hero_subtext) || defaults.heroSubtext,
      introHeading: str(home.intro_heading) || defaults.introHeading,
      seoTitle: str(seo.default_title) || defaults.seoTitle,
      seoDescription: str(seo.default_description) || defaults.seoDescription,
      festivalTheme: normalizeFestivalThemeConfig(get("festival_theme")),
      buddyConfig: normalizeBuddyConfig(get("chatbot_buddy")),
    };
  },
);

/** Public site settings (contact details, social links, footer, CTA, homepage copy) with safe defaults. */
export const getSiteSettings = cache(fetchSiteSettings);

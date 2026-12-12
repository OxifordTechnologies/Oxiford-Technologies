import "server-only";
import { cache } from "react";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import { site } from "@/data/site";
import type { SiteSettings } from "@/types/content";

const defaults: SiteSettings = {
  email: site.email, phone: "", address: "", social: site.social, footerText: null, ctaHeading: "Have an idea? Let us build it.",
};
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Public site settings (contact details, social links, footer, CTA) with safe defaults. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured()) return defaults;
  const { data, error } = await createPublicClient().from("site_settings").select("key,value");
  if (error || !data) { console.error("[settings] Supabase query failed, using defaults:", error?.message); return defaults; }
  const get = (key: string): Record<string, unknown> => {
    const row = (data as { key: string; value: unknown }[]).find((r) => r.key === key);
    return row && typeof row.value === "object" && row.value ? (row.value as Record<string, unknown>) : {};
  };
  const contact = get("contact"), social = get("social"), footer = get("footer"), cta = get("home_cta");
  return {
    email: str(contact.email) || defaults.email,
    phone: str(contact.phone), address: str(contact.address),
    social: Object.fromEntries(Object.entries(social).map(([k, v]) => [k, str(v)])),
    footerText: str(footer.text) || null,
    ctaHeading: str(cta.heading) || defaults.ctaHeading,
  };
});

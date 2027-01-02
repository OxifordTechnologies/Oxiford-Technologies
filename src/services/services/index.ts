import "server-only";
import { cache } from "react";
import { PUBLIC_CACHE_TAGS, cachedPublicQuery } from "@/lib/cache/public-cache";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import { services as localServices, type Service } from "@/data/services";

type Row = {
  slug: string; title: string; short_description: string; description: string;
  problems_solved: string[]; key_features: string[]; approach: string; icon: string | null;
};

const fetchServices = cachedPublicQuery(
  ["public:services"],
  [PUBLIC_CACHE_TAGS.services],
  300,
  async (): Promise<Service[]> => {
    if (!isSupabaseConfigured()) return localServices;
    const { data, error } = await createPublicClient()
      .from("services")
      .select("slug,title,short_description,description,problems_solved,key_features,approach,icon")
      .eq("is_published", true)
      .order("display_order", { ascending: true });
    if (error || !data) {
      console.error("[services] Supabase query failed, using local content:", error?.message);
      return localServices;
    }
    return (data as Row[]).map((r) => ({
      slug: r.slug, title: r.title, short: r.short_description, description: r.description,
      problems: r.problems_solved, features: r.key_features, approach: r.approach, icon: r.icon ?? "Globe",
      examples: localServices.find((s) => s.slug === r.slug)?.examples ?? [],
    }));
  },
);

/** Published services from Supabase; local sample content when Supabase is not configured or unreachable. */
export const getServices = cache(fetchServices);

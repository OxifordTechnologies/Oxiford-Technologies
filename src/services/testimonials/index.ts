import "server-only";
import { cache } from "react";
import { PUBLIC_CACHE_TAGS, cachedPublicQuery } from "@/lib/cache/public-cache";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import type { Testimonial } from "@/types/content";

type Row = { id: string; author_name: string; author_role: string | null; company: string | null; quote: string };

const fetchTestimonials = cachedPublicQuery(
  ["public:testimonials"],
  [PUBLIC_CACHE_TAGS.testimonials],
  300,
  async (): Promise<Testimonial[]> => {
    if (!isSupabaseConfigured()) return [];
    const { data, error } = await createPublicClient()
      .from("testimonials").select("id,author_name,author_role,company,quote")
      .eq("is_published", true).order("display_order", { ascending: true });
    if (error || !data) { console.error("[testimonials] Supabase query failed:", error?.message); return []; }
    return (data as Row[]).map((r) => ({ id: r.id, authorName: r.author_name, authorRole: r.author_role ?? "", company: r.company ?? "", quote: r.quote }));
  },
);

/** Real, admin-published testimonials only. There is no local fallback on purpose. */
export const getTestimonials = cache(fetchTestimonials);

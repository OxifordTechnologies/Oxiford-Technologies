import "server-only";
import { cache } from "react";
import { PUBLIC_CACHE_TAGS, cachedPublicQuery } from "@/lib/cache/public-cache";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import { faqs as localFaqs } from "@/data/site";
import type { FaqItem } from "@/types/content";

type Row = { id: string; question: string; answer: string };

const fetchFaqs = cachedPublicQuery(
  ["public:faqs"],
  [PUBLIC_CACHE_TAGS.faqs],
  300,
  async (): Promise<FaqItem[]> => {
    if (!isSupabaseConfigured()) return [...localFaqs];
    const { data, error } = await createPublicClient()
      .from("faqs")
      .select("id,question,answer")
      .eq("is_published", true)
      .order("display_order", { ascending: true });
    if (error || !data || data.length === 0) {
      if (error) console.error("[faqs] Supabase query failed, using local FAQs:", error.message);
      return [...localFaqs];
    }
    return (data as Row[]).map((r) => ({ id: r.id, question: r.question, answer: r.answer }));
  },
);

/** Published FAQs from Supabase; falls back to static site FAQs when unconfigured, empty, or unreachable. */
export const getFaqs = cache(fetchFaqs);

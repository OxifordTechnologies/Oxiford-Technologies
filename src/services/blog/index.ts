import "server-only";
import { cache } from "react";
import { PUBLIC_CACHE_TAGS, cachedPublicQuery } from "@/lib/cache/public-cache";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import type { BlogPost, BlogPostSummary } from "@/types/content";

type Category = { name: string } | { name: string }[] | null;
type Row = {
  slug: string; title: string; excerpt: string | null; content?: string; cover_image_url: string | null;
  published_at: string; seo_title: string | null; seo_description: string | null; blog_categories: Category;
};

const SUMMARY = "slug,title,excerpt,cover_image_url,published_at,seo_title,seo_description,blog_categories(name)";
const categoryName = (c: Category) => (Array.isArray(c) ? c[0]?.name : c?.name) ?? null;
const toSummary = (r: Row): BlogPostSummary => ({
  slug: r.slug, title: r.title, excerpt: r.excerpt ?? "", coverImage: r.cover_image_url,
  category: categoryName(r.blog_categories), publishedAt: r.published_at, seoTitle: r.seo_title, seoDescription: r.seo_description,
});

const fetchPosts = cachedPublicQuery(
  ["public:blog-posts"],
  [PUBLIC_CACHE_TAGS.blog],
  300,
  async (): Promise<BlogPostSummary[]> => {
    if (!isSupabaseConfigured()) return [];
    const { data, error } = await createPublicClient()
      .from("blog_posts").select(SUMMARY)
      .eq("status", "published").lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false });
    if (error || !data) { console.error("[blog] Supabase query failed:", error?.message); return []; }
    return (data as Row[]).map(toSummary);
  },
);

/** Published posts, newest first. Empty when Supabase is not configured: no sample articles are invented. */
export const getPosts = cache(fetchPosts);

export const getPost = cache(async (slug: string): Promise<BlogPost | null> => {
  if (!isSupabaseConfigured()) return null;
  const fetchOne = cachedPublicQuery(
    ["public:blog-post", slug],
    [PUBLIC_CACHE_TAGS.blog],
    300,
    async (): Promise<BlogPost | null> => {
      const { data, error } = await createPublicClient()
        .from("blog_posts").select(`${SUMMARY},content`)
        .eq("slug", slug).eq("status", "published").lte("published_at", new Date().toISOString())
        .maybeSingle();
      if (error || !data) return null;
      const row = data as Row;
      return { ...toSummary(row), content: row.content ?? "" };
    },
  );
  return fetchOne();
});

import { requireDashboardSession } from "@/lib/auth/require-admin";
import { ContentClient, type ContentInitialData } from "@/components/admin/content-client";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const { user, supabase } = await requireDashboardSession();
  const [services, portfolio, testimonials, faqs, blogPosts, blogCategories, settings] = await Promise.all([
    supabase.from("services").select("*").order("display_order", { ascending: true }),
    supabase.from("projects").select("*, project_technologies(name,display_order)").order("display_order", { ascending: true }),
    supabase.from("testimonials").select("*").order("display_order", { ascending: true }),
    supabase.from("faqs").select("*").order("display_order", { ascending: true }),
    supabase.from("blog_posts").select("*, category:blog_categories(id,name,slug)").order("created_at", { ascending: false }),
    supabase.from("blog_categories").select("*").order("name", { ascending: true }),
    supabase.from("site_settings").select("*"),
  ]);

  const initialData: ContentInitialData = {
    services: (services.data ?? []) as ContentInitialData["services"],
    portfolio: (portfolio.data ?? []) as ContentInitialData["portfolio"],
    testimonials: (testimonials.data ?? []) as ContentInitialData["testimonials"],
    faqs: (faqs.data ?? []) as ContentInitialData["faqs"],
    blog_posts: (blogPosts.data ?? []) as ContentInitialData["blog_posts"],
    blog_categories: (blogCategories.data ?? []) as ContentInitialData["blog_categories"],
    settings: (settings.data ?? []) as ContentInitialData["settings"],
  };

  return <ContentClient isAdmin={user.role === "admin"} initialData={initialData} />;
}

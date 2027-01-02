import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { PUBLIC_CACHE_TAGS, revalidatePublicTags } from "@/lib/cache/public-cache";
import {
  blogPostContentSchema,
  faqContentSchema,
  portfolioProjectSchema,
  serviceContentSchema,
  siteSettingKeySchema,
  slugSchema,
  testimonialContentSchema,
  uuidSchema,
} from "@/lib/validation/admin";

const categorySchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(240).optional().or(z.literal("")),
});

function revalidatePublic(section: string) {
  revalidatePath("/", "layout");
  if (section === "services") {
    revalidatePublicTags(PUBLIC_CACHE_TAGS.services);
    revalidatePath("/services");
  }
  if (section === "portfolio") {
    revalidatePublicTags(PUBLIC_CACHE_TAGS.projects);
    revalidatePath("/projects");
    revalidatePath("/sitemap.xml");
  }
  if (section === "testimonials") {
    revalidatePublicTags(PUBLIC_CACHE_TAGS.testimonials);
  }
  if (section === "faqs") {
    revalidatePublicTags(PUBLIC_CACHE_TAGS.faqs);
  }
  if (section === "blog_posts" || section === "blog_categories") {
    revalidatePublicTags(PUBLIC_CACHE_TAGS.blog);
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
  }
  if (section === "settings") {
    revalidatePublicTags(PUBLIC_CACHE_TAGS.settings);
    revalidatePath("/contact");
    revalidatePath("/about");
  }
}

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const section = request.nextUrl.searchParams.get("section");

  if (section === "services") {
    const { data, error } = await auth.supabase.from("services").select("*").order("display_order", { ascending: true });
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  }
  if (section === "portfolio") {
    const { data, error } = await auth.supabase
      .from("projects")
      .select("*, project_technologies(name,display_order)")
      .order("display_order", { ascending: true });
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  }
  if (section === "testimonials") {
    const { data, error } = await auth.supabase.from("testimonials").select("*").order("display_order", { ascending: true });
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  }
  if (section === "faqs") {
    const { data, error } = await auth.supabase.from("faqs").select("*").order("display_order", { ascending: true });
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  }
  if (section === "blog_posts") {
    const [posts, categories] = await Promise.all([
      auth.supabase.from("blog_posts").select("*, category:blog_categories(id,name,slug)").order("created_at", { ascending: false }),
      auth.supabase.from("blog_categories").select("*").order("name", { ascending: true }),
    ]);
    if (posts.error) return NextResponse.json({ ok: false, error: posts.error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data: { posts: posts.data ?? [], categories: categories.data ?? [] } });
  }

  const [services, portfolio, testimonials, faqs, blogPosts, blogCategories, settings] = await Promise.all([
    auth.supabase.from("services").select("*").order("display_order", { ascending: true }),
    auth.supabase.from("projects").select("*, project_technologies(name,display_order)").order("display_order", { ascending: true }),
    auth.supabase.from("testimonials").select("*").order("display_order", { ascending: true }),
    auth.supabase.from("faqs").select("*").order("display_order", { ascending: true }),
    auth.supabase.from("blog_posts").select("*, category:blog_categories(id,name,slug)").order("created_at", { ascending: false }),
    auth.supabase.from("blog_categories").select("*").order("name", { ascending: true }),
    auth.supabase.from("site_settings").select("*"),
  ]);

  return NextResponse.json({
    ok: true,
    data: {
      services: services.data ?? [],
      portfolio: portfolio.data ?? [],
      testimonials: testimonials.data ?? [],
      faqs: faqs.data ?? [],
      blog_posts: blogPosts.data ?? [],
      blog_categories: blogCategories.data ?? [],
      settings: settings.data ?? [],
    },
  });
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as { section?: string; payload?: unknown } | null;
  const section = body?.section;
  const payload = body?.payload;

  if (!section) return NextResponse.json({ ok: false, error: "Section is required." }, { status: 400 });

  if (section === "services") {
    const parsed = serviceContentSchema.safeParse(payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid service." }, { status: 422 });
    const { data, error } = await auth.supabase.from("services").insert(parsed.data).select("*").single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    await logAuditEvent(auth.supabase, auth.user.userId, "content.service_created", "service", data.id, { title: data.title });
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data }, { status: 201 });
  }

  if (section === "portfolio") {
    const parsed = portfolioProjectSchema.safeParse(payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project." }, { status: 422 });
    const { technologies, ...row } = parsed.data;
    const { data, error } = await auth.supabase
      .from("projects")
      .insert({
        ...row,
        cover_image_url: row.cover_image_url || null,
        project_url: row.project_url || null,
        repository_url: row.repository_url || null,
        demo_url: row.demo_url || null,
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    if (technologies.length) {
      await auth.supabase.from("project_technologies").insert(
        technologies.map((name, i) => ({ project_id: data.id, name, display_order: i })),
      );
    }
    await logAuditEvent(auth.supabase, auth.user.userId, "content.portfolio_created", "project", data.id, { name: data.name });
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data }, { status: 201 });
  }

  if (section === "testimonials") {
    const parsed = testimonialContentSchema.safeParse(payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid testimonial." }, { status: 422 });
    const { data, error } = await auth.supabase
      .from("testimonials")
      .insert({
        ...parsed.data,
        author_role: parsed.data.author_role || null,
        company: parsed.data.company || null,
        avatar_url: parsed.data.avatar_url || null,
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    await logAuditEvent(auth.supabase, auth.user.userId, "content.testimonial_created", "testimonial", data.id);
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data }, { status: 201 });
  }

  if (section === "faqs") {
    const parsed = faqContentSchema.safeParse(payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid FAQ." }, { status: 422 });
    const { data, error } = await auth.supabase.from("faqs").insert(parsed.data).select("*").single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    await logAuditEvent(auth.supabase, auth.user.userId, "content.faq_created", "faq", data.id);
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data }, { status: 201 });
  }

  if (section === "blog_posts") {
    const parsed = blogPostContentSchema.safeParse(payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid blog post." }, { status: 422 });
    const d = parsed.data;
    const { data, error } = await auth.supabase
      .from("blog_posts")
      .insert({
        ...d,
        excerpt: d.excerpt || null,
        cover_image_url: d.cover_image_url || null,
        category_id: d.category_id || null,
        author_id: auth.user.userId,
        published_at: d.status === "published" ? d.published_at || new Date().toISOString() : null,
        seo_title: d.seo_title || null,
        seo_description: d.seo_description || null,
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    await logAuditEvent(auth.supabase, auth.user.userId, "content.post_created", "blog_post", data.id, { title: data.title });
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data }, { status: 201 });
  }

  if (section === "blog_categories") {
    const parsed = categorySchema.safeParse(payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid category." }, { status: 422 });
    const { data, error } = await auth.supabase
      .from("blog_categories")
      .insert({ ...parsed.data, description: parsed.data.description || null })
      .select("*")
      .single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data }, { status: 201 });
  }

  return NextResponse.json({ ok: false, error: "Unsupported section." }, { status: 400 });
}

export async function PATCH(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as {
    section?: string;
    id?: string;
    key?: string;
    payload?: unknown;
  } | null;

  const section = body?.section;
  if (!section) return NextResponse.json({ ok: false, error: "Section is required." }, { status: 400 });

  if (section === "settings") {
    if (auth.user.role !== "admin") {
      return NextResponse.json({ ok: false, error: "Administrator privileges required to change site settings." }, { status: 403 });
    }
    const keyParsed = siteSettingKeySchema.safeParse(body?.key);
    if (!keyParsed.success || typeof body?.payload !== "object" || !body.payload) {
      return NextResponse.json({ ok: false, error: "Invalid site setting payload." }, { status: 422 });
    }
    const { data, error } = await auth.supabase
      .from("site_settings")
      .upsert(
        { key: keyParsed.data, value: body.payload, is_public: true, updated_by: auth.user.userId },
        { onConflict: "key" },
      )
      .select("*")
      .single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    await logAuditEvent(auth.supabase, auth.user.userId, "settings.updated", "site_settings", keyParsed.data);
    revalidatePublic("settings");
    return NextResponse.json({ ok: true, data });
  }

  const id = body?.id;
  if (!id || !uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid item ID." }, { status: 400 });

  if (section === "services") {
    const parsed = serviceContentSchema.partial().safeParse(body.payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid service update." }, { status: 422 });
    const { data, error } = await auth.supabase.from("services").update(parsed.data).eq("id", id).select("*").maybeSingle();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data });
  }

  if (section === "portfolio") {
    const parsed = portfolioProjectSchema.partial().safeParse(body.payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid project update." }, { status: 422 });
    const { technologies, ...row } = parsed.data;
    const update: Record<string, unknown> = { ...row };
    for (const k of ["cover_image_url", "project_url", "repository_url", "demo_url"]) {
      if (k in update && update[k] === "") update[k] = null;
    }
    const { data, error } = await auth.supabase.from("projects").update(update).eq("id", id).select("*").maybeSingle();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    if (technologies) {
      await auth.supabase.from("project_technologies").delete().eq("project_id", id);
      if (technologies.length) {
        await auth.supabase.from("project_technologies").insert(
          technologies.map((name, i) => ({ project_id: id, name, display_order: i })),
        );
      }
    }
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data });
  }

  if (section === "testimonials") {
    const parsed = testimonialContentSchema.partial().safeParse(body.payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid testimonial update." }, { status: 422 });
    const update: Record<string, unknown> = { ...parsed.data };
    for (const k of ["author_role", "company", "avatar_url"]) {
      if (k in update && update[k] === "") update[k] = null;
    }
    const { data, error } = await auth.supabase.from("testimonials").update(update).eq("id", id).select("*").maybeSingle();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data });
  }

  if (section === "faqs") {
    const parsed = faqContentSchema.partial().safeParse(body.payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid FAQ update." }, { status: 422 });
    const { data, error } = await auth.supabase.from("faqs").update(parsed.data).eq("id", id).select("*").maybeSingle();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data });
  }

  if (section === "blog_posts") {
    const parsed = blogPostContentSchema.partial().safeParse(body.payload);
    if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid post update." }, { status: 422 });
    const update: Record<string, unknown> = { ...parsed.data };
    for (const k of ["excerpt", "cover_image_url", "category_id", "seo_title", "seo_description"]) {
      if (k in update && update[k] === "") update[k] = null;
    }
    if (update.status === "published" && !update.published_at) {
      update.published_at = new Date().toISOString();
    }
    const { data, error } = await auth.supabase.from("blog_posts").update(update).eq("id", id).select("*").maybeSingle();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    revalidatePublic(section);
    return NextResponse.json({ ok: true, data });
  }

  return NextResponse.json({ ok: false, error: "Unsupported section." }, { status: 400 });
}

export async function DELETE(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;

  const section = request.nextUrl.searchParams.get("section");
  const id = request.nextUrl.searchParams.get("id");
  const tableMap: Record<string, string> = {
    services: "services",
    portfolio: "projects",
    testimonials: "testimonials",
    faqs: "faqs",
    blog_posts: "blog_posts",
    blog_categories: "blog_categories",
  };
  const table = section ? tableMap[section] : undefined;
  if (!table || !id || !uuidSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "Invalid section or ID." }, { status: 400 });
  }

  const { error } = await auth.supabase.from(table).delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, `content.${section}_deleted`, table, id);
  revalidatePublic(section!);
  return NextResponse.json({ ok: true });
}

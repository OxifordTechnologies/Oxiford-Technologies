"use client";
import { useCallback, useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { apiJson, adminBtnPrimary, adminBtnSecondary, adminCardClass, adminInputClass } from "@/lib/admin/format";
import type { FaqRow } from "@/types/admin";
import { Badge, statusTone } from "@/components/admin/ui/badge";
import { Modal } from "@/components/admin/ui/modal";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { useToast } from "@/components/admin/ui/toast-context";

type ServiceCms = {
  id: string; slug: string; title: string; short_description: string; description: string;
  problems_solved: string[]; key_features: string[]; approach: string; icon: string | null;
  display_order: number; is_published: boolean;
};
type PortfolioCms = {
  id: string; slug: string; name: string; category: string; summary: string; description: string;
  key_features: string[]; project_status: string; cover_image_url: string | null;
  project_url: string | null; repository_url: string | null; demo_url: string | null;
  display_order: number; is_featured: boolean; is_published: boolean;
  project_technologies?: Array<{ name: string }>;
};
type TestimonialCms = {
  id: string; author_name: string; author_role: string | null; company: string | null;
  quote: string; display_order: number; is_published: boolean;
};
type BlogPostCms = {
  id: string; slug: string; title: string; excerpt: string | null; content: string;
  cover_image_url: string | null; category_id: string | null; status: "draft" | "published";
  seo_title: string | null; seo_description: string | null;
};
type BlogCategoryCms = { id: string; slug: string; name: string };
type SettingCms = { key: string; value: Record<string, string> };

type Tab = "site" | "services" | "portfolio" | "faqs" | "testimonials" | "blog";

export type ContentInitialData = {
  services: ServiceCms[];
  portfolio: PortfolioCms[];
  faqs: FaqRow[];
  testimonials: TestimonialCms[];
  blog_posts: BlogPostCms[];
  blog_categories: BlogCategoryCms[];
  settings: SettingCms[];
};

const getSettingVal = (settings: SettingCms[] | undefined, key: string) =>
  settings?.find((s) => s.key === key)?.value ?? {};

export function ContentClient({ isAdmin, initialData }: { isAdmin: boolean; initialData?: ContentInitialData }) {
  const { toast, confirm } = useToast();
  const [tab, setTab] = useState<Tab>("site");
  const [loading, setLoading] = useState(!initialData);

  const [services, setServices] = useState<ServiceCms[]>(initialData?.services ?? []);
  const [portfolio, setPortfolio] = useState<PortfolioCms[]>(initialData?.portfolio ?? []);
  const [faqs, setFaqs] = useState<FaqRow[]>(initialData?.faqs ?? []);
  const [testimonials, setTestimonials] = useState<TestimonialCms[]>(initialData?.testimonials ?? []);
  const [posts, setPosts] = useState<BlogPostCms[]>(initialData?.blog_posts ?? []);
  const [categories, setCategories] = useState<BlogCategoryCms[]>(initialData?.blog_categories ?? []);

  const initHome = getSettingVal(initialData?.settings, "home");
  const initCta = getSettingVal(initialData?.settings, "home_cta");
  const initFooter = getSettingVal(initialData?.settings, "footer");
  const initSeo = getSettingVal(initialData?.settings, "seo");

  const [homeSetting, setHomeSetting] = useState({
    hero_badge: initHome.hero_badge ?? "",
    hero_subtext: initHome.hero_subtext ?? "",
    intro_heading: initHome.intro_heading ?? "",
  });
  const [ctaSetting, setCtaSetting] = useState({ heading: initCta.heading ?? "", button: initCta.button ?? "" });
  const [footerSetting, setFooterSetting] = useState({ text: initFooter.text ?? "" });
  const [seoSetting, setSeoSetting] = useState({
    default_title: initSeo.default_title ?? "",
    default_description: initSeo.default_description ?? "",
  });
  const [savingSetting, setSavingSetting] = useState(false);

  const [modalKind, setModalKind] = useState<null | "faq" | "testimonial" | "service" | "portfolio" | "blog">(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [faqForm, setFaqForm] = useState({ question: "", answer: "", display_order: 0, is_published: true });
  const [testForm, setTestForm] = useState({ author_name: "", author_role: "", company: "", quote: "", display_order: 0, is_published: true });
  const [serviceForm, setServiceForm] = useState({ slug: "", title: "", short_description: "", description: "", approach: "", icon: "Globe", display_order: 0, is_published: true, featuresText: "", problemsText: "" });
  const [portForm, setPortForm] = useState({ slug: "", name: "", category: "Web Apps", summary: "", description: "", project_status: "demo", cover_image_url: "", project_url: "", repository_url: "", demo_url: "", display_order: 0, is_featured: false, is_published: true, techText: "", featuresText: "" });
  const [blogForm, setBlogForm] = useState({ slug: "", title: "", excerpt: "", content: "", cover_image_url: "", category_id: "", status: "draft" as "draft" | "published", seo_title: "", seo_description: "" });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await apiJson<ContentInitialData>("/api/admin/content");
    if (res.ok) {
      setServices(res.data.services);
      setPortfolio(res.data.portfolio);
      setFaqs(res.data.faqs);
      setTestimonials(res.data.testimonials);
      setPosts(res.data.blog_posts);
      setCategories(res.data.blog_categories);
      const getVal = (k: string) => getSettingVal(res.data.settings, k);
      const h = getVal("home");
      setHomeSetting({ hero_badge: h.hero_badge ?? "", hero_subtext: h.hero_subtext ?? "", intro_heading: h.intro_heading ?? "" });
      const c = getVal("home_cta");
      setCtaSetting({ heading: c.heading ?? "", button: c.button ?? "" });
      const f = getVal("footer");
      setFooterSetting({ text: f.text ?? "" });
      const seo = getVal("seo");
      setSeoSetting({ default_title: seo.default_title ?? "", default_description: seo.default_description ?? "" });
    } else toast(res.error, "error");
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    if (!initialData) void load();
  }, [initialData, load]);

  async function saveSettingKey(key: string, payload: Record<string, string>) {
    setSavingSetting(true);
    const res = await apiJson("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "settings", key, payload }),
    });
    setSavingSetting(false);
    if (res.ok) toast(`Saved ${key} settings & refreshed website cache`);
    else toast(res.error, "error");
  }

  async function saveEntity(section: string, payload: Record<string, unknown>) {
    const method = editingId ? "PATCH" : "POST";
    const res = await apiJson("/api/admin/content", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section, id: editingId ?? undefined, payload }),
    });
    if (!res.ok) { toast(res.error, "error"); return; }
    toast("Saved & revalidated public site");
    setModalKind(null);
    setEditingId(null);
    void load();
  }

  async function deleteEntity(section: string, id: string, label: string) {
    const ok = await confirm({
      title: `Delete ${label}?`,
      message: "This will permanently remove the item from the website.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    const res = await apiJson(`/api/admin/content?section=${section}&id=${id}`, { method: "DELETE" });
    if (res.ok) { toast("Deleted"); void load(); }
    else toast(res.error, "error");
  }

  const splitLines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
  const splitComma = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">CMS</p>
        <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Website Content</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Edit homepage text, SEO, services, portfolio projects, FAQs, testimonials, and blog posts.</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-white/10">
        {([
          ["site", "Homepage & SEO"],
          ["services", `Services (${services.length})`],
          ["portfolio", `Portfolio (${portfolio.length})`],
          ["faqs", `FAQs (${faqs.length})`],
          ["testimonials", `Testimonials (${testimonials.length})`],
          ["blog", `Blog (${posts.length})`],
        ] as Array<[Tab, string]>).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`border-b-2 px-3.5 py-2.5 text-sm font-semibold transition ${tab === id ? "border-blue text-blue dark:border-cyan dark:text-cyan" : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={adminCardClass}><TableSkeleton /></div>
      ) : tab === "site" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={`${adminCardClass} space-y-3 p-6`}>
            <h2 className="text-base font-semibold">Homepage Text</h2>
            <div><label className="mb-1 block text-xs text-slate-500">Hero Badge</label><input value={homeSetting.hero_badge} onChange={(e) => setHomeSetting({ ...homeSetting, hero_badge: e.target.value })} className={adminInputClass} /></div>
            <div><label className="mb-1 block text-xs text-slate-500">Hero Subtext</label><textarea rows={3} value={homeSetting.hero_subtext} onChange={(e) => setHomeSetting({ ...homeSetting, hero_subtext: e.target.value })} className={adminInputClass} /></div>
            <div><label className="mb-1 block text-xs text-slate-500">Intro Heading</label><input value={homeSetting.intro_heading} onChange={(e) => setHomeSetting({ ...homeSetting, intro_heading: e.target.value })} className={adminInputClass} /></div>
            {isAdmin && <button type="button" disabled={savingSetting} onClick={() => void saveSettingKey("home", homeSetting)} className={adminBtnPrimary}><Save className="size-4" /> Save Homepage Text</button>}
          </div>

          <div className={`${adminCardClass} space-y-3 p-6`}>
            <h2 className="text-base font-semibold">SEO Defaults</h2>
            <div><label className="mb-1 block text-xs text-slate-500">Default SEO Title</label><input value={seoSetting.default_title} onChange={(e) => setSeoSetting({ ...seoSetting, default_title: e.target.value })} className={adminInputClass} /></div>
            <div><label className="mb-1 block text-xs text-slate-500">Default SEO Description</label><textarea rows={3} value={seoSetting.default_description} onChange={(e) => setSeoSetting({ ...seoSetting, default_description: e.target.value })} className={adminInputClass} /></div>
            {isAdmin && <button type="button" disabled={savingSetting} onClick={() => void saveSettingKey("seo", seoSetting)} className={adminBtnPrimary}><Save className="size-4" /> Save SEO Metadata</button>}
          </div>

          <div className={`${adminCardClass} space-y-3 p-6`}>
            <h2 className="text-base font-semibold">Call-to-Action Band</h2>
            <div><label className="mb-1 block text-xs text-slate-500">Heading</label><input value={ctaSetting.heading} onChange={(e) => setCtaSetting({ ...ctaSetting, heading: e.target.value })} className={adminInputClass} /></div>
            <div><label className="mb-1 block text-xs text-slate-500">Button Label</label><input value={ctaSetting.button} onChange={(e) => setCtaSetting({ ...ctaSetting, button: e.target.value })} className={adminInputClass} /></div>
            {isAdmin && <button type="button" disabled={savingSetting} onClick={() => void saveSettingKey("home_cta", ctaSetting)} className={adminBtnPrimary}><Save className="size-4" /> Save CTA</button>}
          </div>

          <div className={`${adminCardClass} space-y-3 p-6`}>
            <h2 className="text-base font-semibold">Footer Content</h2>
            <div><label className="mb-1 block text-xs text-slate-500">Copyright / Footer Text</label><input value={footerSetting.text} onChange={(e) => setFooterSetting({ ...footerSetting, text: e.target.value })} className={adminInputClass} /></div>
            {isAdmin && <button type="button" disabled={savingSetting} onClick={() => void saveSettingKey("footer", footerSetting)} className={adminBtnPrimary}><Save className="size-4" /> Save Footer</button>}
            {!isAdmin && <p className="text-xs text-amber-600">Only administrators can edit global site settings.</p>}
          </div>
        </div>
      ) : tab === "faqs" ? (
        <div className="space-y-4">
          <div className="flex justify-end"><button type="button" onClick={() => { setEditingId(null); setFaqForm({ question: "", answer: "", display_order: faqs.length, is_published: true }); setModalKind("faq"); }} className={adminBtnPrimary}><Plus className="size-4" /> Add FAQ</button></div>
          <div className="space-y-3">
            {faqs.map((f) => (
              <div key={f.id} className={`${adminCardClass} flex items-start justify-between gap-4 p-4`}>
                <div><div className="flex items-center gap-2"><h3 className="font-semibold">{f.question}</h3><Badge tone={f.is_published ? "green" : "neutral"}>{f.is_published ? "Published" : "Hidden"}</Badge></div><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{f.answer}</p></div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" onClick={() => { setEditingId(f.id); setFaqForm({ question: f.question, answer: f.answer, display_order: f.display_order, is_published: f.is_published }); setModalKind("faq"); }} className={adminBtnSecondary}>Edit</button>
                  {isAdmin && <button type="button" onClick={() => void deleteEntity("faqs", f.id, f.question)} className="inline-flex size-10 items-center justify-center rounded-xl text-red-500 hover:bg-red-50"><Trash2 className="size-4" /></button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : tab === "testimonials" ? (
        <div className="space-y-4">
          <div className="flex justify-end"><button type="button" onClick={() => { setEditingId(null); setTestForm({ author_name: "", author_role: "", company: "", quote: "", display_order: testimonials.length, is_published: true }); setModalKind("testimonial"); }} className={adminBtnPrimary}><Plus className="size-4" /> Add Testimonial</button></div>
          <div className="grid gap-4 md:grid-cols-2">
            {testimonials.map((t) => (
              <div key={t.id} className={`${adminCardClass} p-4`}>
                <p className="text-sm italic text-slate-700 dark:text-slate-200">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-3 flex items-center justify-between">
                  <div><p className="text-sm font-semibold">{t.author_name}</p><p className="text-xs text-slate-500">{[t.author_role, t.company].filter(Boolean).join(", ")}</p></div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => { setEditingId(t.id); setTestForm({ author_name: t.author_name, author_role: t.author_role ?? "", company: t.company ?? "", quote: t.quote, display_order: t.display_order, is_published: t.is_published }); setModalKind("testimonial"); }} className={adminBtnSecondary}>Edit</button>
                    {isAdmin && <button type="button" onClick={() => void deleteEntity("testimonials", t.id, t.author_name)} className="inline-flex size-10 items-center justify-center rounded-xl text-red-500 hover:bg-red-50"><Trash2 className="size-4" /></button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : tab === "services" ? (
        <div className="space-y-4">
          <div className="flex justify-end"><button type="button" onClick={() => { setEditingId(null); setServiceForm({ slug: "", title: "", short_description: "", description: "", approach: "", icon: "Globe", display_order: services.length, is_published: true, featuresText: "", problemsText: "" }); setModalKind("service"); }} className={adminBtnPrimary}><Plus className="size-4" /> Add Service</button></div>
          <div className="grid gap-4 md:grid-cols-2">
            {services.map((s) => (
              <div key={s.id} className={`${adminCardClass} flex flex-col justify-between p-4`}>
                <div><div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{s.title}</h3><Badge tone={s.is_published ? "green" : "neutral"}>{s.is_published ? "Live" : "Hidden"}</Badge></div><p className="mt-1 text-xs text-slate-500">{s.short_description}</p></div>
                <div className="mt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => { setEditingId(s.id); setServiceForm({ slug: s.slug, title: s.title, short_description: s.short_description, description: s.description, approach: s.approach, icon: s.icon ?? "Globe", display_order: s.display_order, is_published: s.is_published, featuresText: s.key_features.join("\n"), problemsText: s.problems_solved.join("\n") }); setModalKind("service"); }} className={adminBtnSecondary}>Edit</button>
                  {isAdmin && <button type="button" onClick={() => void deleteEntity("services", s.id, s.title)} className="inline-flex size-10 items-center justify-center rounded-xl text-red-500 hover:bg-red-50"><Trash2 className="size-4" /></button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : tab === "portfolio" ? (
        <div className="space-y-4">
          <div className="flex justify-end"><button type="button" onClick={() => { setEditingId(null); setPortForm({ slug: "", name: "", category: "Web Apps", summary: "", description: "", project_status: "demo", cover_image_url: "", project_url: "", repository_url: "", demo_url: "", display_order: portfolio.length, is_featured: false, is_published: true, techText: "", featuresText: "" }); setModalKind("portfolio"); }} className={adminBtnPrimary}><Plus className="size-4" /> Add Portfolio Project</button></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {portfolio.map((p) => (
              <div key={p.id} className={`${adminCardClass} flex flex-col justify-between p-4`}>
                <div>
                  <div className="flex items-start justify-between gap-2"><h3 className="font-semibold">{p.name}</h3><Badge tone={p.is_published ? "green" : "neutral"}>{p.is_published ? p.project_status : "Draft"}</Badge></div>
                  <p className="mt-0.5 text-xs text-blue dark:text-cyan">{p.category}</p>
                  <p className="mt-1.5 text-xs text-slate-500">{p.summary}</p>
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => { setEditingId(p.id); setPortForm({ slug: p.slug, name: p.name, category: p.category, summary: p.summary, description: p.description, project_status: p.project_status, cover_image_url: p.cover_image_url ?? "", project_url: p.project_url ?? "", repository_url: p.repository_url ?? "", demo_url: p.demo_url ?? "", display_order: p.display_order, is_featured: p.is_featured, is_published: p.is_published, techText: (p.project_technologies ?? []).map((t) => t.name).join(", "), featuresText: p.key_features.join("\n") }); setModalKind("portfolio"); }} className={adminBtnSecondary}>Edit</button>
                  {isAdmin && <button type="button" onClick={() => void deleteEntity("portfolio", p.id, p.name)} className="inline-flex size-10 items-center justify-center rounded-xl text-red-500 hover:bg-red-50"><Trash2 className="size-4" /></button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end"><button type="button" onClick={() => { setEditingId(null); setBlogForm({ slug: "", title: "", excerpt: "", content: "", cover_image_url: "", category_id: "", status: "draft", seo_title: "", seo_description: "" }); setModalKind("blog"); }} className={adminBtnPrimary}><Plus className="size-4" /> New Article</button></div>
          <div className="space-y-3">
            {posts.map((post) => (
              <div key={post.id} className={`${adminCardClass} flex items-center justify-between gap-4 p-4`}>
                <div><div className="flex items-center gap-2"><h3 className="font-semibold">{post.title}</h3><Badge tone={statusTone(post.status)}>{post.status}</Badge></div><p className="mt-0.5 text-xs text-slate-500">/blog/{post.slug}</p></div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setEditingId(post.id); setBlogForm({ slug: post.slug, title: post.title, excerpt: post.excerpt ?? "", content: post.content, cover_image_url: post.cover_image_url ?? "", category_id: post.category_id ?? "", status: post.status, seo_title: post.seo_title ?? "", seo_description: post.seo_description ?? "" }); setModalKind("blog"); }} className={adminBtnSecondary}>Edit</button>
                  {isAdmin && <button type="button" onClick={() => void deleteEntity("blog_posts", post.id, post.title)} className="inline-flex size-10 items-center justify-center rounded-xl text-red-500 hover:bg-red-50"><Trash2 className="size-4" /></button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQ Modal */}
      <Modal open={modalKind === "faq"} onClose={() => setModalKind(null)} title={editingId ? "Edit FAQ" : "Add FAQ"}>
        <form onSubmit={(e) => { e.preventDefault(); void saveEntity("faqs", faqForm); }} className="space-y-4">
          <input required placeholder="Question" value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} className={adminInputClass} />
          <textarea required rows={4} placeholder="Answer" value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} className={adminInputClass} />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={faqForm.is_published} onChange={(e) => setFaqForm({ ...faqForm, is_published: e.target.checked })} /> Published</label>
            <input type="number" className="w-24 rounded-xl border border-slate-200 px-3 py-1.5 text-sm dark:border-white/10 dark:bg-midnight" value={faqForm.display_order} onChange={(e) => setFaqForm({ ...faqForm, display_order: Number(e.target.value) })} />
          </div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModalKind(null)} className={adminBtnSecondary}>Cancel</button><button type="submit" className={adminBtnPrimary}>Save FAQ</button></div>
        </form>
      </Modal>

      {/* Testimonial Modal */}
      <Modal open={modalKind === "testimonial"} onClose={() => setModalKind(null)} title={editingId ? "Edit Testimonial" : "Add Testimonial"}>
        <form onSubmit={(e) => { e.preventDefault(); void saveEntity("testimonials", testForm); }} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <input required placeholder="Author name" value={testForm.author_name} onChange={(e) => setTestForm({ ...testForm, author_name: e.target.value })} className={adminInputClass} />
            <input placeholder="Role" value={testForm.author_role} onChange={(e) => setTestForm({ ...testForm, author_role: e.target.value })} className={adminInputClass} />
            <input placeholder="Company" value={testForm.company} onChange={(e) => setTestForm({ ...testForm, company: e.target.value })} className={adminInputClass} />
          </div>
          <textarea required rows={3} placeholder="Quote (min 10 characters)" value={testForm.quote} onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })} className={adminInputClass} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={testForm.is_published} onChange={(e) => setTestForm({ ...testForm, is_published: e.target.checked })} /> Published</label>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModalKind(null)} className={adminBtnSecondary}>Cancel</button><button type="submit" className={adminBtnPrimary}>Save Testimonial</button></div>
        </form>
      </Modal>

      {/* Service Modal */}
      <Modal open={modalKind === "service"} onClose={() => setModalKind(null)} title={editingId ? "Edit Service" : "Add Service"} size="xl">
        <form onSubmit={(e) => { e.preventDefault(); void saveEntity("services", { slug: serviceForm.slug, title: serviceForm.title, short_description: serviceForm.short_description, description: serviceForm.description, approach: serviceForm.approach, icon: serviceForm.icon, display_order: serviceForm.display_order, is_published: serviceForm.is_published, key_features: splitLines(serviceForm.featuresText), problems_solved: splitLines(serviceForm.problemsText) }); }} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Title" value={serviceForm.title} onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })} className={adminInputClass} />
            <input required placeholder="slug-name" value={serviceForm.slug} onChange={(e) => setServiceForm({ ...serviceForm, slug: e.target.value })} className={adminInputClass} />
            <input placeholder="Icon (e.g. Globe, Code, Layers)" value={serviceForm.icon} onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })} className={adminInputClass} />
            <input type="number" placeholder="Order" value={serviceForm.display_order} onChange={(e) => setServiceForm({ ...serviceForm, display_order: Number(e.target.value) })} className={adminInputClass} />
          </div>
          <input required placeholder="Short summary" value={serviceForm.short_description} onChange={(e) => setServiceForm({ ...serviceForm, short_description: e.target.value })} className={adminInputClass} />
          <textarea rows={2} placeholder="Full description" value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} className={adminInputClass} />
          <div className="grid gap-3 sm:grid-cols-2">
            <textarea rows={3} placeholder="Key features (one per line)" value={serviceForm.featuresText} onChange={(e) => setServiceForm({ ...serviceForm, featuresText: e.target.value })} className={adminInputClass} />
            <textarea rows={3} placeholder="Problems solved (one per line)" value={serviceForm.problemsText} onChange={(e) => setServiceForm({ ...serviceForm, problemsText: e.target.value })} className={adminInputClass} />
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={serviceForm.is_published} onChange={(e) => setServiceForm({ ...serviceForm, is_published: e.target.checked })} /> Published</label>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModalKind(null)} className={adminBtnSecondary}>Cancel</button><button type="submit" className={adminBtnPrimary}>Save Service</button></div>
        </form>
      </Modal>

      {/* Portfolio Modal */}
      <Modal open={modalKind === "portfolio"} onClose={() => setModalKind(null)} title={editingId ? "Edit Portfolio Project" : "Add Portfolio Project"} size="xl">
        <form onSubmit={(e) => { e.preventDefault(); void saveEntity("portfolio", { slug: portForm.slug, name: portForm.name, category: portForm.category, summary: portForm.summary, description: portForm.description, project_status: portForm.project_status, cover_image_url: portForm.cover_image_url, project_url: portForm.project_url, repository_url: portForm.repository_url, demo_url: portForm.demo_url, display_order: portForm.display_order, is_featured: portForm.is_featured, is_published: portForm.is_published, technologies: splitComma(portForm.techText), key_features: splitLines(portForm.featuresText) }); }} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Project name" value={portForm.name} onChange={(e) => setPortForm({ ...portForm, name: e.target.value })} className={adminInputClass} />
            <input required placeholder="slug-name" value={portForm.slug} onChange={(e) => setPortForm({ ...portForm, slug: e.target.value })} className={adminInputClass} />
            <input required placeholder="Category" value={portForm.category} onChange={(e) => setPortForm({ ...portForm, category: e.target.value })} className={adminInputClass} />
            <select value={portForm.project_status} onChange={(e) => setPortForm({ ...portForm, project_status: e.target.value })} className={adminInputClass}>
              <option value="concept">Concept Project</option><option value="demo">Product Demo</option><option value="live">Live Product</option><option value="client_work">Client Project</option>
            </select>
          </div>
          <input required placeholder="Summary" value={portForm.summary} onChange={(e) => setPortForm({ ...portForm, summary: e.target.value })} className={adminInputClass} />
          <textarea rows={2} placeholder="Description" value={portForm.description} onChange={(e) => setPortForm({ ...portForm, description: e.target.value })} className={adminInputClass} />
          <input placeholder="Technologies (comma-separated: Next.js, TypeScript, Supabase)" value={portForm.techText} onChange={(e) => setPortForm({ ...portForm, techText: e.target.value })} className={adminInputClass} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="Cover image URL" value={portForm.cover_image_url} onChange={(e) => setPortForm({ ...portForm, cover_image_url: e.target.value })} className={adminInputClass} />
            <input placeholder="Live demo URL" value={portForm.demo_url} onChange={(e) => setPortForm({ ...portForm, demo_url: e.target.value })} className={adminInputClass} />
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={portForm.is_published} onChange={(e) => setPortForm({ ...portForm, is_published: e.target.checked })} /> Published</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={portForm.is_featured} onChange={(e) => setPortForm({ ...portForm, is_featured: e.target.checked })} /> Featured on homepage</label>
          </div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModalKind(null)} className={adminBtnSecondary}>Cancel</button><button type="submit" className={adminBtnPrimary}>Save Project</button></div>
        </form>
      </Modal>

      {/* Blog Post Modal */}
      <Modal open={modalKind === "blog"} onClose={() => setModalKind(null)} title={editingId ? "Edit Article" : "New Article"} size="xl">
        <form onSubmit={(e) => { e.preventDefault(); void saveEntity("blog_posts", blogForm); }} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Article title" value={blogForm.title} onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })} className={adminInputClass} />
            <input required placeholder="url-slug" value={blogForm.slug} onChange={(e) => setBlogForm({ ...blogForm, slug: e.target.value })} className={adminInputClass} />
            <select value={blogForm.category_id} onChange={(e) => setBlogForm({ ...blogForm, category_id: e.target.value })} className={adminInputClass}>
              <option value="">No category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={blogForm.status} onChange={(e) => setBlogForm({ ...blogForm, status: e.target.value as "draft" | "published" })} className={adminInputClass}>
              <option value="draft">Draft</option><option value="published">Published</option>
            </select>
          </div>
          <input placeholder="Excerpt" value={blogForm.excerpt} onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })} className={adminInputClass} />
          <textarea rows={6} placeholder="Content (## Heading, ### Subheading, - list item)" value={blogForm.content} onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })} className={adminInputClass} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="SEO Title (max 70 chars)" maxLength={70} value={blogForm.seo_title} onChange={(e) => setBlogForm({ ...blogForm, seo_title: e.target.value })} className={adminInputClass} />
            <input placeholder="SEO Description (max 170 chars)" maxLength={170} value={blogForm.seo_description} onChange={(e) => setBlogForm({ ...blogForm, seo_description: e.target.value })} className={adminInputClass} />
          </div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModalKind(null)} className={adminBtnSecondary}>Cancel</button><button type="submit" className={adminBtnPrimary}>Save Article</button></div>
        </form>
      </Modal>
    </div>
  );
}

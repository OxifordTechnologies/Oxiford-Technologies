import "server-only";
import { cache } from "react";
import { PUBLIC_CACHE_TAGS, cachedPublicQuery } from "@/lib/cache/public-cache";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import { projects as localProjects, type Project } from "@/data/projects";
import { projectStatusLabel } from "@/lib/utils/content";

type Row = {
  slug: string; name: string; category: string; summary: string; description: string; key_features: string[];
  project_status: string; cover_image_url: string | null; is_featured: boolean;
  gallery_urls: string[] | null; project_url: string | null; repository_url: string | null; demo_url: string | null;
  project_technologies: { name: string; display_order: number }[] | null;
};

const fetchProjects = cachedPublicQuery(
  ["public:projects"],
  [PUBLIC_CACHE_TAGS.projects],
  300,
  async (): Promise<Project[]> => {
    if (!isSupabaseConfigured()) return localProjects;
    const { data, error } = await createPublicClient()
      .from("projects")
      .select("slug,name,category,summary,description,key_features,project_status,cover_image_url,gallery_urls,project_url,repository_url,demo_url,is_featured,project_technologies(name,display_order)")
      .eq("is_published", true)
      .order("display_order", { ascending: true });
    if (error || !data) {
      console.error("[projects] Supabase query failed, using local content:", error?.message);
      return localProjects;
    }
    const localBySlug = new Map(localProjects.map((lp) => [lp.slug, lp]));
    const projects = (data as Row[]).map((r) => {
      const fallback = localBySlug.get(r.slug);
      return {
        slug: r.slug,
        name: r.name,
        category: r.category,
        summary: r.summary,
        description: r.description,
        features: r.key_features,
        status: projectStatusLabel(r.project_status),
        featured: r.is_featured,
        image: r.cover_image_url ?? undefined,
        gallery: r.gallery_urls ?? [],
        projectUrl: r.project_url ?? undefined,
        repositoryUrl: r.repository_url ?? undefined,
        demoUrl: r.demo_url ?? undefined,
        tech: [...(r.project_technologies ?? [])].sort((a, b) => a.display_order - b.display_order).map((t) => t.name),
        highlights: fallback?.highlights,
        challenge: fallback?.challenge,
        solution: fallback?.solution,
        deliverables: fallback?.deliverables,
        audience: fallback?.audience,
      };
    });
    const firstLocalProject = localProjects[0];
    if (!firstLocalProject) return projects;
    return [
      projects.find((project) => project.slug === firstLocalProject.slug) ?? firstLocalProject,
      ...projects.filter((project) => project.slug !== firstLocalProject.slug),
    ];
  },
);

export const getProjects = cache(fetchProjects);

export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}

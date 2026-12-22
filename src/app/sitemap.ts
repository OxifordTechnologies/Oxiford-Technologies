import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { getProjects } from "@/services/projects";
import { getPosts } from "@/services/blog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const staticPages = ["/", "/services", "/solutions", "/projects", "/about", "/blog", "/contact"];
  const publicPages = [
    ...staticPages.map((path) => ({ path, changeFrequency: path === "/" ? "weekly" as const : "monthly" as const, priority: path === "/" ? 1 : 0.7 })),
    ...projects.map((project) => ({ path: `/projects/${project.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...posts.map((post) => ({ path: `/blog/${post.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
  const uniquePages = new Map(publicPages.map((page) => [page.path, page]));
  return Array.from(uniquePages.values()).map(({ path, ...page }) => ({
    url: `${site.url}${path === "/" ? "" : path}`,
    ...page,
  }));
}

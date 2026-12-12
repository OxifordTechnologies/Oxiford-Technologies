import type { MetadataRoute } from "next";
import { site, nav } from "@/data/site";
import { getProjects } from "@/services/projects";
import { getPosts } from "@/services/blog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const paths = [...nav.map((n) => n.href), "/contact", ...projects.map((p) => `/projects/${p.slug}`), ...posts.map((p) => `/blog/${p.slug}`)];
  const url = (p: string) => `${site.url}${p === "/" ? "" : p}`;
  return Array.from(new Set(paths)).map((p) => ({ url: url(p), lastModified: new Date() }));
}

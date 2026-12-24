import type { MetadataRoute } from "next";
import { DEFAULT_SOCIAL_IMAGE, toAbsoluteUrl } from "@/lib/seo/metadata";
import { isAllowedImage } from "@/lib/utils/content";
import { getProjects } from "@/services/projects";
import { getPosts } from "@/services/blog";

const SITE_LAST_MODIFIED = "2026-12-24";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const staticPages = ["/", "/services", "/solutions", "/projects", "/about", "/blog", "/contact"];
  const publicPages: MetadataRoute.Sitemap = [
    ...staticPages.map((path) => ({
      url: toAbsoluteUrl(path),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path === "/services" || path === "/projects" ? 0.9 : 0.7,
      ...(path === "/" ? { images: [toAbsoluteUrl(DEFAULT_SOCIAL_IMAGE.url)] } : {}),
    })),
    ...projects.map((project) => ({
      url: toAbsoluteUrl(`/projects/${project.slug}`),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...(isAllowedImage(project.image) ? { images: [toAbsoluteUrl(project.image)] } : {}),
    })),
    ...posts.map((post) => ({
      url: toAbsoluteUrl(`/blog/${post.slug}`),
      lastModified: post.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      ...(isAllowedImage(post.coverImage) ? { images: [toAbsoluteUrl(post.coverImage)] } : {}),
    })),
  ];

  const uniquePages = new Map(publicPages.map((page) => [page.url, page]));
  return Array.from(uniquePages.values());
}

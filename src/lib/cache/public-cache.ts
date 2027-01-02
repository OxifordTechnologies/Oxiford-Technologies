import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";

export const PUBLIC_CACHE_TAGS = {
  settings: "public:settings",
  projects: "public:projects",
  services: "public:services",
  blog: "public:blog",
  testimonials: "public:testimonials",
  faqs: "public:faqs",
  chatbot: "public:chatbot",
} as const;

export function cachedPublicQuery<T>(
  keyParts: string[],
  tags: string[],
  revalidateSeconds: number,
  fn: () => Promise<T>,
): () => Promise<T> {
  if (process.env.VITEST) {
    return fn;
  }
  return unstable_cache(fn, keyParts, {
    tags,
    revalidate: revalidateSeconds,
  });
}

export function revalidatePublicTags(...tags: string[]): void {
  const unique = Array.from(new Set(tags.filter(Boolean)));
  for (const tag of unique) {
    revalidateTag(tag, { expire: 0 });
  }
}

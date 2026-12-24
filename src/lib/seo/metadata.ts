import type { Metadata } from "next";
import { site } from "@/data/site";

export const DEFAULT_SOCIAL_IMAGE = {
  url: "/images/oxiford-laptop-hq.png",
  width: 1495,
  height: 1052,
  alt: "Oxiford Technologies digital solutions displayed on a laptop",
};

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  if (normalized === "/") return site.url;
  return `${site.url}${normalized}`;
}

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  type?: "website" | "article";
  image?: string;
  imageAlt?: string;
  publishedTime?: string;
  keywords?: string[];
};

export function createPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  type = "website",
  image,
  imageAlt,
  publishedTime,
  keywords,
}: PageMetadataInput): Metadata {
  const socialTitle = absoluteTitle || title.includes(site.name) ? title : `${title} | ${site.name}`;
  const url = toAbsoluteUrl(path);
  const ogImages = image
    ? [{ url: toAbsoluteUrl(image), alt: imageAlt ?? socialTitle }]
    : [{ ...DEFAULT_SOCIAL_IMAGE, url: toAbsoluteUrl(DEFAULT_SOCIAL_IMAGE.url), alt: imageAlt ?? DEFAULT_SOCIAL_IMAGE.alt }];
  const twitterImages = ogImages.map((item) => item.url);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: url },
    openGraph: {
      type,
      locale: "en_IN",
      siteName: site.name,
      title: socialTitle,
      description,
      url,
      images: ogImages,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: twitterImages,
    },
  };
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui/section";
import { BackButton } from "@/components/ui/back-button";
import { ArticleBody } from "@/components/sections/article-body";
import { CtaBand } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { getPost, getPosts } from "@/services/blog";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildArticleJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { formatDate, isAllowedImage } from "@/lib/utils/content";
import { site } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;

export async function generateStaticParams() { return (await getPosts()).map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const description = post.seoDescription ?? (post.excerpt || site.description);
  const image = isAllowedImage(post.coverImage) ? post.coverImage : undefined;
  return createPageMetadata({
    title: post.seoTitle ?? post.title,
    description,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.publishedAt,
    image,
    imageAlt: post.title,
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <>
      <Section tone="light" className="py-8 sm:py-10 lg:py-12">
        <article className="mx-auto max-w-3xl">
          <BackButton href="/blog" label="Back to Blog" />
          <p className="mt-6 text-sm text-charcoal/65">{[post.category, formatDate(post.publishedAt)].filter(Boolean).join(" · ")}</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight text-navy sm:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="mt-4 text-xl text-charcoal/75">{post.excerpt}</p>}
          {isAllowedImage(post.coverImage) && (
            <Image src={post.coverImage} alt={post.title} width={1200} height={630} preload sizes="(min-width:768px) 768px, 100vw" className="mt-8 aspect-[1200/630] w-full rounded-2xl border border-mist object-cover" />
          )}
          <div className="mt-10"><ArticleBody content={post.content} /></div>
          <p className="mt-12 border-t border-mist pt-4 text-sm text-charcoal/65">Published by {site.name}</p>
        </article>
      </Section>
      <CtaBand />
      <JsonLd
        data={[
          buildArticleJsonLd(post),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
    </>
  );
}

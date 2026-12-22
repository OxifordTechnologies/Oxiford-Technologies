import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section } from "@/components/ui/section";
import { ArticleBody } from "@/components/sections/article-body";
import { CtaBand } from "@/components/sections/home-sections";
import { getPost, getPosts } from "@/services/blog";
import { formatDate, isAllowedImage } from "@/lib/utils/content";
import { site } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;

export async function generateStaticParams() { return (await getPosts()).map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const description = post.seoDescription ?? (post.excerpt || undefined);
  return {
    title: post.seoTitle ?? post.title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.seoTitle ?? post.title, description, publishedTime: post.publishedAt, images: isAllowedImage(post.coverImage) ? [post.coverImage] : undefined },
    twitter: { card: "summary_large_image", title: post.seoTitle ?? post.title, description, images: isAllowedImage(post.coverImage) ? [post.coverImage] : undefined },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Article", headline: post.title, datePublished: post.publishedAt,
    description: post.seoDescription ?? post.excerpt, image: isAllowedImage(post.coverImage) ? post.coverImage : undefined,
    author: { "@type": "Organization", name: site.name }, publisher: { "@type": "Organization", name: site.name },
  };

  return (
    <>
      <Section tone="light" className="pb-8 sm:pb-10">
        <article className="mx-auto max-w-3xl">
          <Link href="/blog" className="text-sm font-medium text-blue underline-offset-4 hover:underline">All articles</Link>
          <p className="mt-6 text-sm text-charcoal/65">{[post.category, formatDate(post.publishedAt)].filter(Boolean).join(" · ")}</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight text-navy sm:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="mt-4 text-xl text-charcoal/75">{post.excerpt}</p>}
          {isAllowedImage(post.coverImage) && (
            <Image src={post.coverImage} alt="" width={1200} height={630} priority sizes="(min-width:768px) 768px, 100vw" className="mt-8 aspect-[1200/630] w-full object-cover" />
          )}
          <div className="mt-10"><ArticleBody content={post.content} /></div>
          <p className="mt-12 border-t border-mist pt-4 text-sm text-charcoal/65">Published by {site.name}</p>
        </article>
      </Section>
      <CtaBand />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}

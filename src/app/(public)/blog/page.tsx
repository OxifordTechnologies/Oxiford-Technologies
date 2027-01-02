import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";
import { getPosts } from "@/services/blog";
import { formatDate, isAllowedImage } from "@/lib/utils/content";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd, buildWebPageJsonLd } from "@/lib/seo/structured-data";

const pageTitle = "Web Development & Software Articles";
const pageDescription = "Articles from Oxiford Technologies about web development, software, product building and business automation.";

export const metadata = createPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: "/blog",
});
export const revalidate = 300;

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero
        title="Blog"
        text="Articles on web development, software and automation."
        eyebrow={posts.length > 0 ? `${posts.length} ${posts.length === 1 ? "Article" : "Articles"}` : "Insights"}
        backHref="/"
        backLabel="Back to Home"
        actions={
          <ButtonLink href="/contact" variant="primary" className="min-h-10 px-5 text-sm">
            Start a project
          </ButtonLink>
        }
      />
      <Section tone="light" className="py-8 sm:py-10 lg:py-12">
        {posts.length === 0 ? (
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold text-navy">No articles yet</h2>
            <p className="mt-3 text-lg text-charcoal/80">We are preparing our first articles. In the meantime, tell us about your project.</p>
            <ButtonLink href="/contact" className="mt-7">Start a project</ButtonLink>
          </div>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {posts.map((p) => (
              <li
                key={p.slug}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-mist/90 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-blue/35 hover:shadow-[0_16px_34px_-16px_rgba(11,87,201,0.24)]"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-blue via-cyan to-blue/40 transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
                {isAllowedImage(p.coverImage) && (
                  <div className="overflow-hidden border-b border-mist/80">
                    <Image
                      src={p.coverImage}
                      alt={p.title}
                      width={800}
                      height={450}
                      sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                      className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {p.category && (
                      <span className="rounded-full border border-blue/15 bg-paper px-2.5 py-0.5 text-[11px] font-semibold text-blue">
                        {p.category}
                      </span>
                    )}
                    {p.publishedAt && (
                      <span className="text-xs font-medium text-charcoal/55">
                        {formatDate(p.publishedAt)}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 font-display text-lg font-semibold leading-snug text-navy">
                    <Link
                      href={`/blog/${p.slug}`}
                      className="after:absolute after:inset-0 transition-colors group-hover:text-blue"
                    >
                      {p.title}
                    </Link>
                  </h2>
                  {p.excerpt && (
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-charcoal/75">
                      {p.excerpt}
                    </p>
                  )}
                  <div className="mt-auto pt-5">
                    <span
                      aria-hidden
                      className="flex items-center justify-between border-t border-mist/80 pt-3.5 text-sm font-semibold text-blue"
                    >
                      <span>Read article</span>
                      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <JsonLd
        data={[
          buildWebPageJsonLd({
            name: pageTitle,
            description: pageDescription,
            path: "/blog",
            type: "CollectionPage",
          }),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
          ]),
        ]}
      />
    </>
  );
}

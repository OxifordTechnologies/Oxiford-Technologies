import Image from "next/image";
import Link from "next/link";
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
        backHref="/"
        backLabel="Back to Home"
      />
      <Section tone="light">
        {posts.length === 0 ? (
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold text-navy">No articles yet</h2>
            <p className="mt-3 text-lg text-charcoal/80">We are preparing our first articles. In the meantime, tell us about your project.</p>
            <ButtonLink href="/contact" className="mt-7">Start a project</ButtonLink>
          </div>
        ) : (
          <ul className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <li key={p.slug} className="group relative flex flex-col overflow-hidden rounded-2xl border border-mist bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue/25 hover:shadow-xl">
                {isAllowedImage(p.coverImage) && (
                  <div className="overflow-hidden">
                    <Image src={p.coverImage} alt={p.title} width={800} height={450} sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm font-medium text-blue/75">{[p.category, formatDate(p.publishedAt)].filter(Boolean).join(" · ")}</p>
                  <h2 className="mt-2 text-xl font-semibold text-navy">
                    <Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0 transition-colors hover:text-blue">{p.title}</Link>
                  </h2>
                  {p.excerpt && <p className="mt-2 text-charcoal/75">{p.excerpt}</p>}
                  <span aria-hidden className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue transition-all group-hover:gap-3">Read article <span>→</span></span>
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

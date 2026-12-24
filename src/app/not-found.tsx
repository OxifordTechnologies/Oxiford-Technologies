import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/data/site";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-paper px-5 py-20 text-navy sm:px-8">
      <div className="w-full max-w-xl rounded-3xl border border-mist bg-white p-8 text-center shadow-sm sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue">{site.name}</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-navy sm:text-5xl">Page not found</h1>
        <p className="mt-4 text-lg leading-relaxed text-charcoal/75">
          The page you are looking for may have moved or does not exist. Explore our services and projects, or return home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="primary">Go home</ButtonLink>
          <ButtonLink href="/contact" variant="outline">Contact us</ButtonLink>
        </div>
        <nav aria-label="Helpful links" className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-mist pt-6 text-sm font-medium text-blue">
          <Link href="/services" className="hover:underline">Services</Link>
          <Link href="/solutions" className="hover:underline">Solutions</Link>
          <Link href="/projects" className="hover:underline">Projects</Link>
          <Link href="/about" className="hover:underline">About</Link>
        </nav>
      </div>
    </main>
  );
}

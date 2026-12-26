import Image from "next/image";
import Link from "next/link";
import { Instagram } from "lucide-react";
import { nav, site } from "@/data/site";
import type { SiteSettings } from "@/types/content";

function formatSocialLabel(name: string, url: string): string {
  if (name === "instagram") {
    const match = url.match(/instagram\.com\/([^/?#]+)/i);
    return match?.[1] ? `@${match[1]}` : "Instagram";
  }
  return name;
}

export function Footer({ settings }: { settings: SiteSettings }) {
  const socials = Object.entries(settings.social).filter(([, url]) => url);
  const link = "inline-flex min-h-9 items-center text-sm text-softwhite/70 transition-colors hover:text-cyan";
  return (
    <footer className="border-t border-white/10 bg-midnight text-softwhite">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:px-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          {/* The logo's wordmark is dark navy, so on a dark section it sits on an off-white tile. */}
          <div className="inline-block rounded-2xl bg-white p-3 shadow-lg shadow-black/10">
            <Image src="/logo/oxiford-full.jpg" alt="Oxiford Technologies — Innovate. Develop. Deliver." width={1254} height={1254} className="h-28 w-auto" />
          </div>
          <p className="mt-4 text-sm font-semibold text-white">{site.name}</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-softwhite/70">
            Oxiford Technologies builds websites, web applications, mobile apps and custom software for businesses in Thodupuzha, Kerala and across India.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-base font-semibold text-white">Explore</h2>
          <ul className="mt-4 space-y-1">
            {nav.map((n) => (<li key={n.href}><Link href={n.href} className={link}>{n.label}</Link></li>))}
            <li><Link href="/contact" className={link}>Contact</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="text-base font-semibold text-white">Get in touch</h2>
          <ul className="mt-4 space-y-2 text-sm text-softwhite/75">
            <li><a href={`mailto:${settings.email}`} className="break-all hover:text-cyan">{settings.email}</a></li>
            {settings.phone && <li><a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="hover:text-cyan">{settings.phone}</a></li>}
            <li>{settings.address || "Thodupuzha, Kerala, India"}</li>
          </ul>
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name === "instagram" ? `Instagram ${formatSocialLabel(name, url)}` : name}
                    className={`${link} gap-2 ${name === "instagram" ? "" : "capitalize"}`}
                  >
                    {name === "instagram" && <Instagram className="size-4 shrink-0 text-cyan" aria-hidden />}
                    <span>{formatSocialLabel(name, url)}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-softwhite/55">
        <p>{site.tagline}</p>
        <p className="mt-1">{settings.footerText ?? `© ${new Date().getFullYear()} ${site.legalName}. All rights reserved.`}</p>
      </div>
    </footer>
  );
}

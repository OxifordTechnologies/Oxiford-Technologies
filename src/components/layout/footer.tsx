import Image from "next/image";
import Link from "next/link";
import { Globe, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { nav, site, toTelHref, toWhatsAppHref } from "@/data/site";
import type { SiteSettings } from "@/types/content";

function formatSocialLabel(name: string, url: string): string {
  if (name === "instagram") {
    const match = url.match(/instagram\.com\/([^/?#]+)/i);
    return match?.[1] ? match[1] : "Instagram";
  }
  return name;
}

export function Footer({ settings }: { settings: SiteSettings }) {
  const socials = Object.entries(settings.social).filter(([, url]) => url);
  const link = "inline-flex min-h-9 items-center text-sm text-softwhite/70 transition-colors hover:text-cyan";
  const displayLocation =
    !settings.address || /thodupuzha/i.test(settings.address) ? "Kerala, India" : settings.address;
  const telHref = toTelHref(settings.phone);
  const whatsappHref = toWhatsAppHref(settings.phone);
  const iconBox =
    "flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-cyan transition group-hover:border-cyan/40 group-hover:bg-cyan/10";

  return (
    <footer className="cv-auto border-t border-white/10 bg-midnight text-softwhite">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:px-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          {/* The logo's wordmark is dark navy, so on a dark section it sits on an off-white tile. */}
          <div className="inline-block rounded-2xl bg-white p-3 shadow-lg shadow-black/10">
            <Image src="/logo/oxiford-full.jpg" alt="Oxiford Technologies — Innovate. Develop. Deliver." width={1254} height={1254} sizes="112px" className="h-28 w-auto" />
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
          <ul className="mt-4 space-y-3">
            <li>
              <a href={`mailto:${settings.email}`} className="group flex items-center gap-3 text-sm text-softwhite/80 transition hover:text-cyan">
                <span className={iconBox} aria-hidden>
                  <Mail className="size-4" />
                </span>
                <span className="break-all transition group-hover:text-cyan">{settings.email}</span>
              </a>
            </li>
            {settings.phone && telHref && (
              <li>
                <a href={telHref} className="group flex items-center gap-3 text-sm text-softwhite/80 transition hover:text-cyan">
                  <span className={iconBox} aria-hidden>
                    <Phone className="size-4" />
                  </span>
                  <span className="transition group-hover:text-cyan">{settings.phone}</span>
                </a>
              </li>
            )}
            {whatsappHref && (
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with Oxiford Technologies on WhatsApp"
                  className="group flex items-center gap-3 text-sm text-softwhite/80 transition hover:text-cyan"
                >
                  <span className={iconBox} aria-hidden>
                    <MessageCircle className="size-4" />
                  </span>
                  <span className="transition group-hover:text-cyan">WhatsApp</span>
                </a>
              </li>
            )}
            <li className="group flex items-center gap-3 text-sm text-softwhite/80">
              <span className={iconBox} aria-hidden>
                <MapPin className="size-4" />
              </span>
              <span>{displayLocation}</span>
            </li>
            {socials.map(([name, url]) => (
              <li key={name}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name === "instagram" ? `Instagram ${formatSocialLabel(name, url)}` : name}
                  className="group flex items-center gap-3 text-sm text-softwhite/80 transition hover:text-cyan"
                >
                  <span className={iconBox} aria-hidden>
                    {name === "instagram" ? <Instagram className="size-4" /> : <Globe className="size-4" />}
                  </span>
                  <span className={name === "instagram" ? "transition group-hover:text-cyan" : "capitalize transition group-hover:text-cyan"}>
                    {formatSocialLabel(name, url)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-softwhite/55">
        <p>{site.tagline}</p>
        <p className="mt-1">{settings.footerText ?? `© ${new Date().getFullYear()} ${site.legalName}. All rights reserved.`}</p>
      </div>
    </footer>
  );
}

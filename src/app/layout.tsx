import type { Metadata, Viewport } from "next";
import { Outfit, Figtree } from "next/font/google";
import { site } from "@/data/site";
import { DEFAULT_SOCIAL_IMAGE, toAbsoluteUrl } from "@/lib/seo/metadata";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

const defaultTitle = "Oxiford Technologies | Software & Web Development in Thodupuzha, Kerala";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: defaultTitle, template: "%s | Oxiford Technologies" },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Oxiford Technologies",
    "Oxiford Technologies Private Limited",
    "Oxiford Technologies Pvt Ltd",
    "Oxiford Technologies Kerala",
    "Oxiford Technologies Thodupuzha",
    "Oxiford",
    "software company Thodupuzha",
    "web development Thodupuzha",
    "web development Kerala",
    "software development company Kerala",
    "custom software India",
    "web applications",
    "mobile app development",
    "SaaS development",
    "business automation",
    "Next.js development",
  ],
  authors: [{ name: site.founder.name, url: toAbsoluteUrl("/about") }],
  creator: site.name,
  publisher: site.name,
  category: "Technology",
  verification: { google: "qq3f3wvo9dlPBddcs2r3I56959rhh99FbRht52KWW0Y" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    title: defaultTitle,
    description: site.description,
    url: site.url,
    images: [
      {
        ...DEFAULT_SOCIAL_IMAGE,
        url: toAbsoluteUrl(DEFAULT_SOCIAL_IMAGE.url),
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: site.description,
    images: [toAbsoluteUrl(DEFAULT_SOCIAL_IMAGE.url)],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-64.png", sizes: "64x64", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${figtree.variable}`}>
      <body>{children}</body>
    </html>
  );
}

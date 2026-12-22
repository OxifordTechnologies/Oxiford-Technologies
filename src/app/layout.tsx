import type { Metadata, Viewport } from "next";
import { Outfit, Figtree } from "next/font/google";
import { site } from "@/data/site";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Oxiford Technologies | Web Development & Software Solutions", template: "%s | Oxiford Technologies" },
  description:
    "Oxiford Technologies builds professional websites, custom software, mobile applications and business automation solutions for businesses in Kerala and across India.",
  applicationName: site.name,
  verification: { google: "qq3f3wvo9dlPBddcs2r3I56959rhh99FbRht52KWW0Y" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    title: "Oxiford Technologies | Web Development & Software Solutions",
    description:
      "Professional websites, custom software, mobile applications and business automation for businesses in Kerala and across India.",
    url: site.url,
    images: [
      {
        url: "/images/oxiford-laptop-hq.png",
        width: 1495,
        height: 1052,
        alt: "Oxiford Technologies digital solutions displayed on a laptop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Oxiford Technologies | Web Development & Software Solutions",
    description:
      "Professional websites, custom software, mobile applications and business automation for businesses in Kerala and across India.",
    images: ["/images/oxiford-laptop-hq.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-64.png", sizes: "64x64", type: "image/png" },
    ],
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = { themeColor: "#07132b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${figtree.variable}`}>
      <body>{children}</body>
    </html>
  );
}

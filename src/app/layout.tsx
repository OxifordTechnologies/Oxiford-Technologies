import type { Metadata, Viewport } from "next";
import { Outfit, Figtree } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Oxiford Technologies — Innovate. Develop. Deliver.", template: "%s | Oxiford Technologies" },
  description:
    "Oxiford Technologies builds modern websites, web applications and custom software that turn business ideas into practical digital solutions.",
  icons: { icon: "/icons/icon-64.png", apple: "/icons/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#07132b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${figtree.variable}`}>
      <body>{children}</body>
    </html>
  );
}

import type { BuddyConfig } from "@/lib/chat/buddy-config";
import type { FestivalThemeConfig } from "@/lib/festivals/themes";

export type BlogPostSummary = {
  slug: string; title: string; excerpt: string; coverImage: string | null;
  category: string | null; publishedAt: string; seoTitle: string | null; seoDescription: string | null;
};
export type BlogPost = BlogPostSummary & { content: string };

export type Testimonial = { id: string; authorName: string; authorRole: string; company: string; quote: string };

export type FaqItem = { id?: string; question: string; answer: string };

export type SiteSettings = {
  email: string;
  phone: string;
  address: string;
  social: Record<string, string>;
  footerText: string | null;
  ctaHeading: string;
  companyName?: string;
  tagline?: string;
  logoUrl?: string;
  heroBadge?: string;
  heroSubtext?: string;
  introHeading?: string;
  seoTitle?: string;
  seoDescription?: string;
  festivalTheme?: FestivalThemeConfig;
  buddyConfig?: BuddyConfig;
};

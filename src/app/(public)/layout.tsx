import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { OxifordChatbot } from "@/components/chat/oxiford-chatbot";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { JsonLd } from "@/components/seo/json-ld";
import { buildSiteGraph } from "@/lib/seo/structured-data";
import { getSiteSettings } from "@/services/settings";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-white focus:px-4 focus:py-2 focus:text-navy">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <OxifordChatbot />
      <PageViewTracker />
      <JsonLd data={buildSiteGraph(settings)} />
    </>
  );
}

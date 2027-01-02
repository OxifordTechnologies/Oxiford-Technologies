import type { CSSProperties } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { LazyChatbot } from "@/components/chat/lazy-chatbot";
import { FestivalThemeLayer } from "@/components/festivals/festival-theme-layer";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import { JsonLd } from "@/components/seo/json-ld";
import { getFestivalCssVars, getFestivalTheme } from "@/lib/festivals/themes";
import { buildSiteGraph } from "@/lib/seo/structured-data";
import { getSiteSettings } from "@/services/settings";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  const festivalConfig = settings.festivalTheme;
  const activeFestival = festivalConfig ? getFestivalTheme(festivalConfig.activeTheme) : null;
  const festivalVars = getFestivalCssVars(activeFestival, festivalConfig?.applyPalette ?? true);

  return (
    <div
      className="min-h-screen bg-paper text-charcoal"
      data-festival={activeFestival?.id}
      style={festivalVars as CSSProperties | undefined}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-white focus:px-4 focus:py-2 focus:text-navy">
        Skip to content
      </a>
      {festivalConfig && activeFestival && (
        <FestivalThemeLayer config={festivalConfig} />
      )}
      <Header />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      {settings.buddyConfig?.enabled !== false && <LazyChatbot config={settings.buddyConfig} />}
      <PageViewTracker />
      <JsonLd data={buildSiteGraph(settings)} />
    </div>
  );
}

import { describe, expect, it } from "vitest";
import {
  DEFAULT_FESTIVAL_THEME_CONFIG,
  FESTIVAL_THEMES,
  FESTIVAL_THEME_IDS,
  getFestivalCssVars,
  getFestivalTheme,
  isFestivalThemeId,
  normalizeFestivalThemeConfig,
} from "./themes";
import { festivalThemeConfigSchema, siteSettingKeySchema } from "@/lib/validation/admin";

describe("festival themes registry", () => {
  it("contains 16 unique curated themes with full siteTokens and decorStyle", () => {
    expect(FESTIVAL_THEMES).toHaveLength(16);
    const ids = FESTIVAL_THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(16);
    expect(FESTIVAL_THEME_IDS).toContain("none");
    for (const theme of FESTIVAL_THEMES) {
      expect(FESTIVAL_THEME_IDS).toContain(theme.id);
      expect(isFestivalThemeId(theme.id)).toBe(true);
      expect(theme.decorStyle).toBeTruthy();
      expect(theme.siteTokens.paper).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(theme.siteTokens.midnight).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(theme.siteTokens.navy).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(theme.siteTokens.blue).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(theme.siteTokens.cyan).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }

    expect(FESTIVAL_THEMES.filter((t) => t.region === "kerala")).toHaveLength(4);
    expect(FESTIVAL_THEMES.filter((t) => t.region === "india")).toHaveLength(8);
    expect(FESTIVAL_THEMES.filter((t) => t.region === "global")).toHaveLength(4);
  });

  it("returns null for none and definition for active themes", () => {
    expect(getFestivalTheme("none")).toBeNull();
    expect(getFestivalTheme("onam")?.name).toBe("Onam");
    expect(getFestivalTheme("diwali")?.decorStyle).toBe("lanterns");
    expect(getFestivalTheme("christmas")?.decorStyle).toBe("christmas");
  });

  it("computes CSS custom properties only when theme is active and applyPalette is true", () => {
    const onam = getFestivalTheme("onam");
    expect(getFestivalCssVars(null, true)).toBeUndefined();
    expect(getFestivalCssVars(onam, false)).toBeUndefined();

    const vars = getFestivalCssVars(onam, true);
    expect(vars).toBeDefined();
    expect(vars?.["--color-paper"]).toBe(onam?.siteTokens.paper);
    expect(vars?.["--color-midnight"]).toBe(onam?.siteTokens.midnight);
    expect(vars?.["--festival-btn-from"]).toBe(onam?.siteTokens.btnFrom);
  });

  it("safely normalizes arbitrary or invalid stored JSON values", () => {
    expect(normalizeFestivalThemeConfig(null)).toEqual(DEFAULT_FESTIVAL_THEME_CONFIG);
    expect(normalizeFestivalThemeConfig({})).toEqual(DEFAULT_FESTIVAL_THEME_CONFIG);
    expect(
      normalizeFestivalThemeConfig({
        activeTheme: "not-a-festival",
        showBanner: "yes",
        applyPalette: "nope",
        intensity: "extreme",
        customGreeting: 42,
      }),
    ).toEqual(DEFAULT_FESTIVAL_THEME_CONFIG);

    expect(
      normalizeFestivalThemeConfig({
        activeTheme: "onam",
        showBanner: false,
        showEffects: true,
        applyPalette: false,
        intensity: "festive",
        customGreeting: "  Happy Onam!  ",
      }),
    ).toEqual({
      activeTheme: "onam",
      showBanner: false,
      showEffects: true,
      applyPalette: false,
      intensity: "festive",
      customGreeting: "Happy Onam!",
    });
  });

  it("validates festival_theme setting key and config schema", () => {
    expect(siteSettingKeySchema.safeParse("festival_theme").success).toBe(true);
    expect(
      festivalThemeConfigSchema.safeParse({
        activeTheme: "diwali",
        showBanner: true,
        showEffects: true,
        applyPalette: true,
        intensity: "subtle",
        customGreeting: "Happy Diwali!",
      }).success,
    ).toBe(true);
    expect(festivalThemeConfigSchema.safeParse({ activeTheme: "unknown" }).success).toBe(false);
    expect(
      festivalThemeConfigSchema.safeParse({
        activeTheme: "onam",
        customGreeting: "x".repeat(141),
      }).success,
    ).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import {
  BUDDY_AVATAR_PRESETS,
  DEFAULT_BUDDY_CONFIG,
  getLauncherSizeClass,
  getPopOutTimingMs,
  normalizeBuddyConfig,
} from "./buddy-config";
import { buddyConfigSchema, siteSettingKeySchema } from "@/lib/validation/admin";

describe("Oxiford Buddy config", () => {
  it("normalizes null, empty, or malformed configs to safe defaults", () => {
    expect(normalizeBuddyConfig(null)).toEqual(DEFAULT_BUDDY_CONFIG);
    expect(normalizeBuddyConfig({})).toEqual(DEFAULT_BUDDY_CONFIG);
    expect(
      normalizeBuddyConfig({
        enabled: "yes",
        name: "   ",
        avatarPreset: "unknown-preset",
        customAvatarUrl: "javascript:alert(1)",
        orbColor: "blue",
        eyeColor: "#12",
        popOutFrequency: "always",
        launcherSize: "huge",
      }),
    ).toEqual(DEFAULT_BUDDY_CONFIG);
  });

  it("preserves valid custom fields and trims/uppercases hex colors", () => {
    const result = normalizeBuddyConfig({
      enabled: false,
      name: "  OxiHelper  ",
      badgeLabel: "Guide",
      statusText: "Here to help",
      pillText: "Chat with us",
      welcomeMessage: "Hello there!",
      inputPlaceholder: "Ask away…",
      avatarPreset: "emerald-bot",
      customAvatarUrl: "https://example.com/bot.png",
      orbColor: "#064e3b",
      eyeColor: "#34d399",
      enablePopOut: true,
      enableWave: false,
      popOutFrequency: "frequent",
      showOnlineDot: false,
      launcherSize: "large",
    });

    expect(result.enabled).toBe(false);
    expect(result.name).toBe("OxiHelper");
    expect(result.avatarPreset).toBe("emerald-bot");
    expect(result.orbColor).toBe("#064E3B");
    expect(result.eyeColor).toBe("#34D399");
    expect(result.customAvatarUrl).toBe("https://example.com/bot.png");
    expect(result.enableWave).toBe(false);
    expect(result.popOutFrequency).toBe("frequent");
    expect(result.launcherSize).toBe("large");
  });

  it("returns expected pop-out timings and launcher sizes", () => {
    expect(getPopOutTimingMs("off")).toBeNull();
    expect(getPopOutTimingMs("rare")?.interval).toBe(30000);
    expect(getPopOutTimingMs("normal")?.interval).toBe(18000);
    expect(getPopOutTimingMs("frequent")?.interval).toBe(10000);

    expect(getLauncherSizeClass("compact")).toBe("size-[56px]");
    expect(getLauncherSizeClass("normal")).toBe("size-[64px]");
    expect(getLauncherSizeClass("large")).toBe("size-[74px]");
  });

  it("validates buddyConfigSchema and chatbot_buddy siteSettingKeySchema", () => {
    expect(siteSettingKeySchema.safeParse("chatbot_buddy").success).toBe(true);
    expect(BUDDY_AVATAR_PRESETS).toContain("custom-image");

    expect(
      buddyConfigSchema.safeParse({
        ...DEFAULT_BUDDY_CONFIG,
      }).success,
    ).toBe(true);

    expect(
      buddyConfigSchema.safeParse({
        ...DEFAULT_BUDDY_CONFIG,
        orbColor: "not-a-hex",
      }).success,
    ).toBe(false);

    expect(
      buddyConfigSchema.safeParse({
        ...DEFAULT_BUDDY_CONFIG,
        name: "",
      }).success,
    ).toBe(false);
  });
});

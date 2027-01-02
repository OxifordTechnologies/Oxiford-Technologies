import { describe, expect, it } from "vitest";
import { computeHeroSettleTarget } from "./hero-scroll-settle";

const BASE = {
  heroTop: 80,
  heroHeight: 2160, // ~300svh on a 720px tall laptop viewport
  viewportHeight: 720,
  headerHeight: 80,
};

// heroBottom = 2240, contentTop = 2160
// scrollSpan = 1440, restoredThreshold = 80 + 202 = 282

describe("computeHeroSettleTarget", () => {
  it("returns null at the top of the hero or on micro-jitter", () => {
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 0, direction: "none" })).toBeNull();
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 8, direction: "down" })).toBeNull();
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 12, direction: "down" })).toBeNull();
  });

  it("returns null when already at or below the intro content", () => {
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 2148, direction: "down" })).toBeNull();
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 2160, direction: "down" })).toBeNull();
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 2800, direction: "up" })).toBeNull();
  });

  it("commits smoothly to content even on a single small downward scroll", () => {
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 40, direction: "down" })).toBe(2160);
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 100, direction: "down" })).toBe(2160);
  });

  it("scrolls forward to content when stopping inside the zoomed white screen or unsticking slab", () => {
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 1100, direction: "down" })).toBe(2160);
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 1950, direction: "down" })).toBe(2160);
  });

  it("returns smoothly to the hero even on a single upward scroll above the intro section", () => {
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 2060, direction: "up" })).toBe(0);
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 1100, direction: "up" })).toBe(0);
  });

  it("settles restored scroll positions with direction 'none' based on early threshold", () => {
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 200, direction: "none" })).toBe(0);
    expect(computeHeroSettleTarget({ ...BASE, scrollY: 1400, direction: "none" })).toBe(2160);
  });

  it("honors an explicit overlapped contentTop when negative margin removes the dead white slab", () => {
    const overlapped = { ...BASE, heroHeight: 2232, contentTop: 1592 };
    expect(computeHeroSettleTarget({ ...overlapped, scrollY: 900, direction: "down" })).toBe(1592);
    expect(computeHeroSettleTarget({ ...overlapped, scrollY: 1585, direction: "down" })).toBeNull();
    expect(computeHeroSettleTarget({ ...overlapped, scrollY: 1500, direction: "up" })).toBe(0);
  });

  it("handles mobile stacked hero bounds smoothly while leaving lower scrolling free", () => {
    const mobile = {
      heroTop: 64,
      heroHeight: 1856,
      viewportHeight: 952,
      headerHeight: 64,
      contentTop: 968, // heroTop + heroHeight - viewportHeight
    };
    expect(computeHeroSettleTarget({ ...mobile, scrollY: 60, direction: "down" })).toBe(968);
    expect(computeHeroSettleTarget({ ...mobile, scrollY: 968, direction: "down" })).toBeNull();
    expect(computeHeroSettleTarget({ ...mobile, scrollY: 1200, direction: "down" })).toBeNull();
    expect(computeHeroSettleTarget({ ...mobile, scrollY: 700, direction: "up" })).toBe(0);
  });
});

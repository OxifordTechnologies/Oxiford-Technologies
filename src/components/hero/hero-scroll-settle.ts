export type ScrollDirection = "down" | "up" | "none";

export interface HeroSettleParams {
  scrollY: number;
  heroTop: number;
  heroHeight: number;
  viewportHeight: number;
  headerHeight: number;
  direction: ScrollDirection;
  contentTop?: number;
}

const EDGE_TOLERANCE_PX = 12;

export function computeHeroSettleTarget({
  scrollY,
  heroTop,
  heroHeight,
  viewportHeight,
  headerHeight,
  direction,
  contentTop: customContentTop,
}: HeroSettleParams): number | null {
  const heroBottom = heroTop + heroHeight;
  const contentTop =
    customContentTop !== undefined
      ? Math.max(0, Math.round(customContentTop))
      : Math.max(0, Math.round(heroBottom - headerHeight));
  const scrollSpan = Math.max(1, heroHeight - viewportHeight);

  if (scrollY <= EDGE_TOLERANCE_PX || scrollY >= contentTop - EDGE_TOLERANCE_PX) {
    return null;
  }

  let targetY: number;
  if (direction === "down") {
    targetY = contentTop;
  } else if (direction === "up") {
    targetY = 0;
  } else {
    targetY = scrollY >= heroTop + Math.round(scrollSpan * 0.14) ? contentTop : 0;
  }

  if (Math.abs(targetY - scrollY) < EDGE_TOLERANCE_PX) {
    return null;
  }

  return targetY;
}

"use client";
import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";

export function HeroVisual({ laptopFade, markReveal, markRotation, markCeiling, wideScreen }: {
  laptopFade: MotionValue<number>;
  markReveal: MotionValue<number>;
  markRotation: MotionValue<number>;
  markCeiling: MotionValue<number>;
  wideScreen: boolean;
}) {
  // Atomic swap at zero offset (0..0.08) before sliding so the printed OX underneath never ghosts.
  const markEntry = useTransform<number, number>(markReveal, (value) => Math.min(1, value / 0.08));
  const markSlide = useTransform<number, number>(markReveal, (value) =>
    value <= 0.08 ? 0 : (value - 0.08) / 0.92,
  );
  const textFade = markReveal;
  const markX = useTransform(markSlide, (value) => `${118.6 * value}%`);
  const markY = useTransform(markSlide, (value) => (wideScreen ? `${2.2 * value}%` : `${23.8 * value}%`));
  const markRotate = useTransform(markRotation, (value) => value * 360);
  const laptopOpacity = useTransform(laptopFade, (value) => wideScreen ? 1 : 1 - value);
  const markOpacity = useTransform(
    [markEntry, markRotation, markCeiling],
    ([entry = 0, rotation = 0, ceiling = 1]: number[]) =>
      wideScreen
        ? entry * (rotation < 0.76 ? 1 : Math.max(0, (1 - rotation) / 0.24)) * ceiling
        : entry,
  );

  return (
    <div className="relative aspect-[1495/1052] w-full max-w-[880px]">
      <motion.div className="absolute inset-0" style={{ opacity: laptopOpacity }}>
        {/* Grounded 3-layer studio floor shadows visibly below the laptop base (bottom ~84.4%) */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-[6%] top-[84.5%] h-[11%] w-[88%] rounded-[50%] bg-[#07132B]/28 blur-[28px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-[9.5%] top-[84%] h-[5.5%] w-[81%] rounded-[50%] bg-[#050E24]/38 blur-[12px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-[12%] top-[83.9%] h-[2.4%] w-[76%] rounded-[50%] bg-[#020817]/55 blur-[4px]"
        />
        <Image
          src="/images/oxiford-laptop-hq.png"
          alt="Oxiford Technologies displayed on a laptop"
          width={1495}
          height={1052}
          sizes="(min-width: 1640px) 880px, (min-width: 1024px) 53vw, (min-width: 640px) 82vw, 100vw"
          preload
          className="relative h-auto w-full object-contain"
        />
        {/* Soft screen-matched patch for the atomic OX swap so no rectangular edge shows */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-[19.8%] top-[31.8%] h-[26%] w-[20.2%] bg-[#FDFDFD] [mask-image:radial-gradient(ellipse_at_center,black_88%,transparent_100%)]"
          style={{ opacity: markEntry }}
        />
        {/* Uniform full-display white veil so the zoomed screen is pure seamless #FFFFFF (no off-white seam line) */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-[16.6%] top-[18.7%] h-[53%] w-[66.8%] rounded-[1.6%] bg-white"
          style={{ opacity: textFade }}
        />
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-[21.47%] top-[33.84%] z-10 h-[21.96%] w-[16.92%] will-change-transform"
        style={{ opacity: markOpacity, x: markX, y: markY, rotate: markRotate }}
      >
        <Image src="/logo/oxiford-mark.png" alt="" width={657} height={574} sizes="(min-width: 1024px) 150px, 120px" className="h-full w-full" />
      </motion.div>
    </div>
  );
}

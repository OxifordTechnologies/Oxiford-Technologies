"use client";
import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";

export function HeroVisual({ laptopFade, markReveal, markRotation, wideScreen }: {
  laptopFade: MotionValue<number>;
  markReveal: MotionValue<number>;
  markRotation: MotionValue<number>;
  wideScreen: boolean;
}) {
  const markEntry = useTransform<number, number>(markReveal, (value) => Math.min(1, value * 5));
  const textFade = markReveal;
  const markX = useTransform(markReveal, (value) => (wideScreen ? `${164 * value}px` : `${115.7 * value}%`));
  const markY = useTransform(markReveal, (value) => (wideScreen ? `${10 * value}px` : `${27.2 * value}%`));
  const markRotate = useTransform(markRotation, (value) => value * 360);
  const laptopOpacity = useTransform(laptopFade, (value) => wideScreen ? 1 : 1 - value);
  const markOpacity = useTransform([markEntry, markRotation, markReveal], ([entry = 0, rotation = 0, reveal = 0]: number[]) =>
    wideScreen ? entry * (rotation < 0.76 ? 1 : Math.max(0, (1 - rotation) / 0.24)) : entry,
  );

  return (
    <div className="relative aspect-[1495/1052] w-full max-w-[820px]">
      <motion.div className="absolute inset-0" style={{ opacity: laptopOpacity }}>
        {/* Grounded 3-layer studio floor shadows visibly below the laptop base (bottom ~84.4%) */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-[6%] top-[84.5%] h-[11%] w-[88%] rounded-[50%] bg-[#07132B]/24 blur-[28px]"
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
          sizes="(min-width: 1640px) 820px, (min-width: 1024px) 50vw, (min-width: 640px) 82vw, 100vw"
          preload
          className="relative h-auto w-full object-contain drop-shadow-[0_24px_38px_rgba(7,19,43,0.2)]"
        />
        <motion.div aria-hidden className="pointer-events-none absolute left-[20.7%] top-[32.8%] h-[24%] w-[18.5%] bg-white" style={{ opacity: markEntry }} />
        <motion.div aria-hidden className="pointer-events-none absolute left-[40%] top-[36%] h-[28%] w-[43%] bg-white" style={{ opacity: textFade }} />
        <motion.div aria-hidden className="pointer-events-none absolute left-[25%] top-[56%] h-[7%] w-[52%] bg-white" style={{ opacity: textFade }} />
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-[21.5%] top-[33.5%] z-10 w-[17.2%] will-change-transform"
        style={{ opacity: markOpacity, x: markX, y: markY, rotate: markRotate }}
      >
        <Image src="/logo/oxiford-mark.png" alt="" width={657} height={574} sizes="(min-width: 1024px) 150px, 120px" className="h-auto w-full" />
      </motion.div>
    </div>
  );
}

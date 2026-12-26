"use client";
import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";

export function HeroVisual({ laptopFade, markReveal, markRotation, wideScreen }: {
  laptopFade: MotionValue<number>;
  markReveal: MotionValue<number>;
  markRotation: MotionValue<number>;
  wideScreen: boolean;
}) {
  const markEntry = useTransform<number, number>(markReveal, (value) => value > 0 ? 1 : 0);
  const textFade = markReveal;
  const markX = useTransform(markReveal, (value) => `${wideScreen ? 164 * value : 0}px`);
  const markY = useTransform(markReveal, (value) => `${wideScreen ? 10 * value : 0}px`);
  const markLeft = useTransform(markReveal, (value) => `${wideScreen ? 21.5 : 21.5 + 19.9 * value}%`);
  const markTop = useTransform(markReveal, (value) => `${wideScreen ? 33.5 : 33.5 + 5.8 * value}%`);
  const markRotate = useTransform(markRotation, (value) => value * 360);
  const laptopOpacity = useTransform(laptopFade, (value) => wideScreen ? 1 : 1 - value);
  const markOpacity = useTransform([markEntry, markRotation, markReveal], ([entry = 0, rotation = 0, reveal = 0]: number[]) =>
    wideScreen ? entry * (rotation < 0.76 ? 1 : Math.max(0, (1 - rotation) / 0.24)) : entry,
  );

  return (
    <div className="relative aspect-[1495/1052] w-full max-w-[820px]">
      <motion.div className="absolute inset-0" style={{ opacity: laptopOpacity }}>
        <Image
          src="/images/oxiford-laptop-hq.png"
          alt="Oxiford Technologies displayed on a laptop"
          width={1495}
          height={1052}
          sizes="(min-width: 1640px) 820px, (min-width: 1024px) 50vw, (min-width: 640px) 82vw, 100vw"
          preload
          className="h-auto w-full object-contain drop-shadow-[0_24px_36px_rgba(11,31,74,0.12)]"
        />
        <motion.div aria-hidden className="pointer-events-none absolute left-[20.7%] top-[32.8%] h-[24%] w-[18.5%] bg-white" style={{ opacity: markEntry }} />
        <motion.div aria-hidden className="pointer-events-none absolute left-[40%] top-[36%] h-[28%] w-[43%] bg-white" style={{ opacity: textFade }} />
        <motion.div aria-hidden className="pointer-events-none absolute left-[25%] top-[56%] h-[7%] w-[52%] bg-white" style={{ opacity: textFade }} />
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none absolute z-10 w-[17.2%]"
        style={{ left: markLeft, top: markTop, opacity: markOpacity, x: markX, y: markY, rotate: markRotate }}
      >
        <Image src="/logo/oxiford-mark.png" alt="" width={657} height={574} sizes="(min-width: 1024px) 150px, 120px" className="h-auto w-full" />
      </motion.div>
    </div>
  );
}

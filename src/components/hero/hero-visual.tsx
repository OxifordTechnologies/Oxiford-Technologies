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
    <div className="relative aspect-[1495/1052] w-full max-w-[880px] [backface-visibility:hidden]">
      <motion.div className="absolute inset-0 will-change-transform [backface-visibility:hidden]" style={{ opacity: laptopOpacity }}>
        {/* Zero-filter radial studio floor shadows (eliminates per-frame GPU blur re-rasterization jitter) */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-[2%] top-[81.5%] h-[18%] w-[96%]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 42%, rgb(7 19 43 / 0.22) 0%, rgb(7 19 43 / 0.08) 46%, transparent 74%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-[7%] top-[82.5%] h-[10%] w-[86%]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 48%, rgb(5 14 36 / 0.32) 0%, rgb(5 14 36 / 0.1) 54%, transparent 78%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-[11%] top-[83.2%] h-[4.5%] w-[78%]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgb(2 8 23 / 0.46) 0%, rgb(2 8 23 / 0.14) 55%, transparent 80%)",
          }}
        />
        <Image
          src="/images/oxiford-laptop-hq.png"
          alt="Oxiford Technologies displayed on a laptop"
          width={1495}
          height={1052}
          sizes="(min-width: 1640px) 880px, (min-width: 1024px) 53vw, (min-width: 640px) 82vw, 100vw"
          preload
          className="relative h-auto w-full object-contain [backface-visibility:hidden] [transform:translateZ(0)]"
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
        className="pointer-events-none absolute left-[21.47%] top-[33.84%] z-10 h-[21.96%] w-[16.92%] will-change-transform [backface-visibility:hidden]"
        style={{ opacity: markOpacity, x: markX, y: markY, rotate: markRotate }}
      >
        <Image
          src="/logo/oxiford-mark.png"
          alt=""
          width={657}
          height={574}
          sizes="(min-width: 1024px) 520px, 360px"
          className="h-full w-full [backface-visibility:hidden] [transform:translateZ(0)]"
        />
      </motion.div>
    </div>
  );
}

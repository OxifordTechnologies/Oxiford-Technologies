"use client";
import { useId } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { BuddyAvatarPreset } from "@/lib/chat/buddy-config";
import { isAllowedImage } from "@/lib/utils/content";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 6 ? clean : "081C48";
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return [Number.isFinite(r) ? r : 8, Number.isFinite(g) ? g : 28, Number.isFinite(b) ? b : 72];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clamp(r).toString(16).padStart(2, "0")}${clamp(g).toString(16).padStart(2, "0")}${clamp(b).toString(16).padStart(2, "0")}`;
}

function mixHex(base: string, target: string, ratio: number): string {
  const [r1, g1, b1] = hexToRgb(base);
  const [r2, g2, b2] = hexToRgb(target);
  return rgbToHex(r1 + (r2 - r1) * ratio, g1 + (g2 - g1) * ratio, b1 + (b2 - b1) * ratio);
}

export function BotAvatar({
  className = "size-8",
  preset = "midnight-bot",
  customAvatarUrl = "",
  orbColor = "#081C48",
  eyeColor = "#00E5FF",
  interactive = false,
  allowPopOut = false,
  hovered = false,
  poppedOut = false,
  enableWave = true,
  reduceMotion = false,
}: {
  className?: string;
  preset?: BuddyAvatarPreset;
  customAvatarUrl?: string;
  orbColor?: string;
  eyeColor?: string;
  interactive?: boolean;
  allowPopOut?: boolean;
  hovered?: boolean;
  poppedOut?: boolean;
  enableWave?: boolean;
  reduceMotion?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const bgId = `${uid}-bg`;
  const clipId = `${uid}-clip`;
  const domeGlossId = `${uid}-domegloss`;
  const haloId = `${uid}-halo`;
  const headId = `${uid}-head`;
  const headRimId = `${uid}-headrim`;
  const bezelId = `${uid}-bezel`;
  const visorId = `${uid}-visor`;
  const visorBounceId = `${uid}-visorbounce`;
  const visorSheenId = `${uid}-sheen`;
  const bodyId = `${uid}-body`;
  const neckId = `${uid}-neck`;
  const earId = `${uid}-ear`;
  const earMountId = `${uid}-earmount`;
  const chestId = `${uid}-chest`;
  const orbId = `${uid}-orb`;
  const glowId = `${uid}-glow`;
  const softGlowId = `${uid}-softglow`;
  const softShadowId = `${uid}-shadow`;

  const isCustomImage = preset === "custom-image" && Boolean(customAvatarUrl.trim());
  const isMinimalOrb = preset === "minimal-orb";

  // Derived color ramps for cohesive shading across any chosen orb & eye colors
  const orbHighlight = mixHex(orbColor, "#FFFFFF", 0.16);
  const orbMid = orbColor;
  const orbDark = mixHex(orbColor, "#020612", 0.45);
  const orbDeep = mixHex(orbColor, "#000000", 0.72);
  const eyeLight = mixHex(eyeColor, "#FFFFFF", 0.62);
  const eyeSoft = mixHex(eyeColor, "#FFFFFF", 0.34);
  const eyeDeep = mixHex(eyeColor, "#0B3D91", 0.32);

  if (isCustomImage) {
    const safeUrl = customAvatarUrl.trim();
    const canOptimize = isAllowedImage(safeUrl);
    const scaleCls =
      interactive && (hovered || poppedOut) ? "scale-110" : "scale-100";
    return (
      <span
        className={`relative block overflow-hidden rounded-full ring-2 ring-white/90 ${className}`}
        style={{ backgroundColor: orbDeep }}
        aria-hidden="true"
      >
        {canOptimize ? (
          <Image
            src={safeUrl}
            alt=""
            fill
            sizes="96px"
            className={`object-cover object-center transition-transform duration-300 select-none ${scaleCls}`}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={safeUrl}
            alt=""
            className={`size-full object-cover object-center transition-transform duration-300 select-none ${scaleCls}`}
          />
        )}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/20"
        />
      </span>
    );
  }

  const animateActive = interactive && !reduceMotion;

  if (isMinimalOrb) {
    const glyph = (
      <g>
        <circle cx="50" cy="50" r="26" fill={orbDark} fillOpacity="0.45" stroke={eyeColor} strokeOpacity="0.45" strokeWidth="1.6" />
        <path
          d="M50 28 L55.2 44.8 L72 50 L55.2 55.2 L50 72 L44.8 55.2 L28 50 L44.8 44.8 Z"
          fill={eyeColor}
          filter={`url(#${glowId})`}
        />
        <path
          d="M50 37 L52.6 47.4 L63 50 L52.6 52.6 L50 63 L47.4 52.6 L37 50 L47.4 47.4 Z"
          fill={eyeLight}
          fillOpacity="0.88"
        />
      </g>
    );

    return (
      <svg
        viewBox="0 0 100 100"
        width="100%"
        height="100%"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={bgId} cx="35%" cy="28%" r="76%">
            <stop offset="0%" stopColor={orbHighlight} />
            <stop offset="42%" stopColor={orbMid} />
            <stop offset="76%" stopColor={orbDark} />
            <stop offset="100%" stopColor={orbDeep} />
          </radialGradient>
          <filter id={glowId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="50" cy="50" r="50" fill={`url(#${bgId})`} />
        <ellipse cx="50" cy="20" rx="32" ry="15" fill="#FFFFFF" fillOpacity="0.1" />
        <circle cx="50" cy="50" r="49" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.92" />
        {animateActive ? (
          <motion.g
            animate={
              poppedOut || hovered
                ? { scale: 1.12, rotate: 45 }
                : { scale: [1, 1.05, 1], rotate: 0 }
            }
            transition={
              poppedOut || hovered
                ? { type: "spring", stiffness: 260, damping: 16 }
                : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
            }
            style={{ transformOrigin: "50px 50px" }}
          >
            {glyph}
          </motion.g>
        ) : (
          glyph
        )}
      </svg>
    );
  }

  const showHappyEyes = interactive && (hovered || poppedOut);

  const antennaOrb = (
    <g>
      <circle cx="50" cy="16.5" r="7.4" fill={eyeColor} fillOpacity="0.28" filter={`url(#${softGlowId})`} />
      <circle cx="50" cy="16.5" r="4.5" fill={`url(#${orbId})`} filter={`url(#${glowId})`} />
      <circle cx="48.5" cy="15" r="1.4" fill="#FFFFFF" fillOpacity="0.95" />
    </g>
  );

  const normalEyes = (
    <g filter={`url(#${glowId})`}>
      <ellipse cx="41.5" cy="46.4" rx="4.1" ry="4.5" fill={eyeColor} />
      <ellipse cx="41.5" cy="46.4" rx="2.6" ry="2.9" fill={eyeSoft} fillOpacity="0.72" />
      <circle cx="40.1" cy="44.8" r="1.35" fill={eyeLight} />
      <circle cx="42.9" cy="48.2" r="0.65" fill={eyeLight} fillOpacity="0.75" />

      <ellipse cx="58.5" cy="46.4" rx="4.1" ry="4.5" fill={eyeColor} />
      <ellipse cx="58.5" cy="46.4" rx="2.6" ry="2.9" fill={eyeSoft} fillOpacity="0.72" />
      <circle cx="57.1" cy="44.8" r="1.35" fill={eyeLight} />
      <circle cx="59.9" cy="48.2" r="0.65" fill={eyeLight} fillOpacity="0.75" />
    </g>
  );

  const wavingArm =
    allowPopOut && enableWave && (poppedOut || hovered) ? (
      <motion.g
        initial={reduceMotion ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.45, rotate: 32 }}
        animate={
          reduceMotion
            ? { opacity: 1, scale: 1, rotate: 0 }
            : { opacity: 1, scale: 1, rotate: [-14, 16, -14, 16, -10] }
        }
        transition={
          reduceMotion
            ? { duration: 0.15 }
            : {
                opacity: { duration: 0.2 },
                scale: { duration: 0.25 },
                rotate: {
                  duration: 1.4,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                },
              }
        }
        style={{ transformOrigin: "32px 73px" }}
        filter={`url(#${softShadowId})`}
      >
        <circle cx="32" cy="73" r="3.4" fill={orbDark} stroke={eyeSoft} strokeWidth="0.9" />
        <path d="M 31.5 73.5 Q 21 69 17.5 56.5" stroke={eyeSoft} strokeWidth="7.4" strokeLinecap="round" fill="none" />
        <path d="M 31.5 73.5 Q 21 69 17.5 56.5" stroke="#F4F9FF" strokeWidth="5.4" strokeLinecap="round" fill="none" />
        <path
          d="M 29.8 71.8 Q 20.5 67.6 17.8 57.5"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeOpacity="0.9"
          fill="none"
        />
        <path
          d="M 14.3 58.3 L 20.6 56.4"
          stroke={eyeColor}
          strokeWidth="2.1"
          strokeLinecap="round"
          filter={`url(#${glowId})`}
        />
        <ellipse
          cx="16.4"
          cy="52.6"
          rx="4.2"
          ry="4.8"
          transform="rotate(-12 16.4 52.6)"
          fill={`url(#${headId})`}
          stroke={eyeSoft}
          strokeWidth="0.9"
        />
        <ellipse
          cx="20.6"
          cy="52.4"
          rx="1.6"
          ry="2.6"
          transform="rotate(28 20.6 52.4)"
          fill="#FFFFFF"
          stroke={eyeSoft}
          strokeWidth="0.7"
        />
        <circle cx="16.1" cy="53.1" r="1.6" fill={orbHighlight} fillOpacity="0.32" />
        <g stroke={eyeColor} strokeLinecap="round" fill="none" opacity="0.78" filter={`url(#${glowId})`}>
          <path d="M 9.5 47.5 Q 7.5 52 9.5 56.5" strokeWidth="1.2" />
          <path d="M 6.2 49.5 Q 4.8 52 6.2 54.5" strokeWidth="1" />
        </g>
      </motion.g>
    ) : null;

  const bustContent = (
    <>
      {wavingArm}
      <rect x="43.5" y="64" width="13" height="6" rx="3" fill={`url(#${neckId})`} stroke={orbDark} strokeWidth="0.8" />
      <path d="M 45.2 66.2 L 54.8 66.2" stroke={eyeColor} strokeWidth="0.75" strokeOpacity="0.55" strokeLinecap="round" />

      <g filter={`url(#${softShadowId})`}>
        <path
          d="M 31 84.5 C 31 73.2 37.6 67 45.2 66.4 L 54.8 66.4 C 62.4 67 69 73.2 69 84.5 C 69 85.8 68 86.6 66.6 86.6 L 33.4 86.6 C 32 86.6 31 85.8 31 84.5 Z"
          fill={`url(#${bodyId})`}
          stroke={eyeSoft}
          strokeWidth="1.2"
        />
        <path d="M 34.4 76.2 C 35.8 71.8 39.2 69.2 43.2 68.2" stroke="#FFFFFF" strokeWidth="1.35" strokeLinecap="round" strokeOpacity="0.92" />
        <path d="M 65.6 76.2 C 64.2 71.8 60.8 69.2 56.8 68.2" stroke="#FFFFFF" strokeWidth="1.15" strokeLinecap="round" strokeOpacity="0.68" />
        <path
          d="M 42.2 66.6 L 57.8 66.6 L 55.6 79.4 C 55.1 81.6 52.8 83 50 83 C 47.2 83 44.9 81.6 44.4 79.4 L 42.2 66.6 Z"
          fill={`url(#${chestId})`}
          stroke={eyeColor}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path d="M 42.8 67 Q 50 69 57.2 67" stroke={orbDeep} strokeWidth="1.2" strokeOpacity="0.55" />
        <circle cx="50" cy="75.2" r="4.1" fill={orbDark} stroke={eyeSoft} strokeWidth="0.95" />
        <circle cx="50" cy="75.2" r="2.8" fill="none" stroke={eyeColor} strokeWidth="0.95" filter={`url(#${glowId})`} />
        <circle cx="50" cy="75.2" r="1.7" fill={eyeLight} filter={`url(#${glowId})`} />
      </g>

      <g filter={`url(#${softShadowId})`}>
        <rect x="22.8" y="41.2" width="3.2" height="13.6" rx="1.6" fill={`url(#${earMountId})`} />
        <rect x="17.5" y="40" width="7.2" height="16" rx="3.6" fill={`url(#${earId})`} stroke="#DBEAFE" strokeWidth="1.1" />
        <path d="M 19.6 42.2 C 19 44.2 19 46.8 19.4 48.2" stroke="#FFFFFF" strokeWidth="0.85" strokeLinecap="round" strokeOpacity="0.55" />
        <rect x="20.1" y="43.5" width="2.1" height="9" rx="1.05" fill={eyeColor} filter={`url(#${glowId})`} />

        <rect x="74" y="41.2" width="3.2" height="13.6" rx="1.6" fill={`url(#${earMountId})`} />
        <rect x="75.3" y="40" width="7.2" height="16" rx="3.6" fill={`url(#${earId})`} stroke="#DBEAFE" strokeWidth="1.1" />
        <path d="M 77.4 42.2 C 76.8 44.2 76.8 46.8 77.2 48.2" stroke="#FFFFFF" strokeWidth="0.85" strokeLinecap="round" strokeOpacity="0.55" />
        <rect x="77.8" y="43.5" width="2.1" height="9" rx="1.05" fill={eyeColor} filter={`url(#${glowId})`} />
      </g>

      <g>
        <path d="M 48.6 27.6 L 49.4 20.4 L 50.6 20.4 L 51.4 27.6 Z" fill={`url(#${earMountId})`} stroke={eyeColor} strokeWidth="0.5" />
        {animateActive ? (
          <motion.g
            animate={{ scale: [1, 1.12, 1], opacity: [0.92, 1, 0.92] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "50px 16.5px" }}
          >
            {antennaOrb}
          </motion.g>
        ) : (
          antennaOrb
        )}
      </g>

      <g filter={`url(#${softShadowId})`}>
        <path
          d="M 50 29 C 66.5 29 75.5 34.5 75.5 47.5 C 75.5 60 66.5 65.5 50 65.5 C 33.5 65.5 24.5 60 24.5 47.5 C 24.5 34.5 33.5 29 50 29 Z"
          fill={`url(#${headId})`}
          stroke={`url(#${headRimId})`}
          strokeWidth="1.35"
        />
        <ellipse cx="41.5" cy="33.8" rx="9.5" ry="2.6" transform="rotate(-9 41.5 33.8)" fill="#FFFFFF" fillOpacity="0.88" />
        <path
          d="M 43.4 29.8 C 45.6 27.5 54.4 27.5 56.6 29.8 L 55.6 32.8 C 53.6 31.6 46.4 31.6 44.4 32.8 Z"
          fill={`url(#${earId})`}
          stroke="#DBEAFE"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <rect x="47.5" y="29.4" width="5" height="1.3" rx="0.65" fill={eyeLight} filter={`url(#${glowId})`} />
      </g>

      <path
        d="M 50 35.8 C 63.2 35.8 69.8 39.2 69.8 47.8 C 69.8 56.2 63.2 59.8 50 59.8 C 36.8 59.8 30.2 56.2 30.2 47.8 C 30.2 39.2 36.8 35.8 50 35.8 Z"
        fill={`url(#${bezelId})`}
      />
      <path
        d="M 50 37.3 C 62 37.3 68.2 40.3 68.2 47.8 C 68.2 55.2 62 58.3 50 58.3 C 38 58.3 31.8 55.2 31.8 47.8 C 31.8 40.3 38 37.3 50 37.3 Z"
        fill={`url(#${visorId})`}
      />
      <path
        d="M 50 37.3 C 62 37.3 68.2 40.3 68.2 47.8 C 68.2 55.2 62 58.3 50 58.3 C 38 58.3 31.8 55.2 31.8 47.8 C 31.8 40.3 38 37.3 50 37.3 Z"
        fill={`url(#${visorBounceId})`}
      />
      <path
        d="M 35.2 43.2 C 36.4 39.8 41.2 38.4 47.6 38.2 C 50.8 38.1 53.5 38.3 55.2 38.7 C 46.8 39.6 39.8 42.2 34.8 46.6 C 34.5 45.4 34.7 44.3 35.2 43.2 Z"
        fill={`url(#${visorSheenId})`}
      />

      {showHappyEyes ? (
        <g filter={`url(#${glowId})`}>
          <path d="M 37.5 47.6 Q 41.5 42.4 45.5 47.6" stroke={eyeColor} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M 54.5 47.6 Q 58.5 42.4 62.5 47.6" stroke={eyeColor} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <ellipse cx="36" cy="51.2" rx="2.6" ry="1.35" fill={eyeColor} fillOpacity="0.32" />
          <ellipse cx="64" cy="51.2" rx="2.6" ry="1.35" fill={eyeColor} fillOpacity="0.32" />
          <path d="M 43.8 52.3 Q 50 57.3 56.2 52.3" stroke={eyeColor} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      ) : (
        <>
          {animateActive ? (
            <motion.g
              animate={{ scaleY: [1, 1, 0.08, 1, 1] }}
              transition={{ duration: 4.6, repeat: Infinity, times: [0, 0.88, 0.92, 0.96, 1], ease: "easeInOut" }}
              style={{ transformOrigin: "50px 46.4px" }}
            >
              {normalEyes}
            </motion.g>
          ) : (
            normalEyes
          )}
          <path
            d="M 44.5 52.9 Q 50 56.6 55.5 52.9"
            stroke={eyeColor}
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
            filter={`url(#${glowId})`}
          />
        </>
      )}
    </>
  );

  const orbBackdrop = (
    <>
      <g clipPath={`url(#${clipId})`}>
        <circle cx="50" cy="50" r="50" fill={`url(#${bgId})`} />
        <circle cx="50" cy="50" r="46" fill={`url(#${haloId})`} />
        <ellipse cx="50" cy="21" rx="34" ry="17" fill={`url(#${domeGlossId})`} />
        <circle cx="20" cy="26" r="1.2" fill={eyeSoft} fillOpacity="0.5" />
        <circle cx="80" cy="29" r="1" fill={eyeColor} fillOpacity="0.45" />
        <circle cx="78" cy="76" r="1.15" fill={eyeSoft} fillOpacity="0.45" />
        <path d="M 11.2 69.6 A 43.5 43.5 0 0 0 50 93.5" stroke="#E2E8F0" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.28" />
        <path
          d="M 50 93.5 A 43.5 43.5 0 0 0 93.2 54.8"
          stroke={eyeColor}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.82"
          filter={`url(#${glowId})`}
        />
        <circle cx="93.2" cy="54.8" r="2.2" fill={eyeLight} filter={`url(#${glowId})`} />
      </g>
      <circle
        cx="50"
        cy="50"
        r="49"
        stroke={allowPopOut && poppedOut ? eyeSoft : "#FFFFFF"}
        strokeWidth={allowPopOut && poppedOut ? "3" : "2.5"}
        strokeOpacity={allowPopOut && poppedOut ? "0.95" : "0.92"}
      />
    </>
  );

  return (
    <svg
      viewBox="0 0 100 100"
      width="100%"
      height="100%"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={allowPopOut ? { overflow: "visible" } : undefined}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        <radialGradient id={bgId} cx="36%" cy="28%" r="76%">
          <stop offset="0%" stopColor={orbHighlight} />
          <stop offset="42%" stopColor={orbMid} />
          <stop offset="76%" stopColor={orbDark} />
          <stop offset="100%" stopColor={orbDeep} />
        </radialGradient>
        <linearGradient id={domeGlossId} x1="50" y1="4" x2="50" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={haloId} cx="50%" cy="48%" r="42%">
          <stop offset="0%" stopColor={orbHighlight} stopOpacity="0.4" />
          <stop offset="62%" stopColor={orbMid} stopOpacity="0.14" />
          <stop offset="100%" stopColor={orbDark} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={headId} cx="36%" cy="20%" r="82%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#F4F9FF" />
          <stop offset="82%" stopColor="#D6E4F8" />
          <stop offset="100%" stopColor="#AFC8EC" />
        </radialGradient>
        <linearGradient id={headRimId} x1="50" y1="29" x2="50" y2="65.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor={eyeSoft} />
        </linearGradient>
        <linearGradient id={bezelId} x1="50" y1="35.8" x2="50" y2="59.8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="42%" stopColor={orbMid} />
          <stop offset="100%" stopColor={orbDeep} />
        </linearGradient>
        <linearGradient id={visorId} x1="50" y1="37.3" x2="50" y2="58.3" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={orbDark} />
          <stop offset="55%" stopColor="#040C21" />
          <stop offset="100%" stopColor="#020817" />
        </linearGradient>
        <radialGradient id={visorBounceId} cx="50%" cy="95%" r="55%">
          <stop offset="0%" stopColor={eyeColor} stopOpacity="0.22" />
          <stop offset="100%" stopColor={eyeColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={visorSheenId} x1="35" y1="38" x2="52" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={bodyId} cx="38%" cy="66%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#EDF2FA" />
          <stop offset="80%" stopColor="#C4D6EE" />
          <stop offset="100%" stopColor="#9AB8E0" />
        </radialGradient>
        <linearGradient id={neckId} x1="43.5" y1="67" x2="56.5" y2="67" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={orbMid} />
          <stop offset="50%" stopColor="#475569" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={earId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mixHex(orbColor, eyeColor, 0.28)} />
          <stop offset="48%" stopColor={orbHighlight} />
          <stop offset="100%" stopColor={orbDark} />
        </linearGradient>
        <linearGradient id={earMountId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="50%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={chestId} x1="50" y1="66.6" x2="50" y2="83" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={mixHex(orbColor, eyeColor, 0.25)} />
          <stop offset="55%" stopColor={orbMid} />
          <stop offset="100%" stopColor={orbDark} />
        </linearGradient>
        <radialGradient id={orbId} cx="38%" cy="34%" r="64%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="32%" stopColor={eyeLight} />
          <stop offset="72%" stopColor={eyeColor} />
          <stop offset="100%" stopColor={eyeDeep} />
        </radialGradient>
        <filter id={glowId} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="1.9" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={softGlowId} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <filter id={softShadowId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#03123A" floodOpacity="0.52" />
        </filter>
      </defs>

      {allowPopOut && animateActive ? (
        <motion.g
          animate={poppedOut ? { scale: 0.76, y: 8 } : { scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 230, damping: 18 }}
          style={{ transformOrigin: "50px 58px" }}
        >
          {orbBackdrop}
        </motion.g>
      ) : (
        <g>{orbBackdrop}</g>
      )}

      {animateActive ? (
        <motion.g
          animate={
            allowPopOut && poppedOut
              ? { rotate: 4, y: -32, scale: 1.06 }
              : hovered
                ? { rotate: 3, y: -4, scale: 0.96 }
                : { rotate: 0, y: 0, scale: 0.9 }
          }
          transition={{ type: "spring", stiffness: 220, damping: 16 }}
          style={{ transformOrigin: "50px 52px" }}
        >
          {bustContent}
        </motion.g>
      ) : (
        <g transform="translate(50 52) scale(0.9) translate(-50 -52)">{bustContent}</g>
      )}
    </svg>
  );
}

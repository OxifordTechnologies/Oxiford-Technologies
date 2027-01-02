"use client";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, RotateCcw, Send, X } from "lucide-react";
import type { ChatContext, ChatLink } from "@/lib/chat/engine";

const QUICK_REPLIES = [
  "Our Services",
  "Website Development",
  "Software Development",
  "Get a Quotation",
  "Project Enquiry",
  "Pricing",
  "Contact Our Team",
  "Support",
  "മലയാളം",
] as const;

function BotAvatar({
  className = "size-8",
  interactive = false,
  allowPopOut = false,
  hovered = false,
  poppedOut = false,
  reduceMotion = false,
}: {
  className?: string;
  interactive?: boolean;
  allowPopOut?: boolean;
  hovered?: boolean;
  poppedOut?: boolean;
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

  const animateActive = interactive && !reduceMotion;
  const showHappyEyes = interactive && (hovered || poppedOut);

  const antennaOrb = (
    <g>
      <circle cx="50" cy="16.5" r="7.4" fill="#00D9FF" fillOpacity="0.28" filter={`url(#${softGlowId})`} />
      <circle cx="50" cy="16.5" r="4.5" fill={`url(#${orbId})`} filter={`url(#${glowId})`} />
      <circle cx="48.5" cy="15" r="1.4" fill="#FFFFFF" fillOpacity="0.95" />
    </g>
  );

  const normalEyes = (
    <g filter={`url(#${glowId})`}>
      {/* Left eye */}
      <ellipse cx="41.5" cy="46.4" rx="4.1" ry="4.5" fill="#00E5FF" />
      <ellipse cx="41.5" cy="46.4" rx="2.6" ry="2.9" fill="#6CF5FF" fillOpacity="0.72" />
      <circle cx="40.1" cy="44.8" r="1.35" fill="#ECFEFF" />
      <circle cx="42.9" cy="48.2" r="0.65" fill="#ECFEFF" fillOpacity="0.75" />

      {/* Right eye */}
      <ellipse cx="58.5" cy="46.4" rx="4.1" ry="4.5" fill="#00E5FF" />
      <ellipse cx="58.5" cy="46.4" rx="2.6" ry="2.9" fill="#6CF5FF" fillOpacity="0.72" />
      <circle cx="57.1" cy="44.8" r="1.35" fill="#ECFEFF" />
      <circle cx="59.9" cy="48.2" r="0.65" fill="#ECFEFF" fillOpacity="0.75" />
    </g>
  );

  const wavingArm =
    allowPopOut && (poppedOut || hovered) ? (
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
        {/* Shoulder joint ball */}
        <circle cx="32" cy="73" r="3.4" fill="#0B224E" stroke="#60A5FA" strokeWidth="0.9" />
        {/* Curved glossy raised forearm */}
        <path
          d="M 31.5 73.5 Q 21 69 17.5 56.5"
          stroke="#4F8DF8"
          strokeWidth="7.4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 31.5 73.5 Q 21 69 17.5 56.5"
          stroke="#F4F9FF"
          strokeWidth="5.4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 29.8 71.8 Q 20.5 67.6 17.8 57.5"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeOpacity="0.9"
          fill="none"
        />
        {/* Glowing cyan wrist cuff ring */}
        <path
          d="M 14.3 58.3 L 20.6 56.4"
          stroke="#00E5FF"
          strokeWidth="2.1"
          strokeLinecap="round"
          filter={`url(#${glowId})`}
        />
        {/* Cute rounded glossy palm/hand with raised thumb */}
        <ellipse
          cx="16.4"
          cy="52.6"
          rx="4.2"
          ry="4.8"
          transform="rotate(-12 16.4 52.6)"
          fill={`url(#${headId})`}
          stroke="#4F8DF8"
          strokeWidth="0.9"
        />
        {/* Thumb */}
        <ellipse
          cx="20.6"
          cy="52.4"
          rx="1.6"
          ry="2.6"
          transform="rotate(28 20.6 52.4)"
          fill="#FFFFFF"
          stroke="#4F8DF8"
          strokeWidth="0.7"
        />
        {/* Subtle inner palm pad */}
        <circle cx="16.1" cy="53.1" r="1.6" fill="#0B57C9" fillOpacity="0.28" />
        {/* Delicate cyan wave-motion arcs */}
        <g stroke="#22E5FF" strokeLinecap="round" fill="none" opacity="0.78" filter={`url(#${glowId})`}>
          <path d="M 9.5 47.5 Q 7.5 52 9.5 56.5" strokeWidth="1.2" />
          <path d="M 6.2 49.5 Q 4.8 52 6.2 54.5" strokeWidth="1" />
        </g>
      </motion.g>
    ) : null;

  const bustContent = (
    <>
      {wavingArm}
      {/* Recessed metallic neck collar */}
      <rect x="43.5" y="64" width="13" height="6" rx="3" fill={`url(#${neckId})`} stroke="#0B1F4A" strokeWidth="0.8" />
      <path d="M 45.2 66.2 L 54.8 66.2" stroke="#38BDF8" strokeWidth="0.75" strokeOpacity="0.55" strokeLinecap="round" />

      {/* 3D Sculpted Shoulders & Chest Armor */}
      <g filter={`url(#${softShadowId})`}>
        <path
          d="M 31 84.5 C 31 73.2 37.6 67 45.2 66.4 L 54.8 66.4 C 62.4 67 69 73.2 69 84.5 C 69 85.8 68 86.6 66.6 86.6 L 33.4 86.6 C 32 86.6 31 85.8 31 84.5 Z"
          fill={`url(#${bodyId})`}
          stroke="#4F8DF8"
          strokeWidth="1.2"
        />
        {/* Left & right shoulder specular strokes */}
        <path
          d="M 34.4 76.2 C 35.8 71.8 39.2 69.2 43.2 68.2"
          stroke="#FFFFFF"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeOpacity="0.92"
        />
        <path
          d="M 65.6 76.2 C 64.2 71.8 60.8 69.2 56.8 68.2"
          stroke="#FFFFFF"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeOpacity="0.68"
        />
        {/* Royal-blue chest armor plate */}
        <path
          d="M 42.2 66.6 L 57.8 66.6 L 55.6 79.4 C 55.1 81.6 52.8 83 50 83 C 47.2 83 44.9 81.6 44.4 79.4 L 42.2 66.6 Z"
          fill={`url(#${chestId})`}
          stroke="#38BDF8"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        {/* Neck shadow line */}
        <path d="M 42.8 67 Q 50 69 57.2 67" stroke="#04153D" strokeWidth="1.2" strokeOpacity="0.55" />
        {/* Arc-Reactor glowing chest core */}
        <circle cx="50" cy="75.2" r="4.1" fill="#0B224E" stroke="#93C5FD" strokeWidth="0.95" />
        <circle cx="50" cy="75.2" r="2.8" fill="none" stroke="#00E5FF" strokeWidth="0.95" filter={`url(#${glowId})`} />
        <circle cx="50" cy="75.2" r="1.7" fill="#E0FCFF" filter={`url(#${glowId})`} />
      </g>

      {/* 3D Headphone Ear-Pods */}
      <g filter={`url(#${softShadowId})`}>
        {/* Left ear-pod */}
        <rect
          x="22.8"
          y="41.2"
          width="3.2"
          height="13.6"
          rx="1.6"
          fill={`url(#${earMountId})`}
        />
        <rect
          x="17.5"
          y="40"
          width="7.2"
          height="16"
          rx="3.6"
          fill={`url(#${earId})`}
          stroke="#DBEAFE"
          strokeWidth="1.1"
        />
        <path d="M 19.6 42.2 C 19 44.2 19 46.8 19.4 48.2" stroke="#FFFFFF" strokeWidth="0.85" strokeLinecap="round" strokeOpacity="0.55" />
        <rect x="20.1" y="43.5" width="2.1" height="9" rx="1.05" fill="#22E5FF" filter={`url(#${glowId})`} />

        {/* Right ear-pod */}
        <rect
          x="74"
          y="41.2"
          width="3.2"
          height="13.6"
          rx="1.6"
          fill={`url(#${earMountId})`}
        />
        <rect
          x="75.3"
          y="40"
          width="7.2"
          height="16"
          rx="3.6"
          fill={`url(#${earId})`}
          stroke="#DBEAFE"
          strokeWidth="1.1"
        />
        <path d="M 77.4 42.2 C 76.8 44.2 76.8 46.8 77.2 48.2" stroke="#FFFFFF" strokeWidth="0.85" strokeLinecap="round" strokeOpacity="0.55" />
        <rect x="77.8" y="43.5" width="2.1" height="9" rx="1.05" fill="#22E5FF" filter={`url(#${glowId})`} />
      </g>

      {/* Luminous Antenna */}
      <g>
        <path d="M 48.6 27.6 L 49.4 20.4 L 50.6 20.4 L 51.4 27.6 Z" fill={`url(#${earMountId})`} stroke="#38BDF8" strokeWidth="0.5" />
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

      {/* Organic Sculpted 3D Head Shell */}
      <g filter={`url(#${softShadowId})`}>
        <path
          d="M 50 29 C 66.5 29 75.5 34.5 75.5 47.5 C 75.5 60 66.5 65.5 50 65.5 C 33.5 65.5 24.5 60 24.5 47.5 C 24.5 34.5 33.5 29 50 29 Z"
          fill={`url(#${headId})`}
          stroke={`url(#${headRimId})`}
          strokeWidth="1.35"
        />
        {/* Soft top-left forehead ceramic specular highlight */}
        <ellipse
          cx="41.5"
          cy="33.8"
          rx="9.5"
          ry="2.6"
          transform="rotate(-9 41.5 33.8)"
          fill="#FFFFFF"
          fillOpacity="0.88"
        />
        {/* Curved metallic crown cap hugging top of head dome */}
        <path
          d="M 43.4 29.8 C 45.6 27.5 54.4 27.5 56.6 29.8 L 55.6 32.8 C 53.6 31.6 46.4 31.6 44.4 32.8 Z"
          fill={`url(#${earId})`}
          stroke="#DBEAFE"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <rect x="47.5" y="29.4" width="5" height="1.3" rx="0.65" fill="#67F0FF" filter={`url(#${glowId})`} />
      </g>

      {/* Inset Beveled Obsidian Glass Visor */}
      <path
        d="M 50 35.8 C 63.2 35.8 69.8 39.2 69.8 47.8 C 69.8 56.2 63.2 59.8 50 59.8 C 36.8 59.8 30.2 56.2 30.2 47.8 C 30.2 39.2 36.8 35.8 50 35.8 Z"
        fill={`url(#${bezelId})`}
      />
      <path
        d="M 50 37.3 C 62 37.3 68.2 40.3 68.2 47.8 C 68.2 55.2 62 58.3 50 58.3 C 38 58.3 31.8 55.2 31.8 47.8 C 31.8 40.3 38 37.3 50 37.3 Z"
        fill={`url(#${visorId})`}
      />
      {/* Internal faint cyan bottom bounce glow inside visor */}
      <path
        d="M 50 37.3 C 62 37.3 68.2 40.3 68.2 47.8 C 68.2 55.2 62 58.3 50 58.3 C 38 58.3 31.8 55.2 31.8 47.8 C 31.8 40.3 38 37.3 50 37.3 Z"
        fill={`url(#${visorBounceId})`}
      />
      {/* Diagonal curved upper-left glass reflection streak */}
      <path
        d="M 35.2 43.2 C 36.4 39.8 41.2 38.4 47.6 38.2 C 50.8 38.1 53.5 38.3 55.2 38.7 C 46.8 39.6 39.8 42.2 34.8 46.6 C 34.5 45.4 34.7 44.3 35.2 43.2 Z"
        fill={`url(#${visorSheenId})`}
      />

      {/* Expressive Luminous Cyan Eyes & Smile */}
      {showHappyEyes ? (
        <g filter={`url(#${glowId})`}>
          {/* Happy curved smiling eyes */}
          <path
            d="M 37.5 47.6 Q 41.5 42.4 45.5 47.6"
            stroke="#00E5FF"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 54.5 47.6 Q 58.5 42.4 62.5 47.6"
            stroke="#00E5FF"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          {/* Subtle glowing cyan cheek blushes */}
          <ellipse cx="36" cy="51.2" rx="2.6" ry="1.35" fill="#22D3EE" fillOpacity="0.32" />
          <ellipse cx="64" cy="51.2" rx="2.6" ry="1.35" fill="#22D3EE" fillOpacity="0.32" />
          {/* Wider beaming cyan smile */}
          <path
            d="M 43.8 52.3 Q 50 57.3 56.2 52.3"
            stroke="#00E5FF"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ) : (
        <>
          {animateActive ? (
            <motion.g
              animate={{ scaleY: [1, 1, 0.08, 1, 1] }}
              transition={{
                duration: 4.6,
                repeat: Infinity,
                times: [0, 0.88, 0.92, 0.96, 1],
                ease: "easeInOut",
              }}
              style={{ transformOrigin: "50px 46.4px" }}
            >
              {normalEyes}
            </motion.g>
          ) : (
            normalEyes
          )}
          <path
            d="M 44.5 52.9 Q 50 56.6 55.5 52.9"
            stroke="#00E5FF"
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
            filter={`url(#${glowId})`}
          />
        </>
      )}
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

        {/* Deep midnight-navy & royal-blue orb backdrop */}
        <radialGradient id={bgId} cx="36%" cy="28%" r="76%">
          <stop offset="0%" stopColor="#0D3073" />
          <stop offset="42%" stopColor="#081C48" />
          <stop offset="76%" stopColor="#05102B" />
          <stop offset="100%" stopColor="#020714" />
        </radialGradient>

        {/* Upper-dome crystal gloss reflection */}
        <linearGradient id={domeGlossId} x1="50" y1="4" x2="50" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Subtle deep-blue backlight halo behind robot */}
        <radialGradient id={haloId} cx="50%" cy="48%" r="42%">
          <stop offset="0%" stopColor="#0B57C9" stopOpacity="0.38" />
          <stop offset="62%" stopColor="#0B3D91" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#05102B" stopOpacity="0" />
        </radialGradient>

        {/* 3D pearl-ceramic head shell */}
        <radialGradient id={headId} cx="36%" cy="20%" r="82%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#F4F9FF" />
          <stop offset="82%" stopColor="#CFE4FF" />
          <stop offset="100%" stopColor="#9CC3FF" />
        </radialGradient>

        {/* Top-to-bottom subtle rim stroke */}
        <linearGradient id={headRimId} x1="50" y1="29" x2="50" y2="65.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>

        {/* Beveled metallic visor frame */}
        <linearGradient id={bezelId} x1="50" y1="35.8" x2="50" y2="59.8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BFDBFE" />
          <stop offset="42%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#0F265C" />
        </linearGradient>

        {/* Deep obsidian glass visor */}
        <linearGradient id={visorId} x1="50" y1="37.3" x2="50" y2="58.3" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B1B3E" />
          <stop offset="55%" stopColor="#040C21" />
          <stop offset="100%" stopColor="#020817" />
        </linearGradient>

        {/* Subtle internal cyan bottom bounce glow */}
        <radialGradient id={visorBounceId} cx="50%" cy="95%" r="55%">
          <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#00D9FF" stopOpacity="0" />
        </radialGradient>

        {/* Glass reflection streak */}
        <linearGradient id={visorSheenId} x1="35" y1="38" x2="52" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* 3D pearl-white shoulder bust */}
        <radialGradient id={bodyId} cx="38%" cy="66%" r="55%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#EBF4FF" />
          <stop offset="80%" stopColor="#B5D4FF" />
          <stop offset="100%" stopColor="#8CB8FA" />
        </radialGradient>

        {/* Recessed metallic neck collar */}
        <linearGradient id={neckId} x1="43.5" y1="67" x2="56.5" y2="67" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="50%" stopColor="#475569" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        {/* Royal-blue glossy ear-pod shell */}
        <linearGradient id={earId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2687FF" />
          <stop offset="48%" stopColor="#0B5EDB" />
          <stop offset="100%" stopColor="#06338A" />
        </linearGradient>

        {/* Brushed silver-ice inner mount */}
        <linearGradient id={earMountId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2EEFF" />
          <stop offset="50%" stopColor="#94B4E8" />
          <stop offset="100%" stopColor="#4F74B5" />
        </linearGradient>

        {/* Chest armor plate */}
        <linearGradient id={chestId} x1="50" y1="66.6" x2="50" y2="83" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1770F0" />
          <stop offset="55%" stopColor="#0B4CC0" />
          <stop offset="100%" stopColor="#062B78" />
        </linearGradient>

        {/* Radiant cyan antenna orb */}
        <radialGradient id={orbId} cx="38%" cy="34%" r="64%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="32%" stopColor="#5EF3FF" />
          <stop offset="72%" stopColor="#00C4FF" />
          <stop offset="100%" stopColor="#0088E8" />
        </radialGradient>

        {/* Neon cyan glow filter */}
        <filter id={glowId} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="1.9" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Soft ambient aura blur */}
        <filter id={softGlowId} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>

        {/* Soft blue drop shadow */}
        <filter id={softShadowId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#03123A" floodOpacity="0.52" />
        </filter>
      </defs>

      {/* Deep navy crystal orb backdrop (shrinks smoothly while robot pops out) */}
      {allowPopOut && animateActive ? (
        <motion.g
          animate={poppedOut ? { scale: 0.76, y: 8 } : { scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 230, damping: 18 }}
          style={{ transformOrigin: "50px 58px" }}
        >
          <g clipPath={`url(#${clipId})`}>
            <circle cx="50" cy="50" r="50" fill={`url(#${bgId})`} />
            <circle cx="50" cy="50" r="46" fill={`url(#${haloId})`} />
            {/* Upper-dome crystal gloss reflection */}
            <ellipse cx="50" cy="21" rx="34" ry="17" fill={`url(#${domeGlossId})`} />

            {/* Ambient cyan micro-dots */}
            <circle cx="20" cy="26" r="1.2" fill="#60A5FA" fillOpacity="0.5" />
            <circle cx="80" cy="29" r="1" fill="#38BDF8" fillOpacity="0.45" />
            <circle cx="78" cy="76" r="1.15" fill="#60A5FA" fillOpacity="0.45" />

            {/* Inner Tech HUD Ring */}
            <path
              d="M 11.2 69.6 A 43.5 43.5 0 0 0 50 93.5"
              stroke="#93C5FD"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeOpacity="0.3"
            />
            <path
              d="M 50 93.5 A 43.5 43.5 0 0 0 93.2 54.8"
              stroke="#22E5FF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeOpacity="0.82"
              filter={`url(#${glowId})`}
            />
            {/* Glowing cyan comet dot at tip of HUD arc */}
            <circle cx="93.2" cy="54.8" r="2.2" fill="#ECFEFF" filter={`url(#${glowId})`} />
          </g>

          {/* Crisp inner border ring so orb reads cleanly even when robot pops out */}
          <circle
            cx="50"
            cy="50"
            r="49"
            stroke={poppedOut ? "#38BDF8" : "#FFFFFF"}
            strokeWidth={poppedOut ? "3" : "2.5"}
            strokeOpacity={poppedOut ? "0.95" : "0.92"}
          />
        </motion.g>
      ) : (
        <g>
          <g clipPath={`url(#${clipId})`}>
            <circle cx="50" cy="50" r="50" fill={`url(#${bgId})`} />
            <circle cx="50" cy="50" r="46" fill={`url(#${haloId})`} />
            {/* Upper-dome crystal gloss reflection */}
            <ellipse cx="50" cy="21" rx="34" ry="17" fill={`url(#${domeGlossId})`} />

            {/* Ambient cyan micro-dots */}
            <circle cx="20" cy="26" r="1.2" fill="#60A5FA" fillOpacity="0.5" />
            <circle cx="80" cy="29" r="1" fill="#38BDF8" fillOpacity="0.45" />
            <circle cx="78" cy="76" r="1.15" fill="#60A5FA" fillOpacity="0.45" />

            {/* Inner Tech HUD Ring */}
            <path
              d="M 11.2 69.6 A 43.5 43.5 0 0 0 50 93.5"
              stroke="#93C5FD"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeOpacity="0.3"
            />
            <path
              d="M 50 93.5 A 43.5 43.5 0 0 0 93.2 54.8"
              stroke="#22E5FF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeOpacity="0.82"
              filter={`url(#${glowId})`}
            />
            {/* Glowing cyan comet dot at tip of HUD arc */}
            <circle cx="93.2" cy="54.8" r="2.2" fill="#ECFEFF" filter={`url(#${glowId})`} />
          </g>

          {/* Crisp inner border ring */}
          <circle cx="50" cy="50" r="49" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.92" />
        </g>
      )}

      {/* 3D Sculpted Robot Bust */}
      {animateActive ? (
        <motion.g
          animate={
            allowPopOut && poppedOut
              ? { rotate: 4, y: -32, scale: 1.0 }
              : hovered
                ? { rotate: 3, y: -4, scale: 0.88 }
                : { rotate: 0, y: 0, scale: 0.82 }
          }
          transition={{ type: "spring", stiffness: 220, damping: 16 }}
          style={{ transformOrigin: "50px 52px" }}
        >
          {bustContent}
        </motion.g>
      ) : (
        <g transform="translate(50 52) scale(0.82) translate(-50 -52)">{bustContent}</g>
      )}
    </svg>
  );
}

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  links?: ChatLink[];
  suggestions?: string[];
};

const WELCOME_MESSAGE: Message = {
  id: "welcome",
  role: "assistant",
  text: "Hi! Welcome to Oxiford Technologies.\nAsk me anything about our services, projects, industries, tech stack, process, or how to get a quote.",
  links: [
    { label: "Services", href: "/services" },
    { label: "Projects", href: "/projects" },
    { label: "Contact", href: "/contact" },
  ],
  suggestions: [
    "Our services",
    "Featured projects",
    "Industry solutions",
    "Tech stack & process",
    "Get a quote",
  ],
};

function MessageText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed">
      {lines.map((raw, i) => {
        const line = raw.trim();
        if (!line) return null;
        if (line.startsWith("- ")) {
          return (
            <div key={i} className="flex items-start gap-2">
              <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full bg-blue" />
              <span>{line.slice(2)}</span>
            </div>
          );
        }
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

export function OxifordChatbot() {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [showPeek, setShowPeek] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [context, setContext] = useState<ChatContext>({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Occasionally pop Oxiford Buddy out of the orb with a friendly wave and "Ask Oxiford Buddy" pill.
  useEffect(() => {
    if (open || hasOpened) {
      setShowPeek(false);
      return;
    }

    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    const triggerPeek = () => {
      setShowPeek(true);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setShowPeek(false), 4000);
    };

    const initialTimer = setTimeout(triggerPeek, 4000);
    const interval = setInterval(triggerPeek, 18000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [open, hasOpened]);

  useEffect(() => {
    if (open) {
      setHasOpened(true);
      setShowPeek(false);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, loading, open, reduceMotion]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function sendMessage(raw: string) {
    const text = raw.trim();
    if (!text || loading) return;

    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", text };
    const nextHistory = [...messages, userMsg].slice(-12).map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: nextHistory, context }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        data?: { reply: string; links?: ChatLink[]; suggestions?: string[]; context?: ChatContext };
      };

      if (res.ok && json.ok && json.data) {
        if (json.data.context) setContext(json.data.context);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: json.data!.reply,
            links: json.data!.links,
            suggestions: json.data!.suggestions,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            text: json.error || "Sorry, I couldn't answer right now. You can reach us directly via the Contact page.",
            links: [{ label: "Contact us", href: "/contact" }],
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Network error — please try again, or visit our Contact page.",
          links: [{ label: "Contact us", href: "/contact" }],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function resetChat() {
    setMessages([WELCOME_MESSAGE]);
    setContext({});
    setInput("");
  }

  const pillVisible = !open && (showPeek || hovered);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Animated Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Oxiford Buddy chat assistant"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[548px] max-h-[calc(100svh-6.5rem)] w-[calc(100vw-2.5rem)] origin-bottom-right flex-col overflow-hidden rounded-[24px] border border-navy/15 bg-white shadow-[0_28px_70px_-12px_rgba(4,11,29,0.42),0_0_0_1px_rgba(11,31,74,0.06)] sm:w-[392px]"
          >
            {/* Executive Midnight Header */}
            <header className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#040B1D] via-[#07132B] to-[#0B1F4A] px-4 py-3.5 text-white">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-12 -top-12 size-36 rounded-full bg-blue/25 blur-2xl"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -left-8 bottom-0 size-28 rounded-full bg-navy/60 blur-2xl"
              />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex size-10.5 shrink-0 items-center justify-center">
                    <div className="size-10.5 overflow-hidden rounded-full shadow-[0_4px_14px_rgba(2,8,23,0.45)] ring-2 ring-white/80">
                      <BotAvatar
                        className="size-full"
                        interactive
                        reduceMotion={Boolean(reduceMotion)}
                      />
                    </div>
                    <span
                      aria-hidden
                      className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[#061129] bg-[#29D997]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-display text-[15px] font-semibold leading-tight tracking-tight">Oxiford Buddy</h2>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                        AI
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-softwhite/70">
                      <span aria-hidden className="size-1.5 rounded-full bg-[#29D997]" />
                      Online · Ready to help
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={resetChat}
                    aria-label="Restart conversation"
                    title="Restart chat"
                    className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/80 transition hover:border-white/25 hover:bg-white/15 hover:text-white"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close chat"
                    className="flex size-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/80 transition hover:border-white/25 hover:bg-white/15 hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>
            </header>

            {/* Messages */}
            <div className="flex-1 space-y-3.5 overflow-y-auto bg-[#F4F7FC] px-4 py-4">
              {messages.map((msg, idx) => {
                const isLast = idx === messages.length - 1;
                if (msg.role === "user") {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-br from-[#0B1F4A] to-[#0B57C9] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white shadow-[0_6px_16px_rgba(11,31,74,0.2)]">
                        {msg.text}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex flex-col items-start gap-2">
                    <div className="flex max-w-[94%] items-end gap-2">
                      <span className="mb-0.5 flex size-7 shrink-0 overflow-hidden rounded-full shadow-xs ring-1 ring-navy/20">
                        <BotAvatar className="size-full" />
                      </span>
                      <div className="rounded-2xl rounded-bl-sm border border-navy/[0.08] bg-white px-3.5 py-2.5 text-charcoal shadow-[0_2px_10px_rgba(11,31,74,0.06)]">
                        <MessageText text={msg.text} />
                        {msg.links && msg.links.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-mist/90 pt-2.5">
                            {msg.links.map((link) => {
                              const external = /^https?:\/\//i.test(link.href);
                              const linkClass =
                                "inline-flex items-center gap-1 rounded-full border border-blue/20 bg-blue/[0.06] px-2.5 py-1 text-[11px] font-semibold text-navy transition hover:border-blue hover:bg-blue hover:text-white";
                              if (external) {
                                return (
                                  <a
                                    key={link.href + link.label}
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={linkClass}
                                  >
                                    {link.label} <ArrowUpRight className="size-3" aria-hidden />
                                  </a>
                                );
                              }
                              return (
                                <Link
                                  key={link.href + link.label}
                                  href={link.href}
                                  onClick={() => {
                                    if (window.innerWidth < 640) setOpen(false);
                                  }}
                                  className={linkClass}
                                >
                                  {link.label} <ArrowUpRight className="size-3" aria-hidden />
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {isLast && !loading && msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pl-9">
                        {msg.suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => void sendMessage(suggestion)}
                            className="rounded-full border border-navy/12 bg-white px-3 py-1 text-[11.5px] font-medium text-navy shadow-2xs transition hover:-translate-y-0.5 hover:border-[#0B1F4A] hover:bg-[#0B1F4A] hover:text-white"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-end gap-2">
                  <span className="mb-0.5 flex size-7 shrink-0 overflow-hidden rounded-full shadow-xs ring-1 ring-navy/20">
                    <BotAvatar className="size-full" />
                  </span>
                  <div className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm border border-navy/[0.08] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(11,31,74,0.06)]">
                    <span className="size-1.5 animate-bounce rounded-full bg-[#0B1F4A] [animation-delay:-0.2s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-[#0B57C9] [animation-delay:-0.1s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-[#3B82F6]" />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Replies + Input Bar */}
            <div className="border-t border-navy/10 bg-white px-3.5 pb-2.5 pt-2.5">
              <div
                aria-label="Quick replies"
                className="mb-2.5 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {QUICK_REPLIES.map((label) => (
                  <button
                    key={label}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendMessage(label)}
                    className="shrink-0 rounded-full border border-navy/10 bg-[#F4F7FC] px-2.5 py-1 text-[11px] font-medium text-navy/85 transition hover:border-blue/45 hover:bg-blue/10 hover:text-blue disabled:opacity-50"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 rounded-full border border-navy/12 bg-[#F4F7FC] p-1 pl-4 transition focus-within:border-blue focus-within:bg-white focus-within:ring-2 focus-within:ring-blue/15"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={600}
                  disabled={loading}
                  placeholder="Ask about services, projects, quotes…"
                  className="min-h-9 flex-1 bg-transparent text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0B1F4A] to-[#0B57C9] text-white shadow-[0_4px_12px_rgba(11,31,74,0.28)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="size-4" />
                </button>
              </form>
              <p className="mt-2 text-center text-[10px] font-medium tracking-wide text-charcoal/40">
                Powered by Oxiford Technologies
              </p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Launcher Row */}
      <div
        className="flex items-center gap-2.5"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <AnimatePresence>
          {pillVisible && (
            <motion.button
              type="button"
              onClick={() => setOpen(true)}
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: 10, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 8, scale: 0.95 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="hidden items-center gap-2 rounded-full border border-white/15 bg-[#040B1D]/95 px-4 py-2 text-xs font-semibold tracking-tight text-white shadow-[0_12px_28px_rgba(2,8,23,0.4)] backdrop-blur-md transition hover:border-blue/60 sm:inline-flex"
            >
              <span aria-hidden className="relative flex size-2">
                {!reduceMotion && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#29D997] opacity-75" />
                )}
                <span className="relative inline-flex size-2 rounded-full bg-[#29D997]" />
              </span>
              <span>Ask Oxiford Buddy</span>
              <ArrowUpRight className="size-3.5 text-[#93C5FD]" aria-hidden />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Deep Midnight Navy Sculpted AI Robot Orb Launcher */}
        <div className="group relative">
          {!open && (
            <span
              aria-hidden
              className={`pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-tr from-midnight/60 via-blue/30 to-transparent opacity-80 blur-md transition duration-300 group-hover:opacity-100 ${
                showPeek ? "translate-y-1.5 scale-75" : ""
              }`}
            />
          )}
          <motion.button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Close Oxiford Buddy" : "Open Oxiford Buddy"}
            animate={!open && !reduceMotion ? { y: [0, -3.5, 0] } : { y: 0 }}
            transition={
              !open && !reduceMotion
                ? { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.2 }
            }
            className={
              open
                ? "relative flex size-[56px] items-center justify-center rounded-full bg-gradient-to-br from-midnight to-navy text-white shadow-[0_14px_34px_rgba(2,8,23,0.5)] ring-[2.5px] ring-white/90 transition duration-200 hover:scale-105 hover:ring-blue/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
                : "relative flex size-[56px] items-center justify-center rounded-full bg-transparent text-white transition duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
            }
          >
            {open ? (
              <X className="size-5" />
            ) : (
              <span className="block size-full overflow-visible rounded-full">
                <BotAvatar
                  className="size-full overflow-visible drop-shadow-[0_10px_22px_rgba(2,8,23,0.55)] transition-transform duration-300 group-hover:scale-105"
                  interactive
                  allowPopOut
                  hovered={hovered}
                  poppedOut={showPeek && !open}
                  reduceMotion={Boolean(reduceMotion)}
                />
              </span>
            )}
            {!open && (
              <span
                aria-hidden
                className={`pointer-events-none absolute -right-0.5 -top-0.5 flex size-3.5 items-center justify-center transition-transform duration-300 ${
                  showPeek ? "translate-x-[-4px] translate-y-[6px] scale-90" : ""
                }`}
              >
                {!reduceMotion && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#29D997] opacity-65" />
                )}
                <span className="relative inline-flex size-3.5 rounded-full border-2 border-white bg-[#29D997]" />
              </span>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

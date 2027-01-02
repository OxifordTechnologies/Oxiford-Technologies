"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import {
  getFestivalTheme,
  type FestivalMotif,
  type FestivalThemeConfig,
  type FestivalThemeDefinition,
} from "@/lib/festivals/themes";

type ParticleSlot = {
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  opacity: number;
};

// Fixed deterministic layout table — avoids Math.random() hydration mismatches & keeps GPU cost tiny.
const PARTICLE_SLOTS: ParticleSlot[] = [
  { left: 4, top: 12, size: 15, duration: 15, delay: -2, sway: 26, opacity: 0.72 },
  { left: 11, top: 28, size: 11, duration: 18, delay: -9, sway: -22, opacity: 0.58 },
  { left: 19, top: 16, size: 14, duration: 14, delay: -5, sway: 20, opacity: 0.7 },
  { left: 28, top: 34, size: 12, duration: 19, delay: -12, sway: -28, opacity: 0.56 },
  { left: 37, top: 10, size: 13, duration: 16, delay: -3, sway: 18, opacity: 0.64 },
  { left: 46, top: 22, size: 11, duration: 17, delay: -11, sway: -16, opacity: 0.55 },
  { left: 55, top: 14, size: 15, duration: 15, delay: -7, sway: 24, opacity: 0.68 },
  { left: 64, top: 30, size: 12, duration: 20, delay: -1, sway: -26, opacity: 0.58 },
  { left: 74, top: 18, size: 14, duration: 16, delay: -8, sway: 22, opacity: 0.66 },
  { left: 86, top: 24, size: 13, duration: 18, delay: -4, sway: -20, opacity: 0.65 },
  { left: 93, top: 12, size: 11, duration: 14, delay: -10, sway: -18, opacity: 0.58 },
  { left: 8, top: 48, size: 12, duration: 17, delay: -6, sway: 30, opacity: 0.6 },
  { left: 23, top: 58, size: 13, duration: 15, delay: -13, sway: -24, opacity: 0.58 },
  { left: 41, top: 44, size: 11, duration: 19, delay: -3, sway: 20, opacity: 0.52 },
  { left: 69, top: 52, size: 14, duration: 16, delay: -9, sway: -22, opacity: 0.62 },
  { left: 89, top: 46, size: 12, duration: 18, delay: -5, sway: 16, opacity: 0.56 },
];

const PREVIEW_TWINKLE_SLOTS = PARTICLE_SLOTS.map((slot, i) => ({
  ...slot,
  top: 8 + (i % 4) * 20,
}));

export function FestivalMotifGlyph({
  motif,
  color,
  secondary,
  size = 16,
  className = "",
}: {
  motif: FestivalMotif;
  color: string;
  secondary?: string;
  size?: number;
  className?: string;
}) {
  const accent = secondary || color;
  switch (motif) {
    case "petals":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 2C15.8 5.2 17.5 9.8 17.5 14C17.5 18.2 15.1 21 12 22C8.9 21 6.5 18.2 6.5 14C6.5 9.8 8.2 5.2 12 2Z" fill={color} fillOpacity="0.92" />
          <path d="M12 6C12.8 9.2 12.8 15 12 19" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "snow":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 2V22M2 12H22M4.9 4.9L19.1 19.1M19.1 4.9L4.9 19.1" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
        </svg>
      );
    case "diya":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 2.5C15 6.8 16.2 9.4 16.2 11.7C16.2 14.3 14.3 16 12 16C9.7 16 7.8 14.3 7.8 11.7C7.8 9.4 9 6.8 12 2.5Z" fill={color} />
          <path d="M12 7C13.3 9 13.8 10.5 13.8 11.7C13.8 12.9 13 13.8 12 13.8C11 13.8 10.2 12.9 10.2 11.7C10.2 10.5 10.7 9 12 7Z" fill="#FFFBEB" />
          <path d="M4.5 16.5H19.5C19 19.6 15.8 21.5 12 21.5C8.2 21.5 5 19.6 4.5 16.5Z" fill={accent} fillOpacity="0.85" />
        </svg>
      );
    case "tricolour":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="5" width="16" height="4.5" rx="2" fill="#FF9933" />
          <rect x="4" y="9.75" width="16" height="4.5" rx="1" fill="#F8FAFC" />
          <circle cx="12" cy="12" r="1.5" fill="#1D4ED8" />
          <rect x="4" y="14.5" width="16" height="4.5" rx="2" fill="#138808" />
        </svg>
      );
    case "stars":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 2L14.4 9.2L22 12L14.4 14.8L12 22L9.6 14.8L2 12L9.6 9.2L12 2Z" fill={color} />
        </svg>
      );
    case "confetti":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="7" width="12" height="10" rx="2.5" transform="rotate(-18 12 12)" fill={color} />
        </svg>
      );
    case "leaves":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M20 4C11.5 4.5 5 9.5 4 20C14.5 19 19.5 12.5 20 4Z" fill={color} fillOpacity="0.92" />
          <path d="M6.5 17.5C10 13.5 14 10 18 6" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "kites":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 2L20 10L12 18L4 10L12 2Z" fill={color} />
          <path d="M12 18L10.2 22H13.8L12 18Z" fill={accent} />
          <path d="M12 2V18M4 10H20" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
        </svg>
      );
    case "hearts":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 21C12 21 4 15.8 4 9.6C4 6.6 6.3 4.5 8.9 4.5C10.5 4.5 11.4 5.4 12 6.5C12.6 5.4 13.5 4.5 15.1 4.5C17.7 4.5 20 6.6 20 9.6C20 15.8 12 21 12 21Z" fill={color} />
        </svg>
      );
  }
}

function FestivalCornerDecor({
  theme,
  preview,
}: {
  theme: FestivalThemeDefinition;
  preview: boolean;
}) {
  const { accent, secondary } = theme.palette;
  const topClass = preview ? "top-10" : "top-16 sm:top-20";
  const cornerSize = preview ? "size-20" : "size-28 sm:size-40 lg:size-48";

  if (theme.decorStyle === "pookkalam") {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${topClass} flex justify-between`}>
        <svg
          viewBox="0 0 180 180"
          fill="none"
          className={`${cornerSize} opacity-28 sm:opacity-38`}
        >
          <circle cx="0" cy="0" r="145" stroke={secondary} strokeWidth="2.5" strokeDasharray="10 7" />
          <circle cx="0" cy="0" r="122" stroke={accent} strokeWidth="6" />
          <circle cx="0" cy="0" r="96" stroke={secondary} strokeWidth="3.5" strokeDasharray="16 8" />
          <circle cx="0" cy="0" r="70" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="2" />
          <circle cx="0" cy="0" r="46" fill={secondary} fillOpacity="0.22" />
          {[0, 18, 36, 54, 72, 90].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = Math.cos(rad) * 109;
            const cy = Math.sin(rad) * 109;
            return (
              <circle
                key={deg}
                cx={cx}
                cy={cy}
                r="7.5"
                fill={deg % 36 === 0 ? secondary : accent}
                fillOpacity="0.72"
              />
            );
          })}
        </svg>
        <svg
          viewBox="0 0 180 180"
          fill="none"
          className={`${cornerSize} -scale-x-100 opacity-28 sm:opacity-38`}
        >
          <circle cx="0" cy="0" r="145" stroke={secondary} strokeWidth="2.5" strokeDasharray="10 7" />
          <circle cx="0" cy="0" r="122" stroke={accent} strokeWidth="6" />
          <circle cx="0" cy="0" r="96" stroke={secondary} strokeWidth="3.5" strokeDasharray="16 8" />
          <circle cx="0" cy="0" r="70" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="2" />
          <circle cx="0" cy="0" r="46" fill={secondary} fillOpacity="0.22" />
          {[0, 18, 36, 54, 72, 90].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = Math.cos(rad) * 109;
            const cy = Math.sin(rad) * 109;
            return (
              <circle
                key={deg}
                cx={cx}
                cy={cy}
                r="7.5"
                fill={deg % 36 === 0 ? secondary : accent}
                fillOpacity="0.72"
              />
            );
          })}
        </svg>
      </div>
    );
  }

  if (theme.decorStyle === "christmas") {
    const bulbs = ["#FDE047", "#EF4444", "#22C55E", "#F59E0B", "#38BDF8"];
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${topClass}`}>
        <svg
          viewBox="0 0 1200 72"
          fill="none"
          preserveAspectRatio="none"
          className={`w-full ${preview ? "h-8" : "h-11 sm:h-14"} opacity-75`}
        >
          <path
            d="M0 6 Q150 48 300 10 Q450 52 600 12 Q750 52 900 10 Q1050 48 1200 6"
            stroke="#166534"
            strokeWidth="2.4"
          />
          {[
            [60, 22], [120, 32], [180, 32], [240, 21],
            [360, 26], [420, 35], [480, 35], [540, 25],
            [660, 25], [720, 35], [780, 35], [840, 26],
            [960, 21], [1020, 32], [1080, 32], [1140, 22],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y! + 5} r="8" fill={bulbs[i % bulbs.length]} fillOpacity="0.22" />
              <circle cx={x} cy={y! + 5} r="3.6" fill={bulbs[i % bulbs.length]} />
            </g>
          ))}
        </svg>
        {/* Subtle corner pine & holly sprigs */}
        <svg viewBox="0 0 120 120" fill="none" className={`absolute left-0 top-0 ${preview ? "size-12" : "size-16 sm:size-24"} opacity-55`}>
          <path d="M0 0 C22 18 42 18 68 8 C46 32 32 48 12 68 C18 42 16 22 0 0Z" fill="#166534" fillOpacity="0.65" />
          <circle cx="24" cy="24" r="5" fill="#DC2626" />
          <circle cx="34" cy="21" r="4.2" fill="#B91C1C" />
          <circle cx="26" cy="34" r="4.2" fill="#EF4444" />
        </svg>
        <svg viewBox="0 0 120 120" fill="none" className={`absolute right-0 top-0 ${preview ? "size-12" : "size-16 sm:size-24"} -scale-x-100 opacity-55`}>
          <path d="M0 0 C22 18 42 18 68 8 C46 32 32 48 12 68 C18 42 16 22 0 0Z" fill="#166534" fillOpacity="0.65" />
          <circle cx="24" cy="24" r="5" fill="#DC2626" />
          <circle cx="34" cy="21" r="4.2" fill="#B91C1C" />
          <circle cx="26" cy="34" r="4.2" fill="#EF4444" />
        </svg>
      </div>
    );
  }

  if (theme.decorStyle === "lanterns") {
    const isEid = theme.id === "eid";
    const renderLantern = (key: string, xClass: string, length: number, delay: string) => (
      <div
        key={key}
        className={`festival-sway pointer-events-none absolute top-0 ${xClass}`}
        style={{ animationDelay: delay }}
      >
        <svg
          width={preview ? 34 : 52}
          height={preview ? 64 : 112}
          viewBox="0 0 56 120"
          fill="none"
          className="opacity-70 sm:opacity-80"
        >
          <line x1="28" y1="0" x2="28" y2={length} stroke={accent} strokeWidth="1.5" strokeOpacity="0.8" />
          <path
            d={`M20 ${length} H36 L40 ${length + 8} H16 L20 ${length}Z`}
            fill={accent}
          />
          <path
            d={`M16 ${length + 8} Q28 ${length + 46} 40 ${length + 8} L34 ${length + 42} H22 L16 ${length + 8}Z`}
            fill={secondary}
            fillOpacity="0.28"
            stroke={accent}
            strokeWidth="1.6"
          />
          <ellipse cx="28" cy={length + 24} rx="10" ry="12" fill={accent} fillOpacity="0.35" />
          <circle cx="28" cy={length + 24} r="4.5" fill="#FFFBEB" />
          <path d={`M22 ${length + 42} L28 ${length + 52} L34 ${length + 42}`} fill={accent} />
        </svg>
      </div>
    );

    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${topClass}`}>
        {renderLantern("l1", "left-3 sm:left-8", 22, "0s")}
        {renderLantern("l2", "hidden sm:block sm:left-24", 44, "-1.8s")}
        {renderLantern("r1", "right-3 sm:right-8", 26, "-0.9s")}
        {renderLantern("r2", "hidden sm:block sm:right-24", 46, "-2.6s")}
        {isEid && (
          <svg
            viewBox="0 0 80 80"
            fill="none"
            className={`absolute left-1/2 top-2 -translate-x-1/2 ${preview ? "size-8" : "size-12"} opacity-35`}
          >
            <path
              d="M48 14 A24 24 0 1 0 64 54 A19 19 0 1 1 48 14Z"
              fill={accent}
            />
            <path d="M56 20 L58 26 L64 28 L58 30 L56 36 L54 30 L48 28 L54 26Z" fill={accent} />
          </svg>
        )}
      </div>
    );
  }

  if (theme.decorStyle === "tricolour") {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${topClass} flex justify-between`}>
        <svg viewBox="0 0 180 180" fill="none" className={`${cornerSize} opacity-50`}>
          <path d="M0 0 L150 0 L0 150 Z" fill="#FF9933" fillOpacity="0.18" />
          <path d="M0 0 L118 0 L0 118 Z" fill="#FFFFFF" fillOpacity="0.35" />
          <path d="M0 0 L84 0 L0 84 Z" fill="#138808" fillOpacity="0.18" />
          <path d="M0 150 L150 0" stroke="#FF9933" strokeWidth="3" strokeOpacity="0.65" />
          <path d="M0 84 L84 0" stroke="#138808" strokeWidth="3" strokeOpacity="0.65" />
        </svg>
        <svg viewBox="0 0 180 180" fill="none" className={`${cornerSize} -scale-x-100 opacity-50`}>
          <path d="M0 0 L150 0 L0 150 Z" fill="#FF9933" fillOpacity="0.18" />
          <path d="M0 0 L118 0 L0 118 Z" fill="#FFFFFF" fillOpacity="0.35" />
          <path d="M0 0 L84 0 L0 84 Z" fill="#138808" fillOpacity="0.18" />
          <path d="M0 150 L150 0" stroke="#FF9933" strokeWidth="3" strokeOpacity="0.65" />
          <path d="M0 84 L84 0" stroke="#138808" strokeWidth="3" strokeOpacity="0.65" />
        </svg>
      </div>
    );
  }

  if (theme.decorStyle === "fireworks") {
    const burst = (color: string, key: string, cls: string) => (
      <svg key={key} viewBox="0 0 100 100" fill="none" className={`absolute ${cls} festival-particle-twinkle`} style={{ "--fx-duration": "4.2s", "--fx-delay": key === "f1" ? "0s" : "-1.6s", "--fx-opacity": "0.6" } as CSSProperties}>
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x1 = 50 + Math.cos(angle) * 14;
          const y1 = 50 + Math.sin(angle) * 14;
          const x2 = 50 + Math.cos(angle) * (i % 2 === 0 ? 44 : 30);
          const y2 = 50 + Math.sin(angle) * (i % 2 === 0 ? 44 : 30);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={i % 2 === 0 ? "2" : "1.4"} strokeLinecap="round" />;
        })}
        <circle cx="50" cy="50" r="3" fill="#FFFBEB" />
      </svg>
    );
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${topClass}`}>
        {burst(accent, "f1", preview ? "left-4 top-2 size-12" : "left-6 top-3 size-24 sm:size-32")}
        {burst(secondary, "f2", preview ? "right-5 top-4 size-10" : "right-8 top-4 size-20 sm:size-28")}
      </div>
    );
  }

  if (theme.decorStyle === "holi") {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${topClass} flex justify-between overflow-hidden`}>
        <div className={`${preview ? "-ml-8 -mt-6 size-28" : "-ml-16 -mt-10 size-52 sm:size-72"} rounded-full blur-3xl opacity-30`} style={{ background: "radial-gradient(circle, #EC4899 0%, #A855F7 55%, transparent 75%)" }} />
        <div className={`${preview ? "-mr-8 -mt-6 size-28" : "-mr-16 -mt-10 size-52 sm:size-72"} rounded-full blur-3xl opacity-30`} style={{ background: "radial-gradient(circle, #06B6D4 0%, #FACC15 55%, transparent 75%)" }} />
      </div>
    );
  }

  // "nature" — refined palm/botanical corner silhouettes
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${topClass} flex justify-between`}>
      <svg viewBox="0 0 160 160" fill="none" className={`${preview ? "size-16" : "size-24 sm:size-36"} opacity-28 sm:opacity-35`}>
        <path d="M0 0 C32 8 64 26 88 54 C54 44 26 30 0 0Z" fill={accent} />
        <path d="M0 0 C8 38 22 70 46 98 C34 62 20 30 0 0Z" fill={secondary} />
        <path d="M0 16 C28 32 52 54 68 82 C38 66 16 44 0 16Z" fill={accent} fillOpacity="0.65" />
      </svg>
      <svg viewBox="0 0 160 160" fill="none" className={`${preview ? "size-16" : "size-24 sm:size-36"} -scale-x-100 opacity-28 sm:opacity-35`}>
        <path d="M0 0 C32 8 64 26 88 54 C54 44 26 30 0 0Z" fill={accent} />
        <path d="M0 0 C8 38 22 70 46 98 C34 62 20 30 0 0Z" fill={secondary} />
        <path d="M0 16 C28 32 52 54 68 82 C38 66 16 44 0 16Z" fill={accent} fillOpacity="0.65" />
      </svg>
    </div>
  );
}

export function FestivalThemeLayer({
  config,
  preview = false,
}: {
  config: FestivalThemeConfig;
  preview?: boolean;
}) {
  const theme = getFestivalTheme(config.activeTheme);
  const [dismissed, setDismissed] = useState(false);
  const [perfProfile, setPerfProfile] = useState<"standard" | "low" | "save-data">("standard");

  useEffect(() => {
    if (preview) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) {
      setPerfProfile("save-data");
    } else if (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4) {
      setPerfProfile("low");
    }
  }, [preview]);

  useEffect(() => {
    if (preview || !theme) {
      setDismissed(false);
      return;
    }
    try {
      setDismissed(window.sessionStorage.getItem(`oxiford-festival-dismissed-${theme.id}`) === "1");
    } catch {
      setDismissed(false);
    }
  }, [preview, theme]);

  if (!theme) return null;

  const greeting = config.customGreeting.trim() || theme.defaultGreeting;
  const baseParticleCount = config.intensity === "festive" ? (preview ? 12 : 16) : preview ? 7 : 10;
  const particleCount = preview
    ? baseParticleCount
    : perfProfile === "save-data"
      ? 0
      : perfProfile === "low"
        ? Math.min(5, baseParticleCount)
        : baseParticleCount;
  const slots = (theme.direction === "twinkle" ? PREVIEW_TWINKLE_SLOTS : PARTICLE_SLOTS).slice(0, particleCount);
  const animClass =
    theme.direction === "rise"
      ? "festival-particle-rise"
      : theme.direction === "twinkle"
        ? "festival-particle-twinkle"
        : "festival-particle-fall";

  function handleDismiss() {
    setDismissed(true);
    if (!preview && theme) {
      try {
        window.sessionStorage.setItem(`oxiford-festival-dismissed-${theme.id}`, "1");
      } catch {
        // Ignore storage errors (private mode / restricted cookies)
      }
    }
  }

  const lightColors = ["#FDE047", "#FB7185", "#34D399", "#60A5FA", "#F59E0B"];

  return (
    <>
      {config.showBanner && (preview || !dismissed) && (
        <div
          role="region"
          aria-label={`${theme.name} greeting banner`}
          style={{
            background: theme.palette.bannerBg,
            color: theme.palette.bannerText,
          }}
          className="relative z-[55] w-full overflow-hidden border-b border-white/10"
        >
          {/* Tricolour top stripe */}
          {theme.accentStripe === "tricolour" && (
            <span
              aria-hidden="true"
              className="block h-[3px] w-full"
              style={{
                background:
                  "linear-gradient(90deg, #FF9933 0%, #FF9933 33.3%, #FFFFFF 33.3%, #FFFFFF 66.6%, #138808 66.6%, #138808 100%)",
              }}
            />
          )}

          {/* Ribbon content */}
          <div className="mx-auto flex max-w-[1840px] items-center justify-center gap-2.5 px-10 py-2 text-center text-[12px] font-medium leading-snug sm:text-[13px]">
            <FestivalMotifGlyph
              motif={theme.motif}
              color={theme.palette.accent}
              secondary={theme.palette.secondary}
              size={15}
              className="shrink-0"
            />
            <span className="truncate sm:whitespace-normal">{greeting}</span>
            <FestivalMotifGlyph
              motif={theme.motif}
              color={theme.palette.secondary}
              secondary={theme.palette.accent}
              size={14}
              className="hidden shrink-0 sm:block"
            />
          </div>

          {/* Kasavu / gold bottom edge */}
          {(theme.accentStripe === "kasavu" || theme.accentStripe === "gold") && (
            <span
              aria-hidden="true"
              className="block h-[2px] w-full"
              style={{
                background:
                  theme.accentStripe === "kasavu"
                    ? "repeating-linear-gradient(90deg, #FACC15 0px, #FACC15 14px, #FEF3C7 14px, #FEF3C7 20px)"
                    : `linear-gradient(90deg, transparent 0%, ${theme.palette.accent} 50%, transparent 100%)`,
              }}
            />
          )}

          {/* Warm fairy lights bottom edge */}
          {theme.accentStripe === "lights" && (
            <div aria-hidden="true" className="pointer-events-none flex items-center justify-around pb-1">
              {Array.from({ length: preview ? 10 : 18 }).map((_, i) => {
                const c = lightColors[i % lightColors.length]!;
                return (
                  <span
                    key={i}
                    className="size-1.5 rounded-full"
                    style={{
                      backgroundColor: c,
                      boxShadow: `0 0 6px ${c}`,
                      opacity: i % 2 === 0 ? 0.92 : 0.65,
                    }}
                  />
                );
              })}
            </div>
          )}

          {!preview && (
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss festival banner"
              className="absolute right-2.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {config.showEffects && (
        <div
          aria-hidden="true"
          className={
            preview
              ? "pointer-events-none absolute inset-0 z-20 overflow-hidden"
              : "pointer-events-none fixed inset-0 z-40 overflow-hidden"
          }
        >
          {/* Soft top-edge ambient festive tint */}
          <div
            className="absolute inset-x-0 top-0 h-32"
            style={{ background: theme.palette.aura }}
          />

          {/* Signature festival corner / garland artwork */}
          <FestivalCornerDecor theme={theme} preview={preview} />

          {/* Pure-CSS GPU-composited particles */}
          {slots.map((slot, idx) => {
            const color = theme.palette.particles[idx % theme.palette.particles.length]!;
            const secondary = theme.palette.particles[(idx + 1) % theme.palette.particles.length]!;
            const style = {
              left: `${slot.left}%`,
              top: theme.direction === "twinkle" ? `${slot.top}%` : "0%",
              "--fx-duration": `${theme.direction === "twinkle" ? (slot.duration / 3.4).toFixed(1) : slot.duration}s`,
              "--fx-delay": `${slot.delay}s`,
              "--fx-sway": `${slot.sway}px`,
              "--fx-opacity": `${preview ? Math.min(0.85, slot.opacity + 0.08) : slot.opacity}`,
            } as CSSProperties;

            return (
              <span key={idx} className={`absolute ${animClass}`} style={style}>
                <FestivalMotifGlyph
                  motif={theme.motif}
                  color={color}
                  secondary={secondary}
                  size={preview ? Math.max(10, slot.size - 1) : slot.size}
                />
              </span>
            );
          })}
        </div>
      )}
    </>
  );
}

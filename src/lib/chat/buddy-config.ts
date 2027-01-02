export const BUDDY_AVATAR_PRESETS = [
  "midnight-bot",
  "royal-bot",
  "emerald-bot",
  "gold-bot",
  "minimal-orb",
  "custom-image",
] as const;

export const BUDDY_POPOUT_FREQUENCIES = ["off", "rare", "normal", "frequent"] as const;
export const BUDDY_LAUNCHER_SIZES = ["compact", "normal", "large"] as const;

export type BuddyAvatarPreset = (typeof BUDDY_AVATAR_PRESETS)[number];
export type BuddyPopOutFrequency = (typeof BUDDY_POPOUT_FREQUENCIES)[number];
export type BuddyLauncherSize = (typeof BUDDY_LAUNCHER_SIZES)[number];

export type BuddyConfig = {
  enabled: boolean;
  name: string;
  badgeLabel: string;
  statusText: string;
  pillText: string;
  welcomeMessage: string;
  inputPlaceholder: string;
  avatarPreset: BuddyAvatarPreset;
  customAvatarUrl: string;
  orbColor: string;
  eyeColor: string;
  enablePopOut: boolean;
  enableWave: boolean;
  popOutFrequency: BuddyPopOutFrequency;
  showOnlineDot: boolean;
  launcherSize: BuddyLauncherSize;
};

export type BuddyPresetMeta = {
  id: BuddyAvatarPreset;
  label: string;
  description: string;
  orbColor: string;
  eyeColor: string;
};

export const BUDDY_PRESET_META: BuddyPresetMeta[] = [
  {
    id: "midnight-bot",
    label: "Midnight Bot",
    description: "Classic deep midnight-navy orb with electric cyan glow.",
    orbColor: "#081C48",
    eyeColor: "#00E5FF",
  },
  {
    id: "royal-bot",
    label: "Royal Bot",
    description: "Crisp Oxiford royal blue orb with bright sky glow.",
    orbColor: "#0B47A6",
    eyeColor: "#38BDF8",
  },
  {
    id: "emerald-bot",
    label: "Emerald Bot",
    description: "Modern deep emerald orb with fresh mint glow.",
    orbColor: "#064E3B",
    eyeColor: "#34D399",
  },
  {
    id: "gold-bot",
    label: "Obsidian Gold",
    description: "Executive dark obsidian orb with warm gold accents.",
    orbColor: "#1C1917",
    eyeColor: "#FACC15",
  },
  {
    id: "minimal-orb",
    label: "Minimal Orb",
    description: "Sleek minimalist spark orb for ultra-clean layouts.",
    orbColor: "#081C48",
    eyeColor: "#60A5FA",
  },
  {
    id: "custom-image",
    label: "Custom Image",
    description: "Upload your own robot mascot, avatar, or brand icon.",
    orbColor: "#081C48",
    eyeColor: "#00E5FF",
  },
];

export const DEFAULT_BUDDY_CONFIG: BuddyConfig = {
  enabled: true,
  name: "Oxiford Buddy",
  badgeLabel: "AI",
  statusText: "Online · Ready to help",
  pillText: "Ask Oxiford Buddy",
  welcomeMessage:
    "Hi! Welcome to Oxiford Technologies.\nAsk me anything about our services, projects, industries, tech stack, process, or how to get a quote.",
  inputPlaceholder: "Ask about services, projects, quotes…",
  avatarPreset: "midnight-bot",
  customAvatarUrl: "",
  orbColor: "#081C48",
  eyeColor: "#00E5FF",
  enablePopOut: true,
  enableWave: true,
  popOutFrequency: "normal",
  showOnlineDot: true,
  launcherSize: "normal",
};

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const presetSet = new Set<string>(BUDDY_AVATAR_PRESETS);
const freqSet = new Set<string>(BUDDY_POPOUT_FREQUENCIES);
const sizeSet = new Set<string>(BUDDY_LAUNCHER_SIZES);

function cleanStr(value: unknown, fallback: string, max: number, allowEmpty = false): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim().slice(0, max);
  if (!trimmed && !allowEmpty) return fallback;
  return trimmed;
}

function cleanUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 500);
  if (!trimmed) return "";
  if (trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)) return trimmed;
  return "";
}

function cleanHex(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return HEX_RE.test(trimmed) ? trimmed.toUpperCase() : fallback;
}

export function normalizeBuddyConfig(raw: unknown): BuddyConfig {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_BUDDY_CONFIG };
  }
  const obj = raw as Record<string, unknown>;
  return {
    enabled: typeof obj.enabled === "boolean" ? obj.enabled : DEFAULT_BUDDY_CONFIG.enabled,
    name: cleanStr(obj.name, DEFAULT_BUDDY_CONFIG.name, 40),
    badgeLabel: cleanStr(obj.badgeLabel, DEFAULT_BUDDY_CONFIG.badgeLabel, 16, true),
    statusText: cleanStr(obj.statusText, DEFAULT_BUDDY_CONFIG.statusText, 60, true),
    pillText: cleanStr(obj.pillText, DEFAULT_BUDDY_CONFIG.pillText, 48, true),
    welcomeMessage: cleanStr(obj.welcomeMessage, DEFAULT_BUDDY_CONFIG.welcomeMessage, 600),
    inputPlaceholder: cleanStr(obj.inputPlaceholder, DEFAULT_BUDDY_CONFIG.inputPlaceholder, 100, true),
    avatarPreset:
      typeof obj.avatarPreset === "string" && presetSet.has(obj.avatarPreset)
        ? (obj.avatarPreset as BuddyAvatarPreset)
        : DEFAULT_BUDDY_CONFIG.avatarPreset,
    customAvatarUrl: cleanUrl(obj.customAvatarUrl),
    orbColor: cleanHex(obj.orbColor, DEFAULT_BUDDY_CONFIG.orbColor),
    eyeColor: cleanHex(obj.eyeColor, DEFAULT_BUDDY_CONFIG.eyeColor),
    enablePopOut: typeof obj.enablePopOut === "boolean" ? obj.enablePopOut : DEFAULT_BUDDY_CONFIG.enablePopOut,
    enableWave: typeof obj.enableWave === "boolean" ? obj.enableWave : DEFAULT_BUDDY_CONFIG.enableWave,
    popOutFrequency:
      typeof obj.popOutFrequency === "string" && freqSet.has(obj.popOutFrequency)
        ? (obj.popOutFrequency as BuddyPopOutFrequency)
        : DEFAULT_BUDDY_CONFIG.popOutFrequency,
    showOnlineDot: typeof obj.showOnlineDot === "boolean" ? obj.showOnlineDot : DEFAULT_BUDDY_CONFIG.showOnlineDot,
    launcherSize:
      typeof obj.launcherSize === "string" && sizeSet.has(obj.launcherSize)
        ? (obj.launcherSize as BuddyLauncherSize)
        : DEFAULT_BUDDY_CONFIG.launcherSize,
  };
}

export function getPopOutTimingMs(
  frequency: BuddyPopOutFrequency,
): { initial: number; interval: number; visible: number } | null {
  switch (frequency) {
    case "off":
      return null;
    case "rare":
      return { initial: 6000, interval: 30000, visible: 4000 };
    case "frequent":
      return { initial: 2000, interval: 10000, visible: 3800 };
    case "normal":
    default:
      return { initial: 4000, interval: 18000, visible: 4000 };
  }
}

export function getLauncherSizeClass(size: BuddyLauncherSize): string {
  switch (size) {
    case "compact":
      return "size-[56px]";
    case "large":
      return "size-[74px]";
    case "normal":
    default:
      return "size-[64px]";
  }
}

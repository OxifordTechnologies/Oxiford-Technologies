export const FESTIVAL_THEME_IDS = [
  "none",
  // Kerala festivals
  "onam",
  "vishu",
  "kerala-piravi",
  "thrissur-pooram",
  // India festivals & national days
  "diwali",
  "independence-day",
  "republic-day",
  "holi",
  "eid",
  "navratri-dussehra",
  "pongal-sankranti",
  "ganesh-chaturthi",
  // Global festivals
  "christmas",
  "new-year",
  "easter",
  "valentines",
] as const;

export type FestivalThemeId = (typeof FESTIVAL_THEME_IDS)[number];
export type ActiveFestivalThemeId = Exclude<FestivalThemeId, "none">;
export type FestivalRegion = "kerala" | "india" | "global";
export type FestivalMotif =
  | "petals"
  | "snow"
  | "diya"
  | "tricolour"
  | "stars"
  | "confetti"
  | "leaves"
  | "kites"
  | "hearts";
export type FestivalDirection = "fall" | "rise" | "twinkle";
export type FestivalAccentStripe = "kasavu" | "tricolour" | "lights" | "gold" | "none";
export type FestivalDecorStyle =
  | "pookkalam"
  | "christmas"
  | "lanterns"
  | "tricolour"
  | "fireworks"
  | "holi"
  | "nature";
export type FestivalIntensity = "subtle" | "festive";

export type FestivalThemeConfig = {
  activeTheme: FestivalThemeId;
  showBanner: boolean;
  showEffects: boolean;
  applyPalette: boolean;
  intensity: FestivalIntensity;
  customGreeting: string;
};

export type FestivalThemePalette = {
  bannerBg: string;
  bannerText: string;
  bannerBorder: string;
  accent: string;
  secondary: string;
  aura: string;
  particles: string[];
};

export type FestivalSiteTokens = {
  paper: string;
  mist: string;
  navy: string;
  midnight: string;
  blue: string;
  cyan: string;
  heroGlowA: string;
  heroGlowB: string;
  btnFrom: string;
  btnVia: string;
  btnTo: string;
};

export type FestivalThemeDefinition = {
  id: ActiveFestivalThemeId;
  name: string;
  nativeName: string;
  region: FestivalRegion;
  season: string;
  description: string;
  defaultGreeting: string;
  motif: FestivalMotif;
  direction: FestivalDirection;
  accentStripe: FestivalAccentStripe;
  decorStyle: FestivalDecorStyle;
  palette: FestivalThemePalette;
  siteTokens: FestivalSiteTokens;
};

export const DEFAULT_FESTIVAL_THEME_CONFIG: FestivalThemeConfig = {
  activeTheme: "none",
  showBanner: true,
  showEffects: true,
  applyPalette: true,
  intensity: "subtle",
  customGreeting: "",
};

export const FESTIVAL_THEMES: FestivalThemeDefinition[] = [
  // ── Kerala ──
  {
    id: "onam",
    name: "Onam",
    nativeName: "ഓണം",
    region: "kerala",
    season: "Aug – Sep",
    description: "Kasavu ivory & gold website palette, floral pookkalam corners, and marigold petals.",
    defaultGreeting: "Happy Onam from Oxiford Technologies — Wishing you joy, harmony & prosperity!",
    motif: "petals",
    direction: "fall",
    accentStripe: "kasavu",
    decorStyle: "pookkalam",
    palette: {
      bannerBg: "linear-gradient(90deg, #3D2403 0%, #6B3F05 48%, #3D2403 100%)",
      bannerText: "#FFF8E1",
      bannerBorder: "#EAB308",
      accent: "#FACC15",
      secondary: "#F97316",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(250, 204, 21, 0.2), transparent 68%)",
      particles: ["#FACC15", "#F97316", "#FEF3C7", "#EC4899", "#EAB308"],
    },
    siteTokens: {
      paper: "#FCF9F0",
      mist: "#EFE6CE",
      navy: "#2C1E0B",
      midnight: "#1A1206",
      blue: "#A16207",
      cyan: "#F59E0B",
      heroGlowA: "rgb(202 138 4 / 0.14)",
      heroGlowB: "rgb(249 115 22 / 0.13)",
      btnFrom: "#3D2403",
      btnVia: "#784405",
      btnTo: "#B45309",
    },
  },
  {
    id: "vishu",
    name: "Vishu",
    nativeName: "വിഷു",
    region: "kerala",
    season: "April",
    description: "Sunlit cream & temple green-gold palette with golden kanikkonna blossoms.",
    defaultGreeting: "Happy Vishu! May the coming year bring bright new beginnings and prosperity.",
    motif: "petals",
    direction: "fall",
    accentStripe: "gold",
    decorStyle: "pookkalam",
    palette: {
      bannerBg: "linear-gradient(90deg, #2B1A00 0%, #5C3A00 50%, #2B1A00 100%)",
      bannerText: "#FEF9C3",
      bannerBorder: "#F59E0B",
      accent: "#FDE047",
      secondary: "#F59E0B",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(253, 224, 71, 0.18), transparent 68%)",
      particles: ["#FDE047", "#FACC15", "#FBBF24", "#FEF08A"],
    },
    siteTokens: {
      paper: "#FEFDF2",
      mist: "#F3EBC8",
      navy: "#1F301B",
      midnight: "#121C10",
      blue: "#B45309",
      cyan: "#FACC15",
      heroGlowA: "rgb(217 119 6 / 0.13)",
      heroGlowB: "rgb(250 204 21 / 0.16)",
      btnFrom: "#1F301B",
      btnVia: "#784405",
      btnTo: "#B45309",
    },
  },
  {
    id: "kerala-piravi",
    name: "Kerala Piravi",
    nativeName: "കേരളപ്പിറവി",
    region: "kerala",
    season: "November 1",
    description: "Backwater emerald & kasavu gold palette with palm frond corner accents.",
    defaultGreeting: "Happy Kerala Piravi — Celebrating the spirit & innovation of God's Own Country!",
    motif: "leaves",
    direction: "fall",
    accentStripe: "kasavu",
    decorStyle: "nature",
    palette: {
      bannerBg: "linear-gradient(90deg, #04281E 0%, #065F46 50%, #04281E 100%)",
      bannerText: "#ECFDF5",
      bannerBorder: "#D97706",
      accent: "#34D399",
      secondary: "#FBBF24",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(16, 185, 129, 0.16), transparent 68%)",
      particles: ["#10B981", "#34D399", "#FBBF24", "#059669"],
    },
    siteTokens: {
      paper: "#F3FAF6",
      mist: "#D8EDE3",
      navy: "#0B3328",
      midnight: "#061D17",
      blue: "#047857",
      cyan: "#EAB308",
      heroGlowA: "rgb(5 150 105 / 0.13)",
      heroGlowB: "rgb(234 179 8 / 0.12)",
      btnFrom: "#064E3B",
      btnVia: "#047857",
      btnTo: "#0D9488",
    },
  },
  {
    id: "thrissur-pooram",
    name: "Kerala Utsavam",
    nativeName: "പൂരം / ഉത്സവം",
    region: "kerala",
    season: "Apr – May",
    description: "Royal temple maroon & gold theme with floral mandala corners and festive confetti.",
    defaultGreeting: "Season's Greetings from Oxiford Technologies — Celebrating Kerala's vibrant heritage!",
    motif: "confetti",
    direction: "fall",
    accentStripe: "gold",
    decorStyle: "pookkalam",
    palette: {
      bannerBg: "linear-gradient(90deg, #3B0714 0%, #7F1D1D 50%, #3B0714 100%)",
      bannerText: "#FEF3C7",
      bannerBorder: "#F59E0B",
      accent: "#FBBF24",
      secondary: "#FB7185",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(245, 158, 11, 0.17), transparent 68%)",
      particles: ["#FBBF24", "#F97316", "#F43F5E", "#FDE047"],
    },
    siteTokens: {
      paper: "#FDF7F5",
      mist: "#F2DFDA",
      navy: "#3D1019",
      midnight: "#23080D",
      blue: "#B91C1C",
      cyan: "#F59E0B",
      heroGlowA: "rgb(185 28 28 / 0.12)",
      heroGlowB: "rgb(245 158 11 / 0.14)",
      btnFrom: "#4C0519",
      btnVia: "#9F1239",
      btnTo: "#B45309",
    },
  },

  // ── India ──
  {
    id: "diwali",
    name: "Diwali",
    nativeName: "ദീപാവലി",
    region: "india",
    season: "Oct – Nov",
    description: "Royal indigo-plum & warm saffron theme with swaying golden lanterns & diya embers.",
    defaultGreeting: "Happy Diwali! Wishing you light, success & prosperity from Oxiford Technologies.",
    motif: "diya",
    direction: "rise",
    accentStripe: "lights",
    decorStyle: "lanterns",
    palette: {
      bannerBg: "linear-gradient(90deg, #1E0D36 0%, #4C1D5F 50%, #1E0D36 100%)",
      bannerText: "#FEF3C7",
      bannerBorder: "#F59E0B",
      accent: "#FBBF24",
      secondary: "#FB923C",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(251, 146, 60, 0.2), transparent 68%)",
      particles: ["#FBBF24", "#F59E0B", "#FB923C", "#FDE68A"],
    },
    siteTokens: {
      paper: "#FDF8F2",
      mist: "#F1E3D3",
      navy: "#241247",
      midnight: "#150A2B",
      blue: "#C2410C",
      cyan: "#F59E0B",
      heroGlowA: "rgb(194 65 12 / 0.12)",
      heroGlowB: "rgb(245 158 11 / 0.16)",
      btnFrom: "#2E1065",
      btnVia: "#9A3412",
      btnTo: "#D97706",
    },
  },
  {
    id: "independence-day",
    name: "Independence Day",
    nativeName: "സ്വാതന്ത്ര്യദിനം",
    region: "india",
    season: "August 15",
    description: "Crisp Ashoka navy & saffron palette with ceremonial tricolour corner ribbons.",
    defaultGreeting: "Happy Independence Day! Proudly building digital excellence from India.",
    motif: "tricolour",
    direction: "fall",
    accentStripe: "tricolour",
    decorStyle: "tricolour",
    palette: {
      bannerBg: "linear-gradient(90deg, #07132B 0%, #0B1F4A 50%, #07132B 100%)",
      bannerText: "#F8FAFC",
      bannerBorder: "#138808",
      accent: "#FF9933",
      secondary: "#138808",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(255, 153, 51, 0.13), transparent 68%)",
      particles: ["#FF9933", "#FFFFFF", "#138808", "#38BDF8"],
    },
    siteTokens: {
      paper: "#F8FAFC",
      mist: "#E2E8F0",
      navy: "#0C234B",
      midnight: "#07142B",
      blue: "#0B47A6",
      cyan: "#FF9933",
      heroGlowA: "rgb(255 153 51 / 0.12)",
      heroGlowB: "rgb(19 136 8 / 0.11)",
      btnFrom: "#07142B",
      btnVia: "#0B47A6",
      btnTo: "#138808",
    },
  },
  {
    id: "republic-day",
    name: "Republic Day",
    nativeName: "റിപ്പബ്ലിക് ദിനം",
    region: "india",
    season: "January 26",
    description: "Ceremonial Chakra-navy palette crowned with Indian tricolour corner swags.",
    defaultGreeting: "Happy Republic Day! Celebrating unity, democracy & innovation across India.",
    motif: "tricolour",
    direction: "fall",
    accentStripe: "tricolour",
    decorStyle: "tricolour",
    palette: {
      bannerBg: "linear-gradient(90deg, #05112E 0%, #0E296B 50%, #05112E 100%)",
      bannerText: "#F8FAFC",
      bannerBorder: "#FF9933",
      accent: "#FF9933",
      secondary: "#16A34A",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(19, 136, 8, 0.12), transparent 68%)",
      particles: ["#FF9933", "#FFFFFF", "#138808", "#60A5FA"],
    },
    siteTokens: {
      paper: "#F7F9FC",
      mist: "#DFE6F2",
      navy: "#0C2454",
      midnight: "#051129",
      blue: "#1D4ED8",
      cyan: "#FF9933",
      heroGlowA: "rgb(29 78 216 / 0.12)",
      heroGlowB: "rgb(255 153 51 / 0.12)",
      btnFrom: "#051129",
      btnVia: "#1D4ED8",
      btnTo: "#0B47A6",
    },
  },
  {
    id: "holi",
    name: "Holi",
    nativeName: "ഹോളി",
    region: "india",
    season: "March",
    description: "Joyful magenta, turquoise & violet website palette with watercolor corner blooms.",
    defaultGreeting: "Happy Holi! Wishing you a vibrant year filled with colour, creativity & joy.",
    motif: "confetti",
    direction: "fall",
    accentStripe: "none",
    decorStyle: "holi",
    palette: {
      bannerBg: "linear-gradient(90deg, #3B0764 0%, #86198F 38%, #0E7490 72%, #1E3A8A 100%)",
      bannerText: "#FFFFFF",
      bannerBorder: "#F472B6",
      accent: "#F472B6",
      secondary: "#22D3EE",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(244, 114, 182, 0.16), transparent 68%)",
      particles: ["#EC4899", "#FACC15", "#06B6D4", "#A855F7", "#22C55E", "#F97316"],
    },
    siteTokens: {
      paper: "#FDF7FB",
      mist: "#F1DFEC",
      navy: "#34124D",
      midnight: "#1F0A2E",
      blue: "#BE185D",
      cyan: "#06B6D4",
      heroGlowA: "rgb(236 72 153 / 0.13)",
      heroGlowB: "rgb(6 182 212 / 0.14)",
      btnFrom: "#4C1D95",
      btnVia: "#BE185D",
      btnTo: "#0891B2",
    },
  },
  {
    id: "eid",
    name: "Eid Mubarak",
    nativeName: "ഈദ് മുബാറക്",
    region: "india",
    season: "Seasonal",
    description: "Celestial emerald & antique-gold palette with swaying fanous lanterns & stars.",
    defaultGreeting: "Eid Mubarak! Wishing you and your loved ones peace, joy & blessings.",
    motif: "stars",
    direction: "twinkle",
    accentStripe: "gold",
    decorStyle: "lanterns",
    palette: {
      bannerBg: "linear-gradient(90deg, #032018 0%, #064E3B 50%, #032018 100%)",
      bannerText: "#ECFDF5",
      bannerBorder: "#D4AF37",
      accent: "#FDE68A",
      secondary: "#34D399",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(253, 230, 138, 0.15), transparent 68%)",
      particles: ["#FDE68A", "#FBBF24", "#A7F3D0", "#FEF9C3"],
    },
    siteTokens: {
      paper: "#F4FBF8",
      mist: "#D7ECE4",
      navy: "#083328",
      midnight: "#041C16",
      blue: "#047857",
      cyan: "#F59E0B",
      heroGlowA: "rgb(4 120 87 / 0.12)",
      heroGlowB: "rgb(245 158 11 / 0.13)",
      btnFrom: "#041C16",
      btnVia: "#065F46",
      btnTo: "#B45309",
    },
  },
  {
    id: "navratri-dussehra",
    name: "Navratri & Dussehra",
    nativeName: "നവരാത്രി",
    region: "india",
    season: "Sep – Oct",
    description: "Deep royal burgundy & marigold gold theme with ornate mandala corner arcs.",
    defaultGreeting: "Happy Navratri & Vijayadashami! Wishing you wisdom, strength & success.",
    motif: "petals",
    direction: "fall",
    accentStripe: "gold",
    decorStyle: "pookkalam",
    palette: {
      bannerBg: "linear-gradient(90deg, #3A0A12 0%, #7C2D12 50%, #3A0A12 100%)",
      bannerText: "#FFF7ED",
      bannerBorder: "#F59E0B",
      accent: "#FB923C",
      secondary: "#FACC15",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(249, 115, 22, 0.16), transparent 68%)",
      particles: ["#F97316", "#FACC15", "#EF4444", "#FDE68A"],
    },
    siteTokens: {
      paper: "#FDF6F8",
      mist: "#F0DCE2",
      navy: "#3F0D28",
      midnight: "#240717",
      blue: "#BE123C",
      cyan: "#F59E0B",
      heroGlowA: "rgb(190 18 60 / 0.12)",
      heroGlowB: "rgb(245 158 11 / 0.14)",
      btnFrom: "#4C0519",
      btnVia: "#BE123C",
      btnTo: "#D97706",
    },
  },
  {
    id: "pongal-sankranti",
    name: "Pongal / Sankranti",
    nativeName: "പൊങ്കൽ",
    region: "india",
    season: "January 14",
    description: "Warm harvest amber & terracotta theme with harvest foliage corners & floating kites.",
    defaultGreeting: "Happy Pongal & Makar Sankranti! Wishing you an abundant harvest of success.",
    motif: "kites",
    direction: "fall",
    accentStripe: "kasavu",
    decorStyle: "nature",
    palette: {
      bannerBg: "linear-gradient(90deg, #3D1D06 0%, #92400E 50%, #3D1D06 100%)",
      bannerText: "#FEF3C7",
      bannerBorder: "#F59E0B",
      accent: "#FCD34D",
      secondary: "#FB923C",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(251, 191, 36, 0.16), transparent 68%)",
      particles: ["#FBBF24", "#F97316", "#10B981", "#EF4444"],
    },
    siteTokens: {
      paper: "#FDF9F1",
      mist: "#EFE3CE",
      navy: "#3D1F0B",
      midnight: "#241206",
      blue: "#B45309",
      cyan: "#F59E0B",
      heroGlowA: "rgb(180 83 9 / 0.13)",
      heroGlowB: "rgb(245 158 11 / 0.14)",
      btnFrom: "#431407",
      btnVia: "#B45309",
      btnTo: "#D97706",
    },
  },
  {
    id: "ganesh-chaturthi",
    name: "Ganesh Chaturthi",
    nativeName: "ഗണേശ ചതുർത്ഥി",
    region: "india",
    season: "Aug – Sep",
    description: "Auspicious saffron-kumkum palette with floral mandala corners & warm gold trim.",
    defaultGreeting: "Happy Ganesh Chaturthi! May every new venture be blessed with wisdom & success.",
    motif: "petals",
    direction: "fall",
    accentStripe: "gold",
    decorStyle: "pookkalam",
    palette: {
      bannerBg: "linear-gradient(90deg, #431407 0%, #9A3412 50%, #431407 100%)",
      bannerText: "#FFF7ED",
      bannerBorder: "#FB923C",
      accent: "#FDE047",
      secondary: "#FB923C",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(251, 146, 60, 0.17), transparent 68%)",
      particles: ["#FB923C", "#FACC15", "#F87171", "#FDE68A"],
    },
    siteTokens: {
      paper: "#FEF8F2",
      mist: "#F4E1D0",
      navy: "#3E170A",
      midnight: "#240D05",
      blue: "#C2410C",
      cyan: "#F59E0B",
      heroGlowA: "rgb(194 65 12 / 0.13)",
      heroGlowB: "rgb(245 158 11 / 0.15)",
      btnFrom: "#431407",
      btnVia: "#C2410C",
      btnTo: "#D97706",
    },
  },

  // ── Global ──
  {
    id: "christmas",
    name: "Christmas",
    nativeName: "ക്രിസ്മസ്",
    region: "global",
    season: "December 25",
    description: "Winter evergreen & holly crimson palette with warm fairy-light garland & snow.",
    defaultGreeting: "Merry Christmas from Oxiford Technologies — Wishing you warmth, peace & joy!",
    motif: "snow",
    direction: "fall",
    accentStripe: "lights",
    decorStyle: "christmas",
    palette: {
      bannerBg: "linear-gradient(90deg, #07261C 0%, #14532D 45%, #7F1D1D 100%)",
      bannerText: "#F8FAFC",
      bannerBorder: "#DC2626",
      accent: "#FCA5A5",
      secondary: "#FDE68A",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(226, 232, 240, 0.2), transparent 68%)",
      particles: ["#FFFFFF", "#E0F2FE", "#BAE6FD", "#F1F5F9"],
    },
    siteTokens: {
      paper: "#F5F9FC",
      mist: "#DDE8F0",
      navy: "#0F3126",
      midnight: "#071B15",
      blue: "#B91C1C",
      cyan: "#F59E0B",
      heroGlowA: "rgb(185 28 28 / 0.09)",
      heroGlowB: "rgb(21 128 61 / 0.13)",
      btnFrom: "#0F3126",
      btnVia: "#166534",
      btnTo: "#B91C1C",
    },
  },
  {
    id: "new-year",
    name: "Happy New Year",
    nativeName: "പുതുവത്സരം",
    region: "global",
    season: "January 1",
    description: "Gala midnight & champagne-gold website palette with minimalist firework starbursts.",
    defaultGreeting: "Happy New Year from Oxiford Technologies — Let's build something extraordinary!",
    motif: "confetti",
    direction: "fall",
    accentStripe: "gold",
    decorStyle: "fireworks",
    palette: {
      bannerBg: "linear-gradient(90deg, #040B1D 0%, #0F1F4A 50%, #040B1D 100%)",
      bannerText: "#FEF9C3",
      bannerBorder: "#EAB308",
      accent: "#FDE047",
      secondary: "#93C5FD",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(250, 204, 21, 0.16), transparent 68%)",
      particles: ["#FDE047", "#F59E0B", "#93C5FD", "#FFFFFF"],
    },
    siteTokens: {
      paper: "#F9F8F3",
      mist: "#EAE6D7",
      navy: "#0F1B38",
      midnight: "#050A18",
      blue: "#A16207",
      cyan: "#FACC15",
      heroGlowA: "rgb(202 138 4 / 0.13)",
      heroGlowB: "rgb(30 64 175 / 0.12)",
      btnFrom: "#050A18",
      btnVia: "#1E3A8A",
      btnTo: "#A16207",
    },
  },
  {
    id: "easter",
    name: "Easter",
    nativeName: "ഈസ്റ്റർ",
    region: "global",
    season: "Mar – Apr",
    description: "Fresh spring twilight & pastel indigo palette with botanical corner accents & petals.",
    defaultGreeting: "Happy Easter! Wishing you renewed hope, happiness & bright beginnings.",
    motif: "petals",
    direction: "fall",
    accentStripe: "none",
    decorStyle: "nature",
    palette: {
      bannerBg: "linear-gradient(90deg, #1E1B4B 0%, #3730A3 50%, #0F766E 100%)",
      bannerText: "#F8FAFC",
      bannerBorder: "#A5B4FC",
      accent: "#FDE68A",
      secondary: "#99F6E4",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(165, 180, 252, 0.16), transparent 68%)",
      particles: ["#F9A8D4", "#FDE68A", "#99F6E4", "#C4B5FD"],
    },
    siteTokens: {
      paper: "#F7F8FD",
      mist: "#E2E5F5",
      navy: "#232154",
      midnight: "#141333",
      blue: "#4338CA",
      cyan: "#F59E0B",
      heroGlowA: "rgb(67 56 202 / 0.11)",
      heroGlowB: "rgb(20 184 166 / 0.12)",
      btnFrom: "#1E1B4B",
      btnVia: "#4338CA",
      btnTo: "#0F766E",
    },
  },
  {
    id: "valentines",
    name: "Valentine's Day",
    nativeName: "വാലന്റൈൻസ് ഡേ",
    region: "global",
    season: "February 14",
    description: "Velvet burgundy & blush ivory palette with delicate corner botanicals & rose hearts.",
    defaultGreeting: "Happy Valentine's Day — Thank you for loving what we build together!",
    motif: "hearts",
    direction: "rise",
    accentStripe: "none",
    decorStyle: "nature",
    palette: {
      bannerBg: "linear-gradient(90deg, #3B0721 0%, #881337 50%, #3B0721 100%)",
      bannerText: "#FFF1F2",
      bannerBorder: "#FB7185",
      accent: "#FDA4AF",
      secondary: "#F43F5E",
      aura: "radial-gradient(ellipse at 50% 0%, rgba(244, 63, 94, 0.14), transparent 68%)",
      particles: ["#FB7185", "#F43F5E", "#FDA4AF", "#FECDD3"],
    },
    siteTokens: {
      paper: "#FDF6F8",
      mist: "#F3DCE3",
      navy: "#420C22",
      midnight: "#260613",
      blue: "#BE123C",
      cyan: "#FB7185",
      heroGlowA: "rgb(190 18 60 / 0.11)",
      heroGlowB: "rgb(251 113 133 / 0.14)",
      btnFrom: "#4C0519",
      btnVia: "#9F1239",
      btnTo: "#E11D48",
    },
  },
];

export const FESTIVAL_REGION_LABELS: Record<FestivalRegion, string> = {
  kerala: "Kerala",
  india: "India",
  global: "Global",
};

const themeIdSet = new Set<string>(FESTIVAL_THEME_IDS);
const themeMap = new Map<ActiveFestivalThemeId, FestivalThemeDefinition>(
  FESTIVAL_THEMES.map((theme) => [theme.id, theme]),
);

export function isFestivalThemeId(value: unknown): value is FestivalThemeId {
  return typeof value === "string" && themeIdSet.has(value);
}

export function getFestivalTheme(id: FestivalThemeId): FestivalThemeDefinition | null {
  if (id === "none") return null;
  return themeMap.get(id) ?? null;
}

export function getFestivalCssVars(
  theme: FestivalThemeDefinition | null,
  applyPalette: boolean,
): Record<string, string> | undefined {
  if (!theme || !applyPalette) return undefined;
  const t = theme.siteTokens;
  return {
    "--color-paper": t.paper,
    "--color-mist": t.mist,
    "--color-navy": t.navy,
    "--color-midnight": t.midnight,
    "--color-blue": t.blue,
    "--color-cyan": t.cyan,
    "--festival-glow-a": t.heroGlowA,
    "--festival-glow-b": t.heroGlowB,
    "--festival-btn-from": t.btnFrom,
    "--festival-btn-via": t.btnVia,
    "--festival-btn-to": t.btnTo,
  };
}

export function normalizeFestivalThemeConfig(raw: unknown): FestivalThemeConfig {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_FESTIVAL_THEME_CONFIG };
  }
  const obj = raw as Record<string, unknown>;
  const activeTheme = isFestivalThemeId(obj.activeTheme)
    ? obj.activeTheme
    : DEFAULT_FESTIVAL_THEME_CONFIG.activeTheme;
  const showBanner = typeof obj.showBanner === "boolean" ? obj.showBanner : DEFAULT_FESTIVAL_THEME_CONFIG.showBanner;
  const showEffects = typeof obj.showEffects === "boolean" ? obj.showEffects : DEFAULT_FESTIVAL_THEME_CONFIG.showEffects;
  const applyPalette = typeof obj.applyPalette === "boolean" ? obj.applyPalette : DEFAULT_FESTIVAL_THEME_CONFIG.applyPalette;
  const intensity: FestivalIntensity =
    obj.intensity === "festive" || obj.intensity === "subtle"
      ? obj.intensity
      : DEFAULT_FESTIVAL_THEME_CONFIG.intensity;
  const customGreeting =
    typeof obj.customGreeting === "string"
      ? obj.customGreeting.trim().slice(0, 140)
      : DEFAULT_FESTIVAL_THEME_CONFIG.customGreeting;

  return {
    activeTheme,
    showBanner,
    showEffects,
    applyPalette,
    intensity,
    customGreeting,
  };
}

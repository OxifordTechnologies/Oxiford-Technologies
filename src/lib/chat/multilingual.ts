import type { ChatLanguage } from "./engine";

export type ReplyLanguage = {
  code: string;
  label: string;
  scriptInstruction: string;
  baseLang: ChatLanguage;
  scriptRegex?: RegExp;
  isNonLatin: boolean;
};

const MALAYALAM_RE = /[\u0D00-\u0D7F]/;
const DEVANAGARI_RE = /[\u0900-\u097F]/;
const TAMIL_RE = /[\u0B80-\u0BFF]/;
const TELUGU_RE = /[\u0C00-\u0C7F]/;
const KANNADA_RE = /[\u0C80-\u0CFF]/;
const BENGALI_RE = /[\u0980-\u09FF]/;
const GUJARATI_RE = /[\u0A80-\u0AFF]/;
const GURMUKHI_RE = /[\u0A00-\u0A7F]/;
const ORIYA_RE = /[\u0B00-\u0B7F]/;
const ARABIC_RE = /[\u0600-\u06FF]/;
const HEBREW_RE = /[\u0590-\u05FF]/;
const GREEK_RE = /[\u0370-\u03FF]/;
const CYRILLIC_RE = /[\u0400-\u04FF]/;
const JAPANESE_KANA_RE = /[\u3040-\u30FF]/;
const KOREAN_RE = /[\uAC00-\uD7AF\u1100-\u11FF]/;
const CJK_RE = /[\u4E00-\u9FFF]/;
const THAI_RE = /[\u0E00-\u0E7F]/;

const MANGLISH_WORDS = new Set([
  "enikk", "enik", "enikku", "venam", "vendath", "veeno", "venda", "ethra", "ethraya",
  "ethokke", "ethu", "etha", "aakum", "aavum", "akum", "aakunnu", "aayittund", "aayirikkum",
  "aakumo", "aakki", "aano", "aayirunnu", "undakkan", "undakan", "undakkamo", "undakkumo",
  "undakkam", "undakki", "cheyyamo", "cheyyumo", "cheyyunnath", "cheyyunna", "cheythu",
  "cheyth", "cheyyanam", "cheyyan", "cheyyam", "cheyyaan", "cheythitt", "cheyyilla",
  "kittumo", "kittum", "kittuo", "kittilla", "kittiyal", "engane", "enganeyanu", "evide",
  "evideya", "evideyanu", "ivide", "avide", "eppo", "eppol", "eppozhanu", "ningalude",
  "ningal", "ningalk", "ningalkku", "njangalude", "nandi", "nanni", "sheri", "seri",
  "ariyamo", "ariyilla", "aara", "aaranu", "pattumo", "pattum", "pattilla", "kazhiyum",
  "kazhiyilla", "tharamo", "tharam", "tharo", "tha", "kadakku", "kada", "kadayude",
  "pinne", "pinneyum", "varam", "roopa", "athentha", "entha", "enthanu", "enthu",
  "namaskaram", "sughamano", "sugamano", "sugham", "sugam", "vishesham", "machane",
  "macha", "machan", "adipoli", "pwoli", "kurachu", "kurach", "korach", "kuranja",
  "enthokke", "enthina", "enthuva", "aanu", "undu", "undo", "undel", "undenkil",
  "undallo", "paisa", "vila", "vilayum", "samayam", "divasam", "nerittu",
  "samsarikkanam", "samsarikkam", "njan", "ente", "onnum", "onnu", "valare", "aayi",
  "aakatte", "parayu", "parayo", "parayoo", "parayamo", "parayanam", "paranj",
  "paranjutharamo", "nokkam", "nokkamo", "nokkanam", "nokki", "koodi", "kooduthal",
  "kurachukoodi", "koode", "mathi", "mathiyo", "mathram", "ellam", "illa", "ille",
  "alla", "alle", "chetta", "cheta", "chechi", "manglish", "maglish", "malayalam",
  "malayalathil", "vilikkamo", "vilikkan", "kodukkan", "kodukkum", "kodukkamo",
  "edukkan", "edukkam", "edukkamo", "vekkamo", "vakkamo", "chothikkan", "chodikkan",
  "chodikkam", "chodichal", "samshayam", "manassilayilla", "bhasha", "marupadi",
  "uttharam", "chodyam", "venamenkil", "illenkil", "allenkil", "allel", "nalla",
  "thamasich", "thamasam", "tamaasha", "thamaasha", "kadankatha", "settak", "setta",
  "kaanikku", "kaanikkamo", "aakilla",
]);

const MANGLISH_STRONG = new Set([
  "venam", "vendath", "ethra", "ethraya", "ethokke", "aakum", "aavum", "cheyyamo",
  "cheyyumo", "cheyyanam", "cheyyunnath", "undakkan", "undakkamo", "undakkumo",
  "kittumo", "kittuo", "ariyamo", "namaskaram", "sughamano", "sugamano", "tharamo",
  "tharo", "nandi", "nanni", "sheri", "manglish", "maglish", "evideyanu", "evideya",
  "parayo", "parayoo", "parayamo", "paranjutharamo", "vilikkamo", "samsarikkanam",
  "samsarikkam", "enikku", "enikk", "enik", "enthanu", "entha", "enganeyanu",
  "marupadi", "chodichal", "chodikkam", "kaanikku", "kaanikkamo", "ningalude",
  "ningalkku", "njangalude", "kadakku", "kadayude", "manassilayilla", "aaranu",
  "aano", "undo", "pattumo", "vekkamo", "kodukkamo", "edukkamo",
]);

const HINGLISH_WORDS = new Set([
  "chahiye", "chahie", "kitna", "kitne", "banwana", "banani", "banana", "banao",
  "kaise", "kahan", "kaha", "batao", "bataiye", "mera", "meri", "mere", "mujhe",
  "aapka", "aapki", "aapke", "humara", "hamara", "karna", "karo", "karni", "hai",
  "hain", "nahi", "nahin", "kya", "namaste", "shukriya", "dhanyavaad", "dhanyawad",
  "paise", "rupaye", "madad", "hoga", "hogi", "honge", "chahta", "chahti", "bhai",
  "hinglish", "hindi", "milega", "bhi", "bahut", "achha", "accha", "theek", "thik",
  "chota", "sasta", "keemat", "daam", "samay", "kab", "kyun", "aap", "tum",
]);

const HINGLISH_STRONG = new Set([
  "chahiye", "chahie", "kitna", "kitne", "banwana", "batao", "bataiye", "mujhe",
  "namaste", "shukriya", "dhanyavaad", "dhanyawad", "hinglish", "milega", "rupaye",
  "keemat", "daam", "aapka", "humara", "hamara",
]);

const TANGLISH_WORDS = new Set([
  "venum", "evvalavu", "evlo", "pannanum", "panna", "epdi", "eppadi", "enga",
  "ungal", "ungalukku", "enaku", "enakku", "sollunga", "theriyuma", "nandri",
  "vanakkam", "irukku", "irukka", "mudiyuma", "kidaikuma", "thevai", "selavu",
  "tanglish", "tamil", "panlam", "pannalam", "romba", "nalla", "enna", "ethuku",
  "kedaikuma", "anuppunga", "pesalam",
]);

const TANGLISH_STRONG = new Set([
  "venum", "evvalavu", "evlo", "pannanum", "eppadi", "ungalukku", "enakku",
  "sollunga", "theriyuma", "nandri", "vanakkam", "mudiyuma", "kidaikuma",
  "tanglish", "pannalam", "anuppunga",
]);

const LATIN_LANG_MARKERS: Array<{ code: string; label: string; words: Set<string> }> = [
  {
    code: "es",
    label: "Spanish",
    words: new Set(["hola", "quiero", "necesito", "cuanto", "cuánto", "cuesta", "pagina", "página", "gracias", "buenos", "dias", "días", "tienes", "pueden", "ayuda", "como", "cómo", "donde", "dónde", "para", "una", "por", "favor", "sitio", "web"]),
  },
  {
    code: "fr",
    label: "French",
    words: new Set(["bonjour", "bonsoir", "salut", "merci", "combien", "coûte", "coute", "besoin", "voudrais", "pouvez", "vous", "avez", "nous", "pour", "avec", "comment", "où", "aide", "tarif", "prix"]),
  },
  {
    code: "de",
    label: "German",
    words: new Set(["hallo", "guten", "danke", "wieviel", "kostet", "brauche", "möchte", "mochte", "können", "koennen", "haben", "preis", "preise", "hilfe", "bitte", "ich", "ein", "eine", "für", "und", "website"]),
  },
  {
    code: "pt",
    label: "Portuguese",
    words: new Set(["olá", "ola", "obrigado", "obrigada", "quero", "preciso", "quanto", "custa", "vocês", "voces", "pode", "ajuda", "como", "onde", "orçamento", "orcamento", "fazer", "um", "uma", "para"]),
  },
  {
    code: "it",
    label: "Italian",
    words: new Set(["ciao", "buongiorno", "grazie", "vorrei", "quanto", "costa", "potete", "aiuto", "come", "dove", "prezzo", "preventivo", "sito", "per", "una", "un", "favore"]),
  },
  {
    code: "id",
    label: "Indonesian",
    words: new Set(["halo", "selamat", "terima", "kasih", "berapa", "harga", "bisa", "buat", "saya", "mau", "ingin", "untuk", "tolong", "bagaimana", "dimana", "toko"]),
  },
];

function countHits(words: string[], set: Set<string>): number {
  let n = 0;
  for (const w of words) {
    if (set.has(w)) n += 1;
  }
  return n;
}

export function detectReplyLanguage(text: string): ReplyLanguage {
  const input = text.trim();
  if (MALAYALAM_RE.test(input)) {
    return {
      code: "ml",
      label: "Malayalam",
      scriptInstruction: "Reply STRICTLY in natural Malayalam script (മലയാളം).",
      baseLang: "ml",
      scriptRegex: MALAYALAM_RE,
      isNonLatin: true,
    };
  }
  if (DEVANAGARI_RE.test(input)) {
    return {
      code: "hi",
      label: "Hindi",
      scriptInstruction: "Reply STRICTLY in natural Hindi (Devanagari script, हिन्दी).",
      baseLang: "en",
      scriptRegex: DEVANAGARI_RE,
      isNonLatin: true,
    };
  }
  if (TAMIL_RE.test(input)) {
    return {
      code: "ta",
      label: "Tamil",
      scriptInstruction: "Reply STRICTLY in natural Tamil script (தமிழ்).",
      baseLang: "en",
      scriptRegex: TAMIL_RE,
      isNonLatin: true,
    };
  }
  if (TELUGU_RE.test(input)) {
    return {
      code: "te",
      label: "Telugu",
      scriptInstruction: "Reply STRICTLY in natural Telugu script (తెలుగు).",
      baseLang: "en",
      scriptRegex: TELUGU_RE,
      isNonLatin: true,
    };
  }
  if (KANNADA_RE.test(input)) {
    return {
      code: "kn",
      label: "Kannada",
      scriptInstruction: "Reply STRICTLY in natural Kannada script (ಕನ್ನಡ).",
      baseLang: "en",
      scriptRegex: KANNADA_RE,
      isNonLatin: true,
    };
  }
  if (BENGALI_RE.test(input)) {
    return {
      code: "bn",
      label: "Bengali",
      scriptInstruction: "Reply STRICTLY in natural Bengali script (বাংলা).",
      baseLang: "en",
      scriptRegex: BENGALI_RE,
      isNonLatin: true,
    };
  }
  if (GUJARATI_RE.test(input)) {
    return {
      code: "gu",
      label: "Gujarati",
      scriptInstruction: "Reply STRICTLY in natural Gujarati script (ગુજરાતી).",
      baseLang: "en",
      scriptRegex: GUJARATI_RE,
      isNonLatin: true,
    };
  }
  if (GURMUKHI_RE.test(input)) {
    return {
      code: "pa",
      label: "Punjabi",
      scriptInstruction: "Reply STRICTLY in natural Punjabi (Gurmukhi script, ਪੰਜਾਬੀ).",
      baseLang: "en",
      scriptRegex: GURMUKHI_RE,
      isNonLatin: true,
    };
  }
  if (ORIYA_RE.test(input)) {
    return {
      code: "or",
      label: "Odia",
      scriptInstruction: "Reply STRICTLY in natural Odia script (ଓଡ଼ିଆ).",
      baseLang: "en",
      scriptRegex: ORIYA_RE,
      isNonLatin: true,
    };
  }
  if (ARABIC_RE.test(input)) {
    return {
      code: "ar",
      label: "Arabic/Urdu",
      scriptInstruction: "Reply STRICTLY in the exact same language and Arabic/Urdu script used by the visitor.",
      baseLang: "en",
      scriptRegex: ARABIC_RE,
      isNonLatin: true,
    };
  }
  if (HEBREW_RE.test(input)) {
    return {
      code: "he",
      label: "Hebrew",
      scriptInstruction: "Reply STRICTLY in natural Hebrew script (עברית).",
      baseLang: "en",
      scriptRegex: HEBREW_RE,
      isNonLatin: true,
    };
  }
  if (GREEK_RE.test(input)) {
    return {
      code: "el",
      label: "Greek",
      scriptInstruction: "Reply STRICTLY in natural Greek script (Ελληνικά).",
      baseLang: "en",
      scriptRegex: GREEK_RE,
      isNonLatin: true,
    };
  }
  if (CYRILLIC_RE.test(input)) {
    return {
      code: "ru",
      label: "Russian/Cyrillic",
      scriptInstruction: "Reply STRICTLY in the exact same Cyrillic language used by the visitor.",
      baseLang: "en",
      scriptRegex: CYRILLIC_RE,
      isNonLatin: true,
    };
  }
  if (JAPANESE_KANA_RE.test(input)) {
    return {
      code: "ja",
      label: "Japanese",
      scriptInstruction: "Reply STRICTLY in natural Japanese (日本語).",
      baseLang: "en",
      scriptRegex: JAPANESE_KANA_RE,
      isNonLatin: true,
    };
  }
  if (KOREAN_RE.test(input)) {
    return {
      code: "ko",
      label: "Korean",
      scriptInstruction: "Reply STRICTLY in natural Korean (한국어).",
      baseLang: "en",
      scriptRegex: KOREAN_RE,
      isNonLatin: true,
    };
  }
  if (CJK_RE.test(input)) {
    return {
      code: "zh",
      label: "Chinese",
      scriptInstruction: "Reply STRICTLY in natural Chinese matching the visitor's simplified/traditional script.",
      baseLang: "en",
      scriptRegex: CJK_RE,
      isNonLatin: true,
    };
  }
  if (THAI_RE.test(input)) {
    return {
      code: "th",
      label: "Thai",
      scriptInstruction: "Reply STRICTLY in natural Thai script (ไทย).",
      baseLang: "en",
      scriptRegex: THAI_RE,
      isNonLatin: true,
    };
  }

  // Latin-script analysis: Manglish, Hinglish, Tanglish, European/SE Asian languages, or English.
  const words = input
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

  const manglishHits = countHits(words, MANGLISH_WORDS);
  const manglishStrong = words.some((w) => MANGLISH_STRONG.has(w));
  const hinglishHits = countHits(words, HINGLISH_WORDS);
  const hinglishStrong = words.some((w) => HINGLISH_STRONG.has(w));
  const tanglishHits = countHits(words, TANGLISH_WORDS);
  const tanglishStrong = words.some((w) => TANGLISH_STRONG.has(w));

  if (
    manglishHits >= 1 &&
    manglishHits >= hinglishHits &&
    manglishHits >= tanglishHits &&
    (manglishHits >= 2 || words.length <= 6 || manglishStrong)
  ) {
    return {
      code: "manglish",
      label: "Manglish",
      scriptInstruction:
        "Reply STRICTLY in natural Manglish (conversational Malayalam written in English/Latin letters ONLY, e.g. 'Enik help cheyyaam!'). Do NOT output Malayalam Unicode script (മലയാളം).",
      baseLang: "manglish",
      isNonLatin: false,
    };
  }

  if (
    tanglishHits >= 1 &&
    tanglishHits >= hinglishHits &&
    (tanglishHits >= 2 || tanglishStrong)
  ) {
    return {
      code: "tanglish",
      label: "Tanglish",
      scriptInstruction:
        "Reply STRICTLY in natural Tanglish (conversational Tamil written in English/Latin letters ONLY). Do NOT output Tamil Unicode script (தமிழ்).",
      baseLang: "en",
      isNonLatin: false,
    };
  }

  if (hinglishHits >= 1 && (hinglishHits >= 2 || hinglishStrong)) {
    return {
      code: "hinglish",
      label: "Hinglish",
      scriptInstruction:
        "Reply STRICTLY in natural Hinglish (conversational Hindi written in English/Latin letters ONLY). Do NOT output Devanagari script (हिन्दी).",
      baseLang: "en",
      isNonLatin: false,
    };
  }

  // Check common Latin-script world languages (require >= 2 marker words or 1 distinct greeting like hola/bonjour/danke).
  const distinctGreetings: Record<string, string> = {
    hola: "es",
    buenos: "es",
    gracias: "es",
    bonjour: "fr",
    bonsoir: "fr",
    merci: "fr",
    hallo: "de",
    danke: "de",
    guten: "de",
    olá: "pt",
    obrigado: "pt",
    obrigada: "pt",
    ciao: "it",
    buongiorno: "it",
    grazie: "it",
    selamat: "id",
  };
  let bestLatin: { code: string; label: string; score: number } | null = null;
  for (const lang of LATIN_LANG_MARKERS) {
    const score = countHits(words, lang.words);
    const hasDistinctGreeting = words.some((w) => distinctGreetings[w] === lang.code);
    if ((score >= 2 || hasDistinctGreeting) && (!bestLatin || score > bestLatin.score)) {
      bestLatin = { code: lang.code, label: lang.label, score };
    }
  }
  if (bestLatin) {
    return {
      code: bestLatin.code,
      label: bestLatin.label,
      scriptInstruction: `Reply STRICTLY in natural ${bestLatin.label}.`,
      baseLang: "en",
      isNonLatin: false,
    };
  }

  return {
    code: "en",
    label: "English",
    scriptInstruction:
      "Match the EXACT language, dialect, and script of the visitor's latest message (if English, reply in English; if another Latin-script language not listed, reply in that exact language).",
    baseLang: "en",
    isNonLatin: false,
  };
}

/**
 * Checks whether a deterministic local reply already matches the visitor's exact language & script.
 * Returns false whenever the reply should be translated/adapted by Gemini (e.g. Manglish query got
 * Malayalam script, or Hindi/Tamil/Arabic/Spanish query got English).
 */
export function doesReplyMatchLanguage(reply: string, lang: ReplyLanguage): boolean {
  if (!reply.trim()) return false;
  if (lang.isNonLatin && lang.scriptRegex) {
    return lang.scriptRegex.test(reply);
  }
  if (lang.code === "manglish") {
    // Reject Malayalam script when the visitor typed Manglish in Latin letters.
    if (MALAYALAM_RE.test(reply)) return false;
    const words = reply
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\s]/gu, " ")
      .split(/\s+/)
      .filter(Boolean);
    return countHits(words, MANGLISH_WORDS) >= 1;
  }
  if (lang.code === "en") {
    // Reject accidental Malayalam script inside an English reply.
    return !MALAYALAM_RE.test(reply);
  }
  // Hinglish, Tanglish, Spanish, French, German, etc. need Gemini adaptation from English KB answers.
  return false;
}

export function getLocalizedLeadMessage(
  status: "ok" | "duplicate" | "rate_limited" | "error" | "not_configured",
  lang: ReplyLanguage,
): string {
  if (lang.code === "ml") {
    if (status === "ok") return "നന്ദി! നിങ്ങളുടെ enquiry ഞങ്ങളുടെ ടീമിന് ലഭിച്ചു. വിശദാംശങ്ങൾ ഞങ്ങൾ രേഖപ്പെടുത്തിയിട്ടുണ്ട്. Contact പേജ് വഴിയും എപ്പോൾ വേണമെങ്കിലും ബന്ധപ്പെടാം.";
    if (status === "duplicate") return "കഴിഞ്ഞ 24 മണിക്കൂറിനുള്ളിൽ ഇതേ email-ൽ നിന്ന് സമാനമായ enquiry ഞങ്ങൾക്ക് ഇതിനകം ലഭിച്ചിട്ടുണ്ട്. Duplicate ഒഴിവാക്കിയിട്ടുണ്ട് — ഞങ്ങളുടെ ടീമിന്റെ കൈയിൽ വിവരങ്ങളുണ്ട്.";
    if (status === "rate_limited") return "ഇപ്പോഴത്തെ മണിക്കൂറിലെ enquiry പരിധി എത്തിയിട്ടുണ്ട്. ദയവായി കുറച്ച് സമയത്തിന് ശേഷം വീണ്ടും ശ്രമിക്കൂ അല്ലെങ്കിൽ Contact പേജ് വഴി ബന്ധപ്പെടൂ.";
    return "ഇപ്പോൾ automatic ആയി enquiry save ചെയ്യാൻ കഴിഞ്ഞില്ല, അതിനാൽ submit ആയിട്ടില്ല. ദയവായി Contact പേജ് വഴി നിങ്ങളുടെ വിവരങ്ങൾ നേരിട്ട് അയയ്ക്കൂ.";
  }
  if (lang.code === "manglish") {
    if (status === "ok") return "Nandi! Ningalude enquiry njangalude teaminu save aayittund. Contact page vazhiyum eppol venamenkilum bandhappetam.";
    if (status === "duplicate") return "Kazhinja 24 manikkoorinullil ithe email-il ninn similar enquiry kittiyittund. Duplicate undakkiyittilla — njangalude teaminte kayyil details und.";
    if (status === "rate_limited") return "Ee manikkoorile enquiry limit kazhinju. Kurach samayam kazhinju veendum try cheyyoo, allel Contact page vazhi nerittu bandhappetoo.";
    return "Ippol automatic aayi enquiry save cheyyaan kazhinjilla, athukond submit aayittilla. Dayavayi Contact page vazhi details nerittu ayakkamo?";
  }
  if (status === "ok") return "Thank you! Your enquiry has been saved for our team. We've recorded your project details and you can also reach us anytime through the Contact page.";
  if (status === "duplicate") return "It looks like we already received a similar enquiry from your email address in the last 24 hours. No duplicate was created — our team has your details.";
  if (status === "rate_limited") return "You've reached the hourly enquiry limit right now. Please try again later or reach us directly via the Contact page.";
  return "I couldn't save your enquiry automatically right now, so it has NOT been submitted yet. Please send your details directly through our Contact page so nothing is missed.";
}

const OFFLINE_MANGLISH_INTENTS: Record<string, string> = {
  ml_greeting_hai: "Namaskaram! Njan Oxiford Technologies-inte AI assistant aanu. Website, software, mobile app, allel project quotation kurich enthu chodikkam — ningalkku enthil aanu help vendath?",
  ml_shop_website: "Theerchayayum! Ningalude shopinu vendi modern mobile-friendly website undakki tharam (menu/product showcase, WhatsApp ordering, enquiry forms ellam koode). Eth type shop aanu ningaludeth?",
  ml_price: "Website-inte price ningalude requirements, pages, features okke anusarich maattam varum. Contact page vazhi project details share cheythaal njangalude team exact quotation tharam!",
  ml_contact: "Contact page vazhi ningalkku njangalude teamine nerittu bandhappetam. Project details ivide thanne share cheythalum njan note cheythu tharam!",
  ml_language_check: "Theerchayayum! Ningalkku English, Malayalam, Manglish — eth bhashayil venamenkilum chodikkam, njan aa bhashayil thanne reply tharam!",
  ml_thanks: "Valare santhosham! Ini enthenkilum help venamenkil eppozhum chodikkam.",
};

/** Best-effort Manglish (Latin script) response when Gemini AI isn't configured or times out. */
export function getOfflineManglishReply(matchedIntent: string | undefined, fallbackReply: string): string {
  if (matchedIntent && OFFLINE_MANGLISH_INTENTS[matchedIntent]) {
    return OFFLINE_MANGLISH_INTENTS[matchedIntent]!;
  }
  if (!MALAYALAM_RE.test(fallbackReply)) return fallbackReply;
  return "Ithinekkurich njangalude Contact page vazhi nerittu chodichaal team exact details tharam. Eth type project (website, web app, custom software) aanu ningalk vendath?";
}

/** Graceful reply in non-English languages when Gemini AI isn't configured. */
export function getOfflineLocalizedNote(lang: ReplyLanguage): string | null {
  switch (lang.code) {
    case "hi":
      return "नमस्ते! मैं Oxiford Technologies का AI assistant हूँ। अभी live multilingual AI उपलब्ध नहीं है, इसलिए कृपया हमारे Contact पेज पर अपना संदेश भेजें या English/Malayalam/Manglish में पूछें।";
    case "hinglish":
      return "Namaste! Main Oxiford Technologies ka AI assistant hoon. Aap Website, Software, Mobile App ya Quotation ke baare mein pooch sakte hain. Detailed help ke liye Contact page par details share karein!";
    case "ta":
      return "வணக்கம்! நான் Oxiford Technologies-இன் AI assistant. Website, Software அல்லது Project பற்றி எங்கள் Contact பக்கம் வழியாகத் தொடர்பு கொள்ளுங்கள்.";
    case "tanglish":
      return "Vanakkam! Naan Oxiford Technologies-oda AI assistant. Website, Software, App allathu Quotation pathi Contact page vazhiya engaloda team kitta pesalam!";
    case "ar":
      return "مرحباً! أنا المساعد الذكي لشركة Oxiford Technologies. يمكنك التواصل معنا مباشرة عبر صفحة Contact لمناقشة مشروعك.";
    default:
      return null;
  }
}

import { describe, expect, it } from "vitest";
import { industries } from "@/data/industries";
import { projects } from "@/data/projects";
import { services } from "@/data/services";
import { faqs, processSteps, reasons, site, technologies } from "@/data/site";
import { buildSystemPrompt, processChatTurn, type ChatKnowledge } from "./engine";
import { DEFAULT_KNOWLEDGE_ENTRIES } from "./knowledge-base";
import { getManglishReplyForTurn, MANGLISH_INTENT_REPLIES } from "./manglish-replies";
import {
  detectReplyLanguage,
  doesReplyMatchLanguage,
  getLocalizedLeadMessage,
  getOfflineManglishReply,
} from "./multilingual";

const kb: ChatKnowledge = {
  companyName: site.name,
  legalName: site.legalName,
  tagline: site.tagline,
  description: site.description,
  email: site.email,
  phone: "",
  address: "",
  location: { city: site.location.city, region: site.location.region, country: site.location.country },
  services,
  projects,
  industries,
  faqs: [...faqs],
  processSteps,
  technologies,
  reasons,
  posts: [],
};

describe("Universal multilingual detection & script matching", () => {
  it("detects English, Malayalam script, and Manglish accurately", () => {
    expect(detectReplyLanguage("How much does a website cost?").code).toBe("en");
    expect(detectReplyLanguage("ഒരു വെബ്സൈറ്റ് ഉണ്ടാക്കാൻ എത്ര രൂപയാകും?").code).toBe("ml");
    expect(detectReplyLanguage("Enik oru website venam, ethra aakum?").code).toBe("manglish");
  });

  it("detects major Indian scripts and Romanized dialects", () => {
    expect(detectReplyLanguage("मुझे एक वेबसाइट बनवानी है").code).toBe("hi");
    expect(detectReplyLanguage("Mujhe ek website chahiye, kitna kharcha hoga?").code).toBe("hinglish");
    expect(detectReplyLanguage("எனக்கு ஒரு வெப்சைட் வேண்டும்").code).toBe("ta");
    expect(detectReplyLanguage("Enakku oru website venum, evlo aagum?").code).toBe("tanglish");
    expect(detectReplyLanguage("నాకు ఒక వెబ్‌సైట్ కావాలి").code).toBe("te");
    expect(detectReplyLanguage("ನನಗೆ ಒಂದು ವೆಬ್‌ಸೈಟ್ ಬೇಕು").code).toBe("kn");
    expect(detectReplyLanguage("আমার একটি ওয়েবসাইট দরকার").code).toBe("bn");
    expect(detectReplyLanguage("મારે એક વેબસાઇટ જોઈએ છે").code).toBe("gu");
    expect(detectReplyLanguage("ਮੈਨੂੰ ਇੱਕ ਵੈੱਬਸਾਈਟ ਚਾਹੀਦੀ ਹੈ").code).toBe("pa");
  });

  it("detects global scripts and Latin-script languages", () => {
    expect(detectReplyLanguage("أريد موقع إلكتروني لشركتي").code).toBe("ar");
    expect(detectReplyLanguage("你好，我想做一个网站").code).toBe("zh");
    expect(detectReplyLanguage("ウェブサイトを作りたいです").code).toBe("ja");
    expect(detectReplyLanguage("웹사이트를 만들고 싶습니다").code).toBe("ko");
    expect(detectReplyLanguage("Привет, сколько стоит сайт?").code).toBe("ru");
    expect(detectReplyLanguage("Hola, cuánto cuesta una página web?").code).toBe("es");
    expect(detectReplyLanguage("Bonjour, combien coûte un site web?").code).toBe("fr");
    expect(detectReplyLanguage("Hallo, was kostet eine Website?").code).toBe("de");
  });

  it("catches script mismatches so Manglish never returns Malayalam script", () => {
    const manglish = detectReplyLanguage("Enik oru website venam");
    expect(doesReplyMatchLanguage("തീർച്ചയായും! വെബ്സൈറ്റ് ഉണ്ടാക്കാം", manglish)).toBe(false);
    expect(doesReplyMatchLanguage("Theerchayayum! Ningalkku eth type website aanu vendath?", manglish)).toBe(true);

    const hindi = detectReplyLanguage("मुझे वेबसाइट चाहिए");
    expect(doesReplyMatchLanguage("We build websites.", hindi)).toBe(false);
    expect(doesReplyMatchLanguage("हम वेबसाइट बनाते हैं।", hindi)).toBe(true);
  });

  it("returns localized lead status messages and offline Manglish fallback in the right script", () => {
    expect(getLocalizedLeadMessage("ok", detectReplyLanguage("Website venam"))).toContain("Nandi!");
    expect(getLocalizedLeadMessage("ok", detectReplyLanguage("വെബ്സൈറ്റ് വേണം"))).toContain("നന്ദി!");
    expect(getLocalizedLeadMessage("ok", detectReplyLanguage("Need a website"))).toContain("Thank you!");

    const offline = getOfflineManglishReply("ml_price", "വെബ്സൈറ്റിന്റെ വില");
    expect(offline).not.toMatch(/[\u0D00-\u0D7F]/);
    expect(offline).toContain("quotation");
  });

  it("embeds strict language & script mirroring instructions in buildSystemPrompt", () => {
    const manglish = detectReplyLanguage("Enik oru website venam");
    const prompt = buildSystemPrompt(kb, [], { preferredLanguage: "manglish" }, manglish, "We build websites.");
    expect(prompt).toContain("Manglish");
    expect(prompt).toContain("NEVER output Malayalam Unicode script");
    expect(prompt).toContain("VERIFIED FACTUAL ANSWER TO ADAPT");
  });

  it("provides pure Latin-script Manglish answers for every single built-in KB intent with zero leaks", () => {
    const missing: string[] = [];
    for (const entry of DEFAULT_KNOWLEDGE_ENTRIES) {
      if (!MANGLISH_INTENT_REPLIES[entry.intent]) {
        missing.push(entry.intent);
      }
    }
    expect(missing).toEqual([]);

    for (const [intent, text] of Object.entries(MANGLISH_INTENT_REPLIES)) {
      expect(text.trim().length, `empty reply for ${intent}`).toBeGreaterThan(5);
      expect(text, `Malayalam Unicode leaked in ${intent}`).not.toMatch(/[\u0D00-\u0D7F]/);
      expect(text, `forbidden name leaked in ${intent}`).not.toMatch(/anwarsha/i);
      expect(text, `GitHub URL leaked in ${intent}`).not.toMatch(/github\.com/i);
    }
  });

  it("answers real-world Manglish queries accurately in Latin script without Gemini", () => {
    const cases: Array<{ q: string; expectAny: RegExp }> = [
      { q: "Enikk oru website venam", expectAny: /website/i },
      { q: "Website undakkan ethra roopa aakum?", expectAny: /pages|features|vila/i },
      { q: "Ningal enthokke service aanu cheyyunnath?", expectAny: /Website Development/i },
      { q: "Ningalude projects ethokke?", expectAny: /Chankile Biriyani|Skillera|UrbanDrive/i },
      { q: "Skillera kurich parayamo?", expectAny: /Skillera/i },
      { q: "Tech stack entha use cheyyunnath?", expectAny: /Next\.js|Supabase/i },
      { q: "Office evideyanu?", expectAny: /Thodupuzha/i },
      { q: "Phone number tharamo?", expectAny: /9188228991/ },
      { q: "Email id entha?", expectAny: /oxifordtechnologies@gmail\.com/i },
      { q: "Billing software undakkamo?", expectAny: /billing|invoices/i },
      { q: "Gym software venam", expectAny: /membership|attendance/i },
      { q: "CRM software cheyyumo?", expectAny: /CRM/i },
      { q: "Website google-il varumo?", expectAny: /Google|SEO/i },
      { q: "How do you work? Process entha?", expectAny: /Discover|Plan|Design/i },
      { q: "Why choose oxiford?", expectAny: /workflow/i },
      { q: "Malayalam ariyamo?", expectAny: /Manglish/i },
      { q: "Nandi", expectAny: /santhosham/i },
    ];

    for (const c of cases) {
      const turn = processChatTurn(c.q, kb);
      const reply = getManglishReplyForTurn(turn, kb, c.q);
      expect(reply, `failed for "${c.q}" (intent=${turn.matchedIntent})`).not.toMatch(/[\u0D00-\u0D7F]/);
      expect(reply, `unexpected reply for "${c.q}" (intent=${turn.matchedIntent}): ${reply}`).toMatch(c.expectAny);
      expect(reply, `fallback used for "${c.q}" (intent=${turn.matchedIntent})`).not.toContain("confirmed info ente kayyil ippol illa");
    }
  });
});

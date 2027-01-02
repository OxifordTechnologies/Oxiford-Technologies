import { after, NextResponse } from "next/server";
import { z } from "zod";
import { industries } from "@/data/industries";
import { processSteps, reasons, site, technologies } from "@/data/site";
import {
  buildSystemPrompt,
  mergeKnowledgeEntries,
  processChatTurn,
  retrieveRelevantEntries,
  type ChatContext,
  type ChatKnowledge,
} from "@/lib/chat/engine";
import {
  detectReplyLanguage,
  doesReplyMatchLanguage,
  getLocalizedLeadMessage,
  getOfflineLocalizedNote,
  type ReplyLanguage,
} from "@/lib/chat/multilingual";
import { getManglishReplyForTurn } from "@/lib/chat/manglish-replies";
import { getPosts } from "@/services/blog";
import { createChatLead, getChatbotKnowledgeEntries, logUnansweredQuestion } from "@/services/chatbot";
import { getFaqs } from "@/services/faqs";
import { getProjects } from "@/services/projects";
import { getServices } from "@/services/services";
import { getSiteSettings } from "@/services/settings";

export const runtime = "nodejs";

const leadDraftSchema = z
  .object({
    stage: z.enum(["idle", "collecting", "awaiting_consent", "submitted"]).optional(),
    fullName: z.string().max(120).optional(),
    company: z.string().max(120).optional(),
    email: z.string().max(254).optional(),
    phone: z.string().max(40).optional(),
    projectType: z.string().max(80).optional(),
    message: z.string().max(1000).optional(),
    budgetRange: z.string().max(60).optional(),
    timeline: z.string().max(80).optional(),
    consent: z.boolean().optional(),
  })
  .optional();

const chatContextSchema = z
  .object({
    activeTopic: z.string().max(120).optional(),
    activeService: z.string().max(80).optional(),
    activeIntent: z.string().max(80).optional(),
    preferredLanguage: z.enum(["en", "ml", "manglish"]).optional(),
    greeted: z.boolean().optional(),
    lead: leadDraftSchema,
  })
  .optional();

const chatSchema = z.object({
  message: z.string().trim().min(1, "Enter a message.").max(600, "Message is too long."),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(1000),
      }),
    )
    .max(12)
    .optional(),
  context: chatContextSchema,
});

// Lightweight per-instance rate limit: 30 messages / minute / IP.
const hits = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 500) {
    for (const [key, entry] of hits) {
      if (now > entry.resetAt) hits.delete(key);
    }
  }
  const entry = hits.get(ip);
  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

function sanitizeAiOutput(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  // Block accidental prompt/credential leaks or forbidden names.
  if (/(system prompt|service_role_key|gemini_api_key|anwarsha)/i.test(trimmed)) {
    return null;
  }
  // Strip any GitHub repository URLs if hallucinated.
  const withoutGithub = trimmed.replace(/https?:\/\/(?:www\.)?github\.com\/\S+/gi, "").replace(/\s{2,}/g, " ").trim();
  return withoutGithub || null;
}

async function tryGeminiReply(
  apiKey: string,
  kb: ChatKnowledge,
  message: string,
  history: Array<{ role: "user" | "assistant"; text: string }>,
  context: ChatContext,
  detectedLanguage: ReplyLanguage,
  verifiedDraftAnswer?: string,
): Promise<string | null> {
  const merged = mergeKnowledgeEntries(kb.chatbotEntries);
  const relevant = retrieveRelevantEntries(message, merged, 6, detectedLanguage.baseLang);
  const contents = [
    ...history.slice(-10).map((h) => ({
      role: h.role === "assistant" ? "model" : "user",
      parts: [{ text: h.text }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8500),
      body: JSON.stringify({
        system_instruction: {
          parts: [
            { text: buildSystemPrompt(kb, relevant, context, detectedLanguage, verifiedDraftAnswer) },
          ],
        },
        contents,
        generationConfig: {
          temperature: verifiedDraftAnswer ? 0.25 : 0.45,
          maxOutputTokens: detectedLanguage.isNonLatin ? 560 : 420,
        },
      }),
    },
  );
  if (!res.ok) return null;
  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ? sanitizeAiOutput(text) : null;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many messages. Please wait a moment and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid message." },
      { status: 422 },
    );
  }

  const detectedLang = detectReplyLanguage(parsed.data.message);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  const [services, projects, faqs, settings, posts, chatbotEntries] = await Promise.all([
    getServices(),
    getProjects(),
    getFaqs(),
    getSiteSettings(),
    getPosts(),
    getChatbotKnowledgeEntries(),
  ]);

  const kb: ChatKnowledge = {
    companyName: settings.companyName || site.name,
    legalName: site.legalName,
    tagline: settings.tagline || site.tagline,
    description: settings.seoDescription || site.description,
    email: settings.email || site.email,
    phone: settings.phone || "",
    address: settings.address || "",
    location: { city: site.location.city, region: site.location.region, country: site.location.country },
    services,
    projects,
    industries,
    faqs,
    processSteps,
    technologies,
    reasons,
    posts,
    chatbotEntries,
  };

  const turn = processChatTurn(
    parsed.data.message,
    kb,
    parsed.data.context ?? {},
    parsed.data.history ?? [],
  );

  // Keep preferredLanguage aligned with DB CHECK constraint ('en' | 'ml' | 'manglish').
  const nextContext: ChatContext = {
    ...turn.context,
    preferredLanguage: detectedLang.baseLang,
  };

  // ── Handle consented lead submission truthfully against the real database ──
  if (turn.pendingLeadSubmission) {
    const leadResult = await createChatLead(turn.pendingLeadSubmission, { ip, userAgent });
    let reply = getLocalizedLeadMessage(leadResult, detectedLang);
    const links = [{ label: "Contact page", href: "/contact" }];
    const nextLeadState =
      leadResult === "ok" || leadResult === "duplicate"
        ? { stage: "submitted" as const }
        : nextContext.lead;

    if (apiKey && !["en", "ml", "manglish"].includes(detectedLang.code)) {
      try {
        const translated = await tryGeminiReply(
          apiKey,
          kb,
          parsed.data.message,
          parsed.data.history ?? [],
          nextContext,
          detectedLang,
          reply,
        );
        if (translated) reply = translated;
      } catch {
        // Keep clear English status message if translation fails.
      }
    }

    return NextResponse.json({
      ok: true,
      data: {
        reply,
        links,
        suggestions: ["Our Services", "Featured projects"],
        source: "knowledge" as const,
        context: { ...nextContext, lead: nextLeadState },
      },
    });
  }

  // ── Non-blocking logging of genuinely unanswered business questions ──
  if (turn.shouldLogUnanswered && !turn.containsSensitiveData) {
    const questionText = parsed.data.message;
    const baseLang = detectedLang.baseLang;
    after(async () => {
      await logUnansweredQuestion(questionText, baseLang);
    });
  }

  const isSecurityBlocked =
    turn.matchedIntent === "security_prompt_injection" || turn.containsSensitiveData;
  const replyMatchesLang = doesReplyMatchLanguage(turn.response.reply, detectedLang);

  // ── Universal Multilingual AI Reply (runs when unmatched OR when local KB language/script differs!) ──
  if (apiKey && !isSecurityBlocked && (!turn.skipAi || !replyMatchesLang)) {
    const shouldAnchorToDraft =
      turn.matchedIntent !== "fallback_unanswered" && turn.matchedConfidence >= 52;
    try {
      const aiText = await tryGeminiReply(
        apiKey,
        kb,
        parsed.data.message,
        parsed.data.history ?? [],
        nextContext,
        detectedLang,
        shouldAnchorToDraft ? turn.response.reply : undefined,
      );
      if (aiText) {
        return NextResponse.json({
          ok: true,
          data: {
            reply: aiText,
            links: turn.response.links,
            suggestions: turn.response.suggestions,
            source: "ai" as const,
            context: nextContext,
          },
        });
      }
    } catch {
      // Seamless fallback to local grounded knowledge engine.
    }
  }

  // ── Offline / no-API-key fallback: ensure Manglish gets accurate Latin-script answers across ALL 220+ intents & live site data ──
  let finalReply = turn.response.reply;
  if (detectedLang.code === "manglish") {
    finalReply = getManglishReplyForTurn(turn, kb, parsed.data.message);
  } else if (!replyMatchesLang && !isSecurityBlocked && turn.matchedIntent === "fallback_unanswered") {
    finalReply = getOfflineLocalizedNote(detectedLang) ?? finalReply;
  }

  return NextResponse.json({
    ok: true,
    data: {
      ...turn.response,
      reply: finalReply,
      context: nextContext,
    },
  });
}

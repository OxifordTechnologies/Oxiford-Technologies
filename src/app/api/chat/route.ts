import { NextResponse } from "next/server";
import { z } from "zod";
import { industries } from "@/data/industries";
import { processSteps, reasons, site, technologies } from "@/data/site";
import { answerFromKnowledge, buildSystemPrompt, type ChatKnowledge } from "@/lib/chat/engine";
import { getPosts } from "@/services/blog";
import { getFaqs } from "@/services/faqs";
import { getProjects } from "@/services/projects";
import { getServices } from "@/services/services";
import { getSiteSettings } from "@/services/settings";

export const runtime = "nodejs";

const chatSchema = z.object({
  message: z.string().trim().min(1, "Enter a message.").max(600, "Message is too long."),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(1000),
      }),
    )
    .max(8)
    .optional(),
});

// Lightweight per-instance rate limit: 30 messages / minute / IP.
const hits = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

async function tryGeminiReply(
  apiKey: string,
  kb: ChatKnowledge,
  message: string,
  history: Array<{ role: "user" | "assistant"; text: string }>,
): Promise<string | null> {
  const contents = [
    ...history.map((h) => ({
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
      signal: AbortSignal.timeout(6000),
      body: JSON.stringify({
        system_instruction: { parts: [{ text: buildSystemPrompt(kb) }] },
        contents,
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 420,
        },
      }),
    },
  );
  if (!res.ok) return null;
  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  return text || null;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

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

  const [services, projects, faqs, settings, posts] = await Promise.all([
    getServices(),
    getProjects(),
    getFaqs(),
    getSiteSettings(),
    getPosts(),
  ]);

  const kb: ChatKnowledge = {
    companyName: settings.companyName || site.name,
    legalName: site.legalName,
    tagline: settings.tagline || site.tagline,
    description: settings.seoDescription || site.description,
    email: settings.email || site.email,
    phone: settings.phone || "",
    address: settings.address || "",
    founder: site.founder,
    location: { city: site.location.city, region: site.location.region, country: site.location.country },
    services,
    projects,
    industries,
    faqs,
    processSteps,
    technologies,
    reasons,
    posts,
  };

  const fallback = answerFromKnowledge(parsed.data.message, kb, parsed.data.history?.length ?? 0);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey) {
    try {
      const aiText = await tryGeminiReply(apiKey, kb, parsed.data.message, parsed.data.history ?? []);
      if (aiText) {
        return NextResponse.json({
          ok: true,
          data: {
            reply: aiText,
            links: fallback.links,
            suggestions: fallback.suggestions,
            source: "ai" as const,
          },
        });
      }
    } catch {
      // Seamless fallback to local grounded knowledge engine.
    }
  }

  return NextResponse.json({ ok: true, data: fallback });
}

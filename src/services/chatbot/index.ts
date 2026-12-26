import "server-only";
import { cache } from "react";
import { createServiceClient } from "@/lib/supabase/admin";
import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import { createEnquiry } from "@/services/enquiries";
import { contactSchema, projectTypes } from "@/lib/validation/contact";
import { normalizeText, type ChatLanguage, type LeadDraft } from "@/lib/chat/engine";
import type { KnowledgeEntry } from "@/lib/chat/knowledge-base";
import type { ChatbotKnowledgeRow } from "@/types/admin";

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message ?? "");
}

function rowToEntry(row: ChatbotKnowledgeRow): KnowledgeEntry {
  const safeLinks = Array.isArray(row.links)
    ? row.links.filter(
        (l): l is { label: string; href: string } =>
          Boolean(l && typeof l.label === "string" && typeof l.href === "string"),
      )
    : [];
  return {
    id: row.id,
    category: row.category,
    intent: row.intent,
    question: row.question,
    variations: Array.isArray(row.variations) ? row.variations : [],
    answer: row.answer,
    keywords: Array.isArray(row.keywords) ? row.keywords : [],
    language: row.language,
    priority: row.priority,
    links: safeLinks.length > 0 ? safeLinks : undefined,
    suggestions: Array.isArray(row.suggestions) && row.suggestions.length > 0 ? row.suggestions : undefined,
    isActive: row.is_active,
  };
}

/**
 * Loads ALL chatbot_knowledge rows (including inactive ones so admins can suppress built-in intents).
 * Falls back gracefully to [] when Supabase isn't configured or migration 0010 hasn't been run yet.
 */
export const getChatbotKnowledgeEntries = cache(async (): Promise<KnowledgeEntry[]> => {
  if (!isSupabaseConfigured()) return [];
  try {
    // Use public client so anonymous visitors only see active rows; wait — if we want inactive DB overrides
    // to remain silent without exposing inactive content, public anon client reading active rows is safest.
    const { data, error } = await createPublicClient()
      .from("chatbot_knowledge")
      .select("id,category,intent,question,variations,answer,keywords,language,priority,links,suggestions,is_active")
      .eq("is_active", true)
      .order("priority", { ascending: false });

    if (error) {
      if (!isMissingTableError(error)) {
        console.error("[chatbot] failed to load knowledge base:", error.message);
      }
      return [];
    }
    return ((data ?? []) as ChatbotKnowledgeRow[]).map(rowToEntry);
  } catch (err) {
    console.error("[chatbot] unexpected KB read error:", err);
    return [];
  }
});

/**
 * Best-effort logging of genuinely unanswered business questions for admin review.
 * Never throws and never blocks the chat response.
 */
export async function logUnansweredQuestion(question: string, language: ChatLanguage): Promise<void> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  const cleaned = question.trim().slice(0, 600);
  const normalized = normalizeText(cleaned).slice(0, 600);
  if (normalized.length < 2) return;

  try {
    const supabase = createServiceClient();
    const { data: existing, error: selectErr } = await supabase
      .from("chatbot_unanswered_questions")
      .select("id,hit_count,status")
      .eq("normalized_question", normalized)
      .maybeSingle();

    if (selectErr) {
      if (!isMissingTableError(selectErr)) {
        console.error("[chatbot] unanswered lookup failed:", selectErr.message);
      }
      return;
    }

    if (existing) {
      await supabase
        .from("chatbot_unanswered_questions")
        .update({
          hit_count: (existing.hit_count ?? 1) + 1,
          last_asked_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
    } else {
      await supabase.from("chatbot_unanswered_questions").insert({
        question: cleaned,
        normalized_question: normalized,
        language,
        hit_count: 1,
        status: "open",
        last_asked_at: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error("[chatbot] unanswered log failed:", err);
  }
}

export type ChatLeadResult = "ok" | "duplicate" | "rate_limited" | "not_configured" | "error";

/**
 * Validates and saves a consented chatbot lead into `public.enquiries`
 * with 24-hour duplicate prevention on (email, project_type).
 */
export async function createChatLead(
  lead: LeadDraft,
  ctx: { ip: string; userAgent: string },
): Promise<ChatLeadResult> {
  if (!lead.consent) return "error";
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return "not_configured";
  }

  const safeProjectType = (projectTypes as readonly string[]).includes(lead.projectType ?? "")
    ? (lead.projectType as (typeof projectTypes)[number])
    : "Other";

  const parsed = contactSchema.safeParse({
    fullName: (lead.fullName ?? "").trim(),
    email: (lead.email ?? "").trim().toLowerCase(),
    phone: (lead.phone ?? "").trim(),
    company: (lead.company ?? "").trim(),
    subject: `Chatbot enquiry — ${safeProjectType}`,
    projectType: safeProjectType,
    budgetRange: "",
    message:
      lead.message && lead.message.trim().length >= 10
        ? lead.message.trim().slice(0, 5000)
        : `Submitted via Oxiford website chatbot for ${safeProjectType}${lead.company ? ` (${lead.company})` : ""}.`,
    website: "",
  });

  if (!parsed.success) {
    return "error";
  }

  try {
    const supabase = createServiceClient();
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: dupErr } = await supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .ilike("email", parsed.data.email)
      .eq("project_type", parsed.data.projectType)
      .gte("created_at", since);

    if (dupErr) {
      console.error("[chatbot] duplicate check failed:", dupErr.message);
      return "error";
    }
    if ((count ?? 0) > 0) {
      return "duplicate";
    }

    const result = await createEnquiry(parsed.data, ctx);
    return result;
  } catch (err) {
    console.error("[chatbot] createChatLead error:", err);
    return "error";
  }
}

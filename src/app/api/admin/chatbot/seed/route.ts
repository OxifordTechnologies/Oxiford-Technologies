import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { PUBLIC_CACHE_TAGS, revalidatePublicTags } from "@/lib/cache/public-cache";
import { DEFAULT_KNOWLEDGE_ENTRIES } from "@/lib/chat/knowledge-base";

/** Admin-only endpoint to import the built-in multilingual dataset, skipping intents that already exist. */
export async function POST() {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;

  const { data: existing, error: fetchErr } = await auth.supabase
    .from("chatbot_knowledge")
    .select("intent");

  if (fetchErr) {
    const missing =
      fetchErr.code === "42P01" ||
      fetchErr.code === "PGRST205" ||
      /does not exist|schema cache/i.test(fetchErr.message ?? "");
    return NextResponse.json(
      {
        ok: false,
        error: missing
          ? "Please run supabase/migrations/0010_chatbot_knowledge_base.sql in Supabase SQL Editor first."
          : fetchErr.message,
      },
      { status: missing ? 503 : 500 },
    );
  }

  const existingIntents = new Set((existing ?? []).map((r: { intent: string }) => r.intent));
  const toInsert = DEFAULT_KNOWLEDGE_ENTRIES.filter((entry) => !existingIntents.has(entry.intent)).map((entry) => ({
    category: entry.category,
    intent: entry.intent,
    question: entry.question,
    variations: entry.variations,
    answer: entry.answer,
    keywords: entry.keywords,
    language: entry.language,
    priority: entry.priority,
    links: entry.links ?? [],
    suggestions: entry.suggestions ?? [],
    is_active: true,
    updated_by: auth.user.userId,
  }));

  if (toInsert.length === 0) {
    return NextResponse.json({
      ok: true,
      data: { inserted: 0, skipped: DEFAULT_KNOWLEDGE_ENTRIES.length, totalBuiltIn: DEFAULT_KNOWLEDGE_ENTRIES.length },
    });
  }

  const { error: insertErr } = await auth.supabase.from("chatbot_knowledge").insert(toInsert);
  if (insertErr) {
    return NextResponse.json({ ok: false, error: insertErr.message }, { status: 500 });
  }

  await logAuditEvent(auth.supabase, auth.user.userId, "chatbot.seed_defaults", "chatbot_knowledge", null, {
    inserted: toInsert.length,
    skipped: existingIntents.size,
  });

  revalidatePublicTags(PUBLIC_CACHE_TAGS.chatbot);

  return NextResponse.json({
    ok: true,
    data: {
      inserted: toInsert.length,
      skipped: DEFAULT_KNOWLEDGE_ENTRIES.length - toInsert.length,
      totalBuiltIn: DEFAULT_KNOWLEDGE_ENTRIES.length,
    },
  });
}

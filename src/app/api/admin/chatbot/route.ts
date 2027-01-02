import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { PUBLIC_CACHE_TAGS, revalidatePublicTags } from "@/lib/cache/public-cache";
import {
  chatbotKnowledgeSchema,
  chatbotUnansweredUpdateSchema,
  uuidSchema,
} from "@/lib/validation/admin";

function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message ?? "");
}

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const { searchParams } = request.nextUrl;
  const tab = searchParams.get("tab") === "unanswered" ? "unanswered" : "knowledge";
  const q = searchParams.get("q")?.trim();
  const category = searchParams.get("category")?.trim();
  const language = searchParams.get("language")?.trim();
  const status = searchParams.get("status")?.trim();

  if (tab === "unanswered") {
    let query = auth.supabase
      .from("chatbot_unanswered_questions")
      .select("*")
      .order("hit_count", { ascending: false })
      .order("last_asked_at", { ascending: false })
      .limit(200);

    if (status && status !== "all") query = query.eq("status", status);
    if (q) {
      const safe = q.replace(/[%_,]/g, "");
      query = query.ilike("question", `%${safe}%`);
    }

    const { data, error } = await query;
    if (error) {
      if (isMissingTable(error)) {
        return NextResponse.json({ ok: true, data: { items: [], migrationMissing: true } });
      }
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, data: { items: data ?? [], migrationMissing: false } });
  }

  let query = auth.supabase
    .from("chatbot_knowledge")
    .select("*")
    .order("priority", { ascending: false })
    .order("updated_at", { ascending: false })
    .limit(500);

  if (category && category !== "all") query = query.eq("category", category);
  if (language && language !== "all_filter") query = query.eq("language", language);
  if (status === "active") query = query.eq("is_active", true);
  if (status === "inactive") query = query.eq("is_active", false);
  if (q) {
    const safe = q.replace(/[%_,]/g, "");
    query = query.or(`question.ilike.%${safe}%,answer.ilike.%${safe}%,intent.ilike.%${safe}%,category.ilike.%${safe}%`);
  }

  const { data, error } = await query;
  if (error) {
    if (isMissingTable(error)) {
      return NextResponse.json({ ok: true, data: { items: [], migrationMissing: true } });
    }
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, data: { items: data ?? [], migrationMissing: false } });
}

export async function POST(request: Request) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = chatbotKnowledgeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Validation failed." },
      { status: 422 },
    );
  }

  const { resolve_unanswered_id, ...payload } = parsed.data;
  const { data, error } = await auth.supabase
    .from("chatbot_knowledge")
    .insert({
      ...payload,
      updated_by: auth.user.userId,
    })
    .select("*")
    .single();

  if (error) {
    if (isMissingTable(error)) {
      return NextResponse.json(
        { ok: false, error: "Database migration 0010_chatbot_knowledge_base.sql has not been run yet." },
        { status: 503 },
      );
    }
    if (error.code === "23505") {
      return NextResponse.json(
        { ok: false, error: `An entry with intent "${payload.intent}" already exists.` },
        { status: 409 },
      );
    }
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  if (resolve_unanswered_id) {
    await auth.supabase
      .from("chatbot_unanswered_questions")
      .update({ status: "resolved", resolved_knowledge_id: data.id })
      .eq("id", resolve_unanswered_id);
  }

  await logAuditEvent(auth.supabase, auth.user.userId, "chatbot.create", "chatbot_knowledge", data.id, {
    intent: data.intent,
    category: data.category,
  });

  revalidatePublicTags(PUBLIC_CACHE_TAGS.chatbot);

  return NextResponse.json({ ok: true, data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  if (body.target === "unanswered") {
    const parsed = chatbotUnansweredUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Validation failed." },
        { status: 422 },
      );
    }
    const { data, error } = await auth.supabase
      .from("chatbot_unanswered_questions")
      .update({
        status: parsed.data.status,
        resolved_knowledge_id: parsed.data.resolved_knowledge_id ?? null,
      })
      .eq("id", parsed.data.id)
      .select("*")
      .single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  }

  const idParsed = uuidSchema.safeParse(body.id);
  if (!idParsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid entry ID." }, { status: 422 });
  }

  // Allow quick active/inactive toggle without sending the full payload.
  if (Object.keys(body).length === 2 && typeof body.is_active === "boolean") {
    const { data, error } = await auth.supabase
      .from("chatbot_knowledge")
      .update({ is_active: body.is_active, updated_by: auth.user.userId })
      .eq("id", idParsed.data)
      .select("*")
      .single();
    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    await logAuditEvent(auth.supabase, auth.user.userId, "chatbot.toggle", "chatbot_knowledge", data.id, {
      is_active: data.is_active,
    });
    revalidatePublicTags(PUBLIC_CACHE_TAGS.chatbot);
    return NextResponse.json({ ok: true, data });
  }

  const parsed = chatbotKnowledgeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Validation failed." },
      { status: 422 },
    );
  }

  const { resolve_unanswered_id: _unused, ...payload } = parsed.data;
  void _unused;
  const { data, error } = await auth.supabase
    .from("chatbot_knowledge")
    .update({ ...payload, updated_by: auth.user.userId })
    .eq("id", idParsed.data)
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { ok: false, error: `Another entry already uses intent "${payload.intent}".` },
        { status: 409 },
      );
    }
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  await logAuditEvent(auth.supabase, auth.user.userId, "chatbot.update", "chatbot_knowledge", data.id, {
    intent: data.intent,
    category: data.category,
  });
  revalidatePublicTags(PUBLIC_CACHE_TAGS.chatbot);
  return NextResponse.json({ ok: true, data });
}

export async function DELETE(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;

  const target = request.nextUrl.searchParams.get("target") === "unanswered" ? "unanswered" : "knowledge";
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const idParsed = uuidSchema.safeParse(id);
  if (!idParsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid identifier." }, { status: 422 });
  }

  const table = target === "unanswered" ? "chatbot_unanswered_questions" : "chatbot_knowledge";
  const { error } = await auth.supabase.from(table).delete().eq("id", idParsed.data);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, `chatbot.delete_${target}`, table, idParsed.data);
  if (target === "knowledge") revalidatePublicTags(PUBLIC_CACHE_TAGS.chatbot);
  return NextResponse.json({ ok: true });
}

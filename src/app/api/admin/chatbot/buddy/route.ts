import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { PUBLIC_CACHE_TAGS, revalidatePublicTags } from "@/lib/cache/public-cache";
import { normalizeBuddyConfig } from "@/lib/chat/buddy-config";
import { buddyConfigSchema } from "@/lib/validation/admin";

export async function GET() {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("site_settings")
    .select("value,updated_at")
    .eq("key", "chatbot_buddy")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    data: normalizeBuddyConfig(data?.value),
    updatedAt: data?.updated_at ?? null,
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = buddyConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid Oxiford Buddy settings." },
      { status: 422 },
    );
  }

  const normalized = normalizeBuddyConfig(parsed.data);

  const { data, error } = await auth.supabase
    .from("site_settings")
    .upsert(
      {
        key: "chatbot_buddy",
        value: normalized,
        is_public: true,
        updated_by: auth.user.userId,
      },
      { onConflict: "key" },
    )
    .select("value,updated_at")
    .single();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  await logAuditEvent(
    auth.supabase,
    auth.user.userId,
    "chatbot_buddy.updated",
    "site_settings",
    "chatbot_buddy",
    {
      enabled: normalized.enabled,
      name: normalized.name,
      avatarPreset: normalized.avatarPreset,
      launcherSize: normalized.launcherSize,
      popOutFrequency: normalized.popOutFrequency,
    },
  );

  revalidatePublicTags(PUBLIC_CACHE_TAGS.settings);
  revalidatePath("/", "layout");

  return NextResponse.json({
    ok: true,
    data: normalizeBuddyConfig(data.value),
    updatedAt: data.updated_at,
  });
}

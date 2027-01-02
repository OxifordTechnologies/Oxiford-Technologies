import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { PUBLIC_CACHE_TAGS, revalidatePublicTags } from "@/lib/cache/public-cache";
import { normalizeFestivalThemeConfig } from "@/lib/festivals/themes";
import { festivalThemeConfigSchema } from "@/lib/validation/admin";

export async function GET() {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("site_settings")
    .select("value,updated_at")
    .eq("key", "festival_theme")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    data: normalizeFestivalThemeConfig(data?.value),
    updatedAt: data?.updated_at ?? null,
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = festivalThemeConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid festival theme configuration." },
      { status: 422 },
    );
  }

  const { data, error } = await auth.supabase
    .from("site_settings")
    .upsert(
      {
        key: "festival_theme",
        value: parsed.data,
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
    "festival_theme.updated",
    "site_settings",
    "festival_theme",
    {
      activeTheme: parsed.data.activeTheme,
      showBanner: parsed.data.showBanner,
      showEffects: parsed.data.showEffects,
      applyPalette: parsed.data.applyPalette,
      intensity: parsed.data.intensity,
    },
  );

  // Immediately invalidate cached public layout & pages so visitors see the theme without delay.
  revalidatePublicTags(PUBLIC_CACHE_TAGS.settings);
  revalidatePath("/", "layout");

  return NextResponse.json({
    ok: true,
    data: normalizeFestivalThemeConfig(data.value),
    updatedAt: data.updated_at,
  });
}

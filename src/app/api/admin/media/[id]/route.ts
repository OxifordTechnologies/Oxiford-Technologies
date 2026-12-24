import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { mediaMetaUpdateSchema, uuidSchema } from "@/lib/validation/admin";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid asset ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = mediaMetaUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Invalid metadata." }, { status: 422 });

  const { data, error } = await auth.supabase.from("media_assets").update(parsed.data).eq("id", id).select("*").maybeSingle();
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "Asset not found." }, { status: 404 });

  return NextResponse.json({ ok: true, data });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid asset ID." }, { status: 400 });

  const { data: asset, error: findErr } = await auth.supabase
    .from("media_assets")
    .select("bucket,path,file_name")
    .eq("id", id)
    .maybeSingle();

  if (findErr) return NextResponse.json({ ok: false, error: findErr.message }, { status: 500 });
  if (!asset) return NextResponse.json({ ok: false, error: "Asset not found." }, { status: 404 });

  await auth.supabase.storage.from(asset.bucket).remove([asset.path]);
  const { error } = await auth.supabase.from("media_assets").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, "media.deleted", "media_asset", id, { file_name: asset.file_name });
  return NextResponse.json({ ok: true });
}

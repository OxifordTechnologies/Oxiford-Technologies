import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { uuidSchema } from "@/lib/validation/admin";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid asset ID." }, { status: 400 });

  const { data: asset, error } = await auth.supabase
    .from("media_assets")
    .select("bucket,path,is_private")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!asset) return NextResponse.json({ ok: false, error: "Asset not found." }, { status: 404 });

  if (!asset.is_private && asset.bucket === "site-media") {
    const { data: pub } = auth.supabase.storage.from("site-media").getPublicUrl(asset.path);
    return NextResponse.json({ ok: true, data: { url: pub.publicUrl, expiresIn: null } });
  }

  const { data: signed, error: signErr } = await auth.supabase.storage
    .from(asset.bucket)
    .createSignedUrl(asset.path, 300);

  if (signErr || !signed) {
    return NextResponse.json({ ok: false, error: signErr?.message ?? "Could not sign URL." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, data: { url: signed.signedUrl, expiresIn: 300 } });
}

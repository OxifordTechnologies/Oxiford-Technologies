import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { uuidSchema } from "@/lib/validation/admin";

const PUBLIC_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const PRIVATE_MIMES = new Set([
  ...PUBLIC_MIMES,
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "text/csv",
  "application/zip",
]);
const PUBLIC_MAX = 5 * 1024 * 1024; // 5 MB
const PRIVATE_MAX = 15 * 1024 * 1024; // 15 MB

function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const category = request.nextUrl.searchParams.get("category")?.trim();
  const q = request.nextUrl.searchParams.get("q")?.trim();
  const bucket = request.nextUrl.searchParams.get("bucket")?.trim();

  let query = auth.supabase.from("media_assets").select("*").order("created_at", { ascending: false }).limit(200);
  if (category) query = query.eq("category", category);
  if (bucket) query = query.eq("bucket", bucket);
  if (q) {
    const safe = q.replace(/[%_,]/g, "");
    query = query.or(`file_name.ilike.%${safe}%,alt_text.ilike.%${safe}%`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const items = (data ?? []).map((row) => {
    if (row.bucket === "site-media" && !row.is_private) {
      const { data: pub } = auth.supabase.storage.from("site-media").getPublicUrl(row.path);
      return { ...row, public_url: pub.publicUrl };
    }
    return { ...row, public_url: null };
  });

  return NextResponse.json({ ok: true, data: items });
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid upload request." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "No file provided." }, { status: 400 });
  }

  const categoryRaw = String(form.get("category") ?? "website");
  const allowedCategories = ["website", "portfolio", "project_document", "customer_attachment"];
  const category = allowedCategories.includes(categoryRaw) ? categoryRaw : "website";
  const isPrivate = category === "project_document" || category === "customer_attachment" || form.get("is_private") === "true";
  const bucket = isPrivate ? "private-documents" : "site-media";
  const allowedMimes = isPrivate ? PRIVATE_MIMES : PUBLIC_MIMES;
  const maxBytes = isPrivate ? PRIVATE_MAX : PUBLIC_MAX;

  if (!allowedMimes.has(file.type)) {
    return NextResponse.json(
      { ok: false, error: isPrivate ? "Unsupported document file type." : "Public images must be JPEG, PNG, WebP, or AVIF." },
      { status: 415 },
    );
  }
  if (file.size <= 0 || file.size > maxBytes) {
    return NextResponse.json(
      { ok: false, error: `File size must be between 1 byte and ${isPrivate ? "15 MB" : "5 MB"}.` },
      { status: 413 },
    );
  }

  const altText = String(form.get("alt_text") ?? "").trim().slice(0, 300) || null;
  const customerIdRaw = String(form.get("customer_id") ?? "").trim();
  const projectIdRaw = String(form.get("client_project_id") ?? "").trim();
  const customerId = customerIdRaw && uuidSchema.safeParse(customerIdRaw).success ? customerIdRaw : null;
  const projectId = projectIdRaw && uuidSchema.safeParse(projectIdRaw).success ? projectIdRaw : null;

  const storagePath = `${category}/${new Date().toISOString().slice(0, 7)}/${randomUUID()}-${sanitizeFilename(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadErr } = await auth.supabase.storage.from(bucket).upload(storagePath, buffer, {
    contentType: file.type,
    upsert: false,
  });

  if (uploadErr) {
    return NextResponse.json({ ok: false, error: uploadErr.message }, { status: 500 });
  }

  const { data: asset, error: dbErr } = await auth.supabase
    .from("media_assets")
    .insert({
      bucket,
      path: storagePath,
      file_name: file.name.slice(0, 200),
      mime_type: file.type,
      size_bytes: file.size,
      alt_text: altText,
      category,
      is_private: isPrivate,
      customer_id: customerId,
      client_project_id: projectId,
      uploaded_by: auth.user.userId,
    })
    .select("*")
    .single();

  if (dbErr) {
    await auth.supabase.storage.from(bucket).remove([storagePath]);
    return NextResponse.json({ ok: false, error: dbErr.message }, { status: 500 });
  }

  let publicUrl: string | null = null;
  if (!isPrivate) {
    const { data: pub } = auth.supabase.storage.from(bucket).getPublicUrl(storagePath);
    publicUrl = pub.publicUrl;
  }

  await logAuditEvent(auth.supabase, auth.user.userId, "media.uploaded", "media_asset", asset.id, {
    bucket,
    category,
    file_name: asset.file_name,
  });

  return NextResponse.json({ ok: true, data: { ...asset, public_url: publicUrl } }, { status: 201 });
}

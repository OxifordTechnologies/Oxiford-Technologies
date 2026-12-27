import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { getSiteSettings } from "@/services/settings";
import { uuidSchema } from "@/lib/validation/admin";
import {
  DEFAULT_SRS_SETTINGS,
  SRS_STATUSES,
  getSrsStr,
  normalizeSrsData,
  normalizeSrsSignatures,
  type SrsSettings,
  type SrsSnapshot,
} from "@/lib/srs/schema";
import { calcCompletion, validateAll } from "@/lib/srs/validation";

const patchSchema = z.object({
  action: z.enum(["save", "submit", "regenerate"]).optional().default("save"),
  status: z.enum(SRS_STATUSES as unknown as [string, ...string[]]).optional(),
  current_step: z.coerce.number().int().min(1).max(12).optional(),
  customer_id: uuidSchema.nullable().optional().or(z.literal("")),
  client_project_id: uuidSchema.nullable().optional().or(z.literal("")),
  dirty: z.boolean().optional(),
  data: z.record(z.unknown()).optional(),
  agreement_signatures: z
    .object({
      customer: z.string().max(400_000).optional(),
      provider: z.string().max(400_000).optional(),
      customerName: z.string().max(120).optional(),
      customerDesignation: z.string().max(120).optional(),
      customerDate: z.string().max(120).optional(),
      providerName: z.string().max(120).optional(),
      providerDesignation: z.string().max(120).optional(),
      providerDate: z.string().max(120).optional(),
    })
    .optional(),
});

async function buildCurrentBrandSettings(): Promise<SrsSettings> {
  const site = await getSiteSettings();
  return {
    ...DEFAULT_SRS_SETTINGS,
    companyName: site.companyName || DEFAULT_SRS_SETTINGS.companyName,
    preparedBy: site.companyName || DEFAULT_SRS_SETTINGS.preparedBy,
    email: site.email || DEFAULT_SRS_SETTINGS.email,
    phone: site.phone || "",
    address: site.address || "",
    tagline: site.tagline || DEFAULT_SRS_SETTINGS.tagline,
    logo: "",
  };
}

async function generateNextDocId(
  supabase: Parameters<typeof logAuditEvent>[0],
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `OX-SRS-${year}-`;
  const { data } = await supabase
    .from("srs_documents")
    .select("doc_id")
    .ilike("doc_id", `${prefix}%`);

  let maxNum = 0;
  for (const row of (data ?? []) as Array<{ doc_id: string | null }>) {
    const id = row.doc_id ?? "";
    if (!id.startsWith(prefix)) continue;
    const parsedNum = parseInt(id.slice(prefix.length), 10);
    if (Number.isFinite(parsedNum) && parsedNum > maxNum) maxNum = parsedNum;
  }
  return `${prefix}${String(maxNum + 1).padStart(3, "0")}`;
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "Invalid SRS ID." }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("srs_documents")
    .select("*,customer:customers(id,full_name,company_name),client_project:client_projects(id,title)")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "SRS document not found." }, { status: 404 });
  return NextResponse.json({ ok: true, data });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "Invalid SRS ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
      { status: 422 },
    );
  }

  const { data: existing, error: fetchErr } = await auth.supabase
    .from("srs_documents")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr) return NextResponse.json({ ok: false, error: fetchErr.message }, { status: 500 });
  if (!existing) return NextResponse.json({ ok: false, error: "SRS document not found." }, { status: 404 });

  // ── Submit & freeze SRS snapshot ──
  if (parsed.data.action === "submit") {
    const workingData = normalizeSrsData(parsed.data.data ?? existing.data);
    const errors = validateAll(workingData);
    if (errors.length > 0) {
      return NextResponse.json(
        { ok: false, error: errors[0]?.message ?? "Required requirements are still missing.", errors },
        { status: 422 },
      );
    }

    const brandSettings = await buildCurrentBrandSettings();
    const by = auth.user.fullName || brandSettings.preparedBy || brandSettings.companyName;
    const now = new Date().toISOString();
    const prevSrs = existing.srs as SrsSnapshot | null;

    let docId = prevSrs?.docId || existing.doc_id || "";
    let version = brandSettings.defaultVersion || "1.0";
    let revisions = prevSrs?.revisions ?? [];

    if (!prevSrs) {
      docId = await generateNextDocId(auth.supabase);
      revisions = [{ version, date: now, by, description: "Initial issue" }];
    } else if (existing.dirty || parsed.data.dirty) {
      const parts = String(prevSrs.version || "1.0").split(".");
      const lastIdx = parts.length > 1 ? parts.length - 1 : 0;
      parts[lastIdx] = String((parseInt(parts[lastIdx] ?? "0", 10) || 0) + 1);
      version = parts.length > 1 ? parts.join(".") : `${prevSrs.version}.1`;
      revisions = [...revisions, { version, date: now, by, description: "Requirements updated and resubmitted" }];
    } else {
      version = prevSrs.version;
    }

    const snapshot: SrsSnapshot = {
      docId,
      version,
      generatedAt: now,
      revisions,
      snapshot: workingData,
      settings: brandSettings,
    };

    const { data: updated, error: updErr } = await auth.supabase
      .from("srs_documents")
      .update({
        doc_id: docId,
        title: getSrsStr(workingData, "projectName") || existing.title,
        customer_name: getSrsStr(workingData, "customerName") || existing.customer_name,
        status: "Under Review",
        completion: calcCompletion(workingData),
        dirty: false,
        data: workingData,
        srs: snapshot,
        agreement_signatures: { customer: "", provider: "" },
        updated_by: auth.user.userId,
      })
      .eq("id", id)
      .select("*,customer:customers(id,full_name,company_name),client_project:client_projects(id,title)")
      .single();

    if (updErr) return NextResponse.json({ ok: false, error: updErr.message }, { status: 500 });
    await logAuditEvent(auth.supabase, auth.user.userId, "srs.submit", "srs_documents", id, {
      doc_id: docId,
      version,
    });
    return NextResponse.json({ ok: true, data: updated });
  }

  // ── Regenerate PDF metadata with current company settings ──
  if (parsed.data.action === "regenerate") {
    const prevSrs = existing.srs as SrsSnapshot | null;
    if (!prevSrs) {
      return NextResponse.json({ ok: false, error: "Generate an SRS snapshot first." }, { status: 400 });
    }
    const brandSettings = await buildCurrentBrandSettings();
    const nextSrs: SrsSnapshot = { ...prevSrs, settings: brandSettings };
    const { data: updated, error: updErr } = await auth.supabase
      .from("srs_documents")
      .update({ srs: nextSrs, updated_by: auth.user.userId })
      .eq("id", id)
      .select("*,customer:customers(id,full_name,company_name),client_project:client_projects(id,title)")
      .single();
    if (updErr) return NextResponse.json({ ok: false, error: updErr.message }, { status: 500 });
    return NextResponse.json({ ok: true, data: updated });
  }

  // ── Standard save / autosave ──
  const patch: Record<string, unknown> = { updated_by: auth.user.userId };
  if (parsed.data.status !== undefined) patch.status = parsed.data.status;
  if (parsed.data.current_step !== undefined) patch.current_step = parsed.data.current_step;
  if (parsed.data.customer_id !== undefined) patch.customer_id = parsed.data.customer_id || null;
  if (parsed.data.client_project_id !== undefined) patch.client_project_id = parsed.data.client_project_id || null;
  if (parsed.data.dirty !== undefined) patch.dirty = parsed.data.dirty;
  if (parsed.data.agreement_signatures !== undefined) {
    patch.agreement_signatures = normalizeSrsSignatures(parsed.data.agreement_signatures);
  }
  if (parsed.data.data !== undefined) {
    const normalized = normalizeSrsData(parsed.data.data);
    patch.data = normalized;
    patch.title = getSrsStr(normalized, "projectName") || "Untitled project";
    patch.customer_name = getSrsStr(normalized, "customerName") || "";
    patch.completion = calcCompletion(normalized);
  }

  const { data: updated, error: updErr } = await auth.supabase
    .from("srs_documents")
    .update(patch)
    .eq("id", id)
    .select("*,customer:customers(id,full_name,company_name),client_project:client_projects(id,title)")
    .single();

  if (updErr) return NextResponse.json({ ok: false, error: updErr.message }, { status: 500 });
  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "Invalid SRS ID." }, { status: 400 });
  }

  const { error } = await auth.supabase.from("srs_documents").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, "srs.delete", "srs_documents", id);
  return NextResponse.json({ ok: true });
}

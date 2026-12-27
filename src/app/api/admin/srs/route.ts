import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { uuidSchema } from "@/lib/validation/admin";
import {
  SRS_STATUSES,
  getSrsStr,
  normalizeSrsData,
  normalizeSrsSignatures,
  type SrsData,
} from "@/lib/srs/schema";
import { calcCompletion } from "@/lib/srs/validation";

function isMissingTable(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message ?? "");
}

const createSchema = z.object({
  action: z.enum(["create", "duplicate", "import"]).optional().default("create"),
  source_id: uuidSchema.optional(),
  customer_id: uuidSchema.nullable().optional().or(z.literal("")),
  client_project_id: uuidSchema.nullable().optional().or(z.literal("")),
  title: z.string().trim().max(200).optional(),
  customer_name: z.string().trim().max(200).optional(),
  data: z.record(z.unknown()).optional(),
  payload: z.unknown().optional(),
});

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status")?.trim();

  let query = auth.supabase
    .from("srs_documents")
    .select(
      "id,doc_id,customer_id,client_project_id,title,customer_name,status,current_step,completion,dirty,data,srs,agreement_signatures,created_by,updated_by,created_at,updated_at,customer:customers(id,full_name,company_name),client_project:client_projects(id,title)",
    )
    .order("updated_at", { ascending: false })
    .limit(200);

  if (status && (SRS_STATUSES as readonly string[]).includes(status)) {
    query = query.eq("status", status);
  }
  if (q) {
    const safe = q.replace(/[%_,]/g, "");
    query = query.or(`title.ilike.%${safe}%,customer_name.ilike.%${safe}%,doc_id.ilike.%${safe}%`);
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

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request payload." },
      { status: 422 },
    );
  }

  // ── Duplicate an existing SRS project ──
  if (parsed.data.action === "duplicate" && parsed.data.source_id) {
    const { data: src, error: srcErr } = await auth.supabase
      .from("srs_documents")
      .select("*")
      .eq("id", parsed.data.source_id)
      .maybeSingle();
    if (srcErr) return NextResponse.json({ ok: false, error: srcErr.message }, { status: 500 });
    if (!src) return NextResponse.json({ ok: false, error: "Source SRS document not found." }, { status: 404 });

    const clonedData = normalizeSrsData(src.data);
    clonedData.projectName = `${getSrsStr(clonedData, "projectName") || src.title || "Untitled project"} (Copy)`;
    clonedData.confirmed = false;

    const { data: created, error } = await auth.supabase
      .from("srs_documents")
      .insert({
        doc_id: null,
        customer_id: src.customer_id,
        client_project_id: src.client_project_id,
        title: String(clonedData.projectName),
        customer_name: getSrsStr(clonedData, "customerName") || src.customer_name || "",
        status: "Draft",
        current_step: src.current_step ?? 1,
        completion: calcCompletion(clonedData),
        dirty: false,
        data: clonedData,
        srs: null,
        agreement_signatures: { customer: "", provider: "" },
        created_by: auth.user.userId,
        updated_by: auth.user.userId,
      })
      .select(
        "*,customer:customers(id,full_name,company_name),client_project:client_projects(id,title)",
      )
      .single();

    if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    await logAuditEvent(auth.supabase, auth.user.userId, "srs.duplicate", "srs_documents", created.id, {
      source_id: src.id,
    });
    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  }

  // ── Import legacy Oxiford SRS Studio JSON ──
  if (parsed.data.action === "import") {
    const rawPayload = parsed.data.payload as { format?: string; projects?: unknown[] } | null;
    if (!rawPayload || rawPayload.format !== "oxiford-srs" || !Array.isArray(rawPayload.projects)) {
      return NextResponse.json(
        { ok: false, error: "This is not a valid Oxiford SRS Studio export file." },
        { status: 422 },
      );
    }

    const rowsToInsert = rawPayload.projects.slice(0, 50).map((rawItem) => {
      const p = rawItem && typeof rawItem === "object" ? (rawItem as Record<string, unknown>) : {};
      const dataObj = normalizeSrsData(p.data);
      const statusStr = typeof p.status === "string" && (SRS_STATUSES as readonly string[]).includes(p.status)
        ? p.status
        : "Draft";
      const stepNum = Math.min(12, Math.max(1, Number(p.currentStep) || 1));
      const rawSrs = p.srs && typeof p.srs === "object" ? (p.srs as Record<string, unknown>) : null;
      return {
        doc_id: null, // avoid doc_id collisions when importing copies
        title: getSrsStr(dataObj, "projectName") || "Untitled project",
        customer_name: getSrsStr(dataObj, "customerName") || "",
        status: statusStr,
        current_step: stepNum,
        completion: calcCompletion(dataObj),
        dirty: p.dirty === true,
        data: dataObj,
        srs: rawSrs,
        agreement_signatures: normalizeSrsSignatures(p.agreementSignatures),
        created_by: auth.user.userId,
        updated_by: auth.user.userId,
      };
    });

    if (rowsToInsert.length === 0) {
      return NextResponse.json({ ok: false, error: "Export file contains no projects." }, { status: 422 });
    }

    const { data: inserted, error } = await auth.supabase
      .from("srs_documents")
      .insert(rowsToInsert)
      .select(
        "*,customer:customers(id,full_name,company_name),client_project:client_projects(id,title)",
      );

    if (error) {
      if (isMissingTable(error)) {
        return NextResponse.json(
          { ok: false, error: "Please run supabase/migrations/0011_srs_documents.sql in Supabase SQL Editor first." },
          { status: 503 },
        );
      }
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    await logAuditEvent(auth.supabase, auth.user.userId, "srs.import", "srs_documents", null, {
      count: inserted?.length ?? 0,
    });
    return NextResponse.json({ ok: true, data: { items: inserted ?? [], count: inserted?.length ?? 0 } }, { status: 201 });
  }

  // ── Create a new SRS project (optionally linked to Customer / Client Project) ──
  const normalizedData: SrsData = normalizeSrsData(parsed.data.data ?? {});
  const customerId = parsed.data.customer_id || null;
  const projectId = parsed.data.client_project_id || null;

  if (parsed.data.title && !getSrsStr(normalizedData, "projectName")) {
    normalizedData.projectName = parsed.data.title;
  }
  if (parsed.data.customer_name && !getSrsStr(normalizedData, "customerName")) {
    normalizedData.customerName = parsed.data.customer_name;
  }

  const title = getSrsStr(normalizedData, "projectName") || parsed.data.title || "Untitled project";
  const customerName = getSrsStr(normalizedData, "customerName") || parsed.data.customer_name || "";

  const { data: created, error } = await auth.supabase
    .from("srs_documents")
    .insert({
      customer_id: customerId,
      client_project_id: projectId,
      title,
      customer_name: customerName,
      status: "Draft",
      current_step: 1,
      completion: calcCompletion(normalizedData),
      dirty: false,
      data: normalizedData,
      srs: null,
      agreement_signatures: { customer: "", provider: "" },
      created_by: auth.user.userId,
      updated_by: auth.user.userId,
    })
    .select(
      "*,customer:customers(id,full_name,company_name),client_project:client_projects(id,title)",
    )
    .single();

  if (error) {
    if (isMissingTable(error)) {
      return NextResponse.json(
        { ok: false, error: "Please run supabase/migrations/0011_srs_documents.sql in Supabase SQL Editor first." },
        { status: 503 },
      );
    }
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  await logAuditEvent(auth.supabase, auth.user.userId, "srs.create", "srs_documents", created.id, { title });
  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}

import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { calculateDocumentTotals, quotationSchema } from "@/lib/validation/admin";

async function generateQuoteNumber(supabase: Awaited<ReturnType<typeof authorizeApi>> & { ok: true }) {
  const year = new Date().getUTCFullYear();
  const { count } = await supabase.supabase.from("quotations").select("id", { count: "exact", head: true });
  const seq = String((count ?? 0) + 1).padStart(3, "0");
  return `OX-Q-${year}-${seq}-${Math.floor(10 + Math.random() * 89)}`;
}

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const status = request.nextUrl.searchParams.get("status")?.trim();
  let query = auth.supabase
    .from("quotations")
    .select("*, customer:customers(id,full_name,company_name), client_project:client_projects(id,title), quotation_items(*)")
    .order("created_at", { ascending: false });

  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, data: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = quotationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid quotation." }, { status: 422 });
  }

  const d = parsed.data;
  const totals = calculateDocumentTotals(d.items, d.tax_rate, d.discount_amount);
  const quoteNumber = await generateQuoteNumber(auth);

  const { data: quote, error } = await auth.supabase
    .from("quotations")
    .insert({
      quote_number: quoteNumber,
      customer_id: d.customer_id || null,
      client_project_id: d.client_project_id || null,
      title: d.title,
      status: d.status,
      currency: d.currency,
      subtotal: totals.subtotal,
      tax_rate: totals.tax_rate,
      tax_amount: totals.tax_amount,
      discount_amount: totals.discount_amount,
      total_amount: totals.total_amount,
      valid_until: d.valid_until || null,
      notes: d.notes || "",
      created_by: auth.user.userId,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await auth.supabase.from("quotation_items").insert(
    totals.items.map((item) => ({ ...item, quotation_id: quote.id })),
  );

  await logAuditEvent(auth.supabase, auth.user.userId, "quotation.created", "quotation", quote.id, { quote_number: quoteNumber });
  return NextResponse.json({ ok: true, data: quote }, { status: 201 });
}

import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { calculateDocumentTotals, invoiceSchema } from "@/lib/validation/admin";

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const status = request.nextUrl.searchParams.get("status")?.trim();
  let query = auth.supabase
    .from("invoices")
    .select("*, customer:customers(id,full_name,company_name), client_project:client_projects(id,title), invoice_items(*), payments(*)")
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
  const parsed = invoiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid invoice." }, { status: 422 });
  }

  const d = parsed.data;
  const totals = calculateDocumentTotals(d.items, d.tax_rate, d.discount_amount);
  const year = new Date().getUTCFullYear();
  const { count } = await auth.supabase.from("invoices").select("id", { count: "exact", head: true });
  const invoiceNumber = `OX-INV-${year}-${String((count ?? 0) + 1).padStart(3, "0")}-${Math.floor(10 + Math.random() * 89)}`;

  const { data: invoice, error } = await auth.supabase
    .from("invoices")
    .insert({
      invoice_number: invoiceNumber,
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
      amount_paid: 0,
      issued_date: d.issued_date || new Date().toISOString().slice(0, 10),
      due_date: d.due_date || null,
      notes: d.notes || "",
      created_by: auth.user.userId,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await auth.supabase.from("invoice_items").insert(totals.items.map((item) => ({ ...item, invoice_id: invoice.id })));
  await logAuditEvent(auth.supabase, auth.user.userId, "invoice.created", "invoice", invoice.id, { invoice_number: invoiceNumber });
  return NextResponse.json({ ok: true, data: invoice }, { status: 201 });
}

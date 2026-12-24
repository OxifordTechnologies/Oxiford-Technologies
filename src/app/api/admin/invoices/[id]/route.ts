import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { calculateDocumentTotals, invoiceSchema, uuidSchema } from "@/lib/validation/admin";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid ID." }, { status: 400 });

  const { data, error } = await auth.supabase
    .from("invoices")
    .select("*, customer:customers(id,full_name,company_name), client_project:client_projects(id,title), invoice_items(*), payments(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "Invoice not found." }, { status: 404 });
  return NextResponse.json({ ok: true, data });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = invoiceSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid invoice update." }, { status: 422 });

  const d = parsed.data;
  const update: Record<string, unknown> = {};
  if (d.title !== undefined) update.title = d.title;
  if (d.status !== undefined) update.status = d.status;
  if (d.currency !== undefined) update.currency = d.currency;
  if (d.customer_id !== undefined) update.customer_id = d.customer_id || null;
  if (d.client_project_id !== undefined) update.client_project_id = d.client_project_id || null;
  if (d.issued_date !== undefined) update.issued_date = d.issued_date || null;
  if (d.due_date !== undefined) update.due_date = d.due_date || null;
  if (d.notes !== undefined) update.notes = d.notes || "";

  if (d.items) {
    const { data: current } = await auth.supabase.from("invoices").select("tax_rate,discount_amount").eq("id", id).maybeSingle();
    const totals = calculateDocumentTotals(
      d.items,
      d.tax_rate ?? Number(current?.tax_rate ?? 0),
      d.discount_amount ?? Number(current?.discount_amount ?? 0),
    );
    update.subtotal = totals.subtotal;
    update.tax_rate = totals.tax_rate;
    update.tax_amount = totals.tax_amount;
    update.discount_amount = totals.discount_amount;
    update.total_amount = totals.total_amount;

    await auth.supabase.from("invoice_items").delete().eq("invoice_id", id);
    await auth.supabase.from("invoice_items").insert(totals.items.map((item) => ({ ...item, invoice_id: id })));
  }

  const { data, error } = await auth.supabase.from("invoices").update(update).eq("id", id).select("*").maybeSingle();
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "Invoice not found." }, { status: 404 });

  await logAuditEvent(auth.supabase, auth.user.userId, "invoice.updated", "invoice", id, { status: data.status });
  return NextResponse.json({ ok: true, data });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid ID." }, { status: 400 });

  const { error } = await auth.supabase.from("invoices").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  await logAuditEvent(auth.supabase, auth.user.userId, "invoice.deleted", "invoice", id);
  return NextResponse.json({ ok: true });
}

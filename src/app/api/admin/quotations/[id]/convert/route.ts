import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { createNotification, logAuditEvent } from "@/lib/audit";
import { uuidSchema } from "@/lib/validation/admin";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid ID." }, { status: 400 });

  const { data: quote, error: qErr } = await auth.supabase
    .from("quotations")
    .select("*, quotation_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (qErr) return NextResponse.json({ ok: false, error: qErr.message }, { status: 500 });
  if (!quote) return NextResponse.json({ ok: false, error: "Quotation not found." }, { status: 404 });

  const year = new Date().getUTCFullYear();
  const { count } = await auth.supabase.from("invoices").select("id", { count: "exact", head: true });
  const invoiceNumber = `OX-INV-${year}-${String((count ?? 0) + 1).padStart(3, "0")}-${Math.floor(10 + Math.random() * 89)}`;

  const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const { data: invoice, error: iErr } = await auth.supabase
    .from("invoices")
    .insert({
      invoice_number: invoiceNumber,
      quotation_id: quote.id,
      customer_id: quote.customer_id,
      client_project_id: quote.client_project_id,
      title: quote.title,
      status: "Sent",
      currency: quote.currency,
      subtotal: quote.subtotal,
      tax_rate: quote.tax_rate,
      tax_amount: quote.tax_amount,
      discount_amount: quote.discount_amount,
      total_amount: quote.total_amount,
      amount_paid: 0,
      issued_date: new Date().toISOString().slice(0, 10),
      due_date: dueDate,
      notes: quote.notes,
      created_by: auth.user.userId,
    })
    .select("*")
    .single();

  if (iErr) return NextResponse.json({ ok: false, error: iErr.message }, { status: 500 });

  const items = (quote.quotation_items ?? []) as Array<{
    description: string;
    quantity: number;
    unit_price: number;
    line_total: number;
    display_order: number;
  }>;
  if (items.length) {
    await auth.supabase.from("invoice_items").insert(
      items.map((item) => ({
        invoice_id: invoice.id,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        line_total: item.line_total,
        display_order: item.display_order,
      })),
    );
  }

  await auth.supabase.from("quotations").update({ status: "Converted" }).eq("id", quote.id);

  await createNotification(auth.supabase, {
    type: "payment",
    title: `Invoice ${invoiceNumber} created`,
    message: `Converted from quotation ${quote.quote_number} (${quote.title}).`,
    link: "/admin/finance",
    dedupe_key: `invoice-created-${invoice.id}`,
  });

  await logAuditEvent(auth.supabase, auth.user.userId, "quotation.converted_to_invoice", "quotation", id, {
    invoice_id: invoice.id,
    invoice_number: invoiceNumber,
  });

  return NextResponse.json({ ok: true, data: invoice }, { status: 201 });
}

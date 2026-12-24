import { NextResponse, type NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { authorizeApi } from "@/lib/auth/require-admin";
import { createNotification, logAuditEvent } from "@/lib/audit";
import { paymentSchema, uuidSchema } from "@/lib/validation/admin";

type Params = { params: Promise<{ id: string }> };

async function recalculateInvoice(supabase: SupabaseClient, invoiceId: string) {
  const [{ data: invoice }, { data: payments }] = await Promise.all([
    supabase.from("invoices").select("total_amount,status,invoice_number").eq("id", invoiceId).maybeSingle(),
    supabase.from("payments").select("amount").eq("invoice_id", invoiceId),
  ]);
  if (!invoice) return null;

  const totalPaid = Math.round(((payments ?? []).reduce((sum, p) => sum + Number(p.amount), 0) + Number.EPSILON) * 100) / 100;
  const totalAmount = Number(invoice.total_amount);
  let nextStatus = invoice.status as string;
  if (invoice.status !== "Cancelled") {
    if (totalPaid >= totalAmount && totalAmount > 0) nextStatus = "Paid";
    else if (totalPaid > 0) nextStatus = "Partially Paid";
    else if (invoice.status === "Paid" || invoice.status === "Partially Paid") nextStatus = "Sent";
  }

  await supabase.from("invoices").update({ amount_paid: totalPaid, status: nextStatus }).eq("id", invoiceId);
  return { amount_paid: totalPaid, status: nextStatus, invoice_number: invoice.invoice_number };
}

export async function POST(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid invoice ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = paymentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid payment." }, { status: 422 });

  const { data: invoice } = await auth.supabase.from("invoices").select("currency,invoice_number").eq("id", id).maybeSingle();
  if (!invoice) return NextResponse.json({ ok: false, error: "Invoice not found." }, { status: 404 });

  const d = parsed.data;
  const { data: payment, error } = await auth.supabase
    .from("payments")
    .insert({
      invoice_id: id,
      amount: d.amount,
      currency: invoice.currency,
      payment_date: d.payment_date || new Date().toISOString().slice(0, 10),
      payment_method: d.payment_method,
      reference: d.reference || null,
      notes: d.notes || "",
      recorded_by: auth.user.userId,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const summary = await recalculateInvoice(auth.supabase, id);
  await createNotification(auth.supabase, {
    type: "payment",
    title: `Payment recorded (${invoice.invoice_number})`,
    message: `${invoice.currency} ${Number(d.amount).toFixed(2)} received via ${d.payment_method}.`,
    link: "/admin/finance",
  });
  await logAuditEvent(auth.supabase, auth.user.userId, "payment.recorded", "invoice", id, {
    amount: d.amount,
    method: d.payment_method,
  });

  return NextResponse.json({ ok: true, data: { payment, invoice: summary } }, { status: 201 });
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  const paymentId = request.nextUrl.searchParams.get("payment_id");
  if (!paymentId || !uuidSchema.safeParse(paymentId).success) {
    return NextResponse.json({ ok: false, error: "Invalid payment ID." }, { status: 400 });
  }

  const { error } = await auth.supabase.from("payments").delete().eq("id", paymentId).eq("invoice_id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const summary = await recalculateInvoice(auth.supabase, id);
  await logAuditEvent(auth.supabase, auth.user.userId, "payment.deleted", "invoice", id, { payment_id: paymentId });
  return NextResponse.json({ ok: true, data: { invoice: summary } });
}

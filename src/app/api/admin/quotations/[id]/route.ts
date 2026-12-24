import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { calculateDocumentTotals, quotationSchema, uuidSchema } from "@/lib/validation/admin";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid ID." }, { status: 400 });

  const { data, error } = await auth.supabase
    .from("quotations")
    .select("*, customer:customers(id,full_name,company_name), client_project:client_projects(id,title), quotation_items(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "Quotation not found." }, { status: 404 });
  return NextResponse.json({ ok: true, data });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = quotationSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid quotation update." }, { status: 422 });

  const d = parsed.data;
  const update: Record<string, unknown> = {};
  if (d.title !== undefined) update.title = d.title;
  if (d.status !== undefined) update.status = d.status;
  if (d.currency !== undefined) update.currency = d.currency;
  if (d.customer_id !== undefined) update.customer_id = d.customer_id || null;
  if (d.client_project_id !== undefined) update.client_project_id = d.client_project_id || null;
  if (d.valid_until !== undefined) update.valid_until = d.valid_until || null;
  if (d.notes !== undefined) update.notes = d.notes || "";

  if (d.items) {
    const { data: current } = await auth.supabase.from("quotations").select("tax_rate,discount_amount").eq("id", id).maybeSingle();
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

    await auth.supabase.from("quotation_items").delete().eq("quotation_id", id);
    await auth.supabase.from("quotation_items").insert(totals.items.map((item) => ({ ...item, quotation_id: id })));
  }

  const { data, error } = await auth.supabase.from("quotations").update(update).eq("id", id).select("*").maybeSingle();
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "Quotation not found." }, { status: 404 });

  await logAuditEvent(auth.supabase, auth.user.userId, "quotation.updated", "quotation", id, { status: data.status });
  return NextResponse.json({ ok: true, data });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid ID." }, { status: 400 });

  const { error } = await auth.supabase.from("quotations").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  await logAuditEvent(auth.supabase, auth.user.userId, "quotation.deleted", "quotation", id);
  return NextResponse.json({ ok: true });
}

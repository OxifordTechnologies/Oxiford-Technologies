import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { customerSchema, uuidSchema } from "@/lib/validation/admin";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid customer ID." }, { status: 400 });

  const [{ data: customer, error }, enquiries, projects, quotations, invoices, attachments] = await Promise.all([
    auth.supabase.from("customers").select("*").eq("id", id).maybeSingle(),
    auth.supabase.from("enquiries").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
    auth.supabase.from("client_projects").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
    auth.supabase.from("quotations").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
    auth.supabase.from("invoices").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
    auth.supabase.from("media_assets").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
  ]);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!customer) return NextResponse.json({ ok: false, error: "Customer not found." }, { status: 404 });

  return NextResponse.json({
    ok: true,
    data: {
      customer,
      enquiries: enquiries.data ?? [],
      projects: projects.data ?? [],
      quotations: quotations.data ?? [],
      invoices: invoices.data ?? [],
      attachments: attachments.data ?? [],
    },
  });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid customer ID." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const parsed = customerSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid customer update." }, { status: 422 });
  }

  const update: Record<string, unknown> = { ...parsed.data };
  for (const k of ["company_name", "email", "phone", "website", "address"]) {
    if (k in update && update[k] === "") update[k] = null;
  }

  const { data, error } = await auth.supabase.from("customers").update(update).eq("id", id).select("*").maybeSingle();
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, error: "Customer not found." }, { status: 404 });

  await logAuditEvent(auth.supabase, auth.user.userId, "customer.updated", "customer", id);
  return NextResponse.json({ ok: true, data });
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid customer ID." }, { status: 400 });

  const { error } = await auth.supabase.from("customers").delete().eq("id", id);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, "customer.deleted", "customer", id);
  return NextResponse.json({ ok: true });
}

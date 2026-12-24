import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { uuidSchema } from "@/lib/validation/admin";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return NextResponse.json({ ok: false, error: "Invalid enquiry ID." }, { status: 400 });

  const { data: enquiry, error: fetchErr } = await auth.supabase.from("enquiries").select("*").eq("id", id).maybeSingle();
  if (fetchErr) return NextResponse.json({ ok: false, error: fetchErr.message }, { status: 500 });
  if (!enquiry) return NextResponse.json({ ok: false, error: "Enquiry not found." }, { status: 404 });

  if (enquiry.customer_id) {
    return NextResponse.json({ ok: true, data: { customerId: enquiry.customer_id, alreadyConverted: true } });
  }

  const { data: customer, error: custErr } = await auth.supabase
    .from("customers")
    .insert({
      full_name: enquiry.full_name,
      company_name: enquiry.company || null,
      email: enquiry.email,
      phone: enquiry.phone || null,
      status: "New Enquiry",
      notes: `Converted from enquiry (${enquiry.project_type}): ${enquiry.message.slice(0, 400)}`,
      source_enquiry_id: enquiry.id,
      created_by: auth.user.userId,
    })
    .select("*")
    .single();

  if (custErr) return NextResponse.json({ ok: false, error: custErr.message }, { status: 500 });

  await auth.supabase
    .from("enquiries")
    .update({ customer_id: customer.id, status: "Converted", is_read: true })
    .eq("id", enquiry.id);

  await logAuditEvent(auth.supabase, auth.user.userId, "enquiry.converted_to_customer", "enquiry", id, {
    customer_id: customer.id,
  });

  return NextResponse.json({ ok: true, data: { customerId: customer.id, customer } }, { status: 201 });
}

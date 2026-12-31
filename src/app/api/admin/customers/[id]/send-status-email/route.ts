import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { getEmailConfigStatus, sendCustomerStatusEmail } from "@/lib/email/notify";
import { customerStatuses, uuidSchema } from "@/lib/validation/admin";
import type { CustomerStatus } from "@/types/admin";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

const sendStatusEmailSchema = z.object({
  status: z.enum(customerStatuses).optional(),
  customNote: z.string().trim().max(2000).optional(),
});

export async function POST(request: NextRequest, { params }: Params) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "Invalid customer ID." }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = sendStatusEmailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid email request." },
      { status: 422 },
    );
  }

  const { data: customer, error } = await auth.supabase
    .from("customers")
    .select("id, full_name, company_name, email, status")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  if (!customer) return NextResponse.json({ ok: false, error: "Customer not found." }, { status: 404 });

  const email = customer.email?.trim();
  if (!email) {
    return NextResponse.json(
      { ok: false, error: "Add and save a valid customer email address before sending a status email." },
      { status: 400 },
    );
  }

  const emailConfig = getEmailConfigStatus();
  if (!emailConfig.configured) {
    return NextResponse.json(
      {
        ok: false,
        error: "Email is not configured. Set EMAIL_PROVIDER=smtp, SMTP_USER, and SMTP_PASS in Vercel / .env.local.",
      },
      { status: 400 },
    );
  }

  const effectiveStatus = (parsed.data.status ?? customer.status) as CustomerStatus;
  const result = await sendCustomerStatusEmail({
    to: email,
    customerName: customer.full_name,
    companyName: customer.company_name,
    status: effectiveStatus,
    customNote: parsed.data.customNote,
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 500 });
  }

  await logAuditEvent(auth.supabase, auth.user.userId, "customer.status_email_sent", "customer", id);
  return NextResponse.json({ ok: true, data: { to: email, status: effectiveStatus } });
}

import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { getEmailConfigStatus, sendTestNotificationEmail } from "@/lib/email/notify";

export const runtime = "nodejs";

export async function POST() {
  const auth = await authorizeApi("admin");
  if (!auth.ok) return auth.response;

  const status = getEmailConfigStatus();
  if (!status.configured) {
    return NextResponse.json(
      {
        ok: false,
        error: "Email is not configured. Set EMAIL_PROVIDER=smtp, SMTP_USER, and SMTP_PASS in Vercel / .env.local.",
      },
      { status: 400 },
    );
  }

  const result = await sendTestNotificationEmail();
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 500 });
  }
  return NextResponse.json({ ok: true, data: { to: status.notifyEmail, provider: status.provider } });
}

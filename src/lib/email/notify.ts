import "server-only";
import nodemailer from "nodemailer";
import type { ContactInput } from "@/lib/validation/contact";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getEmailConfigStatus() {
  const provider = (process.env.EMAIL_PROVIDER ?? "none").toLowerCase();
  const notifyEmail = (process.env.NOTIFY_EMAIL || "oxifordtechnologies@gmail.com").trim();

  if (provider === "resend") {
    const configured = Boolean(process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM?.trim());
    return { provider: "resend" as const, configured, notifyEmail };
  }
  if (provider === "smtp") {
    const configured = Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim());
    return { provider: "smtp" as const, configured, notifyEmail };
  }
  return { provider: "none" as const, configured: false, notifyEmail };
}

type EmailPayload = {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

async function sendEmailPayload(payload: EmailPayload): Promise<{ ok: true } | { ok: false; error: string }> {
  const status = getEmailConfigStatus();
  if (!status.configured) {
    return { ok: false, error: "Email notifications are not configured yet." };
  }

  if (status.provider === "smtp") {
    const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
    const port = Number(process.env.SMTP_PORT || 465) || 465;
    const user = process.env.SMTP_USER!.trim();
    const pass = process.env.SMTP_PASS!.trim();

    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from: `"Oxiford Technologies" <${user}>`,
        to: status.notifyEmail,
        replyTo: payload.replyTo,
        subject: payload.subject,
        text: payload.text,
        html: payload.html,
      });
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "SMTP delivery failed.";
      console.error("[email] SMTP delivery error:", msg);
      return { ok: false, error: msg };
    }
  }

  if (status.provider === "resend") {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM!.trim(),
          to: [status.notifyEmail],
          reply_to: payload.replyTo,
          subject: payload.subject,
          text: payload.text,
          html: payload.html,
        }),
      });
      if (!res.ok) {
        const msg = `Resend returned status ${res.status}.`;
        console.error("[email]", msg);
        return { ok: false, error: msg };
      }
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Resend delivery failed.";
      console.error("[email] Resend delivery error:", msg);
      return { ok: false, error: msg };
    }
  }

  return { ok: false, error: "Unsupported email provider." };
}

function buildEnquiryEmail(input: ContactInput): EmailPayload {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.oxifordtechnologies.in").replace(/\/+$/, "");
  const adminUrl = `${siteUrl}/admin/enquiries`;
  const subjectLine = input.subject?.trim() || input.projectType;
  const subject = `[New Enquiry] ${subjectLine} — ${input.fullName}`;

  const text = [
    "New enquiry received on Oxiford Technologies",
    "--------------------------------------------",
    `Name: ${input.fullName}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone || "-"}`,
    `Company: ${input.company || "-"}`,
    `Project type: ${input.projectType}`,
    `Budget range: ${input.budgetRange || "-"}`,
    `Subject: ${subjectLine}`,
    "",
    "Project description:",
    input.message,
    "",
    `View in Admin Dashboard: ${adminUrl}`,
  ].join("\n");

  const rows: Array<[string, string]> = [
    ["Full name", input.fullName],
    ["Email", input.email],
    ["Phone", input.phone || "—"],
    ["Company", input.company || "—"],
    ["Project type", input.projectType],
    ["Budget range", input.budgetRange || "—"],
    ["Subject", subjectLine],
  ];

  const htmlRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e4e9f2;font-weight:600;color:#0b1f4a;width:140px;font-size:13px;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e4e9f2;color:#1c2433;font-size:14px;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f5f7fb;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1c2433;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e4e9f2;border-radius:16px;overflow:hidden;">
      <div style="background:#07132b;padding:20px 24px;border-bottom:3px solid #00a8f0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#00a8f0;font-weight:700;">Oxiford Technologies</p>
        <h1 style="margin:6px 0 0;font-size:20px;color:#ffffff;">New Project Enquiry</h1>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:18px;">${htmlRows}</table>
        <p style="margin:0 0 6px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#0b57c9;">Project Description</p>
        <div style="padding:14px;background:#f5f7fb;border:1px solid #e4e9f2;border-radius:10px;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(input.message)}</div>
        <div style="margin-top:20px;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:10px 18px;background:#0b57c9;color:#ffffff;text-decoration:none;border-radius:999px;font-size:13px;font-weight:600;">Open in Admin Dashboard</a>
        </div>
        <p style="margin:18px 0 0;font-size:12px;color:#64748b;">Tip: Simply click <strong>Reply</strong> to respond directly to ${escapeHtml(input.email)}.</p>
      </div>
    </div>
  </body>
</html>`;

  return { subject, text, html, replyTo: input.email };
}

/**
 * Optional email notification when a new enquiry arrives.
 * Never throws or fails the enquiry submission if email is unconfigured or unreachable.
 */
export async function sendEnquiryNotificationEmail(input: ContactInput): Promise<void> {
  const status = getEmailConfigStatus();
  if (!status.configured) return;
  await sendEmailPayload(buildEnquiryEmail(input)).catch(() => {});
}

/** Sends a test email to NOTIFY_EMAIL so admins can verify inbox delivery from Settings. */
export async function sendTestNotificationEmail(): Promise<{ ok: true } | { ok: false; error: string }> {
  const status = getEmailConfigStatus();
  if (!status.configured) {
    return {
      ok: false,
      error: "Email is not configured. Set EMAIL_PROVIDER=smtp, SMTP_USER, and SMTP_PASS (or Resend vars) first.",
    };
  }
  const timestamp = new Date().toISOString();
  return sendEmailPayload({
    subject: "[Test] Oxiford Technologies Enquiry Email Check",
    text: `This is a test email from your Oxiford Technologies Admin Dashboard.\n\nProvider: ${status.provider}\nRecipient: ${status.notifyEmail}\nSent at: ${timestamp}\n\nNew contact form and chatbot enquiries will arrive in this inbox.`,
    html: `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;padding:24px;background:#f5f7fb;">
      <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #e4e9f2;border-radius:14px;padding:24px;">
        <h2 style="margin:0 0 8px;color:#0b1f4a;">Email delivery is working!</h2>
        <p style="margin:0 0 12px;color:#1c2433;font-size:14px;line-height:1.6;">New contact form and chatbot enquiries will now be delivered straight to <strong>${escapeHtml(status.notifyEmail)}</strong>.</p>
        <p style="margin:0;color:#64748b;font-size:12px;">Provider: ${escapeHtml(status.provider.toUpperCase())} · Sent: ${escapeHtml(timestamp)}</p>
      </div>
    </div>`,
  });
}

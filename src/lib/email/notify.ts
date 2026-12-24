import "server-only";
import type { ContactInput } from "@/lib/validation/contact";

export function getEmailConfigStatus() {
  const provider = (process.env.EMAIL_PROVIDER ?? "none").toLowerCase();
  const notifyEmail = process.env.NOTIFY_EMAIL || "oxifordtechnologies@gmail.com";

  if (provider === "resend") {
    const configured = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM);
    return { provider: "resend" as const, configured, notifyEmail };
  }
  if (provider === "smtp") {
    const configured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
    return { provider: "smtp" as const, configured, notifyEmail };
  }
  return { provider: "none" as const, configured: false, notifyEmail };
}

/**
 * Optional email notification when a new enquiry arrives.
 * Never throws or fails the enquiry submission if email is unconfigured or unreachable.
 */
export async function sendEnquiryNotificationEmail(input: ContactInput): Promise<void> {
  const status = getEmailConfigStatus();
  if (!status.configured) return;

  if (status.provider === "resend") {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM,
          to: [status.notifyEmail],
          reply_to: input.email,
          subject: `[New Enquiry] ${input.subject || input.projectType} — ${input.fullName}`,
          text: [
            `Name: ${input.fullName}`,
            `Email: ${input.email}`,
            `Phone: ${input.phone || "-"}`,
            `Company: ${input.company || "-"}`,
            `Service: ${input.projectType}`,
            `Budget: ${input.budgetRange || "-"}`,
            "",
            input.message,
          ].join("\n"),
        }),
      });
      if (!res.ok) {
        console.error("[email] Resend returned status:", res.status);
      }
    } catch (err) {
      console.error("[email] Resend delivery error:", err instanceof Error ? err.message : err);
    }
  }
}

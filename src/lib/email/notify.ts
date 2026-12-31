import "server-only";
import nodemailer from "nodemailer";
import { mainPipelineStages } from "@/lib/validation/admin";
import type { ContactInput } from "@/lib/validation/contact";
import type { CustomerStatus } from "@/types/admin";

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
  to?: string;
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

  const recipient = payload.to?.trim() || status.notifyEmail;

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
        to: recipient,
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
          to: [recipient],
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

type StatusCopy = {
  subject: string;
  headline: string;
  summary: string;
  nextStep: string;
  funNote: string;
};

const CUSTOMER_STATUS_COPY: Record<CustomerStatus, StatusCopy> = {
  "New Enquiry": {
    subject: "Welcome! We've received your enquiry",
    headline: "Great things start with a hello!",
    summary:
      "Thank you for reaching out to Oxiford Technologies. Your enquiry is officially in our queue and our team is excited to learn more about your vision.",
    nextStep: "We'll review your details and reach out shortly to schedule a quick discovery chat.",
    funNote: "Fun fact: The first computer bug was an actual moth found in 1947. Don't worry — we only keep clean ideas in our queue!",
  },
  "Requirements & Discussion": {
    subject: "Update: Requirements & Discussion",
    headline: "Shaping your ideas into a clear blueprint",
    summary:
      "We're currently diving deep into your goals, workflows, and priorities so every feature we plan actually works hard for your business.",
    nextStep: "Expect a follow-up with any clarifying questions or a proposed outline before we sketch the first model.",
    funNote: "Coffee status: Brewing. Whiteboards: Full of arrows. Clarity level: Rising fast!",
  },
  "Model / Prototype": {
    subject: "Update: Your Model / Prototype is taking shape",
    headline: "From ideas to something you can see & click",
    summary:
      "Our team is building a sample design or interactive prototype so you can experience the look, flow, and structure before full development begins.",
    nextStep: "We'll share the prototype link with you for feedback and fine-tuning.",
    funNote: "Good design is like a great joke — if you have to explain it, it needs another tweak. We're making yours effortless!",
  },
  "Quotation & Approval": {
    subject: "Update: Quotation & Approval stage",
    headline: "Clear scope, transparent pricing, no surprises",
    summary:
      "We're finalizing the project scope, timeline, and quotation so everything is crystal clear before we kick off full-scale engineering.",
    nextStep: "Once you review and approve the quotation, we'll lock in the schedule and jump straight into Development.",
    funNote: "Zero hidden fees, zero surprise pop-ups — just honest planning and solid engineering.",
  },
  Development: {
    subject: "Update: Your project is in Development!",
    headline: "Heads down, crafting your product",
    summary:
      "Exciting milestone — your project is actively being engineered, styled, wired up, and tested behind the scenes by our build team.",
    nextStep: "We'll keep you posted on key progress checkpoints and share preview builds as modules come together.",
    funNote: "Our keyboards are currently humming at peak productivity. Turning caffeine and clean TypeScript into your next big launch!",
  },
  "Deployment & Delivery": {
    subject: "Update: Almost live — Deployment & Delivery",
    headline: "Preparing for takeoff!",
    summary:
      "Your project has reached the final stretch. We're running final checks, polishing performance, and getting everything ready for launch and handover.",
    nextStep: "After final confirmation and handover, your product goes live and moves into ongoing care.",
    funNote: "Countdown sequence initiated: T-minus awesome. Remember to keep the celebratory snacks ready!",
  },
  "Maintenance & Support": {
    subject: "Update: Active Maintenance & Support",
    headline: "Live, running smoothly & supported by our team",
    summary:
      "Your project is in the Maintenance & Support phase. We're here to keep things secure, updated, fast, and ready to grow with your business.",
    nextStep: "Reach out anytime you need tweaks, new features, or technical assistance — we've got your back.",
    funNote: "Think of us as your digital pit crew: keeping your engine tuned while you win the race!",
  },
  "On Hold": {
    subject: "Update: Your project is currently On Hold",
    headline: "Paused for now — ready when you are",
    summary:
      "We've safely parked your project in our pipeline for the moment. Nothing is lost, and all your notes and progress stay right where they are.",
    nextStep: "Whenever you're ready to pick things back up, just reply to this email and we'll resume smoothly.",
    funNote: "Even the best orchestras have a pause before the big finale. We'll be here whenever you give the cue!",
  },
  Rejected: {
    subject: "Update regarding your enquiry",
    headline: "Thank you for considering Oxiford Technologies",
    summary:
      "After reviewing the enquiry, we're unable to move forward with this request at this time. We truly appreciate you reaching out to us.",
    nextStep: "If your requirements or timeline change in the future, feel free to get in touch — we'd be happy to reconnect.",
    funNote: "Wishing you and your team tremendous success ahead on your journey!",
  },
  Cancelled: {
    subject: "Update: Project status — Cancelled",
    headline: "Your request has been marked as cancelled",
    summary:
      "As noted, this project/enquiry is now closed as cancelled in our system. Thank you for the time you spent discussing it with us.",
    nextStep: "If this was unexpected or you'd like to reopen the conversation later, simply reply to this email.",
    funNote: "Our door is always open — wishing you smooth sailing on whatever you build next!",
  },
  Archived: {
    subject: "Update: Project record archived",
    headline: "Wrapping up this chapter neatly",
    summary:
      "Your project record has been archived in our system for safekeeping. Thank you for being a valued part of Oxiford Technologies.",
    nextStep: "Need to revisit past work or start something brand new? Just reply to this email anytime.",
    funNote: "Clean archives make happy servers. Here's to future collaborations!",
  },
};

export async function sendCustomerStatusEmail(input: {
  to: string;
  customerName: string;
  companyName?: string | null;
  status: CustomerStatus;
  customNote?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const emailStatus = getEmailConfigStatus();
  if (!emailStatus.configured) {
    return {
      ok: false,
      error: "Email is not configured. Set EMAIL_PROVIDER=smtp, SMTP_USER, and SMTP_PASS (or Resend vars) first.",
    };
  }

  const copy = CUSTOMER_STATUS_COPY[input.status];
  const stageMeta = mainPipelineStages.find((s) => s.value === input.status);
  const firstName = input.customerName.trim().split(/\s+/)[0] || input.customerName.trim();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.oxifordtechnologies.in").replace(/\/+$/, "");
  const trimmedNote = input.customNote?.trim() ?? "";

  const stageLabel = stageMeta ? `Stage ${stageMeta.step} of ${mainPipelineStages.length}` : "Status Update";
  const subject = `${copy.subject} — Oxiford Technologies`;

  const textLines = [
    `Hi ${firstName},`,
    "",
    `${copy.headline}`,
    `Current Status: ${input.status} (${stageLabel})`,
    ...(input.companyName ? [`Company: ${input.companyName}`] : []),
    "",
    copy.summary,
    "",
    `What's next: ${copy.nextStep}`,
    ...(trimmedNote ? ["", "A note from our team:", trimmedNote] : []),
    "",
    copy.funNote,
    "",
    "Warm regards,",
    "Team Oxiford Technologies",
    siteUrl,
  ];

  const progressHtml = stageMeta
    ? `<div style="margin:20px 0 22px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#0b57c9;">Project Progress</span>
          <span style="font-size:12px;font-weight:600;color:#0b1f4a;">Stage ${stageMeta.step} of ${mainPipelineStages.length}</span>
        </div>
        <table role="presentation" style="width:100%;border-collapse:collapse;table-layout:fixed;">
          <tr>
            ${mainPipelineStages
              .map((stage) => {
                const isDone = stage.step < stageMeta.step;
                const isCurrent = stage.step === stageMeta.step;
                const bg = isCurrent ? "#00a8f0" : isDone ? "#0b57c9" : "#e4e9f2";
                return `<td style="padding:0 2px;">
                  <div style="height:6px;border-radius:999px;background:${bg};"></div>
                </td>`;
              })
              .join("")}
          </tr>
        </table>
        <p style="margin:8px 0 0;font-size:12px;color:#475569;">Current stage: <strong style="color:#0b1f4a;">${escapeHtml(input.status)}</strong></p>
      </div>`
    : `<div style="margin:18px 0 20px;">
        <span style="display:inline-block;padding:6px 12px;border-radius:999px;background:#eef2ff;color:#0b1f4a;font-size:12px;font-weight:700;border:1px solid #cbd5e1;">
          Status: ${escapeHtml(input.status)}
        </span>
      </div>`;

  const noteHtml = trimmedNote
    ? `<div style="margin:20px 0;padding:14px 16px;background:#f0f7ff;border-left:4px solid #0b57c9;border-radius:8px;">
        <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#0b57c9;">A note from our team</p>
        <p style="margin:0;font-size:14px;line-height:1.6;color:#1c2433;white-space:pre-wrap;">${escapeHtml(trimmedNote)}</p>
      </div>`
    : "";

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f5f7fb;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1c2433;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e4e9f2;border-radius:16px;overflow:hidden;">
      <div style="background:#07132b;padding:24px 28px;border-bottom:3px solid #00a8f0;">
        <p style="margin:0;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#00a8f0;font-weight:700;">Oxiford Technologies</p>
        <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;color:#ffffff;">${escapeHtml(copy.headline)}</h1>
        ${input.companyName ? `<p style="margin:6px 0 0;font-size:13px;color:#94a3b8;">Project update for ${escapeHtml(input.companyName)}</p>` : ""}
      </div>
      <div style="padding:24px 28px;">
        <p style="margin:0 0 12px;font-size:15px;color:#0b1f4a;">Hi <strong>${escapeHtml(firstName)}</strong>,</p>
        <p style="margin:0 0 14px;font-size:14px;line-height:1.65;color:#334155;">${escapeHtml(copy.summary)}</p>
        ${progressHtml}
        <div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
          <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#0b1f4a;">What happens next</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(copy.nextStep)}</p>
        </div>
        ${noteHtml}
        <div style="margin:20px 0 0;padding:14px 16px;background:#ecfeff;border:1px solid #bae6fd;border-radius:12px;">
          <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#0369a1;">Studio Byte · A Light Note</p>
          <p style="margin:0;font-size:13px;line-height:1.55;color:#0c4a6e;">${escapeHtml(copy.funNote)}</p>
        </div>
        <div style="margin-top:24px;">
          <a href="${escapeHtml(siteUrl)}" style="display:inline-block;padding:11px 20px;background:#0b57c9;color:#ffffff;text-decoration:none;border-radius:999px;font-size:13px;font-weight:600;">Visit Oxiford Technologies</a>
        </div>
        <p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:#64748b;">
          Have a question or idea to add? Simply hit <strong>Reply</strong> to this email — it goes straight to our team.<br />
          Warm regards,<br />
          <strong style="color:#0b1f4a;">Team Oxiford Technologies</strong>
        </p>
      </div>
    </div>
  </body>
</html>`;

  return sendEmailPayload({
    to: input.to.trim(),
    replyTo: emailStatus.notifyEmail,
    subject,
    text: textLines.join("\n"),
    html,
  });
}

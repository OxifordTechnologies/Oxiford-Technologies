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
        ...(payload.replyTo && payload.replyTo.toLowerCase() !== user.toLowerCase() ? { replyTo: payload.replyTo } : {}),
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
  opening: string;
  body: string;
  nextStep: string;
  closingNote: string;
};

const CUSTOMER_STATUS_COPY: Record<CustomerStatus, StatusCopy> = {
  "New Enquiry": {
    subject: "Thank you for contacting Oxiford Technologies",
    opening:
      "Thank you for choosing Oxiford Technologies and reaching out to us regarding your upcoming project. We truly appreciate the opportunity to learn about your goals and explore how we can support your business.",
    body:
      "Your enquiry has been logged with our team and is currently under initial review. We take time to understand each client's workflow, target audience, and business objectives before proposing any technical direction, so that what we build is practical, reliable, and tailored to your needs.",
    nextStep:
      "One of our team members will review your details and contact you shortly to arrange a brief discovery conversation at your convenience.",
    closingNote:
      "We look forward to speaking with you and learning more about your vision.",
  },
  "Requirements & Discussion": {
    subject: "Project Update: Requirements & Discussion",
    opening:
      "Thank you for choosing Oxiford Technologies and taking the time to discuss your project with us. We value the trust you have placed in our team.",
    body:
      "We are currently in the Requirements & Discussion stage. During this phase, we carefully map out your business processes, user roles, core features, and technical priorities so that every aspect of the solution is clearly understood before design and engineering begin.",
    nextStep:
      "If any additional clarifications are needed, we will reach out with specific questions. Once all requirements are aligned, we will prepare a structured outline and move into the Model / Prototype stage.",
    closingNote:
      "Please feel free to reply to this email if you have any extra references, documents, or ideas you would like us to include.",
  },
  "Model / Prototype": {
    subject: "Project Update: Model & Prototype in Progress",
    opening:
      "Thank you for partnering with Oxiford Technologies. We appreciate your continued collaboration as your project moves forward.",
    body:
      "Your project is now in the Model / Prototype stage. Our team is translating your requirements into an initial visual layout and interactive flow so you can clearly see how the product will look, feel, and function before full-scale development begins.",
    nextStep:
      "As soon as the prototype is ready, we will share it with you for your review and feedback so we can refine any details together.",
    closingNote:
      "Your feedback during this stage helps ensure the final product matches your expectations.",
  },
  "Quotation & Approval": {
    subject: "Project Update: Quotation & Scope Approval",
    opening:
      "Thank you for choosing Oxiford Technologies. We appreciate your interest in working with us and your patience while we finalize the project plan.",
    body:
      "Your project is currently in the Quotation & Approval stage. We are finalizing the exact scope of work, deliverables, timeline, and transparent pricing breakdown so everything is clear and documented before development begins.",
    nextStep:
      "Once you have reviewed and approved the quotation, we will confirm the project schedule and transition straight into active Development.",
    closingNote:
      "If you would like any adjustments to the scope or timeline, please reply directly to this email and we will be glad to discuss them.",
  },
  Development: {
    subject: "Project Update: Active Development",
    opening:
      "Thank you for trusting Oxiford Technologies with your project. We are glad to have you with us as we bring your solution to life.",
    body:
      "Your project is currently in active Development. Our engineering team is building the application architecture, user interface, backend logic, and security controls, while testing each module carefully to ensure clean performance and reliability.",
    nextStep:
      "We will continue sharing progress updates at key milestones and provide preview access for your review as features are completed.",
    closingNote:
      "Thank you for your continued support and partnership throughout the build.",
  },
  "Deployment & Delivery": {
    subject: "Project Update: Deployment & Final Delivery",
    opening:
      "Thank you for choosing Oxiford Technologies. It has been a pleasure working with you to reach this important milestone.",
    body:
      "Your project has entered the Deployment & Delivery stage. We are conducting final quality checks, performance optimization, and production environment setup to ensure a smooth and secure launch.",
    nextStep:
      "Upon final verification and handover, your product will be live and ready for use, followed by our ongoing Maintenance & Support phase.",
    closingNote:
      "We truly appreciate the opportunity to build this solution for you and look forward to a successful launch.",
  },
  "Maintenance & Support": {
    subject: "Project Update: Ongoing Maintenance & Support",
    opening:
      "Thank you for choosing Oxiford Technologies as your long-term technology partner. We are grateful for your continued trust in our work.",
    body:
      "Your project is now in the Maintenance & Support stage. Our team remains available to monitor stability, apply updates, handle enhancements, and assist you as your business grows.",
    nextStep:
      "Whenever you need technical support, content updates, or new features, simply reply to this email or contact our team directly.",
    closingNote:
      "We are committed to keeping your software dependable, secure, and ready for what comes next.",
  },
  "On Hold": {
    subject: "Project Update: Currently On Hold",
    opening:
      "Thank you for staying in touch with Oxiford Technologies. We appreciate the time and thought you have shared with our team so far.",
    body:
      "As discussed, your project is currently marked as On Hold. All existing notes, requirements, and progress remain safely recorded with us so nothing is lost while things are paused.",
    nextStep:
      "Whenever you are ready to resume, simply reply to this email and we will pick up right where we left off.",
    closingNote:
      "Thank you for your understanding, and please reach out whenever the timing is right for you.",
  },
  Rejected: {
    subject: "Update regarding your enquiry — Oxiford Technologies",
    opening:
      "Thank you for considering Oxiford Technologies and taking the time to share your requirements with us.",
    body:
      "After careful review, we are unable to proceed with this particular request at the moment. We genuinely appreciate your interest in our services and the opportunity to review your project.",
    nextStep:
      "Should your requirements, scope, or timeline change in the future, please feel welcome to reach out to us again.",
    closingNote:
      "We wish you and your team every success moving forward.",
  },
  Cancelled: {
    subject: "Project Update: Request Cancelled",
    opening:
      "Thank you for your time and communication with Oxiford Technologies.",
    body:
      "This message is to confirm that your project/enquiry has been marked as Cancelled in our records. We appreciate the opportunity to have discussed your ideas with you.",
    nextStep:
      "If this was closed in error or you would like to revisit the project at a later date, please reply to this email and we will be happy to assist.",
    closingNote:
      "Thank you again for considering us, and we wish you all the best.",
  },
  Archived: {
    subject: "Project Update: Record Archived",
    opening:
      "Thank you for choosing Oxiford Technologies and working with our team.",
    body:
      "Your project record has now been moved to our archive for organized safekeeping. All completed work and reference details remain securely documented.",
    nextStep:
      "If you ever need to revisit this project or start a new initiative with us, please feel free to reply to this email anytime.",
    closingNote:
      "We appreciate your trust in Oxiford Technologies and look forward to working with you again in the future.",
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
  const projectLabel = input.companyName?.trim() || input.customerName.trim();
  const subject = stageMeta
    ? `Project Status Update: ${input.status} (${stageLabel}) — ${projectLabel}`
    : `Project Status Update: ${input.status} — ${projectLabel}`;
  const cleanDomain = siteUrl.replace(/^https?:\/\//, "");

  const textLines = [
    `Dear ${firstName},`,
    "",
    copy.opening,
    "",
    `Project / Client: ${input.customerName}${input.companyName ? ` (${input.companyName})` : ""}`,
    `Current Product Status: ${input.status}${stageMeta ? ` (${stageLabel})` : ""}`,
    "",
    "What This Stage Means:",
    copy.body,
    "",
    "What Happens Next:",
    copy.nextStep,
    ...(trimmedNote ? ["", "Specific Note for Your Project:", trimmedNote] : []),
    "",
    copy.closingNote,
    "",
    "Warm regards,",
    "Team Oxiford Technologies",
    "Oxiford Technologies Private Limited",
    "Thodupuzha, Kerala, India",
    `Website: ${siteUrl}`,
    `Email: ${emailStatus.notifyEmail}`,
  ];

  const noteHtml = trimmedNote
    ? `<p style="margin:0 0 16px;"><strong>Specific Note for Your Project:</strong><br /><span style="white-space:pre-wrap;">${escapeHtml(trimmedNote)}</span></p>`
    : "";

  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
  </head>
  <body style="margin:0;padding:16px 20px;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.7;color:#1f2937;">
    <div style="max-width:640px;">
      <p style="margin:0 0 16px;color:#111827;">Dear ${escapeHtml(firstName)},</p>

      <p style="margin:0 0 16px;">${escapeHtml(copy.opening)}</p>

      <p style="margin:0 0 16px;">
        <strong>Current Product Status:</strong> ${escapeHtml(input.status)}${stageMeta ? ` (${escapeHtml(stageLabel)})` : ""}<br />
        <strong>Client:</strong> ${escapeHtml(input.customerName)}${input.companyName ? `<br /><strong>Company / Project:</strong> ${escapeHtml(input.companyName)}` : ""}
      </p>

      <p style="margin:0 0 16px;">
        <strong>What This Stage Means:</strong><br />
        ${escapeHtml(copy.body)}
      </p>

      <p style="margin:0 0 16px;">
        <strong>What Happens Next:</strong><br />
        ${escapeHtml(copy.nextStep)}
      </p>

      ${noteHtml}

      <p style="margin:0 0 22px;">${escapeHtml(copy.closingNote)}</p>

      <p style="margin:0;color:#111827;line-height:1.65;">
        Warm regards,<br />
        <strong>Team Oxiford Technologies</strong><br />
        <span style="font-size:13px;color:#4b5563;">Oxiford Technologies Private Limited · Thodupuzha, Kerala, India</span><br />
        <a href="${escapeHtml(siteUrl)}" style="font-size:13px;color:#1d4ed8;text-decoration:none;">${escapeHtml(cleanDomain)}</a>
      </p>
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

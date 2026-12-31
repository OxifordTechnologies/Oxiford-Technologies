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
      "Thank you for choosing Oxiford Technologies and reaching out to us regarding your upcoming project. We truly appreciate the opportunity to learn about your business goals and explore how our engineering team can build a dependable solution tailored to your needs.",
    body:
      "Your enquiry has been received and logged with our project coordination team. Before recommending any technical architecture or timeline, we take the time to understand your operational workflow, target users, and long-term objectives so that our proposal is practical, scalable, and aligned with your business priorities.",
    nextStep:
      "A member of our team is reviewing your submission and will contact you shortly to arrange a brief discovery call at a time convenient for you. During that conversation, we will discuss your core requirements, expected timeline, and the best approach to move forward.",
    closingNote:
      "Thank you once again for considering Oxiford Technologies. We look forward to speaking with you and learning more about your vision.",
  },
  "Requirements & Discussion": {
    subject: "Project Status: Requirements & Discussion",
    opening:
      "Thank you for choosing Oxiford Technologies and for the time you have spent discussing your project with us. We value the trust you have placed in our team and are pleased to share a brief update on where things currently stand.",
    body:
      "Your project is currently in the Requirements & Discussion phase. At this stage, we are carefully documenting your business processes, user roles, functional scope, and technical priorities. Taking a structured approach here ensures that every feature, integration, and security requirement is clearly defined before design and development begin.",
    nextStep:
      "Should any additional clarifications or reference details be needed, we will reach out with specific questions. Once all requirements are confirmed and aligned, we will prepare a structured outline and transition smoothly into the Model / Prototype phase.",
    closingNote:
      "Please feel free to reply directly to this email if you have any additional documents, examples, or priorities you would like our team to factor in.",
  },
  "Model / Prototype": {
    subject: "Project Status: Model & Prototype",
    opening:
      "Thank you for partnering with Oxiford Technologies. We appreciate your continued collaboration and wanted to keep you informed on the progress of your project.",
    body:
      "Your project has moved into the Model / Prototype stage. Our design and engineering team is currently translating your requirements into an initial visual structure and interactive user flow. This allows you to review the layout, navigation, and overall experience early on—ensuring the direction feels intuitive and aligned with your brand before full-scale engineering begins.",
    nextStep:
      "As soon as the sample model or prototype is ready for review, we will share it with you along with a walkthrough so you can test the flow and share your feedback. Any refinements you suggest will be incorporated before we finalize the scope.",
    closingNote:
      "Your input at this stage is central to delivering a product that works effortlessly for both your team and your customers.",
  },
  "Quotation & Approval": {
    subject: "Project Status: Quotation & Scope Approval",
    opening:
      "Thank you for choosing Oxiford Technologies. We appreciate your continued interest and the productive discussions we have had regarding your project.",
    body:
      "Your project is currently in the Quotation & Approval stage. We are finalizing the detailed scope of work, technical deliverables, milestone schedule, and transparent cost breakdown. Our goal is to ensure complete clarity on timelines, responsibilities, and deliverables before active development begins.",
    nextStep:
      "Once you have had a chance to review and approve the quotation, we will lock in the project schedule, assign the build milestones, and begin active Development right away.",
    closingNote:
      "If you have any questions about the proposed scope, timeline, or commercial terms—or would like to adjust any items—simply reply to this email and we will be glad to walk through them with you.",
  },
  Development: {
    subject: "Project Status: Active Development",
    opening:
      "Thank you for trusting Oxiford Technologies with your project. We are grateful for your partnership and pleased to share an update as your product takes shape.",
    body:
      "Your project is currently in active Development. Our engineers are building the application architecture, user interface, backend services, data models, and security controls. Each module is developed and tested in structured iterations to ensure clean code quality, responsive performance across devices, and long-term maintainability.",
    nextStep:
      "We will continue to keep you updated at key engineering milestones and share staging previews as core features are completed, so you can track progress firsthand and share feedback along the way.",
    closingNote:
      "Thank you for your continued support and collaboration while our team brings your product to life.",
  },
  "Deployment & Delivery": {
    subject: "Project Status: Deployment & Final Delivery",
    opening:
      "Thank you for choosing Oxiford Technologies. It has been a pleasure working alongside you to bring this project to completion.",
    body:
      "Your project has reached the Deployment & Delivery stage. We are currently completing final quality assurance checks, cross-device verification, performance optimization, and production environment configuration to ensure a smooth, secure, and reliable launch.",
    nextStep:
      "Following final confirmation and handover, your product will be live in production along with the necessary access and documentation. From there, your account will transition into our ongoing Maintenance & Support phase.",
    closingNote:
      "We truly appreciate the opportunity to build this solution for you and look forward to supporting a successful launch.",
  },
  "Maintenance & Support": {
    subject: "Project Status: Ongoing Maintenance & Support",
    opening:
      "Thank you for choosing Oxiford Technologies as your technology partner. We sincerely appreciate your continued trust in our team and our work.",
    body:
      "Your project is currently in the Maintenance & Support phase. During this stage, our team remains on hand to monitor system stability, apply updates and security patches, assist with operational questions, and support future enhancements as your business evolves.",
    nextStep:
      "Whenever you need technical assistance, content or feature updates, or guidance on scaling your platform, please reply directly to this email or reach out to our support team.",
    closingNote:
      "We remain committed to keeping your software secure, reliable, and ready to grow with your business.",
  },
  "On Hold": {
    subject: "Project Status: Currently On Hold",
    opening:
      "Thank you for staying in touch with Oxiford Technologies. We appreciate the time and thought you have invested in your project with our team.",
    body:
      "As noted, your project is currently marked as On Hold. Please rest assured that all requirements, discussions, and progress recorded so far remain safely preserved in our system so that nothing is lost during this pause.",
    nextStep:
      "Whenever you are ready to resume work or revisit the timeline, simply reply to this email and our team will be glad to pick up right where we left off.",
    closingNote:
      "Thank you for your understanding, and please feel free to reach out whenever the timing is right for you.",
  },
  Rejected: {
    subject: "Update Regarding Your Enquiry — Oxiford Technologies",
    opening:
      "Thank you for considering Oxiford Technologies and for taking the time to share your project requirements with our team.",
    body:
      "After careful evaluation of the current requirements and capacity, we are unable to proceed with this request at the present time. We genuinely appreciate your interest in working with us and the opportunity to review your proposal.",
    nextStep:
      "Should your project scope, requirements, or timeline evolve in the future, please feel welcome to reconnect with us at any time.",
    closingNote:
      "We wish you and your organization every success moving forward.",
  },
  Cancelled: {
    subject: "Project Status: Request Cancelled",
    opening:
      "Thank you for your time and communication with Oxiford Technologies.",
    body:
      "This message is to confirm that your project or enquiry has been marked as Cancelled in our records. We appreciate the opportunity to have discussed your goals and requirements with you.",
    nextStep:
      "If this update was made in error, or if you decide to revisit the project at a future date, please reply to this email and we will be happy to assist.",
    closingNote:
      "Thank you again for considering Oxiford Technologies, and we wish you all the very best.",
  },
  Archived: {
    subject: "Project Status: Record Archived",
    opening:
      "Thank you for choosing Oxiford Technologies and for the opportunity to work with you.",
    body:
      "Your project record has now been moved to our archive for organized long-term safekeeping. All completed deliverables, notes, and reference history remain securely documented on file.",
    nextStep:
      "If you ever need to revisit past work, request enhancements, or start a new initiative with our team, simply reply to this email anytime.",
    closingNote:
      "We value your trust in Oxiford Technologies and look forward to collaborating with you again in the future.",
  },
};

const PRODUCTION_SITE_URL = "https://www.oxifordtechnologies.in";

function getPublicSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "");
  if (!raw || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(raw)) {
    return PRODUCTION_SITE_URL;
  }
  return raw;
}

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
  const trimmedNote = input.customNote?.trim() ?? "";

  const stageLabel = stageMeta ? `Stage ${stageMeta.step} of ${mainPipelineStages.length}` : "Status Update";
  const publicSiteUrl = getPublicSiteUrl();
  const projectLabel = input.companyName?.trim() || input.customerName.trim();
  const subject = stageMeta
    ? `Project Status Update: ${input.status} (${stageLabel}) — ${projectLabel}`
    : `Project Status Update: ${input.status} — ${projectLabel}`;
  const cleanDomain = publicSiteUrl.replace(/^https?:\/\//, "");
  const logoUrl = `${PRODUCTION_SITE_URL}/logo/oxiford-mark.png`;

  const textLines = [
    `Dear ${firstName},`,
    "",
    copy.opening,
    "",
    "PROJECT DETAILS",
    `• Client: ${input.customerName}`,
    ...(input.companyName ? [`• Company / Project: ${input.companyName}`] : []),
    `• Current Status: ${input.status}${stageMeta ? ` (${stageLabel})` : ""}`,
    "",
    "WHAT THIS STAGE MEANS",
    copy.body,
    "",
    "WHAT HAPPENS NEXT",
    copy.nextStep,
    ...(trimmedNote ? ["", "NOTE FROM OUR TEAM", trimmedNote] : []),
    "",
    copy.closingNote,
    "",
    "Warm regards,",
    "Team Oxiford Technologies",
    "Oxiford Technologies Private Limited",
    "Kerala, India",
    `Web: ${publicSiteUrl}`,
    `Email: ${emailStatus.notifyEmail}`,
  ];

  const noteHtml = trimmedNote
    ? `<p style="margin:0 0 18px;">
        <strong style="color:#0f172a;">Note from Our Team:</strong><br />
        <span style="white-space:pre-wrap;color:#334155;">${escapeHtml(trimmedNote)}</span>
      </p>`
    : "";

  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
  </head>
  <body style="margin:0;padding:16px 20px;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14.5px;line-height:1.7;color:#1f2937;">
    <div style="max-width:640px;">
      <p style="margin:0 0 18px;color:#111827;">Dear ${escapeHtml(firstName)},</p>

      <p style="margin:0 0 18px;color:#334155;">${escapeHtml(copy.opening)}</p>

      <p style="margin:0 0 18px;padding-left:14px;border-left:2px solid #cbd5e1;color:#334155;">
        <strong style="color:#0f172a;">Current Product Status:</strong> ${escapeHtml(input.status)}${stageMeta ? ` (${escapeHtml(stageLabel)})` : ""}<br />
        <strong style="color:#0f172a;">Client:</strong> ${escapeHtml(input.customerName)}${input.companyName ? `<br /><strong style="color:#0f172a;">Company / Project:</strong> ${escapeHtml(input.companyName)}` : ""}
      </p>

      <p style="margin:0 0 18px;color:#334155;">
        <strong style="color:#0f172a;">What This Stage Means</strong><br />
        ${escapeHtml(copy.body)}
      </p>

      <p style="margin:0 0 18px;color:#334155;">
        <strong style="color:#0f172a;">What Happens Next</strong><br />
        ${escapeHtml(copy.nextStep)}
      </p>

      ${noteHtml}

      <p style="margin:0 0 24px;color:#334155;">${escapeHtml(copy.closingNote)}</p>

      <p style="margin:0;color:#111827;line-height:1.65;">
        Warm regards,<br />
        <strong>Team Oxiford Technologies</strong><br />
        <span style="font-size:13px;color:#475569;">Oxiford Technologies Private Limited · Kerala, India</span><br />
        <a href="${escapeHtml(publicSiteUrl)}" style="font-size:13px;color:#0b57c9;text-decoration:none;">${escapeHtml(cleanDomain)}</a>
        <span style="font-size:13px;color:#94a3b8;"> · </span>
        <a href="mailto:${escapeHtml(emailStatus.notifyEmail)}" style="font-size:13px;color:#0b57c9;text-decoration:none;">${escapeHtml(emailStatus.notifyEmail)}</a>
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

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockSendMail, mockCreateTransport } = vi.hoisted(() => ({
  mockSendMail: vi.fn(),
  mockCreateTransport: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("nodemailer", () => ({
  default: {
    createTransport: (...args: unknown[]) => {
      mockCreateTransport(...args);
      return { sendMail: mockSendMail };
    },
  },
}));

import { escapeHtml, getEmailConfigStatus, sendEnquiryNotificationEmail } from "./notify";

describe("email notifications (SMTP & Resend)", () => {
  const savedEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.EMAIL_PROVIDER;
    delete process.env.NOTIFY_EMAIL;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.RESEND_API_KEY;
    delete process.env.RESEND_FROM;
  });

  afterEach(() => {
    process.env = { ...savedEnv };
  });

  it("reports configuration status accurately for none, smtp, and resend", () => {
    expect(getEmailConfigStatus()).toEqual({
      provider: "none",
      configured: false,
      notifyEmail: "oxifordtechnologies@gmail.com",
    });

    process.env.EMAIL_PROVIDER = "smtp";
    process.env.SMTP_USER = "oxifordtechnologies@gmail.com";
    expect(getEmailConfigStatus().configured).toBe(false);

    process.env.SMTP_PASS = "abcd efgh ijkl mnop";
    expect(getEmailConfigStatus()).toEqual({
      provider: "smtp",
      configured: true,
      notifyEmail: "oxifordtechnologies@gmail.com",
    });

    process.env.EMAIL_PROVIDER = "resend";
    expect(getEmailConfigStatus().configured).toBe(false);
    process.env.RESEND_API_KEY = "re_test_123";
    process.env.RESEND_FROM = "noreply@oxifordtechnologies.in";
    expect(getEmailConfigStatus().configured).toBe(true);
  });

  it("escapes HTML special characters safely", () => {
    expect(escapeHtml(`<script>alert("x&y")</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&amp;y&quot;)&lt;/script&gt;",
    );
  });

  it("sends enquiry email via Gmail SMTP with replyTo and escaped HTML", async () => {
    process.env.EMAIL_PROVIDER = "smtp";
    process.env.SMTP_USER = "oxifordtechnologies@gmail.com";
    process.env.SMTP_PASS = "test-app-password";
    mockSendMail.mockResolvedValueOnce({ messageId: "msg-1" });

    await sendEnquiryNotificationEmail({
      fullName: "Arun <Test>",
      email: "arun@example.com",
      phone: "9876543210",
      company: "Acme Corp",
      subject: "Need a website",
      projectType: "Website Development",
      budgetRange: "Small project",
      message: "Looking for a fast business site with WhatsApp ordering.",
      website: "",
    });

    expect(mockCreateTransport).toHaveBeenCalledWith({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: "oxifordtechnologies@gmail.com", pass: "test-app-password" },
    });
    expect(mockSendMail).toHaveBeenCalledTimes(1);
    const mail = mockSendMail.mock.calls[0]?.[0] as {
      to: string;
      replyTo: string;
      subject: string;
      html: string;
      text: string;
    };
    expect(mail.to).toBe("oxifordtechnologies@gmail.com");
    expect(mail.replyTo).toBe("arun@example.com");
    expect(mail.subject).toContain("Need a website");
    expect(mail.html).toContain("Arun &lt;Test&gt;");
    expect(mail.html).not.toContain("<Test>");
  });
});

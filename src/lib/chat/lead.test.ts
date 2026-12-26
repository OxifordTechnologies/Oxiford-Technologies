import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockCreateEnquiry, mockFrom } = vi.hoisted(() => ({
  mockCreateEnquiry: vi.fn(),
  mockFrom: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({
  createServiceClient: () => ({ from: mockFrom }),
}));
vi.mock("@/services/enquiries", () => ({
  createEnquiry: (...args: unknown[]) => mockCreateEnquiry(...args),
}));

import { createChatLead } from "@/services/chatbot";

function mockDuplicateCount(count: number | null, error: { message: string } | null = null) {
  mockFrom.mockReturnValue({
    select: () => ({
      ilike: () => ({
        eq: () => ({
          gte: async () => ({ count, error }),
        }),
      }),
    }),
  });
}

describe("Chatbot lead creation (duplicate prevention & DB failure honesty)", () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
    process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
  });

  it("refuses to submit without explicit user consent", async () => {
    const res = await createChatLead(
      { fullName: "Rahul", email: "rahul@example.com", projectType: "Website Development", consent: false },
      { ip: "1.2.3.4", userAgent: "vitest" },
    );
    expect(res).toBe("error");
    expect(mockCreateEnquiry).not.toHaveBeenCalled();
  });

  it("13. prevents duplicate leads within 24 hours", async () => {
    mockDuplicateCount(1, null);
    const res = await createChatLead(
      {
        fullName: "Rahul",
        email: "rahul@example.com",
        projectType: "Custom Software",
        message: "Gym management software enquiry.",
        consent: true,
      },
      { ip: "1.2.3.4", userAgent: "vitest" },
    );
    expect(res).toBe("duplicate");
    expect(mockCreateEnquiry).not.toHaveBeenCalled();
  });

  it("17. returns error truthfully when DB duplicate check or insert fails", async () => {
    mockDuplicateCount(null, { message: "db unavailable" });
    const checkFail = await createChatLead(
      {
        fullName: "Rahul",
        email: "rahul@example.com",
        projectType: "Website Development",
        message: "Business website enquiry.",
        consent: true,
      },
      { ip: "1.2.3.4", userAgent: "vitest" },
    );
    expect(checkFail).toBe("error");

    mockDuplicateCount(0, null);
    mockCreateEnquiry.mockResolvedValueOnce("error");
    const insertFail = await createChatLead(
      {
        fullName: "Rahul",
        email: "rahul@example.com",
        projectType: "Website Development",
        message: "Business website enquiry.",
        consent: true,
      },
      { ip: "1.2.3.4", userAgent: "vitest" },
    );
    expect(insertFail).toBe("error");
  });

  it("saves a valid consented non-duplicate lead", async () => {
    mockDuplicateCount(0, null);
    mockCreateEnquiry.mockResolvedValueOnce("ok");
    const res = await createChatLead(
      {
        fullName: "Rahul Nair",
        company: "ABC Fitness",
        email: "rahul@abcfitness.com",
        phone: "9876543210",
        projectType: "Custom Software",
        message: "Gym management software with membership and attendance.",
        consent: true,
      },
      { ip: "1.2.3.4", userAgent: "vitest" },
    );
    expect(res).toBe("ok");
    expect(mockCreateEnquiry).toHaveBeenCalledTimes(1);
  });
});

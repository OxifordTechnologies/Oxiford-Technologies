import "server-only";
import { createHash } from "node:crypto";
import { createServiceClient } from "@/lib/supabase/admin";
import type { ContactInput } from "@/lib/validation/contact";

export type CreateEnquiryResult = "ok" | "rate_limited" | "error";

const MAX_PER_HOUR = 5;

/** Inserts a validated enquiry using the service role (there is deliberately no public insert policy). */
export async function createEnquiry(input: ContactInput, ctx: { ip: string; userAgent: string }): Promise<CreateEnquiryResult> {
  const supabase = createServiceClient();
  const ipHash = createHash("sha256").update(`${process.env.IP_HASH_SALT}:${ctx.ip}`).digest("hex");

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from("enquiries").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  if (countError) { console.error("[enquiries] rate-limit check failed:", countError.message); return "error"; }
  if ((count ?? 0) >= MAX_PER_HOUR) return "rate_limited";

  const { error } = await supabase.from("enquiries").insert({
    full_name: input.fullName, email: input.email, phone: input.phone || null, company: input.company || null,
    project_type: input.projectType, budget_range: input.budgetRange || null, message: input.message,
    ip_hash: ipHash, user_agent: ctx.userAgent.slice(0, 400),
  });
  if (error) { console.error("[enquiries] insert failed:", error.message); return "error"; }
  return "ok";
}

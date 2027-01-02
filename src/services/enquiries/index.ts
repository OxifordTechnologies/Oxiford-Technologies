import "server-only";
import { createHash } from "node:crypto";
import { createServiceClient } from "@/lib/supabase/admin";
import { createNotification } from "@/lib/audit";
import { sendEnquiryNotificationEmail } from "@/lib/email/notify";
import type { ContactInput } from "@/lib/validation/contact";

export type CreateEnquiryResult = "ok" | "rate_limited" | "error";

const MAX_PER_HOUR = 5;

/** Inserts a validated enquiry using the service role (there is deliberately no public insert policy). */
export async function createEnquiry(
  input: ContactInput,
  ctx: { ip: string; userAgent: string },
  options?: { scheduleBackground?: (task: () => Promise<void>) => void },
): Promise<CreateEnquiryResult> {
  const supabase = createServiceClient();
  const ipHash = createHash("sha256").update(`${process.env.IP_HASH_SALT}:${ctx.ip}`).digest("hex");

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from("enquiries")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (countError) {
    console.error("[enquiries] rate-limit check failed:", countError.message);
    return "error";
  }
  if ((count ?? 0) >= MAX_PER_HOUR) return "rate_limited";

  const subject = input.subject?.trim() || `${input.projectType} enquiry`;
  const { data: inserted, error } = await supabase
    .from("enquiries")
    .insert({
      full_name: input.fullName,
      email: input.email,
      phone: input.phone || null,
      company: input.company || null,
      subject,
      project_type: input.projectType,
      budget_range: input.budgetRange || null,
      message: input.message,
      ip_hash: ipHash,
      user_agent: ctx.userAgent.slice(0, 400),
    })
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[enquiries] insert failed:", error.message);
    return "error";
  }

  // Best-effort in-app notification & optional email — never fail the enquiry save if either errors.
  const runSideEffects = async () => {
    try {
      await createNotification(supabase, {
        type: "enquiry",
        title: `New enquiry from ${input.fullName}`,
        message: `${subject} (${input.email})`,
        link: inserted?.id ? `/admin/enquiries?id=${inserted.id}` : "/admin/enquiries",
        metadata: { enquiry_id: inserted?.id ?? null, project_type: input.projectType },
      });
    } catch (err) {
      console.error("[enquiries] notification error:", err);
    }

    await sendEnquiryNotificationEmail(input).catch(() => {});
  };

  if (options?.scheduleBackground) {
    options.scheduleBackground(runSideEffects);
  } else {
    await runSideEffects();
  }
  return "ok";
}

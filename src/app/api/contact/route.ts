import { after, NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation/contact";
import { isServiceConfigured } from "@/lib/supabase/admin";
import { createEnquiry } from "@/services/enquiries";

export const runtime = "nodejs";

const json = (body: Record<string, unknown>, status: number) => NextResponse.json(body, { status });

export async function POST(request: Request) {
  // Not set up yet: tell the form so it can fall back to email instead of pretending to save.
  if (!isServiceConfigured()) return json({ ok: false, code: "not_configured" }, 503);

  if (Number(request.headers.get("content-length") ?? 0) > 20_000) return json({ ok: false, code: "too_large" }, 413);

  let body: unknown;
  try { body = await request.json(); } catch { return json({ ok: false, code: "invalid_json" }, 400); }

  // Honeypot: real visitors never fill this. Pretend success so bots learn nothing.
  if (typeof body === "object" && body && "website" in body && (body as { website?: unknown }).website) return json({ ok: true }, 200);

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return json({ ok: false, code: "validation", errors: parsed.error.flatten().fieldErrors }, 422);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const result = await createEnquiry(
    parsed.data,
    { ip, userAgent: request.headers.get("user-agent") ?? "" },
    { scheduleBackground: (task) => after(task) },
  );

  if (result === "rate_limited") return json({ ok: false, code: "rate_limited" }, 429);
  if (result === "error") return json({ ok: false, code: "server_error" }, 500);
  return json({ ok: true }, 200);
}

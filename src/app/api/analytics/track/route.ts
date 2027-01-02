import { createHash } from "node:crypto";
import { after, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const trackSchema = z.object({
  path: z.string().trim().min(1).max(300),
  referrer: z.string().trim().max(500).optional(),
});

const BOT_PATTERN = /bot|crawler|spider|slurp|mediapartners|facebookexternalhit|lighthouse|headless/i;

export async function POST(request: Request) {
  if (!isServiceConfigured()) return new NextResponse(null, { status: 204 });

  const ua = request.headers.get("user-agent") ?? "";
  if (!ua || BOT_PATTERN.test(ua)) return new NextResponse(null, { status: 204 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new NextResponse(null, { status: 204 });
  }

  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) return new NextResponse(null, { status: 204 });

  const path = parsed.data.path.split("?")[0]?.split("#")[0] || "/";
  if (!path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api")) {
    return new NextResponse(null, { status: 204 });
  }

  let referrerHost: string | null = null;
  if (parsed.data.referrer) {
    try {
      const refUrl = new URL(parsed.data.referrer);
      const reqHost = request.headers.get("host")?.toLowerCase();
      if (refUrl.hostname && refUrl.hostname.toLowerCase() !== reqHost) {
        referrerHost = refUrl.hostname.toLowerCase().slice(0, 160);
      }
    } catch {
      referrerHost = null;
    }
  }

  // Daily salted hash: privacy-safe unique visitor count without storing raw IPs or cookies.
  const day = new Date().toISOString().slice(0, 10);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const visitorHash = createHash("sha256")
    .update(`${process.env.IP_HASH_SALT}:${day}:${ip}:${ua.slice(0, 80)}`)
    .digest("hex")
    .slice(0, 32);

  after(async () => {
    try {
      const supabase = createServiceClient();
      await supabase.from("page_views").insert({
        path,
        referrer_host: referrerHost,
        visitor_hash: visitorHash,
      });
    } catch (err) {
      console.error("[analytics] insert failed:", err);
    }
  });

  return new NextResponse(null, { status: 204 });
}

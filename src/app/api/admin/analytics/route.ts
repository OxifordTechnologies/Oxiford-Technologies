import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { getMonthBuckets } from "@/lib/admin/format";

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const range = request.nextUrl.searchParams.get("range") ?? "30d";
  const days = range === "7d" ? 7 : range === "90d" ? 90 : range === "all" ? null : 30;
  const since = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString() : null;

  let viewsQuery = auth.supabase.from("page_views").select("path,referrer_host,visitor_hash,created_at").limit(10000);
  let enqQuery = auth.supabase.from("enquiries").select("created_at").limit(5000);
  if (since) {
    viewsQuery = viewsQuery.gte("created_at", since);
    enqQuery = enqQuery.gte("created_at", since);
  }

  const [viewsRes, enqRes] = await Promise.all([viewsQuery, enqQuery]);
  const views = viewsRes.data ?? [];
  const enquiries = enqRes.data ?? [];

  const uniqueVisitors = new Set(views.map((v) => v.visitor_hash)).size;
  const pageCounts = new Map<string, number>();
  const refCounts = new Map<string, number>();

  for (const v of views) {
    pageCounts.set(v.path, (pageCounts.get(v.path) ?? 0) + 1);
    const ref = v.referrer_host || "Direct";
    refCounts.set(ref, (refCounts.get(ref) ?? 0) + 1);
  }

  const topPages = Array.from(pageCounts.entries())
    .map(([path, count]) => ({ path, views: count }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  const topReferrers = Array.from(refCounts.entries())
    .map(([host, visits]) => ({ host, visits }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 10);

  const buckets = getMonthBuckets(6);
  const viewByMonth = new Map<string, number>();
  const enqByMonth = new Map<string, number>();
  for (const v of views) {
    const k = String(v.created_at).slice(0, 7);
    viewByMonth.set(k, (viewByMonth.get(k) ?? 0) + 1);
  }
  for (const e of enquiries) {
    const k = String(e.created_at).slice(0, 7);
    enqByMonth.set(k, (enqByMonth.get(k) ?? 0) + 1);
  }

  const monthlyTrends = buckets.map((b) => ({
    label: b.label,
    views: viewByMonth.get(b.key) ?? 0,
    enquiries: enqByMonth.get(b.key) ?? 0,
  }));

  const conversionRate = uniqueVisitors > 0 ? Math.round((enquiries.length / uniqueVisitors) * 1000) / 10 : 0;

  return NextResponse.json({
    ok: true,
    data: {
      range,
      totalViews: views.length,
      uniqueVisitors,
      enquiriesCount: enquiries.length,
      conversionRate,
      topPages,
      topReferrers,
      monthlyTrends,
      vercelAnalyticsEnabled: process.env.NEXT_PUBLIC_VERCEL_ANALYTICS_ENABLED === "true",
    },
  });
}

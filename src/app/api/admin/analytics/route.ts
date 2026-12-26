import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { getAnalyticsSummary } from "@/lib/admin/analytics";

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const range = request.nextUrl.searchParams.get("range") ?? "30d";
  const data = await getAnalyticsSummary(auth.supabase, range);

  return NextResponse.json({ ok: true, data });
}

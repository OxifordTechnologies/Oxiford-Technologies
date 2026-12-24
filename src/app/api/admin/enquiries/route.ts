import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const { searchParams } = request.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Math.max(5, Number(searchParams.get("limit") ?? 15)));
  const status = searchParams.get("status")?.trim();
  const projectType = searchParams.get("project_type")?.trim();
  const read = searchParams.get("read")?.trim();
  const archived = searchParams.get("archived") === "true";
  const q = searchParams.get("q")?.trim();

  let query = auth.supabase
    .from("enquiries")
    .select("*", { count: "exact" })
    .eq("is_archived", archived)
    .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (status) query = query.eq("status", status);
  if (projectType) query = query.eq("project_type", projectType);
  if (read === "unread") query = query.eq("is_read", false);
  if (read === "read") query = query.eq("is_read", true);
  if (q) {
    const safe = q.replace(/[%_,]/g, "");
    query = query.or(`full_name.ilike.%${safe}%,email.ilike.%${safe}%,company.ilike.%${safe}%,subject.ilike.%${safe}%,message.ilike.%${safe}%`);
  }

  const { data, count, error } = await query;
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  return NextResponse.json({
    ok: true,
    data: { items: data ?? [], total: count ?? 0, page, limit, totalPages: Math.max(1, Math.ceil((count ?? 0) / limit)) },
  });
}

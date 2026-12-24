import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { logAuditEvent } from "@/lib/audit";
import { clientProjectSchema } from "@/lib/validation/admin";

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const { searchParams } = request.nextUrl;
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Math.max(5, Number(searchParams.get("limit") ?? 15)));
  const status = searchParams.get("status")?.trim();
  const archived = searchParams.get("archived") === "true";
  const q = searchParams.get("q")?.trim();

  let query = auth.supabase
    .from("client_projects")
    .select("*, customer:customers(id,full_name,company_name)", { count: "exact" })
    .eq("is_archived", archived)
    .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (status) query = query.eq("status", status);
  if (q) {
    const safe = q.replace(/[%_,]/g, "");
    query = query.or(`title.ilike.%${safe}%,description.ilike.%${safe}%`);
  }

  const { data, count, error } = await query;
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  return NextResponse.json({
    ok: true,
    data: { items: data ?? [], total: count ?? 0, page, limit, totalPages: Math.max(1, Math.ceil((count ?? 0) / limit)) },
  });
}

export async function POST(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = clientProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid project data." }, { status: 422 });
  }

  const d = parsed.data;
  const { data, error } = await auth.supabase
    .from("client_projects")
    .insert({
      customer_id: d.customer_id || null,
      title: d.title,
      description: d.description || "",
      requirements: d.requirements || "",
      status: d.status,
      progress: d.progress,
      budget: d.budget === "" || d.budget === undefined ? null : d.budget,
      currency: d.currency,
      start_date: d.start_date || null,
      deadline: d.deadline || null,
      internal_notes: d.internal_notes || "",
      created_by: auth.user.userId,
    })
    .select("*, customer:customers(id,full_name,company_name)")
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  await logAuditEvent(auth.supabase, auth.user.userId, "project.created", "client_project", data.id, { title: data.title });
  return NextResponse.json({ ok: true, data }, { status: 201 });
}

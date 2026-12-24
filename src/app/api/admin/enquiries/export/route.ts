import { NextResponse, type NextRequest } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { toCsv } from "@/lib/csv";

export async function GET(request: NextRequest) {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const status = request.nextUrl.searchParams.get("status")?.trim();
  const archived = request.nextUrl.searchParams.get("archived") === "true";

  let query = auth.supabase
    .from("enquiries")
    .select("created_at,full_name,email,phone,company,subject,project_type,budget_range,status,is_read,message")
    .eq("is_archived", archived)
    .order("created_at", { ascending: false })
    .limit(5000);

  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const csv = toCsv(
    ["Date", "Full Name", "Email", "Phone", "Company", "Subject", "Service", "Budget", "Status", "Read", "Message"],
    (data ?? []).map((row) => [
      row.created_at,
      row.full_name,
      row.email,
      row.phone ?? "",
      row.company ?? "",
      row.subject ?? "",
      row.project_type,
      row.budget_range ?? "",
      row.status,
      row.is_read ? "Yes" : "No",
      row.message,
    ]),
  );

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="oxiford-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

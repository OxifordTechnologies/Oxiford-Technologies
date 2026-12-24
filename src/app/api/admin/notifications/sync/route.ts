import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/require-admin";
import { createNotification } from "@/lib/audit";

export async function POST() {
  const auth = await authorizeApi("staff");
  if (!auth.ok) return auth.response;

  const today = new Date().toISOString().slice(0, 10);
  const sevenDays = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [{ data: upcomingProjects }, { data: overdueInvoices }] = await Promise.all([
    auth.supabase
      .from("client_projects")
      .select("id,title,deadline,status")
      .eq("is_archived", false)
      .not("status", "in", '("Deployment & Delivery","Maintenance & Support","Rejected","Cancelled","Archived")')
      .gte("deadline", today)
      .lte("deadline", sevenDays),
    auth.supabase
      .from("invoices")
      .select("id,invoice_number,total_amount,amount_paid,currency,due_date,status")
      .in("status", ["Sent", "Partially Paid", "Overdue"])
      .lte("due_date", sevenDays),
  ]);

  let synced = 0;
  for (const p of upcomingProjects ?? []) {
    await createNotification(auth.supabase, {
      type: "deadline",
      title: `Upcoming deadline: ${p.title}`,
      message: `Project "${p.title}" is due on ${p.deadline} (status: ${p.status}).`,
      link: `/admin/projects/${p.id}`,
      dedupe_key: `deadline-${p.id}-${p.deadline}`,
    });
    synced++;
  }

  for (const inv of overdueInvoices ?? []) {
    const balance = Math.max(0, Number(inv.total_amount) - Number(inv.amount_paid));
    if (balance <= 0) continue;
    await createNotification(auth.supabase, {
      type: "payment",
      title: `Pending payment: ${inv.invoice_number}`,
      message: `${inv.currency} ${balance.toFixed(2)} due on ${inv.due_date ?? "N/A"}.`,
      link: "/admin/finance",
      dedupe_key: `payment-due-${inv.id}-${inv.due_date ?? today}`,
    });
    synced++;
  }

  return NextResponse.json({ ok: true, data: { checked: synced } });
}

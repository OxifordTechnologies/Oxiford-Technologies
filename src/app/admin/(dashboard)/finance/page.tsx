import { requireDashboardSession } from "@/lib/auth/require-admin";
import { FinanceClient } from "@/components/admin/finance-client";
import type { InvoiceRow, QuotationRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminFinancePage() {
  const { user, supabase } = await requireDashboardSession();
  const [{ data: customers }, { data: projects }, { data: quotations }, { data: invoices }] = await Promise.all([
    supabase.from("customers").select("id,full_name,company_name").order("full_name", { ascending: true }),
    supabase.from("client_projects").select("id,title").eq("is_archived", false).order("title", { ascending: true }),
    supabase
      .from("quotations")
      .select("*, customer:customers(id,full_name,company_name), client_project:client_projects(id,title), quotation_items(*)")
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select("*, customer:customers(id,full_name,company_name), client_project:client_projects(id,title), invoice_items(*), payments(*)")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <FinanceClient
      isAdmin={user.role === "admin"}
      customers={customers ?? []}
      projects={projects ?? []}
      initialQuotations={(quotations ?? []) as QuotationRow[]}
      initialInvoices={(invoices ?? []) as InvoiceRow[]}
    />
  );
}

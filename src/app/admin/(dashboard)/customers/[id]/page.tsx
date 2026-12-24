import { notFound } from "next/navigation";
import { requireDashboardUser } from "@/lib/auth/require-admin";
import { createClient } from "@/lib/supabase/server";
import { CustomerDetailClient } from "@/components/admin/customer-detail-client";
import type { ClientProjectRow, CustomerRow, EnquiryRow, InvoiceRow, MediaAssetRow, QuotationRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireDashboardUser();
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: customer }, enquiries, projects, quotations, invoices, attachments] = await Promise.all([
    supabase.from("customers").select("*").eq("id", id).maybeSingle(),
    supabase.from("enquiries").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
    supabase.from("client_projects").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
    supabase.from("quotations").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
    supabase.from("invoices").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
    supabase.from("media_assets").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
  ]);

  if (!customer) notFound();

  return (
    <CustomerDetailClient
      isAdmin={user.role === "admin"}
      initialCustomer={customer as CustomerRow}
      enquiries={(enquiries.data ?? []) as EnquiryRow[]}
      projects={(projects.data ?? []) as ClientProjectRow[]}
      quotations={(quotations.data ?? []) as QuotationRow[]}
      invoices={(invoices.data ?? []) as InvoiceRow[]}
      attachments={(attachments.data ?? []) as MediaAssetRow[]}
    />
  );
}

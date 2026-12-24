"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import { apiJson, adminBtnPrimary, adminCardClass, adminInputClass, formatCurrency, formatShortDate } from "@/lib/admin/format";
import { inactivePipelineStatuses, mainPipelineStages } from "@/lib/validation/admin";
import type { ClientProjectRow, CustomerRow, CustomerStatus, EnquiryRow, InvoiceRow, MediaAssetRow, QuotationRow } from "@/types/admin";
import { Badge, statusTone } from "@/components/admin/ui/badge";
import { StageTracker } from "@/components/admin/ui/stage-tracker";
import { useToast } from "@/components/admin/ui/toast-context";

export function CustomerDetailClient({
  isAdmin,
  initialCustomer,
  enquiries,
  projects,
  quotations,
  invoices,
  attachments,
}: {
  isAdmin: boolean;
  initialCustomer: CustomerRow;
  enquiries: EnquiryRow[];
  projects: ClientProjectRow[];
  quotations: QuotationRow[];
  invoices: InvoiceRow[];
  attachments: MediaAssetRow[];
}) {
  const router = useRouter();
  const { toast, confirm } = useToast();
  const [form, setForm] = useState({
    full_name: initialCustomer.full_name,
    company_name: initialCustomer.company_name ?? "",
    email: initialCustomer.email ?? "",
    phone: initialCustomer.phone ?? "",
    website: initialCustomer.website ?? "",
    address: initialCustomer.address ?? "",
    status: initialCustomer.status as CustomerStatus,
    notes: initialCustomer.notes ?? "",
  });
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await apiJson(`/api/admin/customers/${initialCustomer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) toast(res.error, "error");
    else toast("Customer profile saved");
  }

  async function handleDelete() {
    const ok = await confirm({
      title: "Delete customer?",
      message: "Related enquiries, projects, and invoices will be unlinked (not deleted).",
      confirmLabel: "Delete customer",
      danger: true,
    });
    if (!ok) return;
    const res = await apiJson(`/api/admin/customers/${initialCustomer.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    toast("Customer deleted");
    router.push("/admin/customers");
  }

  async function openPrivateFile(id: string) {
    const res = await apiJson<{ url: string }>(`/api/admin/media/${id}/signed-url`);
    if (res.ok) window.open(res.data.url, "_blank", "noopener,noreferrer");
    else toast(res.error, "error");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/customers" className="inline-flex items-center gap-1.5 text-xs font-medium text-blue hover:underline dark:text-cyan">
            <ArrowLeft className="size-3.5" /> All customers
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">{form.full_name}</h1>
            <Badge tone={statusTone(form.status)}>{form.status}</Badge>
          </div>
          {form.company_name && <p className="text-sm text-slate-500 dark:text-slate-400">{form.company_name}</p>}
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-400"
          >
            <Trash2 className="size-4" /> Delete
          </button>
        )}
      </div>

      <StageTracker status={form.status} onSelect={(next) => setForm((f) => ({ ...f, status: next }))} />

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={handleSave} className={`${adminCardClass} space-y-4 p-6 lg:col-span-2`}>
          <h2 className="text-base font-semibold">Customer Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="mb-1 block text-xs font-medium text-slate-500">Full Name</label><input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={adminInputClass} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-500">Company</label><input value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} className={adminInputClass} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-500">Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={adminInputClass} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-500">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={adminInputClass} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-500">Website</label><input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className={adminInputClass} /></div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CustomerStatus })} className={adminInputClass}>
                <optgroup label="Main Stages (1–7)">
                  {mainPipelineStages.map((s) => <option key={s.value} value={s.value}>{s.step}. {s.value}</option>)}
                </optgroup>
                <optgroup label="Inactive Statuses">
                  {inactivePipelineStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </optgroup>
              </select>
            </div>
          </div>
          <div><label className="mb-1 block text-xs font-medium text-slate-500">Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={adminInputClass} /></div>
          <div><label className="mb-1 block text-xs font-medium text-slate-500">Customer Notes</label><textarea rows={4} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={adminInputClass} /></div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className={adminBtnPrimary}>
              <Save className="size-4" /> {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>

        <div className="space-y-4">
          <div className={`${adminCardClass} p-5`}>
            <h2 className="text-sm font-semibold">Related Summary</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5"><dt className="text-xs text-slate-500">Enquiries</dt><dd className="text-lg font-semibold">{enquiries.length}</dd></div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5"><dt className="text-xs text-slate-500">Projects</dt><dd className="text-lg font-semibold">{projects.length}</dd></div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5"><dt className="text-xs text-slate-500">Quotations</dt><dd className="text-lg font-semibold">{quotations.length}</dd></div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5"><dt className="text-xs text-slate-500">Invoices</dt><dd className="text-lg font-semibold">{invoices.length}</dd></div>
            </dl>
          </div>

          <div className={`${adminCardClass} p-5`}>
            <h2 className="text-sm font-semibold">Projects</h2>
            {projects.length === 0 ? <p className="mt-2 text-xs text-slate-400">No linked projects.</p> : (
              <ul className="mt-2 space-y-2">
                {projects.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/projects/${p.id}`} className="flex items-center justify-between gap-2 text-xs hover:text-blue dark:hover:text-cyan">
                      <span className="truncate font-medium">{p.title}</span>
                      <Badge tone={statusTone(p.status)}>{p.status}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={`${adminCardClass} p-5`}>
            <h2 className="text-sm font-semibold">Quotations & Invoices</h2>
            {quotations.length === 0 && invoices.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">No financial documents linked.</p>
            ) : (
              <ul className="mt-2 space-y-2 text-xs">
                {quotations.map((q) => (
                  <li key={q.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{q.quote_number} · {formatCurrency(q.total_amount, q.currency)}</span>
                    <Badge tone={statusTone(q.status)}>{q.status}</Badge>
                  </li>
                ))}
                {invoices.map((inv) => (
                  <li key={inv.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">{inv.invoice_number} · {formatCurrency(inv.total_amount, inv.currency)}</span>
                    <Badge tone={statusTone(inv.status)}>{inv.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={`${adminCardClass} p-5`}>
            <h2 className="text-sm font-semibold">Attachments</h2>
            {attachments.length === 0 ? <p className="mt-2 text-xs text-slate-400">No customer attachments.</p> : (
              <ul className="mt-2 space-y-2 text-xs">
                {attachments.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2">
                    <button type="button" onClick={() => void openPrivateFile(a.id)} className="truncate text-left font-medium text-blue hover:underline dark:text-cyan">
                      {a.file_name}
                    </button>
                    <span className="shrink-0 text-slate-400">{formatShortDate(a.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

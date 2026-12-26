"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowRightLeft, DollarSign, FileText, Plus, Printer, Trash2 } from "lucide-react";
import { apiJson, adminBtnPrimary, adminBtnSecondary, adminCardClass, adminInputClass, formatCurrency, formatShortDate } from "@/lib/admin/format";
import { calculateDocumentTotals, invoiceStatuses, paymentMethods, quotationStatuses } from "@/lib/validation/admin";
import type { InvoiceRow, InvoiceStatus, PaymentMethod, QuotationRow, QuotationStatus } from "@/types/admin";
import { Badge, statusTone } from "@/components/admin/ui/badge";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Modal } from "@/components/admin/ui/modal";
import { StatCard } from "@/components/admin/ui/stat-card";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { useToast } from "@/components/admin/ui/toast-context";

type CustomerOpt = { id: string; full_name: string; company_name: string | null };
type ProjectOpt = { id: string; title: string };
type LineItem = { description: string; quantity: number; unit_price: number };

const defaultItem = (): LineItem => ({ description: "", quantity: 1, unit_price: 0 });

export function FinanceClient({
  isAdmin,
  customers,
  projects,
  initialQuotations,
  initialInvoices,
}: {
  isAdmin: boolean;
  customers: CustomerOpt[];
  projects: ProjectOpt[];
  initialQuotations?: QuotationRow[];
  initialInvoices?: InvoiceRow[];
}) {
  const { toast, confirm } = useToast();
  const hasInitial = initialQuotations !== undefined && initialInvoices !== undefined;
  const [tab, setTab] = useState<"quotations" | "invoices">("quotations");
  const [quotations, setQuotations] = useState<QuotationRow[]>(initialQuotations ?? []);
  const [invoices, setInvoices] = useState<InvoiceRow[]>(initialInvoices ?? []);
  const [loading, setLoading] = useState(!hasInitial);

  const [docModal, setDocModal] = useState<null | "quotation" | "invoice">(null);
  const [docForm, setDocForm] = useState({
    title: "",
    customer_id: "",
    client_project_id: "",
    tax_rate: 18,
    discount_amount: 0,
    date: "",
    notes: "",
    items: [defaultItem()],
  });
  const [saving, setSaving] = useState(false);

  const [payInvoice, setPayInvoice] = useState<InvoiceRow | null>(null);
  const [payForm, setPayForm] = useState({ amount: "", payment_date: new Date().toISOString().slice(0, 10), payment_method: "Bank Transfer" as PaymentMethod, reference: "", notes: "" });

  const load = useCallback(async () => {
    setLoading(true);
    const [qRes, iRes] = await Promise.all([
      apiJson<QuotationRow[]>("/api/admin/quotations"),
      apiJson<InvoiceRow[]>("/api/admin/invoices"),
    ]);
    if (qRes.ok) setQuotations(qRes.data);
    if (iRes.ok) setInvoices(iRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!hasInitial) void load();
  }, [hasInitial, load]);

  const totalCollected = invoices.reduce((sum, i) => sum + Number(i.amount_paid), 0);
  const totalInvoiced = invoices.filter((i) => i.status !== "Cancelled").reduce((sum, i) => sum + Number(i.total_amount), 0);
  const totalPending = Math.max(0, totalInvoiced - totalCollected);
  const preview = calculateDocumentTotals(
    docForm.items.filter((i) => i.description.trim()),
    docForm.tax_rate,
    docForm.discount_amount,
  );

  async function saveDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!docModal) return;
    setSaving(true);
    const url = docModal === "quotation" ? "/api/admin/quotations" : "/api/admin/invoices";
    const payload = {
      title: docForm.title,
      customer_id: docForm.customer_id || undefined,
      client_project_id: docForm.client_project_id || undefined,
      tax_rate: Number(docForm.tax_rate),
      discount_amount: Number(docForm.discount_amount),
      notes: docForm.notes,
      items: docForm.items.filter((i) => i.description.trim()),
      ...(docModal === "quotation" ? { valid_until: docForm.date || undefined } : { due_date: docForm.date || undefined }),
    };
    const res = await apiJson(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setSaving(false);
    if (!res.ok) { toast(res.error, "error"); return; }
    toast(`${docModal === "quotation" ? "Quotation" : "Invoice"} created`);
    setDocModal(null);
    setDocForm({ title: "", customer_id: "", client_project_id: "", tax_rate: 18, discount_amount: 0, date: "", notes: "", items: [defaultItem()] });
    setTab(docModal === "quotation" ? "quotations" : "invoices");
    void load();
  }

  async function convertQuote(id: string) {
    const res = await apiJson(`/api/admin/quotations/${id}/convert`, { method: "POST" });
    if (!res.ok) { toast(res.error, "error"); return; }
    toast("Converted quotation into invoice!");
    setTab("invoices");
    void load();
  }

  async function updateQuoteStatus(id: string, status: QuotationStatus) {
    const res = await apiJson(`/api/admin/quotations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) void load();
    else toast(res.error, "error");
  }

  async function updateInvoiceStatus(id: string, status: InvoiceStatus) {
    const res = await apiJson(`/api/admin/invoices/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) void load();
    else toast(res.error, "error");
  }

  async function recordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!payInvoice) return;
    setSaving(true);
    const res = await apiJson(`/api/admin/invoices/${payInvoice.id}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payForm, amount: Number(payForm.amount) }),
    });
    setSaving(false);
    if (!res.ok) { toast(res.error, "error"); return; }
    toast("Payment recorded");
    setPayInvoice(null);
    setPayForm({ amount: "", payment_date: new Date().toISOString().slice(0, 10), payment_method: "Bank Transfer", reference: "", notes: "" });
    void load();
  }

  async function deleteDoc(kind: "quotations" | "invoices", id: string) {
    const ok = await confirm({
      title: `Delete ${kind === "quotations" ? "quotation" : "invoice"}?`,
      message: "This record and its line items will be permanently deleted.",
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    const res = await apiJson(`/api/admin/${kind}/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Deleted"); void load(); }
    else toast(res.error, "error");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">Finance</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Quotations & Invoices</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manual billing, line items, quotation conversion, and payment tracking.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setDocModal("quotation")} className={adminBtnSecondary}>
            <Plus className="size-4" /> New Quotation
          </button>
          <button type="button" onClick={() => setDocModal("invoice")} className={adminBtnPrimary}>
            <Plus className="size-4" /> New Invoice
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Invoiced" value={formatCurrency(totalInvoiced)} icon={FileText} tone="blue" />
        <StatCard label="Collected Revenue" value={formatCurrency(totalCollected)} icon={DollarSign} tone="green" />
        <StatCard label="Pending Balance" value={formatCurrency(totalPending)} icon={DollarSign} tone={totalPending > 0 ? "amber" : "green"} />
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-white/10">
        {(["quotations", "invoices"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold capitalize transition ${tab === t ? "border-blue text-blue dark:border-cyan dark:text-cyan" : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400"}`}
          >
            {t} ({t === "quotations" ? quotations.length : invoices.length})
          </button>
        ))}
      </div>

      <div className={`${adminCardClass} overflow-hidden`}>
        {loading ? (
          <TableSkeleton />
        ) : tab === "quotations" ? (
          quotations.length === 0 ? (
            <div className="p-6"><EmptyState icon={FileText} title="No quotations yet" description="Create a quotation with line items and convert approved quotes to invoices." /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-[0.06em] text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                  <tr><th className="px-4 py-3">Quote</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {quotations.map((q) => (
                    <tr key={q.id}>
                      <td className="px-4 py-3"><p className="font-semibold">{q.quote_number}</p><p className="text-xs text-slate-500">{q.title}</p></td>
                      <td className="px-4 py-3 text-xs">{q.customer?.company_name || q.customer?.full_name || "—"}</td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(q.total_amount, q.currency)}</td>
                      <td className="px-4 py-3">
                        <select value={q.status} onChange={(e) => void updateQuoteStatus(q.id, e.target.value as QuotationStatus)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-white/10 dark:bg-midnight">
                          {quotationStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        {q.status !== "Converted" && (
                          <button type="button" onClick={() => void convertQuote(q.id)} title="Convert to invoice" className="inline-flex items-center gap-1 rounded-lg bg-blue/10 px-2.5 py-1 text-xs font-semibold text-blue hover:bg-blue/20 dark:bg-cyan/15 dark:text-cyan">
                            <ArrowRightLeft className="size-3.5" /> Invoice
                          </button>
                        )}
                        <button type="button" onClick={() => window.print()} title="Print" className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"><Printer className="size-4" /></button>
                        {isAdmin && <button type="button" onClick={() => void deleteDoc("quotations", q.id)} className="inline-flex size-8 items-center justify-center rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"><Trash2 className="size-4" /></button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : invoices.length === 0 ? (
          <div className="p-6"><EmptyState icon={DollarSign} title="No invoices yet" description="Create an invoice or convert an approved quotation." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-[0.06em] text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                <tr><th className="px-4 py-3">Invoice</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Total / Paid</th><th className="px-4 py-3">Due</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {invoices.map((inv) => {
                  const balance = Math.max(0, Number(inv.total_amount) - Number(inv.amount_paid));
                  return (
                    <tr key={inv.id}>
                      <td className="px-4 py-3"><p className="font-semibold">{inv.invoice_number}</p><p className="text-xs text-slate-500">{inv.title}</p></td>
                      <td className="px-4 py-3 text-xs">{inv.customer?.company_name || inv.customer?.full_name || "—"}</td>
                      <td className="px-4 py-3 text-xs"><p className="font-semibold">{formatCurrency(inv.total_amount, inv.currency)}</p><p className="text-emerald-600 dark:text-emerald-400">Paid {formatCurrency(inv.amount_paid, inv.currency)}</p></td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatShortDate(inv.due_date)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <Badge tone={statusTone(inv.status)}>{inv.status}</Badge>
                          <select value={inv.status} onChange={(e) => void updateInvoiceStatus(inv.id, e.target.value as InvoiceStatus)} className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] dark:border-white/10 dark:bg-midnight">
                            {invoiceStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        {balance > 0 && inv.status !== "Cancelled" && (
                          <button type="button" onClick={() => { setPayInvoice(inv); setPayForm((f) => ({ ...f, amount: String(balance.toFixed(2)) })); }} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300">
                            <Plus className="size-3.5" /> Payment
                          </button>
                        )}
                        {isAdmin && <button type="button" onClick={() => void deleteDoc("invoices", inv.id)} className="inline-flex size-8 items-center justify-center rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"><Trash2 className="size-4" /></button>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Quotation/Invoice Modal */}
      <Modal open={Boolean(docModal)} onClose={() => setDocModal(null)} title={docModal === "quotation" ? "New Quotation" : "New Invoice"} size="xl">
        <form onSubmit={saveDoc} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="mb-1 block text-xs font-medium text-slate-500">Title *</label><input required value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} className={adminInputClass} /></div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Customer</label>
              <select value={docForm.customer_id} onChange={(e) => setDocForm({ ...docForm, customer_id: e.target.value })} className={adminInputClass}>
                <option value="">Optional</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name}{c.company_name ? ` (${c.company_name})` : ""}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Project</label>
              <select value={docForm.client_project_id} onChange={(e) => setDocForm({ ...docForm, client_project_id: e.target.value })} className={adminInputClass}>
                <option value="">Optional</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div><label className="mb-1 block text-xs font-medium text-slate-500">{docModal === "quotation" ? "Valid Until" : "Due Date"}</label><input type="date" value={docForm.date} onChange={(e) => setDocForm({ ...docForm, date: e.target.value })} className={adminInputClass} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="mb-1 block text-xs font-medium text-slate-500">Tax %</label><input type="number" min="0" max="100" step="0.5" value={docForm.tax_rate} onChange={(e) => setDocForm({ ...docForm, tax_rate: Number(e.target.value) })} className={adminInputClass} /></div>
              <div><label className="mb-1 block text-xs font-medium text-slate-500">Discount</label><input type="number" min="0" step="0.01" value={docForm.discount_amount} onChange={(e) => setDocForm({ ...docForm, discount_amount: Number(e.target.value) })} className={adminInputClass} /></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-[0.06em] text-slate-500">Line Items</span>
              <button type="button" onClick={() => setDocForm({ ...docForm, items: [...docForm.items, defaultItem()] })} className="text-xs font-semibold text-blue hover:underline dark:text-cyan">+ Add row</button>
            </div>
            {docForm.items.map((item, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_90px_120px_36px]">
                <input required placeholder="Description" value={item.description} onChange={(e) => { const next = [...docForm.items]; next[idx] = { ...item, description: e.target.value }; setDocForm({ ...docForm, items: next }); }} className={adminInputClass} />
                <input type="number" min="0.01" step="0.01" placeholder="Qty" value={item.quantity} onChange={(e) => { const next = [...docForm.items]; next[idx] = { ...item, quantity: Number(e.target.value) }; setDocForm({ ...docForm, items: next }); }} className={adminInputClass} />
                <input type="number" min="0" step="0.01" placeholder="Unit price" value={item.unit_price} onChange={(e) => { const next = [...docForm.items]; next[idx] = { ...item, unit_price: Number(e.target.value) }; setDocForm({ ...docForm, items: next }); }} className={adminInputClass} />
                <button type="button" disabled={docForm.items.length === 1} onClick={() => setDocForm({ ...docForm, items: docForm.items.filter((_, i) => i !== idx) })} className="flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 disabled:opacity-30"><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-slate-50 p-4 text-right text-sm dark:bg-white/5">
            <p className="text-slate-500">Subtotal: {formatCurrency(preview.subtotal)} · Tax ({preview.tax_rate}%): {formatCurrency(preview.tax_amount)}</p>
            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">Total: {formatCurrency(preview.total_amount)}</p>
          </div>
          <textarea rows={2} placeholder="Terms / payment instructions…" value={docForm.notes} onChange={(e) => setDocForm({ ...docForm, notes: e.target.value })} className={adminInputClass} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDocModal(null)} className={adminBtnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={adminBtnPrimary}>{saving ? "Saving…" : `Save ${docModal}`}</button>
          </div>
        </form>
      </Modal>

      {/* Record Payment Modal */}
      <Modal open={Boolean(payInvoice)} onClose={() => setPayInvoice(null)} title={`Record Payment — ${payInvoice?.invoice_number ?? ""}`} size="md">
        <form onSubmit={recordPayment} className="space-y-4">
          <div><label className="mb-1 block text-xs font-medium text-slate-500">Amount *</label><input type="number" min="0.01" step="0.01" required value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className={adminInputClass} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="mb-1 block text-xs font-medium text-slate-500">Payment Date</label><input type="date" value={payForm.payment_date} onChange={(e) => setPayForm({ ...payForm, payment_date: e.target.value })} className={adminInputClass} /></div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Method</label>
              <select value={payForm.payment_method} onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value as PaymentMethod })} className={adminInputClass}>
                {paymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div><label className="mb-1 block text-xs font-medium text-slate-500">Reference / Transaction ID</label><input value={payForm.reference} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} className={adminInputClass} /></div>
          <div><label className="mb-1 block text-xs font-medium text-slate-500">Notes</label><textarea rows={2} value={payForm.notes} onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })} className={adminInputClass} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPayInvoice(null)} className={adminBtnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={adminBtnPrimary}>{saving ? "Recording…" : "Record Payment"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

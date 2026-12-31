"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Save, Send, Trash2, X } from "lucide-react";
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
  const initialForm = {
    full_name: initialCustomer.full_name,
    company_name: initialCustomer.company_name ?? "",
    email: initialCustomer.email ?? "",
    phone: initialCustomer.phone ?? "",
    website: initialCustomer.website ?? "",
    address: initialCustomer.address ?? "",
    status: initialCustomer.status as CustomerStatus,
    notes: initialCustomer.notes ?? "",
  };
  const [savedForm, setSavedForm] = useState(initialForm);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [customNote, setCustomNote] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  const recipientEmail = form.email.trim();
  const hasChanges = (Object.keys(form) as Array<keyof typeof form>).some((key) => form[key] !== savedForm[key]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!hasChanges) return;
    setSaving(true);
    const res = await apiJson(`/api/admin/customers/${initialCustomer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) toast(res.error, "error");
    else {
      setSavedForm(form);
      toast("Customer profile saved");
    }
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

  async function handleSendStatusEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!recipientEmail) {
      toast("Add and save the customer's email address first.", "error");
      return;
    }
    setSendingEmail(true);
    const res = await apiJson<{ to: string; status: string }>(
      `/api/admin/customers/${initialCustomer.id}/send-status-email`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: form.status, customNote }),
      },
    );
    setSendingEmail(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    toast(`Status email sent to ${res.data.to}`);
    setCustomNote("");
    setEmailModalOpen(false);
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEmailModalOpen(true)}
            className={adminBtnPrimary}
          >
            <Mail className="size-4" /> Send Status Email
          </button>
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
            <button
              type="submit"
              disabled={saving || !hasChanges}
              className={
                hasChanges
                  ? adminBtnPrimary
                  : "inline-flex min-h-10 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500"
              }
            >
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

      {emailModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="send-status-email-title"
          onClick={() => !sendingEmail && setEmailModalOpen(false)}
        >
          <form
            onSubmit={handleSendStatusEmail}
            onClick={(e) => e.stopPropagation()}
            className={`${adminCardClass} w-full max-w-lg space-y-4 p-6 shadow-2xl`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="send-status-email-title" className="text-lg font-semibold">Send Status Update Email</h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Sends a branded progress email with a friendly note from Oxiford Technologies.
                </p>
              </div>
              <button
                type="button"
                disabled={sendingEmail}
                onClick={() => setEmailModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
                aria-label="Close modal"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-white/10 dark:bg-white/5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-500 dark:text-slate-400">Recipient</span>
                <span className="font-medium text-slate-800 dark:text-slate-100">
                  {recipientEmail || "No email saved"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-500 dark:text-slate-400">Current Status</span>
                <Badge tone={statusTone(form.status)}>{form.status}</Badge>
              </div>
            </div>

            {!recipientEmail && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                Please enter and save the customer&apos;s email address in Customer Details before sending a status update.
              </div>
            )}

            <div>
              <label htmlFor="customer-status-custom-note" className="mb-1 block text-xs font-medium text-slate-500">
                Personal note (optional)
              </label>
              <textarea
                id="customer-status-custom-note"
                rows={4}
                maxLength={2000}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Add a quick personal message, preview link, or next-step update for the customer…"
                className={adminInputClass}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={sendingEmail}
                onClick={() => setEmailModalOpen(false)}
                className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendingEmail || !recipientEmail}
                className={adminBtnPrimary}
              >
                <Send className="size-4" /> {sendingEmail ? "Sending…" : "Send Email"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

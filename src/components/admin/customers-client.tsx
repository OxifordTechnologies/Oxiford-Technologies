"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Search, Users } from "lucide-react";
import { apiJson, adminBtnPrimary, adminBtnSecondary, adminCardClass, adminInputClass, formatShortDate } from "@/lib/admin/format";
import { inactivePipelineStatuses, mainPipelineStages } from "@/lib/validation/admin";
import type { CustomerRow, CustomerStatus } from "@/types/admin";
import { Badge, statusTone } from "@/components/admin/ui/badge";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Modal } from "@/components/admin/ui/modal";
import { Pagination } from "@/components/admin/ui/pagination";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { useToast } from "@/components/admin/ui/toast-context";

const blank = {
  full_name: "",
  company_name: "",
  email: "",
  phone: "",
  website: "",
  address: "",
  status: "New Enquiry" as CustomerStatus,
  notes: "",
};

type CustomersInitialData = { items: CustomerRow[]; total: number; totalPages: number };

export function CustomersClient({ initialData }: { initialData?: CustomersInitialData }) {
  const { toast } = useToast();
  const [items, setItems] = useState<CustomerRow[]>(initialData?.items ?? []);
  const [loading, setLoading] = useState(!initialData);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialData?.totalPages ?? 1);
  const [total, setTotal] = useState(initialData?.total ?? 0);
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const loadedKeyRef = useRef<string | null>(initialData ? "1||" : null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q.trim()), 250);
    return () => clearTimeout(timer);
  }, [q]);

  const load = useCallback(async (force = false) => {
    const queryKey = `${page}|${debouncedQ}|${status}`;
    if (!force && loadedKeyRef.current === queryKey) return;
    loadedKeyRef.current = queryKey;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (debouncedQ) params.set("q", debouncedQ);
    if (status) params.set("status", status);
    const res = await apiJson<CustomersInitialData>(`/api/admin/customers?${params}`, { signal: controller.signal });
    if (controller.signal.aborted) return;
    if (res.ok) {
      setItems(res.data.items);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } else toast(res.error, "error");
    setLoading(false);
  }, [page, debouncedQ, status, toast]);

  useEffect(() => {
    void load();
    return () => abortRef.current?.abort();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await apiJson<CustomerRow>("/api/admin/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    toast("Customer added");
    setForm(blank);
    setOpen(false);
    void load(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">CRM</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Customers</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Client directory linked to enquiries, projects, quotations, and invoices.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className={adminBtnPrimary}>
          <Plus className="size-4" /> Add Customer
        </button>
      </div>

      <div className={`${adminCardClass} grid gap-3 p-4 sm:grid-cols-3`}>
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search customer, company, email, phone…"
            className={`${adminInputClass} pl-9`}
          />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={adminInputClass}>
          <option value="">All stages &amp; statuses</option>
          <optgroup label="Main Stages (1–7)">
            {mainPipelineStages.map((s) => <option key={s.value} value={s.value}>{s.step}. {s.value}</option>)}
          </optgroup>
          <optgroup label="Inactive Statuses">
            {inactivePipelineStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
          </optgroup>
        </select>
      </div>

      <div className={`${adminCardClass} overflow-hidden`}>
        {loading ? (
          <TableSkeleton />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No customers yet"
              description="Add a customer manually or convert an incoming enquiry."
              action={<button type="button" onClick={() => setOpen(true)} className={adminBtnPrimary}><Plus className="size-4" /> Add Customer</button>}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-[0.06em] text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Added</th>
                  <th className="px-4 py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {items.map((c) => (
                  <tr key={c.id} className="transition hover:bg-slate-50 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <Link href={`/admin/customers/${c.id}`} className="font-semibold text-slate-900 hover:text-blue dark:text-white dark:hover:text-cyan">
                        {c.full_name}
                      </Link>
                      {c.company_name && <p className="text-xs text-slate-500 dark:text-slate-400">{c.company_name}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      <p>{c.email || "—"}</p>
                      <p className="text-slate-400">{c.phone || ""}</p>
                    </td>
                    <td className="px-4 py-3"><Badge tone={statusTone(c.status)}>{c.status}</Badge></td>
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">{formatShortDate(c.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/customers/${c.id}`} className="text-xs font-semibold text-blue hover:underline dark:text-cyan">
                        Open →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Customer" subtitle="Create a new CRM profile.">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Full Name *</label>
              <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Company</label>
              <input value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Phone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Website</label>
              <input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://" className={adminInputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Status</label>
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
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={adminInputClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Notes</label>
            <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={adminInputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className={adminBtnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={adminBtnPrimary}>{saving ? "Saving…" : "Save Customer"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

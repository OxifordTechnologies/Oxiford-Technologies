"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Archive, Briefcase, Plus, Search } from "lucide-react";
import { apiJson, adminBtnPrimary, adminBtnSecondary, adminCardClass, adminInputClass, formatCurrency, formatShortDate } from "@/lib/admin/format";
import { inactivePipelineStatuses, mainPipelineStages } from "@/lib/validation/admin";
import type { ClientProjectRow, ClientProjectStatus } from "@/types/admin";
import { Badge, statusTone } from "@/components/admin/ui/badge";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Modal } from "@/components/admin/ui/modal";
import { Pagination } from "@/components/admin/ui/pagination";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { useToast } from "@/components/admin/ui/toast-context";

type CustomerOption = { id: string; full_name: string; company_name: string | null };
type ProjectsInitialData = { items: ClientProjectRow[]; total: number; totalPages: number };

const blank = {
  title: "",
  customer_id: "",
  description: "",
  requirements: "",
  status: "New Enquiry" as ClientProjectStatus,
  progress: 0,
  budget: "",
  currency: "INR",
  start_date: "",
  deadline: "",
  internal_notes: "",
};

export function ProjectsClient({
  customers,
  initialData,
}: {
  customers: CustomerOption[];
  initialData?: ProjectsInitialData;
}) {
  const { toast } = useToast();
  const [items, setItems] = useState<ClientProjectRow[]>(initialData?.items ?? []);
  const [loading, setLoading] = useState(!initialData);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialData?.totalPages ?? 1);
  const [total, setTotal] = useState(initialData?.total ?? 0);
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [status, setStatus] = useState("");
  const [archived, setArchived] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const loadedKeyRef = useRef<string | null>(initialData ? "1|false||" : null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q.trim()), 250);
    return () => clearTimeout(timer);
  }, [q]);

  const load = useCallback(async (force = false) => {
    const queryKey = `${page}|${archived}|${debouncedQ}|${status}`;
    if (!force && loadedKeyRef.current === queryKey) return;
    loadedKeyRef.current = queryKey;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "15", archived: String(archived) });
    if (debouncedQ) params.set("q", debouncedQ);
    if (status) params.set("status", status);
    const res = await apiJson<ProjectsInitialData>(`/api/admin/projects?${params}`, { signal: controller.signal });
    if (controller.signal.aborted) return;
    if (res.ok) {
      setItems(res.data.items);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } else toast(res.error, "error");
    setLoading(false);
  }, [page, debouncedQ, status, archived, toast]);

  useEffect(() => {
    void load();
    return () => abortRef.current?.abort();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await apiJson("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    toast("Project created");
    setForm(blank);
    setOpen(false);
    void load(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">Delivery</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Client Projects</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Track milestones, budgets, deadlines, staff assignments, and documents.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => { setArchived((a) => !a); setPage(1); }} className={adminBtnSecondary}>
            <Archive className="size-4" /> {archived ? "Show active" : "Show archived"}
          </button>
          <button type="button" onClick={() => setOpen(true)} className={adminBtnPrimary}>
            <Plus className="size-4" /> New Project
          </button>
        </div>
      </div>

      <div className={`${adminCardClass} grid gap-3 p-4 sm:grid-cols-3`}>
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search projects…"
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
              icon={Briefcase}
              title={archived ? "No archived projects" : "No client projects yet"}
              description="Create a project to manage milestones, deliverables, budgets, and assigned staff."
              action={!archived ? <button type="button" onClick={() => setOpen(true)} className={adminBtnPrimary}><Plus className="size-4" /> New Project</button> : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-[0.06em] text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Budget</th>
                  <th className="px-4 py-3">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {items.map((p) => (
                  <tr key={p.id} className="transition hover:bg-slate-50 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <Link href={`/admin/projects/${p.id}`} className="font-semibold text-slate-900 hover:text-blue dark:text-white dark:hover:text-cyan">
                        {p.title}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {p.customer?.company_name || p.customer?.full_name || "No customer linked"}
                      </p>
                    </td>
                    <td className="px-4 py-3"><Badge tone={statusTone(p.status)}>{p.status}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex w-32 items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                          <div className="h-full rounded-full bg-blue dark:bg-cyan" style={{ width: `${p.progress}%` }} />
                        </div>
                        <span className="text-xs text-slate-500">{p.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">{p.budget !== null ? formatCurrency(p.budget, p.currency) : "—"}</td>
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">{formatShortDate(p.deadline)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Client Project" subtitle="Track delivery scope, timeline, and budget.">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Project Title *</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Customer</label>
              <select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })} className={adminInputClass}>
                <option value="">Unassigned</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name}{c.company_name ? ` (${c.company_name})` : ""}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ClientProjectStatus })} className={adminInputClass}>
                <optgroup label="Main Stages (1–7)">
                  {mainPipelineStages.map((s) => <option key={s.value} value={s.value}>{s.step}. {s.value}</option>)}
                </optgroup>
                <optgroup label="Inactive Statuses">
                  {inactivePipelineStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Budget ({form.currency})</label>
              <input type="number" min="0" step="0.01" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Deadline</label>
              <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className={adminInputClass} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={adminInputClass} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Requirements</label>
            <textarea rows={2} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} className={adminInputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className={adminBtnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={adminBtnPrimary}>{saving ? "Creating…" : "Create Project"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Download, Inbox, Mail, MailOpen, Search, Trash2, UserPlus } from "lucide-react";
import { apiJson, adminBtnPrimary, adminBtnSecondary, adminCardClass, adminInputClass, formatDateTime, relativeTime } from "@/lib/admin/format";
import { enquiryStatuses } from "@/lib/validation/admin";
import { projectTypes } from "@/lib/validation/contact";
import type { EnquiryNoteRow, EnquiryRow } from "@/types/admin";
import { Badge, statusTone } from "@/components/admin/ui/badge";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Modal } from "@/components/admin/ui/modal";
import { Pagination } from "@/components/admin/ui/pagination";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { useToast } from "@/components/admin/ui/toast-context";

type EnquiriesInitialData = { items: EnquiryRow[]; total: number; totalPages: number };

export function EnquiriesClient({
  isAdmin,
  initialSelectedId,
  initialData,
}: {
  isAdmin: boolean;
  initialSelectedId?: string;
  initialData?: EnquiriesInitialData;
}) {
  const router = useRouter();
  const { toast, confirm } = useToast();
  const [items, setItems] = useState<EnquiryRow[]>(initialData?.items ?? []);
  const [loading, setLoading] = useState(!initialData);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialData?.totalPages ?? 1);
  const [total, setTotal] = useState(initialData?.total ?? 0);
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [status, setStatus] = useState("");
  const [projectType, setProjectType] = useState("");
  const [readFilter, setReadFilter] = useState("");
  const [archived, setArchived] = useState(false);

  const [selected, setSelected] = useState<EnquiryRow | null>(null);
  const [notes, setNotes] = useState<EnquiryNoteRow[]>([]);
  const [noteText, setNoteText] = useState("");
  const [busy, setBusy] = useState(false);
  const loadedKeyRef = useRef<string | null>(initialData ? "1|false||||" : null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q.trim()), 250);
    return () => clearTimeout(timer);
  }, [q]);

  const load = useCallback(async (force = false) => {
    const queryKey = `${page}|${archived}|${debouncedQ}|${status}|${projectType}|${readFilter}`;
    if (!force && loadedKeyRef.current === queryKey) return;
    loadedKeyRef.current = queryKey;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "15", archived: String(archived) });
    if (debouncedQ) params.set("q", debouncedQ);
    if (status) params.set("status", status);
    if (projectType) params.set("project_type", projectType);
    if (readFilter) params.set("read", readFilter);
    const res = await apiJson<EnquiriesInitialData>(`/api/admin/enquiries?${params}`, { signal: controller.signal });
    if (controller.signal.aborted) return;
    if (res.ok) {
      setItems(res.data.items);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
    } else {
      toast(res.error, "error");
    }
    setLoading(false);
  }, [page, debouncedQ, status, projectType, readFilter, archived, toast]);

  useEffect(() => {
    void load();
    return () => abortRef.current?.abort();
  }, [load]);

  const openDetail = useCallback(async (id: string) => {
    const res = await apiJson<{ enquiry: EnquiryRow; notes: EnquiryNoteRow[] }>(`/api/admin/enquiries/${id}`);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    setSelected(res.data.enquiry);
    setNotes(res.data.notes);
    if (!res.data.enquiry.is_read) {
      await apiJson(`/api/admin/enquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_read: true }),
      });
      setItems((prev) => prev.map((x) => (x.id === id ? { ...x, is_read: true } : x)));
      setSelected((prev) => (prev ? { ...prev, is_read: true } : null));
    }
  }, [toast]);

  useEffect(() => {
    if (initialSelectedId) void openDetail(initialSelectedId);
  }, [initialSelectedId, openDetail]);

  async function updateEnquiry(id: string, patch: Partial<EnquiryRow>) {
    setBusy(true);
    const res = await apiJson<EnquiryRow>(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    setBusy(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    toast("Enquiry updated");
    setSelected((prev) => (prev && prev.id === id ? res.data : prev));
    void load(true);
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteText.trim()) return;
    setBusy(true);
    const res = await apiJson<EnquiryNoteRow>(`/api/admin/enquiries/${selected.id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: noteText.trim() }),
    });
    setBusy(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    setNotes((prev) => [res.data, ...prev]);
    setNoteText("");
    toast("Private note saved");
  }

  async function convertToCustomer() {
    if (!selected) return;
    setBusy(true);
    const res = await apiJson<{ customerId: string; alreadyConverted?: boolean }>(`/api/admin/enquiries/${selected.id}/convert`, {
      method: "POST",
    });
    setBusy(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    toast(res.data.alreadyConverted ? "Already linked to a customer." : "Converted to customer!");
    setSelected(null);
    router.push(`/admin/customers/${res.data.customerId}`);
  }

  async function deleteEnquiry(id: string) {
    const ok = await confirm({
      title: "Delete enquiry permanently?",
      message: "This removes the enquiry and all private notes attached to it. This cannot be undone.",
      confirmLabel: "Delete enquiry",
      danger: true,
    });
    if (!ok) return;
    const res = await apiJson(`/api/admin/enquiries/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    toast("Enquiry deleted");
    setSelected(null);
    void load(true);
  }

  const exportUrl = `/api/admin/enquiries/export?archived=${archived}${status ? `&status=${encodeURIComponent(status)}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">Lead Inbox</p>
          <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Contact Enquiries</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Manage incoming project messages, notes, and CRM conversions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setArchived((a) => !a); setPage(1); }}
            className={adminBtnSecondary}
          >
            <Archive className="size-4" />
            {archived ? "Show active" : "Show archived"}
          </button>
          <a href={exportUrl} className={adminBtnPrimary}>
            <Download className="size-4" /> Export CSV
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className={`${adminCardClass} grid gap-3 p-4 md:grid-cols-4`}>
        <div className="relative md:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-3 size-4 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search name, email, message…"
            className={`${adminInputClass} pl-9`}
          />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={adminInputClass}>
          <option value="">All lead statuses</option>
          {enquiryStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={projectType} onChange={(e) => { setProjectType(e.target.value); setPage(1); }} className={adminInputClass}>
          <option value="">All services</option>
          {projectTypes.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={readFilter} onChange={(e) => { setReadFilter(e.target.value); setPage(1); }} className={adminInputClass}>
          <option value="">Read & unread</option>
          <option value="unread">Unread only</option>
          <option value="read">Read only</option>
        </select>
      </div>

      {/* Table */}
      <div className={`${adminCardClass} overflow-hidden`}>
        {loading ? (
          <TableSkeleton />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Inbox}
              title={archived ? "No archived enquiries" : "No enquiries found"}
              description="Try adjusting your filters or wait for new contact form submissions."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-[0.06em] text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Subject / Service</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {items.map((row) => (
                  <tr
                    key={row.id}
                    className={`cursor-pointer transition hover:bg-slate-50 dark:hover:bg-white/5 ${!row.is_read ? "bg-blue/[0.03] dark:bg-cyan/[0.06]" : ""}`}
                    onClick={() => void openDetail(row.id)}
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {!row.is_read && <span className="mr-2 inline-block size-2 rounded-full bg-cyan" />}
                        {row.full_name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{row.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{row.subject || row.project_type}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{row.project_type}{row.budget_range ? ` · ${row.budget_range}` : ""}</p>
                    </td>
                    <td className="px-4 py-3"><Badge tone={statusTone(row.status)}>{row.status}</Badge></td>
                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">{relativeTime(row.created_at)}</td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => void updateEnquiry(row.id, { is_read: !row.is_read })}
                        title={row.is_read ? "Mark unread" : "Mark read"}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        {row.is_read ? <Mail className="size-4" /> : <MailOpen className="size-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateEnquiry(row.id, { is_archived: !row.is_archived })}
                        title={row.is_archived ? "Unarchive" : "Archive"}
                        className="ml-1 inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        <Archive className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
      </div>

      {/* Detail Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.full_name ?? "Enquiry details"}
        subtitle={selected ? `${selected.email} · ${formatDateTime(selected.created_at)}` : undefined}
        size="xl"
      >
        {selected && (
          <div className="space-y-6">
            <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-3 dark:bg-white/5">
              <div><span className="block text-xs text-slate-500">Service</span><strong>{selected.project_type}</strong></div>
              <div><span className="block text-xs text-slate-500">Phone</span><strong>{selected.phone || "—"}</strong></div>
              <div><span className="block text-xs text-slate-500">Company</span><strong>{selected.company || "—"}</strong></div>
              <div><span className="block text-xs text-slate-500">Budget</span><strong>{selected.budget_range || "—"}</strong></div>
              <div className="sm:col-span-2"><span className="block text-xs text-slate-500">Subject</span><strong>{selected.subject || "—"}</strong></div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Message</h3>
              <p className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 p-4 text-sm leading-relaxed text-slate-800 dark:border-white/10 dark:bg-midnight/40 dark:text-slate-200">
                {selected.message}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-y border-slate-200 py-4 dark:border-white/10">
              <div className="flex items-center gap-2">
                <label htmlFor="detail-status" className="text-xs font-medium text-slate-500">Lead status:</label>
                <select
                  id="detail-status"
                  value={selected.status}
                  disabled={busy}
                  onChange={(e) => void updateEnquiry(selected.id, { status: e.target.value as EnquiryRow["status"] })}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-white/10 dark:bg-midnight"
                >
                  {enquiryStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={convertToCustomer} disabled={busy} className={adminBtnPrimary}>
                  <UserPlus className="size-4" />
                  {selected.customer_id ? "View Customer" : "Convert to Customer"}
                </button>
                <button
                  type="button"
                  onClick={() => void updateEnquiry(selected.id, { is_archived: !selected.is_archived })}
                  className={adminBtnSecondary}
                >
                  <Archive className="size-4" /> {selected.is_archived ? "Unarchive" : "Archive"}
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => void deleteEnquiry(selected.id)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    <Trash2 className="size-4" /> Delete
                  </button>
                )}
              </div>
            </div>

            {/* Private Notes */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">Private Admin Notes</h3>
              <form onSubmit={addNote} className="mt-2 flex gap-2">
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add an internal follow-up note…"
                  className={adminInputClass}
                />
                <button type="submit" disabled={busy || !noteText.trim()} className={adminBtnPrimary}>
                  Add
                </button>
              </form>
              <ul className="mt-3 space-y-2">
                {notes.length === 0 ? (
                  <li className="text-xs text-slate-400">No internal notes yet.</li>
                ) : (
                  notes.map((n) => (
                    <li key={n.id} className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm dark:bg-white/5">
                      <p className="text-slate-800 dark:text-slate-200">{n.note}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {n.author?.full_name || n.author?.email || "Staff"} · {formatDateTime(n.created_at)}
                      </p>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

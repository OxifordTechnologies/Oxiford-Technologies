"use client";
import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ClipboardCheck,
  Copy,
  Download,
  FileCheck2,
  FileJson,
  FileSignature,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import {
  adminBtnDanger,
  adminBtnPrimary,
  adminBtnSecondary,
  adminCardClass,
  adminInputClass,
  apiJson,
  formatShortDate,
} from "@/lib/admin/format";
import { SRS_STATUSES, type SrsSnapshot } from "@/lib/srs/schema";
import { buildSrsModel, loadImageAsDataUrl, renderSrsPdf, srsFilename } from "@/lib/srs/pdf-generator";
import type { SrsDocumentRow, SrsStatus } from "@/types/admin";
import { EmptyState } from "@/components/admin/ui/empty-state";
import { Modal } from "@/components/admin/ui/modal";
import { useToast } from "@/components/admin/ui/toast-context";
import { SrsForm } from "./srs-form";
import { SrsReview } from "./srs-review";
import { SrsDocumentView } from "./srs-document-view";
import { SrsAgreementView } from "./srs-agreement-view";

type CustomerOpt = {
  id: string;
  full_name: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
};

type ProjectOpt = {
  id: string;
  title: string;
  customer_id: string | null;
  description: string | null;
  requirements: string | null;
};

type ViewMode =
  | { kind: "list" }
  | { kind: "form"; id: string; step: number; highlight?: boolean }
  | { kind: "review"; id: string }
  | { kind: "document"; id: string }
  | { kind: "agreement"; id: string };

export function SrsClient({
  isAdmin,
  migrationMissing: initialMigrationMissing,
  initialDocs,
  customers,
  clientProjects,
  logoUrl,
  companyName,
  signerDefaults,
}: {
  isAdmin: boolean;
  migrationMissing: boolean;
  initialDocs: SrsDocumentRow[];
  customers: CustomerOpt[];
  clientProjects: ProjectOpt[];
  logoUrl: string;
  companyName: string;
  signerDefaults?: { name: string; designation: string };
}) {
  const { toast } = useToast();
  const [docs, setDocs] = useState<SrsDocumentRow[]>(initialDocs);
  const [migrationMissing, setMigrationMissing] = useState(initialMigrationMissing);
  const [mode, setMode] = useState<ViewMode>({ kind: "list" });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [newModal, setNewModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newForm, setNewForm] = useState({ title: "", customer_id: "", client_project_id: "" });
  const [deleteTarget, setDeleteTarget] = useState<SrsDocumentRow | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const activeDoc = mode.kind !== "list" ? docs.find((d) => d.id === mode.id) ?? null : null;

  function upsertDoc(updated: SrsDocumentRow) {
    setDocs((prev) => {
      const exists = prev.some((d) => d.id === updated.id);
      if (exists) return prev.map((d) => (d.id === updated.id ? updated : d));
      return [updated, ...prev];
    });
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      if (statusFilter && d.status !== statusFilter) return false;
      if (!q) return true;
      return [d.title, d.customer_name, d.doc_id ?? "", d.customer?.full_name ?? "", d.client_project?.title ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [docs, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: docs.length,
      drafts: docs.filter((d) => d.status === "Draft" || d.status === "Requirements Collection").length,
      generated: docs.filter((d) => Boolean(d.srs)).length,
      underReview: docs.filter((d) => d.status === "Under Review").length,
    }),
    [docs],
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    const cust = customers.find((c) => c.id === newForm.customer_id);
    const proj = clientProjects.find((p) => p.id === newForm.client_project_id);
    const prefill: Record<string, string> = {};
    if (cust) {
      prefill.customerName = cust.company_name || cust.full_name;
      prefill.contactPerson = cust.full_name;
      if (cust.email) prefill.email = cust.email;
      if (cust.phone) prefill.phone = cust.phone;
      if (cust.website) prefill.website = cust.website;
      if (cust.address) prefill.address = cust.address;
    }
    if (proj) {
      prefill.projectName = newForm.title.trim() || proj.title;
      if (proj.description) prefill.description = proj.description;
      if (proj.requirements) prefill.additional = proj.requirements;
    } else if (newForm.title.trim()) {
      prefill.projectName = newForm.title.trim();
    }

    const res = await apiJson<SrsDocumentRow>("/api/admin/srs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create",
        customer_id: newForm.customer_id || null,
        client_project_id: newForm.client_project_id || null,
        title: prefill.projectName || "Untitled project",
        customer_name: prefill.customerName || "",
        data: prefill,
      }),
    });
    setCreating(false);

    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    setMigrationMissing(false);
    upsertDoc(res.data);
    setNewModal(false);
    setNewForm({ title: "", customer_id: "", client_project_id: "" });
    setMode({ kind: "form", id: res.data.id, step: 1 });
  }

  async function handleDuplicate(id: string) {
    const res = await apiJson<SrsDocumentRow>("/api/admin/srs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "duplicate", source_id: id }),
    });
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    upsertDoc(res.data);
    toast("SRS project duplicated");
  }

  async function handleStatusChange(id: string, status: SrsStatus) {
    const res = await apiJson<SrsDocumentRow>(`/api/admin/srs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", status }),
    });
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    upsertDoc(res.data);
    toast("Status updated");
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const res = await apiJson(`/api/admin/srs/${deleteTarget.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    setDocs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast("SRS document deleted");
  }

  function handleExportJson(doc: SrsDocumentRow) {
    const payload = {
      format: "oxiford-srs",
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      projects: [
        {
          id: doc.id,
          createdAt: doc.created_at,
          updatedAt: doc.updated_at,
          status: doc.status,
          currentStep: doc.current_step,
          dirty: doc.dirty,
          data: doc.data,
          srs: doc.srs,
          agreementSignatures: doc.agreement_signatures,
        },
      ],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const slug = (doc.title || "project").replace(/[^\p{L}\p{N}]+/gu, "_").slice(0, 50);
    a.download = `oxiford_srs_${slug}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  async function handleImportJson(file: File) {
    if (file.size > 8 * 1024 * 1024) {
      toast("File is too large to be an SRS export.", "error");
      return;
    }
    try {
      const parsed = JSON.parse(await file.text()) as unknown;
      const res = await apiJson<{ items: SrsDocumentRow[]; count: number }>("/api/admin/srs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import", payload: parsed }),
      });
      if (!res.ok) {
        toast(res.error, "error");
        return;
      }
      setDocs((prev) => [...res.data.items, ...prev]);
      toast(`Imported ${res.data.count} SRS project(s)`);
    } catch {
      toast("Could not read JSON export file.", "error");
    }
  }

  async function handleQuickDownloadPdf(doc: SrsDocumentRow) {
    const srs = doc.srs as SrsSnapshot | null;
    if (!srs) return;
    try {
      const logo = await loadImageAsDataUrl(logoUrl);
      const model = buildSrsModel(srs, srs.settings);
      const result = await renderSrsPdf(model, logo);
      result.doc.save(srsFilename(model));
      toast("SRS PDF downloaded");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not generate PDF.", "error");
    }
  }

  // ── Sub-views ──
  if (mode.kind === "form" && activeDoc) {
    return (
      <SrsForm
        key={`${activeDoc.id}-${mode.step}`}
        doc={activeDoc}
        initialStep={mode.step}
        initialHighlightErrors={mode.highlight}
        onDocUpdated={upsertDoc}
        onExit={() => setMode({ kind: "list" })}
        onReview={(latest) => {
          upsertDoc(latest);
          setMode({ kind: "review", id: latest.id });
        }}
      />
    );
  }

  if (mode.kind === "review" && activeDoc) {
    return (
      <SrsReview
        doc={activeDoc}
        onDocUpdated={upsertDoc}
        onEditStep={(step, highlight) => setMode({ kind: "form", id: activeDoc.id, step, highlight })}
        onSubmitted={(updated) => {
          upsertDoc(updated);
          setMode({ kind: "document", id: updated.id });
        }}
      />
    );
  }

  if (mode.kind === "document" && activeDoc) {
    return (
      <SrsDocumentView
        doc={activeDoc}
        logoUrl={logoUrl}
        onDocUpdated={upsertDoc}
        onBack={() => setMode({ kind: "list" })}
        onEdit={() => setMode({ kind: "form", id: activeDoc.id, step: activeDoc.current_step })}
        onReview={() => setMode({ kind: "review", id: activeDoc.id })}
        onAgreement={() => setMode({ kind: "agreement", id: activeDoc.id })}
      />
    );
  }

  if (mode.kind === "agreement" && activeDoc) {
    return (
      <SrsAgreementView
        doc={activeDoc}
        logoUrl={logoUrl}
        signerDefaults={signerDefaults}
        onDocUpdated={upsertDoc}
        onBack={() => setMode({ kind: "document", id: activeDoc.id })}
      />
    );
  }

  // ── List / Dashboard View ──
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">
            {companyName}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy sm:text-3xl dark:text-white">
            SRS Studio
          </h1>
          <p className="mt-1 text-sm text-charcoal/65 dark:text-zinc-400">
            12-step requirements collection, quality review, SRS PDF generation, and agreement certificates.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImportJson(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={migrationMissing}
            onClick={() => importInputRef.current?.click()}
            className={adminBtnSecondary}
          >
            <Upload className="size-4" /> Import JSON
          </button>
          <button
            type="button"
            disabled={migrationMissing}
            onClick={() => setNewModal(true)}
            className={adminBtnPrimary}
          >
            <Plus className="size-4" /> New SRS Project
          </button>
        </div>
      </div>

      {migrationMissing && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Database migration required</p>
            <p className="mt-0.5 opacity-90">
              Run <code className="rounded bg-black/5 px-1.5 py-0.5 dark:bg-white/10">supabase/migrations/0011_srs_documents.sql</code> in the Supabase SQL Editor to enable SRS Studio storage, snapshots, and signatures.
            </p>
          </div>
        </div>
      )}

      {/* Stat Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total SRS Projects", value: stats.total },
          { label: "Drafts in Progress", value: stats.drafts },
          { label: "Generated Documents", value: stats.generated },
          { label: "Awaiting Review", value: stats.underReview },
        ].map((s) => (
          <div key={s.label} className={`${adminCardClass} p-5`}>
            <p className="text-xs font-medium text-charcoal/60 dark:text-zinc-400">{s.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-navy dark:text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className={`${adminCardClass} flex flex-col gap-3 p-4 sm:flex-row`}>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-charcoal/40 dark:text-zinc-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by project, customer, or document ID…"
            className={`${adminInputClass} pl-9`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${adminInputClass} sm:w-56`}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {SRS_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className={`${adminCardClass} overflow-hidden`}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={FileCheck2}
            title="No SRS documents yet"
            description="Create a new 12-step requirements document (optionally linked to an existing customer or project) or import a JSON backup from Oxiford SRS Studio."
            action={
              !migrationMissing ? (
                <button type="button" onClick={() => setNewModal(true)} className={adminBtnPrimary}>
                  <Plus className="size-4" /> Create New SRS Project
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-mist bg-paper/70 text-xs font-semibold uppercase tracking-wider text-charcoal/60 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Project / Customer</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Completion</th>
                  <th className="px-4 py-3">SRS Version</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist dark:divide-zinc-800">
                {filtered.map((d) => {
                  const srs = d.srs as SrsSnapshot | null;
                  return (
                    <tr key={d.id} className="transition hover:bg-paper/60 dark:hover:bg-white/[0.03]">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            setMode(srs ? { kind: "document", id: d.id } : { kind: "form", id: d.id, step: d.current_step })
                          }
                          className="text-left font-semibold text-navy hover:text-blue dark:text-white dark:hover:text-cyan"
                        >
                          {d.title || "Untitled project"}
                        </button>
                        <p className="text-xs text-charcoal/60 dark:text-zinc-400">
                          {d.customer_name || d.customer?.full_name || "Customer to be confirmed"}
                          {d.doc_id ? ` · ${d.doc_id}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={d.status}
                          onChange={(e) => void handleStatusChange(d.id, e.target.value as SrsStatus)}
                          aria-label="SRS status"
                          className="rounded-lg border border-mist bg-white px-2.5 py-1 text-xs font-medium text-navy dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                        >
                          {SRS_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-mist dark:bg-zinc-800">
                            <div
                              className="h-full rounded-full bg-blue dark:bg-cyan"
                              style={{ width: `${d.completion}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-charcoal/70 dark:text-zinc-300">{d.completion}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {srs ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-navy dark:text-white">
                            v{srs.version}
                            {d.dirty && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                                changed
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-charcoal/45">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-charcoal/60 dark:text-zinc-400">
                        {formatShortDate(d.updated_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setMode({ kind: "form", id: d.id, step: d.current_step })}
                            title="Edit requirements"
                            className="rounded-lg p-1.5 text-charcoal/70 hover:bg-paper hover:text-navy dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            <Pencil className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setMode({ kind: "review", id: d.id })}
                            title="Review requirements"
                            className="rounded-lg p-1.5 text-charcoal/70 hover:bg-paper hover:text-navy dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            <ClipboardCheck className="size-4" />
                          </button>
                          {srs && (
                            <>
                              <button
                                type="button"
                                onClick={() => setMode({ kind: "document", id: d.id })}
                                title="View SRS"
                                className="rounded-lg p-1.5 text-blue hover:bg-blue/10 dark:text-cyan"
                              >
                                <FileText className="size-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleQuickDownloadPdf(d)}
                                title="Download SRS PDF"
                                className="rounded-lg p-1.5 text-charcoal/70 hover:bg-paper hover:text-navy dark:text-zinc-300 dark:hover:bg-zinc-800"
                              >
                                <Download className="size-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setMode({ kind: "agreement", id: d.id })}
                                title="Preview & sign agreement certificate"
                                className="rounded-lg p-1.5 text-charcoal/70 hover:bg-paper hover:text-navy dark:text-zinc-300 dark:hover:bg-zinc-800"
                              >
                                <FileSignature className="size-4" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleDuplicate(d.id)}
                            title="Duplicate"
                            className="rounded-lg p-1.5 text-charcoal/70 hover:bg-paper hover:text-navy dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            <Copy className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExportJson(d)}
                            title="Export JSON"
                            className="rounded-lg p-1.5 text-charcoal/70 hover:bg-paper hover:text-navy dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            <FileJson className="size-4" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(d)}
                              title="Delete"
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New SRS Modal */}
      <Modal
        open={newModal}
        onClose={() => setNewModal(false)}
        title="New SRS Project"
        subtitle="Start blank or prefill details from an existing customer or project."
        size="md"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">
              Project Name (optional — editable in Step 2)
            </label>
            <input
              type="text"
              value={newForm.title}
              onChange={(e) => setNewForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Hospital Appointment Platform"
              className={adminInputClass}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">
              Link Existing Customer (optional)
            </label>
            <select
              value={newForm.customer_id}
              onChange={(e) => setNewForm((f) => ({ ...f, customer_id: e.target.value }))}
              className={adminInputClass}
            >
              <option value="">None (enter manually)</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name}
                  {c.company_name ? ` — ${c.company_name}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">
              Link Existing Project (optional)
            </label>
            <select
              value={newForm.client_project_id}
              onChange={(e) => {
                const proj = clientProjects.find((p) => p.id === e.target.value);
                setNewForm((f) => ({
                  ...f,
                  client_project_id: e.target.value,
                  customer_id: f.customer_id || proj?.customer_id || "",
                  title: f.title || proj?.title || "",
                }));
              }}
              className={adminInputClass}
            >
              <option value="">None</option>
              {clientProjects.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setNewModal(false)} className={adminBtnSecondary}>Cancel</button>
            <button type="submit" disabled={creating} className={adminBtnPrimary}>
              {creating ? "Creating…" : "Start SRS"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title="Delete SRS project?" size="md">
        <p className="text-sm text-charcoal/80 dark:text-zinc-300">
          &ldquo;{deleteTarget?.title || "Untitled project"}&rdquo; and its generated SRS snapshot will be permanently deleted.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className={adminBtnSecondary}>Cancel</button>
          <button type="button" onClick={() => void handleDeleteConfirm()} className={adminBtnDanger}>
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}

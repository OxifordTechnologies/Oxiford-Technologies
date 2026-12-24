"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, ArrowLeft, Plus, Save, Trash2, Upload, UserPlus } from "lucide-react";
import { apiJson, adminBtnPrimary, adminBtnSecondary, adminCardClass, adminInputClass, formatFileSize, formatShortDate } from "@/lib/admin/format";
import { inactivePipelineStatuses, mainPipelineStages, milestoneStatuses } from "@/lib/validation/admin";
import type { ClientProjectRow, ClientProjectStatus, MediaAssetRow, MilestoneRow, MilestoneStatus, ProjectMemberRow } from "@/types/admin";
import { Badge, statusTone } from "@/components/admin/ui/badge";
import { StageTracker } from "@/components/admin/ui/stage-tracker";
import { useToast } from "@/components/admin/ui/toast-context";

type CustomerOpt = { id: string; full_name: string; company_name: string | null };
type StaffOpt = { id: string; full_name: string | null; email: string | null; role: string };

export function ProjectDetailClient({
  isAdmin,
  initialProject,
  initialMilestones,
  initialMembers,
  initialDocuments,
  customers,
  staffList,
}: {
  isAdmin: boolean;
  initialProject: ClientProjectRow;
  initialMilestones: MilestoneRow[];
  initialMembers: ProjectMemberRow[];
  initialDocuments: MediaAssetRow[];
  customers: CustomerOpt[];
  staffList: StaffOpt[];
}) {
  const router = useRouter();
  const { toast, confirm } = useToast();
  const [form, setForm] = useState({
    title: initialProject.title,
    customer_id: initialProject.customer_id ?? "",
    description: initialProject.description,
    requirements: initialProject.requirements,
    status: initialProject.status as ClientProjectStatus,
    progress: initialProject.progress,
    budget: initialProject.budget === null ? "" : String(initialProject.budget),
    currency: initialProject.currency,
    start_date: initialProject.start_date ?? "",
    deadline: initialProject.deadline ?? "",
    internal_notes: initialProject.internal_notes,
    is_archived: initialProject.is_archived,
  });
  const [milestones, setMilestones] = useState(initialMilestones);
  const [members, setMembers] = useState(initialMembers);
  const [documents, setDocuments] = useState(initialDocuments);
  const [saving, setSaving] = useState(false);

  const [newMilestone, setNewMilestone] = useState({ title: "", due_date: "" });
  const [assignProfileId, setAssignProfileId] = useState("");
  const [assignRole, setAssignRole] = useState("Developer");
  const [uploading, setUploading] = useState(false);

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await apiJson(`/api/admin/projects/${initialProject.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) toast(res.error, "error");
    else toast("Project updated");
  }

  async function toggleArchive() {
    const next = !form.is_archived;
    const res = await apiJson(`/api/admin/projects/${initialProject.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_archived: next }),
    });
    if (res.ok) {
      setForm((f) => ({ ...f, is_archived: next }));
      toast(next ? "Project archived" : "Project restored");
    } else toast(res.error, "error");
  }

  async function deleteProject() {
    const ok = await confirm({
      title: "Delete project?",
      message: "This removes the project and its milestones. Linked invoices remain intact.",
      confirmLabel: "Delete project",
      danger: true,
    });
    if (!ok) return;
    const res = await apiJson(`/api/admin/projects/${initialProject.id}`, { method: "DELETE" });
    if (!res.ok) { toast(res.error, "error"); return; }
    toast("Project deleted");
    router.push("/admin/projects");
  }

  async function addMilestone(e: React.FormEvent) {
    e.preventDefault();
    if (!newMilestone.title.trim()) return;
    const res = await apiJson<MilestoneRow>(`/api/admin/projects/${initialProject.id}/milestones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newMilestone, display_order: milestones.length }),
    });
    if (!res.ok) { toast(res.error, "error"); return; }
    setMilestones((prev) => [...prev, res.data]);
    setNewMilestone({ title: "", due_date: "" });
    toast("Milestone added");
  }

  async function updateMilestoneStatus(m: MilestoneRow, status: MilestoneStatus) {
    const res = await apiJson<MilestoneRow>(`/api/admin/projects/${initialProject.id}/milestones`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ milestone_id: m.id, status }),
    });
    if (!res.ok) { toast(res.error, "error"); return; }
    setMilestones((prev) => prev.map((x) => (x.id === m.id ? res.data : x)));
  }

  async function removeMilestone(id: string) {
    const res = await apiJson(`/api/admin/projects/${initialProject.id}/milestones?milestone_id=${id}`, { method: "DELETE" });
    if (res.ok) setMilestones((prev) => prev.filter((x) => x.id !== id));
    else toast(res.error, "error");
  }

  async function assignMember(e: React.FormEvent) {
    e.preventDefault();
    if (!assignProfileId) return;
    const res = await apiJson<ProjectMemberRow>(`/api/admin/projects/${initialProject.id}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile_id: assignProfileId, member_role: assignRole }),
    });
    if (!res.ok) { toast(res.error, "error"); return; }
    setMembers((prev) => [...prev.filter((m) => m.profile_id !== assignProfileId), res.data]);
    setAssignProfileId("");
    toast("Staff member assigned & notified");
  }

  async function removeMember(profileId: string) {
    const res = await apiJson(`/api/admin/projects/${initialProject.id}/members?profile_id=${profileId}`, { method: "DELETE" });
    if (res.ok) setMembers((prev) => prev.filter((m) => m.profile_id !== profileId));
    else toast(res.error, "error");
  }

  async function uploadDocument(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", "project_document");
    fd.append("is_private", "true");
    fd.append("client_project_id", initialProject.id);
    if (form.customer_id) fd.append("customer_id", form.customer_id);
    const res = await apiJson<MediaAssetRow>("/api/admin/media", { method: "POST", body: fd });
    setUploading(false);
    e.target.value = "";
    if (!res.ok) { toast(res.error, "error"); return; }
    setDocuments((prev) => [res.data, ...prev]);
    toast("Document uploaded securely");
  }

  async function openDoc(id: string) {
    const res = await apiJson<{ url: string }>(`/api/admin/media/${id}/signed-url`);
    if (res.ok) window.open(res.data.url, "_blank", "noopener,noreferrer");
    else toast(res.error, "error");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/projects" className="inline-flex items-center gap-1.5 text-xs font-medium text-blue hover:underline dark:text-cyan">
            <ArrowLeft className="size-3.5" /> All projects
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-semibold sm:text-3xl">{form.title}</h1>
            <Badge tone={statusTone(form.status)}>{form.status}</Badge>
            {form.is_archived && <Badge tone="neutral">Archived</Badge>}
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={toggleArchive} className={adminBtnSecondary}>
            <Archive className="size-4" /> {form.is_archived ? "Restore" : "Archive"}
          </button>
          {isAdmin && (
            <button type="button" onClick={deleteProject} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:text-red-400">
              <Trash2 className="size-4" /> Delete
            </button>
          )}
        </div>
      </div>

      <StageTracker status={form.status} onSelect={(next) => setForm((f) => ({ ...f, status: next }))} />

      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={saveProject} className={`${adminCardClass} space-y-4 p-6 lg:col-span-2`}>
          <h2 className="text-base font-semibold">Project Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="mb-1 block text-xs font-medium text-slate-500">Title</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={adminInputClass} /></div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Customer</label>
              <select value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })} className={adminInputClass}>
                <option value="">Unassigned</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.full_name}{c.company_name ? ` (${c.company_name})` : ""}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Status</label>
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
              <label className="mb-1 block text-xs font-medium text-slate-500">Progress ({form.progress}%)</label>
              <input type="range" min="0" max="100" value={form.progress} onChange={(e) => setForm({ ...form, progress: Number(e.target.value) })} className="mt-2 w-full accent-blue" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Budget ({form.currency})</label>
              <input type="number" min="0" step="0.01" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className={adminInputClass} />
            </div>
            <div><label className="mb-1 block text-xs font-medium text-slate-500">Start Date</label><input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className={adminInputClass} /></div>
            <div><label className="mb-1 block text-xs font-medium text-slate-500">Deadline</label><input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className={adminInputClass} /></div>
          </div>
          <div><label className="mb-1 block text-xs font-medium text-slate-500">Description</label><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={adminInputClass} /></div>
          <div><label className="mb-1 block text-xs font-medium text-slate-500">Requirements</label><textarea rows={3} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} className={adminInputClass} /></div>
          <div><label className="mb-1 block text-xs font-medium text-slate-500">Internal Notes</label><textarea rows={2} value={form.internal_notes} onChange={(e) => setForm({ ...form, internal_notes: e.target.value })} className={adminInputClass} /></div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className={adminBtnPrimary}><Save className="size-4" /> {saving ? "Saving…" : "Save Changes"}</button>
          </div>
        </form>

        <div className="space-y-4">
          {/* Milestones */}
          <div className={`${adminCardClass} p-5`}>
            <h2 className="text-sm font-semibold">Milestones</h2>
            <form onSubmit={addMilestone} className="mt-3 space-y-2">
              <input value={newMilestone.title} onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })} placeholder="New milestone title" className={adminInputClass} />
              <div className="flex gap-2">
                <input type="date" value={newMilestone.due_date} onChange={(e) => setNewMilestone({ ...newMilestone, due_date: e.target.value })} className={adminInputClass} />
                <button type="submit" className={adminBtnPrimary}><Plus className="size-4" /></button>
              </div>
            </form>
            <ul className="mt-4 space-y-2">
              {milestones.length === 0 ? <li className="text-xs text-slate-400">No milestones yet.</li> : milestones.map((m) => (
                <li key={m.id} className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-white/5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">{m.title}</span>
                    {isAdmin && <button type="button" onClick={() => void removeMilestone(m.id)} className="text-slate-400 hover:text-red-500" aria-label="Remove milestone"><Trash2 className="size-3.5" /></button>}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-slate-400">{m.due_date ? formatShortDate(m.due_date) : "No due date"}</span>
                    <select value={m.status} onChange={(e) => void updateMilestoneStatus(m, e.target.value as MilestoneStatus)} className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] dark:border-white/10 dark:bg-midnight">
                      {milestoneStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Assigned Staff */}
          <div className={`${adminCardClass} p-5`}>
            <h2 className="text-sm font-semibold">Assigned Team</h2>
            <form onSubmit={assignMember} className="mt-3 space-y-2">
              <select value={assignProfileId} onChange={(e) => setAssignProfileId(e.target.value)} className={adminInputClass}>
                <option value="">Select staff member…</option>
                {staffList.map((s) => <option key={s.id} value={s.id}>{s.full_name || s.email} ({s.role})</option>)}
              </select>
              <div className="flex gap-2">
                <input value={assignRole} onChange={(e) => setAssignRole(e.target.value)} placeholder="Role (e.g. Lead Dev)" className={adminInputClass} />
                <button type="submit" disabled={!assignProfileId} className={adminBtnPrimary}><UserPlus className="size-4" /></button>
              </div>
            </form>
            <ul className="mt-3 space-y-2 text-xs">
              {members.length === 0 ? <li className="text-slate-400">No team members assigned.</li> : members.map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/5">
                  <div>
                    <p className="font-semibold">{m.profile?.full_name || m.profile?.email}</p>
                    <p className="text-slate-400">{m.member_role}</p>
                  </div>
                  {isAdmin && <button type="button" onClick={() => void removeMember(m.profile_id)} className="text-slate-400 hover:text-red-500"><Trash2 className="size-3.5" /></button>}
                </li>
              ))}
            </ul>
          </div>

          {/* Private Documents */}
          <div className={`${adminCardClass} p-5`}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Private Documents</h2>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-blue/10 px-2.5 py-1 text-xs font-semibold text-blue hover:bg-blue/20 dark:bg-cyan/15 dark:text-cyan">
                <Upload className="size-3.5" /> {uploading ? "Uploading…" : "Upload"}
                <input type="file" onChange={uploadDocument} className="hidden" disabled={uploading} />
              </label>
            </div>
            <ul className="mt-3 space-y-2 text-xs">
              {documents.length === 0 ? <li className="text-slate-400">No project documents yet.</li> : documents.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/5">
                  <button type="button" onClick={() => void openDoc(d.id)} className="truncate text-left font-medium text-blue hover:underline dark:text-cyan">
                    {d.file_name}
                  </button>
                  <span className="shrink-0 text-slate-400">{formatFileSize(d.size_bytes)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

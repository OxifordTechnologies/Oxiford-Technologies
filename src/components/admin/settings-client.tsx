"use client";
import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Plus, Save, ShieldCheck } from "lucide-react";
import { apiJson, adminBtnPrimary, adminBtnSecondary, adminCardClass, adminInputClass, formatDateTime } from "@/lib/admin/format";
import type { AuditLogRow, ProfileRow, ThemePreference } from "@/types/admin";
import { Badge } from "@/components/admin/ui/badge";
import { Modal } from "@/components/admin/ui/modal";
import { TableSkeleton } from "@/components/admin/ui/skeletons";
import { useToast } from "@/components/admin/ui/toast-context";

type Tab = "company" | "profile" | "notifications" | "users" | "audit";

export type SettingsInitialData = {
  profile: ProfileRow | null;
  settings: Array<{ key: string; value: Record<string, string> }>;
  auditLogs: AuditLogRow[];
  users: ProfileRow[];
  emailStatus: { provider: string; configured: boolean; notifyEmail: string };
};

const getSettingObj = (settings: SettingsInitialData["settings"] | undefined, key: string) =>
  settings?.find((s) => s.key === key)?.value ?? {};

export function SettingsClient({ isAdmin, initialData }: { isAdmin: boolean; initialData?: SettingsInitialData }) {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("company");
  const [loading, setLoading] = useState(!initialData);
  const [saving, setSaving] = useState(false);

  const initCompany = getSettingObj(initialData?.settings, "company");
  const initContact = getSettingObj(initialData?.settings, "contact");
  const initSocial = getSettingObj(initialData?.settings, "social");
  const initProfile = initialData?.profile;

  const [company, setCompany] = useState({
    name: initCompany.name ?? "",
    tagline: initCompany.tagline ?? "",
    logo_url: initCompany.logo_url ?? "",
    description: initCompany.description ?? "",
  });
  const [contact, setContact] = useState({
    email: initContact.email ?? "",
    phone: initContact.phone ?? "",
    address: initContact.address ?? "",
  });
  const [social, setSocial] = useState({
    linkedin: initSocial.linkedin ?? "",
    instagram: initSocial.instagram ?? "",
    github: initSocial.github ?? "",
    x: initSocial.x ?? "",
    facebook: initSocial.facebook ?? "",
  });
  const [profile, setProfile] = useState({
    full_name: initProfile?.full_name ?? "",
    job_title: initProfile?.job_title ?? "",
    phone: initProfile?.phone ?? "",
    theme_preference: (initProfile?.theme_preference ?? "system") as ThemePreference,
    notification_preferences: initProfile?.notification_preferences ?? {
      enquiries: true,
      projects: true,
      deadlines: true,
      payments: true,
      email: false,
    },
  });
  const [emailStatus, setEmailStatus] = useState(
    initialData?.emailStatus ?? { provider: "none", configured: false, notifyEmail: "" },
  );
  const [users, setUsers] = useState<ProfileRow[]>(initialData?.users ?? []);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>(initialData?.auditLogs ?? []);
  const [userModal, setUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ full_name: "", email: "", role: "staff" as "staff" | "admin", password: "" });
  const [showNewPassword, setShowNewPassword] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [settingsRes, usersRes] = await Promise.all([
      apiJson<{
        profile: ProfileRow | null;
        settings: Array<{ key: string; value: Record<string, string> }>;
        auditLogs: AuditLogRow[];
        emailStatus: { provider: string; configured: boolean; notifyEmail: string };
      }>("/api/admin/settings"),
      apiJson<ProfileRow[]>("/api/admin/users"),
    ]);
    if (settingsRes.ok) {
      const getVal = (k: string) => getSettingObj(settingsRes.data.settings, k);
      const c = getVal("company");
      setCompany({ name: c.name ?? "", tagline: c.tagline ?? "", logo_url: c.logo_url ?? "", description: c.description ?? "" });
      const ct = getVal("contact");
      setContact({ email: ct.email ?? "", phone: ct.phone ?? "", address: ct.address ?? "" });
      const s = getVal("social");
      setSocial({ linkedin: s.linkedin ?? "", instagram: s.instagram ?? "", github: s.github ?? "", x: s.x ?? "", facebook: s.facebook ?? "" });
      if (settingsRes.data.profile) {
        const p = settingsRes.data.profile;
        setProfile({
          full_name: p.full_name ?? "",
          job_title: p.job_title ?? "",
          phone: p.phone ?? "",
          theme_preference: p.theme_preference ?? "system",
          notification_preferences: p.notification_preferences ?? { enquiries: true, projects: true, deadlines: true, payments: true, email: false },
        });
      }
      setAuditLogs(settingsRes.data.auditLogs);
      setEmailStatus(settingsRes.data.emailStatus);
    }
    if (usersRes.ok) setUsers(usersRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!initialData) void load();
  }, [initialData, load]);

  async function saveSetting(key: string, payload: Record<string, string>) {
    setSaving(true);
    const res = await apiJson("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "settings", key, payload }),
    });
    setSaving(false);
    if (res.ok) toast(`Updated ${key} settings`);
    else toast(res.error, "error");
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await apiJson("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    setSaving(false);
    if (res.ok) {
      if (profile.theme_preference === "dark" || profile.theme_preference === "light") {
        window.localStorage.setItem("oxiford-admin-theme", profile.theme_preference);
      }
      toast("Profile & preferences saved");
    } else toast(res.error, "error");
  }

  async function updateUserRole(id: string, patch: { role?: string; is_active?: boolean }) {
    const res = await apiJson(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) { toast("User updated"); void load(); }
    else toast(res.error, "error");
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await apiJson("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    });
    setSaving(false);
    if (!res.ok) { toast(res.error, "error"); return; }
    toast("Team member created");
    setNewUser({ full_name: "", email: "", role: "staff", password: "" });
    setShowNewPassword(false);
    setUserModal(false);
    void load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">Configuration</p>
        <h1 className="mt-1 font-display text-2xl font-semibold sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Company profile, branding, notifications, roles, and audit logs.</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-white/10">
        {([
          ["company", "Company & Contact"],
          ["profile", "My Profile & Theme"],
          ["notifications", "Notifications & Email"],
          ["users", "Users & Roles"],
          ["audit", "Audit Log"],
        ] as Array<[Tab, string]>).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`border-b-2 px-3.5 py-2.5 text-sm font-semibold transition ${tab === id ? "border-blue text-blue dark:border-cyan dark:text-cyan" : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className={adminCardClass}><TableSkeleton /></div>
      ) : tab === "company" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={`${adminCardClass} space-y-3 p-6`}>
            <h2 className="text-base font-semibold">Company Profile</h2>
            <input placeholder="Company name" value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} className={adminInputClass} />
            <input placeholder="Tagline" value={company.tagline} onChange={(e) => setCompany({ ...company, tagline: e.target.value })} className={adminInputClass} />
            <input placeholder="Logo URL (e.g. /logo/oxiford-full.jpg)" value={company.logo_url} onChange={(e) => setCompany({ ...company, logo_url: e.target.value })} className={adminInputClass} />
            <textarea rows={3} placeholder="Company description" value={company.description} onChange={(e) => setCompany({ ...company, description: e.target.value })} className={adminInputClass} />
            {isAdmin && <button type="button" disabled={saving} onClick={() => void saveSetting("company", company)} className={adminBtnPrimary}><Save className="size-4" /> Save Company</button>}
          </div>

          <div className={`${adminCardClass} space-y-3 p-6`}>
            <h2 className="text-base font-semibold">Contact Details</h2>
            <input type="email" placeholder="Contact email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className={adminInputClass} />
            <input placeholder="Phone number" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className={adminInputClass} />
            <textarea rows={2} placeholder="Office address" value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} className={adminInputClass} />
            {isAdmin && <button type="button" disabled={saving} onClick={() => void saveSetting("contact", contact)} className={adminBtnPrimary}><Save className="size-4" /> Save Contact</button>}
          </div>

          <div className={`${adminCardClass} space-y-3 p-6 lg:col-span-2`}>
            <h2 className="text-base font-semibold">Social Media Links (used in footer & Organization SEO schema)</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input placeholder="LinkedIn URL" value={social.linkedin} onChange={(e) => setSocial({ ...social, linkedin: e.target.value })} className={adminInputClass} />
              <input placeholder="Instagram URL" value={social.instagram} onChange={(e) => setSocial({ ...social, instagram: e.target.value })} className={adminInputClass} />
              <input placeholder="GitHub URL" value={social.github} onChange={(e) => setSocial({ ...social, github: e.target.value })} className={adminInputClass} />
              <input placeholder="X / Twitter URL" value={social.x} onChange={(e) => setSocial({ ...social, x: e.target.value })} className={adminInputClass} />
              <input placeholder="Facebook URL" value={social.facebook} onChange={(e) => setSocial({ ...social, facebook: e.target.value })} className={adminInputClass} />
            </div>
            {isAdmin && <button type="button" disabled={saving} onClick={() => void saveSetting("social", social)} className={adminBtnPrimary}><Save className="size-4" /> Save Social Links</button>}
          </div>
        </div>
      ) : tab === "profile" ? (
        <form onSubmit={saveProfile} className={`${adminCardClass} max-w-xl space-y-4 p-6`}>
          <h2 className="text-base font-semibold">Admin Profile & Appearance</h2>
          <div><label className="mb-1 block text-xs text-slate-500">Full Name</label><input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} className={adminInputClass} /></div>
          <div><label className="mb-1 block text-xs text-slate-500">Job Title</label><input value={profile.job_title} onChange={(e) => setProfile({ ...profile, job_title: e.target.value })} className={adminInputClass} /></div>
          <div><label className="mb-1 block text-xs text-slate-500">Phone</label><input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className={adminInputClass} /></div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Default Theme Preference</label>
            <select value={profile.theme_preference} onChange={(e) => setProfile({ ...profile, theme_preference: e.target.value as ThemePreference })} className={adminInputClass}>
              <option value="system">System default</option>
              <option value="light">Light mode</option>
              <option value="dark">Dark mode</option>
            </select>
          </div>
          <button type="submit" disabled={saving} className={adminBtnPrimary}><Save className="size-4" /> Save Profile</button>
        </form>
      ) : tab === "notifications" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={saveProfile} className={`${adminCardClass} space-y-3 p-6`}>
            <h2 className="text-base font-semibold">In-App Notification Preferences</h2>
            {(["enquiries", "projects", "deadlines", "payments", "email"] as const).map((k) => (
              <label key={k} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm dark:bg-white/5">
                <span className="capitalize font-medium">{k === "email" ? "Email notifications (when configured)" : `${k} alerts`}</span>
                <input
                  type="checkbox"
                  checked={profile.notification_preferences[k]}
                  onChange={(e) => setProfile({ ...profile, notification_preferences: { ...profile.notification_preferences, [k]: e.target.checked } })}
                />
              </label>
            ))}
            <button type="submit" disabled={saving} className={adminBtnPrimary}><Save className="size-4" /> Save Preferences</button>
          </form>

          <div className={`${adminCardClass} space-y-3 p-6`}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Email Delivery Status</h2>
              <Badge tone={emailStatus.configured ? "green" : "amber"}>{emailStatus.configured ? "Configured" : "Optional / Off"}</Badge>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">Provider: <strong className="uppercase">{emailStatus.provider}</strong></p>
            <p className="text-sm text-slate-600 dark:text-slate-300">Notify address: <strong>{emailStatus.notifyEmail}</strong></p>
            <p className="text-xs leading-relaxed text-slate-500">
              Enquiries are always stored safely in Supabase first. To enable optional email alerts, configure <code className="rounded bg-slate-100 px-1 dark:bg-white/10">EMAIL_PROVIDER=resend</code>, <code className="rounded bg-slate-100 px-1 dark:bg-white/10">RESEND_API_KEY</code>, and <code className="rounded bg-slate-100 px-1 dark:bg-white/10">RESEND_FROM</code> in Vercel.
            </p>
          </div>
        </div>
      ) : tab === "users" ? (
        <div className="space-y-4">
          {isAdmin && (
            <div className="flex justify-end">
              <button type="button" onClick={() => setUserModal(true)} className={adminBtnPrimary}><Plus className="size-4" /> Create Team Account</button>
            </div>
          )}
          <div className={`${adminCardClass} overflow-x-auto`}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Controls</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3"><p className="font-semibold">{u.full_name || "Unnamed"}</p><p className="text-xs text-slate-500">{u.email}</p></td>
                    <td className="px-4 py-3"><Badge tone={u.role === "admin" ? "cyan" : "blue"}>{u.role}</Badge></td>
                    <td className="px-4 py-3"><Badge tone={u.is_active ? "green" : "red"}>{u.is_active ? "Active" : "Disabled"}</Badge></td>
                    <td className="px-4 py-3 text-right">
                      {isAdmin ? (
                        <div className="inline-flex items-center gap-2">
                          <select value={u.role} onChange={(e) => void updateUserRole(u.id, { role: e.target.value })} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-white/10 dark:bg-midnight">
                            <option value="viewer">viewer</option><option value="staff">staff</option><option value="editor">editor</option><option value="admin">admin</option>
                          </select>
                          <button type="button" onClick={() => void updateUserRole(u.id, { is_active: !u.is_active })} className="text-xs font-medium text-blue hover:underline dark:text-cyan">
                            {u.is_active ? "Disable" : "Enable"}
                          </button>
                        </div>
                      ) : <span className="text-xs text-slate-400">Admin only</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className={`${adminCardClass} overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
              <tr><th className="px-4 py-3">Action</th><th className="px-4 py-3">Entity</th><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Time</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-medium"><ShieldCheck className="mr-1.5 inline size-3.5 text-blue dark:text-cyan" />{log.action}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{log.entity_type}</td>
                  <td className="px-4 py-3 text-xs">{log.actor?.full_name || log.actor?.email || "System"}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(log.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={userModal} onClose={() => { setUserModal(false); setShowNewPassword(false); }} title="Create Team Account" size="md">
        <form onSubmit={createUser} className="space-y-4">
          <input required placeholder="Full Name" value={newUser.full_name} onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })} className={adminInputClass} />
          <input required type="email" placeholder="Email Address" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className={adminInputClass} />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value as "staff" | "admin" })} className={adminInputClass}>
            <option value="staff">Staff</option><option value="admin">Admin</option>
          </select>
          <div className="relative">
            <input
              required
              type={showNewPassword ? "text" : "password"}
              minLength={8}
              placeholder="Temporary Password (min 8 chars)"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className={`${adminInputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((v) => !v)}
              aria-label={showNewPassword ? "Hide password" : "Show password"}
              aria-pressed={showNewPassword}
              className="absolute right-2.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => { setUserModal(false); setShowNewPassword(false); }} className={adminBtnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={adminBtnPrimary}>{saving ? "Creating…" : "Create Account"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

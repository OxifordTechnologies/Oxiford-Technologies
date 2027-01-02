"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Database,
  Edit3,
  HelpCircle,
  Plus,
  Search,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  adminBtnDanger,
  adminBtnPrimary,
  adminBtnSecondary,
  adminCardClass,
  adminInputClass,
  apiJson,
  formatShortDate,
  relativeTime,
} from "@/lib/admin/format";
import { CHATBOT_CATEGORIES } from "@/lib/chat/knowledge-base";
import type { BuddyConfig } from "@/lib/chat/buddy-config";
import type { ChatbotKnowledgeRow, ChatbotLanguage, ChatbotUnansweredRow } from "@/types/admin";
import { BuddySettingsPanel } from "./buddy-settings-panel";
import { EmptyState } from "./ui/empty-state";
import { Modal } from "./ui/modal";
import { useToast } from "./ui/toast-context";

type FormState = {
  id?: string;
  category: string;
  intent: string;
  question: string;
  variationsText: string;
  answer: string;
  keywordsText: string;
  language: ChatbotLanguage;
  priority: string;
  suggestionsText: string;
  is_active: boolean;
  resolve_unanswered_id?: string;
};

const EMPTY_FORM: FormState = {
  category: CHATBOT_CATEGORIES[0],
  intent: "",
  question: "",
  variationsText: "",
  answer: "",
  keywordsText: "",
  language: "all",
  priority: "120",
  suggestionsText: "",
  is_active: true,
};

function slugifyIntent(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .slice(0, 60) || `custom_${Date.now().toString(36)}`;
}

const LANG_LABEL: Record<string, string> = {
  all: "All",
  en: "English",
  ml: "Malayalam",
  manglish: "Manglish",
  unknown: "Unknown",
};

export function ChatbotClient({
  isAdmin,
  migrationMissing: initialMigrationMissing,
  builtInCount,
  initialKnowledge,
  initialUnanswered,
  initialBuddyConfig,
}: {
  isAdmin: boolean;
  migrationMissing: boolean;
  builtInCount: number;
  initialKnowledge: ChatbotKnowledgeRow[];
  initialUnanswered: ChatbotUnansweredRow[];
  initialBuddyConfig: BuddyConfig;
}) {
  const { toast } = useToast();
  const [tab, setTab] = useState<"buddy" | "knowledge" | "unanswered">("buddy");
  const [migrationMissing, setMigrationMissing] = useState(initialMigrationMissing);
  const [knowledge, setKnowledge] = useState<ChatbotKnowledgeRow[]>(initialKnowledge);
  const [unanswered, setUnanswered] = useState<ChatbotUnansweredRow[]>(initialUnanswered);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all_filter");
  const [statusFilter, setStatusFilter] = useState("all");
  const [unansweredStatus, setUnansweredStatus] = useState("open");

  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<{ type: "knowledge" | "unanswered"; id: string; label: string } | null>(null);
  const loadedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  async function fetchCurrent() {
    if (tab === "buddy") return;
    setLoading(true);
    const params = new URLSearchParams({ tab });
    if (debouncedSearch) params.set("q", debouncedSearch);
    if (tab === "knowledge") {
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      if (languageFilter !== "all_filter") params.set("language", languageFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
    } else {
      params.set("status", unansweredStatus);
    }
    const res = await apiJson<{ items: unknown[]; migrationMissing?: boolean }>(`/api/admin/chatbot?${params.toString()}`);
    setLoading(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    if (res.data.migrationMissing) setMigrationMissing(true);
    if (tab === "knowledge") setKnowledge(res.data.items as ChatbotKnowledgeRow[]);
    else setUnanswered(res.data.items as ChatbotUnansweredRow[]);
  }

  useEffect(() => {
    if (tab === "buddy") return;
    const key = `${tab}|${debouncedSearch}|${categoryFilter}|${languageFilter}|${statusFilter}|${unansweredStatus}`;
    if (loadedKeyRef.current === null) {
      loadedKeyRef.current = key;
      return;
    }
    if (loadedKeyRef.current === key) return;
    loadedKeyRef.current = key;
    void fetchCurrent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, debouncedSearch, categoryFilter, languageFilter, statusFilter, unansweredStatus]);

  const openUnansweredCount = useMemo(
    () => unanswered.filter((u) => u.status === "open").length,
    [unanswered],
  );

  function openNewModal() {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(row: ChatbotKnowledgeRow) {
    setForm({
      id: row.id,
      category: row.category,
      intent: row.intent,
      question: row.question,
      variationsText: (row.variations ?? []).join("\n"),
      answer: row.answer,
      keywordsText: (row.keywords ?? []).join(", "),
      language: row.language,
      priority: String(row.priority),
      suggestionsText: (row.suggestions ?? []).join(", "),
      is_active: row.is_active,
    });
    setModalOpen(true);
  }

  function openConvertModal(row: ChatbotUnansweredRow) {
    setForm({
      ...EMPTY_FORM,
      intent: slugifyIntent(row.question),
      question: row.question,
      variationsText: row.question,
      language: row.language === "ml" || row.language === "manglish" ? row.language : "en",
      resolve_unanswered_id: row.id,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      id: form.id,
      category: form.category,
      intent: form.intent.trim().toLowerCase(),
      question: form.question.trim(),
      variations: form.variationsText.split("\n").map((s) => s.trim()).filter(Boolean),
      answer: form.answer.trim(),
      keywords: form.keywordsText.split(",").map((s) => s.trim()).filter(Boolean),
      language: form.language,
      priority: Number(form.priority) || 120,
      suggestions: form.suggestionsText.split(",").map((s) => s.trim()).filter(Boolean),
      is_active: form.is_active,
      resolve_unanswered_id: form.resolve_unanswered_id,
    };

    const res = await apiJson<ChatbotKnowledgeRow>("/api/admin/chatbot", {
      method: form.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);

    if (!res.ok) {
      toast(res.error, "error");
      return;
    }

    toast(form.id ? "Knowledge entry updated." : "Knowledge entry added.", "success");
    setModalOpen(false);
    if (form.resolve_unanswered_id) {
      setUnanswered((prev) =>
        prev.map((u) => (u.id === form.resolve_unanswered_id ? { ...u, status: "resolved", resolved_knowledge_id: res.data.id } : u)),
      );
    }
    if (form.id) {
      setKnowledge((prev) => prev.map((k) => (k.id === res.data.id ? res.data : k)));
    } else {
      setKnowledge((prev) => [res.data, ...prev]);
    }
  }

  async function handleToggleActive(row: ChatbotKnowledgeRow) {
    const res = await apiJson<ChatbotKnowledgeRow>("/api/admin/chatbot", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, is_active: !row.is_active }),
    });
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    setKnowledge((prev) => prev.map((k) => (k.id === row.id ? res.data : k)));
    toast(res.data.is_active ? "Entry activated." : "Entry deactivated.", "success");
  }

  async function handleUnansweredStatus(id: string, status: "open" | "resolved" | "ignored") {
    const res = await apiJson<ChatbotUnansweredRow>("/api/admin/chatbot", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "unanswered", id, status }),
    });
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    setUnanswered((prev) => prev.map((u) => (u.id === id ? res.data : u)));
    toast(`Marked as ${status}.`, "success");
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const res = await apiJson(`/api/admin/chatbot?target=${deleteTarget.type}&id=${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    if (deleteTarget.type === "knowledge") {
      setKnowledge((prev) => prev.filter((k) => k.id !== deleteTarget.id));
    } else {
      setUnanswered((prev) => prev.filter((u) => u.id !== deleteTarget.id));
    }
    toast("Entry deleted.", "success");
    setDeleteTarget(null);
  }

  async function handleSeedDefaults() {
    setSeeding(true);
    const res = await apiJson<{ inserted: number; skipped: number; totalBuiltIn: number }>("/api/admin/chatbot/seed", {
      method: "POST",
    });
    setSeeding(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    toast(`Imported ${res.data.inserted} entries (${res.data.skipped} already existed).`, "success");
    setMigrationMissing(false);
    setTab("knowledge");
    void fetchCurrent();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-navy dark:text-white">
            Oxiford Buddy &amp; Chatbot
          </h1>
          <p className="mt-1 text-sm text-charcoal/65 dark:text-zinc-400">
            Customize Oxiford Buddy&apos;s look, avatar, messages, and animations — plus manage Q&amp;As and unanswered questions.
          </p>
        </div>
        {tab !== "buddy" && (
          <div className="flex flex-wrap gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleSeedDefaults()}
                disabled={seeding}
                className={adminBtnSecondary}
              >
                <Database className="size-4" />
                {seeding ? "Importing…" : `Import Built-in Dataset (${builtInCount})`}
              </button>
            )}
            <button type="button" onClick={openNewModal} disabled={migrationMissing} className={adminBtnPrimary}>
              <Plus className="size-4" />
              Add Q&amp;A
            </button>
          </div>
        )}
      </div>

      {migrationMissing && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Database migration required</p>
            <p className="mt-0.5 opacity-90">
              Run <code className="rounded bg-black/5 px-1.5 py-0.5 dark:bg-white/10">supabase/migrations/0010_chatbot_knowledge_base.sql</code> in
              the Supabase SQL Editor to enable live database editing and unanswered question logging. Until then, the chatbot automatically uses all {builtInCount} built-in multilingual entries.
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-mist pb-3 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setTab("buddy")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "buddy"
              ? "bg-navy text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-charcoal/70 hover:bg-paper dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          <Sparkles className="size-4" />
          Buddy Appearance
        </button>
        <button
          type="button"
          onClick={() => setTab("knowledge")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "knowledge"
              ? "bg-navy text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-charcoal/70 hover:bg-paper dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          <Bot className="size-4" />
          Knowledge Entries ({knowledge.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("unanswered")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === "unanswered"
              ? "bg-navy text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "text-charcoal/70 hover:bg-paper dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          <HelpCircle className="size-4" />
          Unanswered Questions
          {openUnansweredCount > 0 && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
              {openUnansweredCount}
            </span>
          )}
        </button>
      </div>

      {tab === "buddy" ? (
        <BuddySettingsPanel isAdmin={isAdmin} initialConfig={initialBuddyConfig} />
      ) : (
      <>
      {/* Filters */}
      <div className={`${adminCardClass} p-4`}>
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-charcoal/40 dark:text-zinc-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tab === "knowledge" ? "Search questions, answers, intent…" : "Search unanswered questions…"}
              className={`${adminInputClass} pl-9`}
            />
          </div>
          {tab === "knowledge" ? (
            <>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={adminInputClass}
                aria-label="Filter by category"
              >
                <option value="all">All categories</option>
                {CHATBOT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <select
                  value={languageFilter}
                  onChange={(e) => setLanguageFilter(e.target.value)}
                  className={adminInputClass}
                  aria-label="Filter by language"
                >
                  <option value="all_filter">All languages</option>
                  <option value="en">English</option>
                  <option value="ml">Malayalam</option>
                  <option value="manglish">Manglish</option>
                  <option value="all">Universal</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={adminInputClass}
                  aria-label="Filter by status"
                >
                  <option value="all">All</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </>
          ) : (
            <select
              value={unansweredStatus}
              onChange={(e) => setUnansweredStatus(e.target.value)}
              className={adminInputClass}
              aria-label="Filter unanswered status"
            >
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
              <option value="ignored">Ignored</option>
              <option value="all">All</option>
            </select>
          )}
        </div>
      </div>

      {/* Tables */}
      {tab === "knowledge" ? (
        <div className={`${adminCardClass} overflow-hidden`}>
          {loading ? (
            <div className="p-8 text-center text-sm text-charcoal/60 dark:text-zinc-400">Loading knowledge base…</div>
          ) : knowledge.length === 0 ? (
            <EmptyState
              icon={Bot}
              title="No database entries yet"
              description={`The chatbot is currently powered by ${builtInCount} built-in multilingual entries. Import them into Supabase to edit or add custom responses directly from the dashboard.`}
              action={
                isAdmin && !migrationMissing ? (
                  <button type="button" onClick={() => void handleSeedDefaults()} className={adminBtnPrimary}>
                    Import Built-in Dataset
                  </button>
                ) : undefined
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-mist bg-paper/70 text-xs font-semibold uppercase tracking-wider text-charcoal/60 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Question / Answer</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Language</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist dark:divide-zinc-800">
                  {knowledge.map((row) => (
                    <tr key={row.id} className={row.is_active ? "" : "opacity-60"}>
                      <td className="max-w-md px-4 py-3">
                        <p className="font-semibold text-navy dark:text-white">{row.question}</p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-charcoal/65 dark:text-zinc-400">{row.answer}</p>
                        <p className="mt-1 text-[11px] font-mono text-charcoal/45 dark:text-zinc-500">
                          {row.intent} · {row.variations?.length ?? 0} variations
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-navy dark:bg-zinc-800 dark:text-zinc-200">
                          {row.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-charcoal/70 dark:text-zinc-300">
                        {LANG_LABEL[row.language] ?? row.language}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-charcoal/70 dark:text-zinc-300">
                        {row.priority}
                      </td>
                      <td className="px-4 py-3 text-xs text-charcoal/60 dark:text-zinc-400">
                        {formatShortDate(row.updated_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleToggleActive(row)}
                            title={row.is_active ? "Deactivate" : "Activate"}
                            className="rounded-lg p-1.5 text-charcoal/60 hover:bg-paper hover:text-navy dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                          >
                            {row.is_active ? <ToggleRight className="size-4.5 text-emerald-500" /> : <ToggleLeft className="size-4.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(row)}
                            title="Edit"
                            className="rounded-lg p-1.5 text-charcoal/60 hover:bg-paper hover:text-navy dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                          >
                            <Edit3 className="size-4" />
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget({ type: "knowledge", id: row.id, label: row.question })}
                              title="Delete"
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className={`${adminCardClass} overflow-hidden`}>
          {loading ? (
            <div className="p-8 text-center text-sm text-charcoal/60 dark:text-zinc-400">Loading unanswered questions…</div>
          ) : unanswered.length === 0 ? (
            <EmptyState
              icon={HelpCircle}
              title="No unanswered questions"
              description="Genuinely unanswered business questions asked by visitors will appear here for review and conversion into knowledge base answers."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-mist bg-paper/70 text-xs font-semibold uppercase tracking-wider text-charcoal/60 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Question</th>
                    <th className="px-4 py-3">Language</th>
                    <th className="px-4 py-3">Asked</th>
                    <th className="px-4 py-3">Last Seen</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mist dark:divide-zinc-800">
                  {unanswered.map((row) => (
                    <tr key={row.id}>
                      <td className="max-w-md px-4 py-3 font-medium text-navy dark:text-white">{row.question}</td>
                      <td className="px-4 py-3 text-xs text-charcoal/70 dark:text-zinc-300">
                        {LANG_LABEL[row.language] ?? row.language}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-navy dark:text-white">{row.hit_count}×</td>
                      <td className="px-4 py-3 text-xs text-charcoal/60 dark:text-zinc-400">{relativeTime(row.last_asked_at)}</td>
                      <td className="px-4 py-3 text-xs capitalize">{row.status}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openConvertModal(row)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue/10 px-2.5 py-1 text-xs font-semibold text-blue hover:bg-blue/20 dark:bg-cyan/15 dark:text-cyan"
                          >
                            <CheckCircle2 className="size-3.5" /> Convert to KB
                          </button>
                          {row.status === "open" && (
                            <button
                              type="button"
                              onClick={() => void handleUnansweredStatus(row.id, "ignored")}
                              title="Ignore"
                              className="rounded-lg p-1.5 text-charcoal/60 hover:bg-paper dark:text-zinc-400 dark:hover:bg-zinc-800"
                            >
                              <XCircle className="size-4" />
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget({ type: "unanswered", id: row.id, label: row.question })}
                              title="Delete"
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      </>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Knowledge Entry" : form.resolve_unanswered_id ? "Convert Question to KB Answer" : "Add Knowledge Entry"}
        subtitle="Changes go live immediately after saving."
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className={adminInputClass}
                required
              >
                {CHATBOT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">Intent Key</label>
              <input
                type="text"
                value={form.intent}
                onChange={(e) => setForm((f) => ({ ...f, intent: e.target.value }))}
                placeholder="e.g. pricing_website_cost"
                className={adminInputClass}
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">Primary Question</label>
            <input
              type="text"
              value={form.question}
              onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))}
              placeholder="How much does a website cost?"
              className={adminInputClass}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">
              Question Variations (one per line — English, Malayalam, or Manglish)
            </label>
            <textarea
              rows={4}
              value={form.variationsText}
              onChange={(e) => setForm((f) => ({ ...f, variationsText: e.target.value }))}
              placeholder={"Website price?\nWebsite undakkan ethra aakum?\nവെബ്സൈറ്റ് റേറ്റ് എത്രയാണ്?"}
              className={adminInputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">Answer</label>
            <textarea
              rows={4}
              value={form.answer}
              onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))}
              className={adminInputClass}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">
                Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={form.keywordsText}
                onChange={(e) => setForm((f) => ({ ...f, keywordsText: e.target.value }))}
                placeholder="website price, rate, ethra aakum"
                className={adminInputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">Language</label>
              <select
                value={form.language}
                onChange={(e) => setForm((f) => ({ ...f, language: e.target.value as ChatbotLanguage }))}
                className={adminInputClass}
              >
                <option value="all">Universal (All)</option>
                <option value="en">English</option>
                <option value="ml">Malayalam</option>
                <option value="manglish">Manglish</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">Priority (0–1000)</label>
              <input
                type="number"
                min={0}
                max={1000}
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                className={adminInputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">
                Follow-up Quick Replies (comma-separated, optional)
              </label>
              <input
                type="text"
                value={form.suggestionsText}
                onChange={(e) => setForm((f) => ({ ...f, suggestionsText: e.target.value }))}
                placeholder="Get a Quotation, Website Development"
                className={adminInputClass}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-charcoal/80 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              className="size-4 rounded border-mist"
            />
            Active (used by the live chatbot)
          </label>

          <div className="flex justify-end gap-2 border-t border-mist pt-4 dark:border-zinc-800">
            <button type="button" onClick={() => setModalOpen(false)} className={adminBtnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={adminBtnPrimary}>
              {saving ? "Saving…" : form.id ? "Save Changes" : "Create Entry"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Deletion"
        size="md"
      >
        <p className="text-sm text-charcoal/80 dark:text-zinc-300">
          Are you sure you want to permanently delete <span className="font-semibold text-navy dark:text-white">&ldquo;{deleteTarget?.label}&rdquo;</span>?
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className={adminBtnSecondary}>
            Cancel
          </button>
          <button type="button" onClick={() => void handleDeleteConfirm()} className={adminBtnDanger}>
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}

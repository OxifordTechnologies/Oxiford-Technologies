"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardCheck,
  Copy,
  Paperclip,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  adminBtnPrimary,
  adminBtnSecondary,
  adminCardClass,
  adminInputClass,
  apiJson,
} from "@/lib/admin/format";
import {
  DEFAULT_SRS_SETTINGS,
  SRS_CONFIRM_TEXT,
  SRS_ITEM_KEYS,
  SRS_LISTS,
  SRS_NFR,
  SRS_STEPS,
  createSrsUid,
  getSrsStr,
  normalizeSrsData,
  reqId,
  type SrsData,
  type SrsFieldDef,
  type SrsItemBase,
  type SrsListKey,
} from "@/lib/srs/schema";
import {
  calcCompletion,
  findDuplicateFeatures,
  stepProgress,
  validateStep,
} from "@/lib/srs/validation";
import type { SrsDocumentRow } from "@/types/admin";
import { cn } from "@/lib/utils/cn";
import { Modal } from "@/components/admin/ui/modal";
import { useToast } from "@/components/admin/ui/toast-context";

export function SrsForm({
  doc,
  initialStep,
  initialHighlightErrors = false,
  onDocUpdated,
  onExit,
  onReview,
}: {
  doc: SrsDocumentRow;
  initialStep: number;
  initialHighlightErrors?: boolean;
  onDocUpdated: (updated: SrsDocumentRow) => void;
  onExit: () => void;
  onReview: (latest: SrsDocumentRow) => void;
}) {
  const { toast } = useToast();
  const [data, setData] = useState<SrsData>(() => normalizeSrsData(doc.data));
  const [stepNo, setStepNo] = useState<number>(Math.min(12, Math.max(1, initialStep || doc.current_step || 1)));
  const [saveState, setSaveState] = useState<string>("All changes saved");
  const [showErrors, setShowErrors] = useState<boolean>(initialHighlightErrors);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [dirty, setDirty] = useState<boolean>(doc.dirty);
  const [deleteConfirm, setDeleteConfirm] = useState<{ list: SrsListKey; id: string; label: string } | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestDataRef = useRef<SrsData>(data);
  const latestStepRef = useRef<number>(stepNo);
  const latestDirtyRef = useRef<boolean>(dirty);
  const pendingRef = useRef<boolean>(false);

  latestDataRef.current = data;
  latestStepRef.current = stepNo;
  latestDirtyRef.current = dirty;

  async function flush(overrideStep?: number): Promise<SrsDocumentRow | null> {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const targetStep = overrideStep ?? latestStepRef.current;
    if (!pendingRef.current && overrideStep === undefined) return null;
    pendingRef.current = false;
    setSaveState("Saving…");

    const nextStatus = doc.status === "Draft" ? "Requirements Collection" : doc.status;
    const res = await apiJson<SrsDocumentRow>(`/api/admin/srs/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save",
        data: latestDataRef.current,
        current_step: targetStep,
        dirty: latestDirtyRef.current,
        status: nextStatus,
      }),
    });

    if (res.ok) {
      setSaveState("All changes saved");
      onDocUpdated(res.data);
      return res.data;
    }
    setSaveState("Error saving changes");
    toast(res.error, "error");
    return null;
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (pendingRef.current) void flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function scheduleSave(nextData: SrsData, markDirty = true) {
    let updatedData = nextData;
    if (markDirty && doc.srs) {
      if (updatedData.confirmed) {
        updatedData = { ...updatedData, confirmed: false };
      }
      setDirty(true);
      latestDirtyRef.current = true;
    }
    setData(updatedData);
    latestDataRef.current = updatedData;
    pendingRef.current = true;
    setSaveState("Saving…");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => void flush(), 550);
  }

  function updateField(key: string, value: string) {
    if (getSrsStr(data, key) === value) return;
    scheduleSave({ ...data, [key]: value }, true);
  }

  function addItem(list: SrsListKey, template?: Record<string, string>, status: "confirmed" | "suggested" = "confirmed") {
    const id = createSrsUid(list.slice(0, 3));
    const item: Record<string, string> = { id, status };
    for (const k of SRS_ITEM_KEYS[list]) item[k] = template?.[k] ?? "";
    const nextList = [...data[list], item];
    scheduleSave({ ...data, [list]: nextList }, true);
    setOpenIds(new Set([id]));
  }

  function updateItemField(list: SrsListKey, id: string, key: string, value: string) {
    const nextList = data[list].map((it) => (it.id === id ? { ...it, [key]: value } : it));
    scheduleSave({ ...data, [list]: nextList }, true);
  }

  function confirmItem(list: SrsListKey, id: string) {
    const nextList = data[list].map((it) => (it.id === id ? { ...it, status: "confirmed" as const } : it));
    scheduleSave({ ...data, [list]: nextList }, true);
  }

  function removeItem(list: SrsListKey, id: string) {
    const nextList = data[list].filter((it) => it.id !== id);
    scheduleSave({ ...data, [list]: nextList }, true);
    setDeleteConfirm(null);
  }

  function toggleOpen(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function goToStep(next: number) {
    const clamped = Math.min(12, Math.max(1, next));
    setShowErrors(false);
    setStepNo(clamped);
    latestStepRef.current = clamped;
    pendingRef.current = true;
    await flush(clamped);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmitStep(e: React.FormEvent) {
    e.preventDefault();
    setShowErrors(true);
    const stepErrs = validateStep(data, stepNo);
    if (stepErrs.length > 0) {
      const firstErr = stepErrs[0]!;
      const stepDef = SRS_STEPS[stepNo - 1];
      if (stepDef?.list && data[stepDef.list].some((x) => x.id === firstErr.key)) {
        setOpenIds((prev) => new Set(prev).add(firstErr.key));
      }
      toast(firstErr.message, "error");
      return;
    }
    if (stepNo === 12) {
      pendingRef.current = true;
      const saved = await flush(12);
      onReview(saved ?? { ...doc, data, current_step: 12, dirty });
    } else {
      await goToStep(stepNo + 1);
    }
  }

  async function handleExit() {
    if (pendingRef.current) await flush();
    toast("Draft saved");
    onExit();
  }

  async function handleReviewClick() {
    pendingRef.current = true;
    const saved = await flush(stepNo);
    onReview(saved ?? { ...doc, data, current_step: stepNo, dirty });
  }

  const currentStep = SRS_STEPS[stepNo - 1]!;
  const completion = calcCompletion(data);
  const errors = showErrors ? validateStep(data, stepNo) : [];
  const errorMap = new Map(errors.map((e) => [e.key, e.message]));
  const currency = DEFAULT_SRS_SETTINGS.currency;

  function renderControl(f: SrsFieldDef, value: string, onChange: (val: string) => void, inputId: string) {
    const listId = `dl_${inputId}`;
    const roleNames = data.roles.map((r) => r.name).filter(Boolean);
    const options = f.roleList ? roleNames : f.list;

    if (f.type === "textarea") {
      return (
        <textarea
          id={inputId}
          rows={f.rows || 3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={f.ph || ""}
          className={adminInputClass}
        />
      );
    }
    if (f.type === "select") {
      const opts = f.options ?? [];
      const allOpts = value && !opts.includes(value) ? [...opts, value] : opts;
      return (
        <select
          id={inputId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={adminInputClass}
        >
          <option value="">Select…</option>
          {allOpts.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      );
    }
    return (
      <>
        <input
          id={inputId}
          type={f.type === "url" ? "text" : f.type}
          min={f.min}
          step={f.step}
          list={options && options.length > 0 ? listId : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={f.ph || ""}
          className={adminInputClass}
        />
        {options && options.length > 0 && (
          <datalist id={listId}>
            {options.map((o) => (
              <option key={o} value={o} />
            ))}
          </datalist>
        )}
      </>
    );
  }

  function renderList(listKey: SrsListKey) {
    const def = SRS_LISTS[listKey];
    const items = data[listKey] as SrsItemBase[];
    const existingNames = new Set(items.map((i) => i.name.trim().toLowerCase()));
    const dupes = listKey === "features" ? findDuplicateFeatures(data.features) : [];

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-mist bg-paper/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <p className="mb-2 text-xs font-semibold text-charcoal/70 dark:text-zinc-400">
            Quick add (starts as a suggestion):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {def.examples.map((ex, i) => {
              const disabled = existingNames.has((ex.name ?? "").toLowerCase());
              return (
                <button
                  key={`${ex.name}-${i}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => addItem(listKey, ex, "suggested")}
                  className="inline-flex items-center gap-1 rounded-full border border-mist bg-white px-2.5 py-1 text-xs font-medium text-navy transition hover:border-blue hover:text-blue disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-cyan dark:hover:text-cyan"
                >
                  <Plus className="size-3" /> {ex.name}
                </button>
              );
            })}
          </div>
        </div>

        {dupes.length > 0 && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-300/70 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <Copy className="mt-0.5 size-4 shrink-0" />
            <span>
              Possible duplicates:{" "}
              {dupes.map((d) => `${reqId(d.a)} and ${reqId(d.b)} (${d.score}% match)`).join("; ")}.
            </span>
          </div>
        )}

        {errorMap.get(listKey) && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400">{errorMap.get(listKey)}</p>
        )}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-mist py-10 text-center text-sm text-charcoal/55 dark:border-zinc-700 dark:text-zinc-400">
            No {def.noun}s added yet. Click a quick-add chip above or add a custom {def.noun}.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((it, idx) => {
              const isOpen = openIds.has(it.id);
              const labelId = listKey === "features" ? reqId(idx) : String(idx + 1).padStart(2, "0");
              const hasErr = errorMap.has(it.id);
              return (
                <article
                  key={it.id}
                  className={cn(
                    "overflow-hidden rounded-2xl border bg-white transition dark:bg-zinc-900",
                    hasErr ? "border-red-400" : "border-mist dark:border-zinc-800",
                  )}
                >
                  <header className="flex items-center gap-2 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleOpen(it.id)}
                      aria-expanded={isOpen}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span className="shrink-0 rounded-md bg-navy/5 px-2 py-0.5 font-mono text-[11px] font-bold text-navy dark:bg-zinc-800 dark:text-cyan">
                        {labelId}
                      </span>
                      <span className="truncate text-sm font-semibold text-navy dark:text-white">
                        {it.name || `Untitled ${def.noun}`}
                      </span>
                      {it.priority && (
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                            it.priority === "High"
                              ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                              : it.priority === "Medium"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                                : "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
                          )}
                        >
                          {it.priority}
                        </span>
                      )}
                      {it.status === "suggested" && (
                        <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          Suggested
                        </span>
                      )}
                      <ChevronDown
                        className={cn(
                          "ml-auto size-4 shrink-0 text-charcoal/50 transition-transform",
                          isOpen && "rotate-180",
                        )}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({ list: listKey, id: it.id, label: it.name || `Untitled ${def.noun}` })
                      }
                      aria-label={`Delete ${def.noun}`}
                      className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </header>

                  {isOpen && (
                    <div className="space-y-4 border-t border-mist bg-paper/40 p-4 dark:border-zinc-800 dark:bg-zinc-950/40">
                      {it.status === "suggested" && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/60 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                          <span>This came from a suggested template. Edit it, then confirm once the customer agrees.</span>
                          <button
                            type="button"
                            onClick={() => confirmItem(listKey, it.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-navy px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue dark:bg-cyan dark:text-midnight"
                          >
                            <Check className="size-3.5" /> Customer confirms
                          </button>
                        </div>
                      )}
                      <div className="grid gap-3.5 sm:grid-cols-2">
                        {def.fields.map((f) => (
                          <div key={f.k} className={f.type === "textarea" ? "sm:col-span-2" : undefined}>
                            <label
                              htmlFor={`${it.id}_${f.k}`}
                              className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300"
                            >
                              {f.label}
                              {f.required && <span className="ml-0.5 text-red-500">*</span>}
                            </label>
                            {renderControl(
                              f,
                              it[f.k] ?? "",
                              (val) => updateItemField(listKey, it.id, f.k, val),
                              `${it.id}_${f.k}`,
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => addItem(listKey, undefined, "confirmed")}
          className={adminBtnSecondary}
        >
          <Plus className="size-4" /> {def.add}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy dark:text-white">
            {getSrsStr(data, "projectName") || doc.title || "New project"}
          </h1>
          <p className="text-xs text-charcoal/60 dark:text-zinc-400">{saveState}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void handleExit()} className={adminBtnSecondary}>
            <Save className="size-4" /> Save &amp; close
          </button>
          <button type="button" onClick={() => void handleReviewClick()} className={adminBtnSecondary}>
            <ClipboardCheck className="size-4" /> Review
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-mist dark:bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-navy via-blue to-cyan transition-all duration-300"
            style={{ width: `${completion}%` }}
          />
        </div>
        <span className="shrink-0 text-xs font-semibold text-navy dark:text-cyan">{completion}% complete</span>
      </div>

      {/* 12-Step Horizontal Stepper */}
      <ol className="flex gap-1.5 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {SRS_STEPS.map((st, idx) => {
          const n = idx + 1;
          const active = n === stepNo;
          const done = stepProgress(data, n) > 0.5 && validateStep(data, n).length === 0;
          return (
            <li key={st.short} className="shrink-0">
              <button
                type="button"
                onClick={() => void goToStep(n)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition",
                  active
                    ? "border-navy bg-navy text-white shadow-sm dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                    : done
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                      : "border-mist bg-white text-charcoal/70 hover:border-blue/40 hover:text-navy dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full text-[10px] font-bold",
                    active
                      ? "bg-white/20 text-white dark:bg-midnight/15 dark:text-midnight"
                      : done
                        ? "bg-emerald-500 text-white"
                        : "bg-paper text-navy dark:bg-zinc-800 dark:text-zinc-300",
                  )}
                >
                  {done && !active ? <Check className="size-3" /> : n}
                </span>
                <span>{st.short}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Active Step Card */}
      <form onSubmit={handleSubmitStep} noValidate className={`${adminCardClass} space-y-6 p-5 sm:p-7`}>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-blue dark:text-cyan">
            Step {stepNo} of 12
          </span>
          <h2 className="mt-1 font-display text-xl font-semibold text-navy dark:text-white">
            {currentStep.title}
          </h2>
          <p className="mt-1 text-sm text-charcoal/70 dark:text-zinc-400">{currentStep.intro}</p>
        </div>

        {currentStep.recommend && (
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-blue/20 bg-blue/[0.04] p-4 dark:border-cyan/25 dark:bg-cyan/10">
            <input
              type="checkbox"
              checked={data.recommendStack}
              onChange={(e) => scheduleSave({ ...data, recommendStack: e.target.checked }, true)}
              className="mt-0.5 size-4 rounded border-mist"
            />
            <span>
              <span className="block text-sm font-semibold text-navy dark:text-white">
                Recommend the best technology stack
              </span>
              <span className="block text-xs text-charcoal/70 dark:text-zinc-300">
                Oxiford will propose suitable technologies for your approval.
              </span>
            </span>
          </label>
        )}

        {currentStep.list && renderList(currentStep.list)}

        {(currentStep.groups ?? []).map((group, gIdx) => (
          <div key={gIdx} className="space-y-4">
            {group.title && (
              <div className="border-t border-mist pt-4 dark:border-zinc-800">
                <h3 className="text-sm font-semibold text-navy dark:text-white">{group.title}</h3>
                {group.hint && <p className="text-xs text-charcoal/60 dark:text-zinc-400">{group.hint}</p>}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {group.fields.map((f) => {
                if (f.conditional && getSrsStr(data, f.conditional) !== "Yes") return null;
                const err = errorMap.get(f.k);
                const pendingSug = currentStep.nfr ? data.nfrSuggested[f.k] : undefined;
                const nfrDefault = currentStep.nfr ? SRS_NFR.find((n) => n[0] === f.k)?.[2] : undefined;

                return (
                  <div key={f.k} className={f.type === "textarea" ? "sm:col-span-2" : undefined}>
                    <label
                      htmlFor={`f_${f.k}`}
                      className="mb-1 block text-xs font-semibold text-charcoal/80 dark:text-zinc-300"
                    >
                      {f.label}
                      {f.currency ? ` (${currency})` : ""}
                      {f.required && <span className="ml-0.5 text-red-500">*</span>}
                    </label>
                    {renderControl(f, getSrsStr(data, f.k), (val) => updateField(f.k, val), `f_${f.k}`)}
                    {err && <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{err}</p>}

                    {currentStep.nfr && (
                      <div className="mt-2">
                        {pendingSug ? (
                          <div className="space-y-2 rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                            <span className="inline-block rounded-full bg-amber-200/70 px-2 py-0.5 text-[10px] font-semibold dark:bg-amber-500/20">
                              Suggested · not confirmed
                            </span>
                            <p>{pendingSug}</p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  const nextNfr = { ...data.nfrSuggested };
                                  delete nextNfr[f.k];
                                  const combined = [getSrsStr(data, f.k), pendingSug].filter(Boolean).join("\n");
                                  scheduleSave({ ...data, [f.k]: combined, nfrSuggested: nextNfr }, true);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-navy px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue dark:bg-cyan dark:text-midnight"
                              >
                                <Check className="size-3.5" /> Customer confirms
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const nextNfr = { ...data.nfrSuggested };
                                  delete nextNfr[f.k];
                                  scheduleSave({ ...data, nfrSuggested: nextNfr }, true);
                                }}
                                className="rounded-lg border border-amber-300 px-2.5 py-1 text-xs font-medium hover:bg-amber-100 dark:border-amber-500/30 dark:hover:bg-amber-500/20"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ) : nfrDefault ? (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-mist bg-paper/70 px-3 py-2 text-xs text-charcoal/70 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400">
                            <span>
                              <strong className="text-navy dark:text-zinc-200">Suggestion:</strong> {nfrDefault}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                scheduleSave(
                                  { ...data, nfrSuggested: { ...data.nfrSuggested, [f.k]: nfrDefault } },
                                  true,
                                )
                              }
                              className="shrink-0 font-semibold text-blue hover:underline dark:text-cyan"
                            >
                              Note as suggestion
                            </button>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {currentStep.files && (
          <div className="space-y-2 border-t border-mist pt-4 dark:border-zinc-800">
            <label htmlFor="srsRefInput" className="block text-xs font-semibold text-charcoal/80 dark:text-zinc-300">
              Reference Files
            </label>
            <input
              id="srsRefInput"
              type="file"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                if (!files.length) return;
                const nextFiles = [
                  ...data.refFiles,
                  ...files.map((file) => ({ name: file.name, size: file.size, type: file.type })),
                ];
                scheduleSave({ ...data, refFiles: nextFiles }, true);
                e.target.value = "";
              }}
              className="block w-full text-xs text-charcoal/70 file:mr-3 file:rounded-lg file:border file:border-mist file:bg-paper file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-navy hover:file:bg-mist/60 dark:text-zinc-400 dark:file:border-zinc-700 dark:file:bg-zinc-800 dark:file:text-zinc-200"
            />
            <p className="text-xs text-charcoal/55 dark:text-zinc-400">
              Only file names and sizes are recorded here. Upload actual customer attachments in Media Library if needed.
            </p>
            {data.refFiles.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {data.refFiles.map((file, i) => (
                  <li
                    key={`${file.name}-${i}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-mist bg-paper/60 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Paperclip className="size-3.5 shrink-0 text-blue dark:text-cyan" />
                      <span className="truncate font-medium">{file.name}</span>
                      <span className="text-charcoal/50">({Math.round(file.size / 1024)} KB)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextFiles = data.refFiles.filter((_, idx) => idx !== i);
                        scheduleSave({ ...data, refFiles: nextFiles }, true);
                      }}
                      className="rounded p-1 text-charcoal/60 hover:bg-mist dark:hover:bg-zinc-800"
                      aria-label="Remove file"
                    >
                      <X className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {currentStep.confirm && (
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-navy/15 bg-paper p-4 dark:border-zinc-700 dark:bg-zinc-950/60">
            <input
              type="checkbox"
              checked={data.confirmed}
              onChange={(e) => scheduleSave({ ...data, confirmed: e.target.checked }, false)}
              className="mt-0.5 size-4 rounded border-mist"
            />
            <span>
              <span className="block text-sm font-semibold text-navy dark:text-white">Customer confirmation</span>
              <span className="block text-xs text-charcoal/75 dark:text-zinc-300">{SRS_CONFIRM_TEXT}</span>
            </span>
          </label>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-mist pt-4 dark:border-zinc-800">
          <button
            type="button"
            disabled={stepNo === 1}
            onClick={() => void goToStep(stepNo - 1)}
            className={adminBtnSecondary}
          >
            <ArrowLeft className="size-4" /> Previous
          </button>
          <button type="submit" className={adminBtnPrimary}>
            {stepNo === 12 ? "Review requirements" : "Next"}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </form>

      <Modal open={Boolean(deleteConfirm)} onClose={() => setDeleteConfirm(null)} title="Delete this item?" size="md">
        <p className="text-sm text-charcoal/80 dark:text-zinc-300">
          &ldquo;{deleteConfirm?.label}&rdquo; will be removed from the requirements.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteConfirm(null)} className={adminBtnSecondary}>Cancel</button>
          <button
            type="button"
            onClick={() => deleteConfirm && removeItem(deleteConfirm.list, deleteConfirm.id)}
            className="inline-flex min-h-10 items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}

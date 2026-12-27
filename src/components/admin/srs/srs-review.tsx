"use client";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  FileCheck2,
  Pencil,
  X,
} from "lucide-react";
import {
  adminBtnPrimary,
  adminBtnSecondary,
  adminCardClass,
  apiJson,
} from "@/lib/admin/format";
import {
  SRS_CONFIRM_TEXT,
  SRS_LISTS,
  SRS_STEPS,
  getSrsStr,
  normalizeSrsData,
  reqId,
  type SrsItemBase,
} from "@/lib/srs/schema";
import {
  calcCompletion,
  checkFeatureQuality,
  findDuplicateFeatures,
  getWarnings,
  isFilled,
  priorityCounts,
  stepProgress,
  validateAll,
} from "@/lib/srs/validation";
import type { SrsDocumentRow } from "@/types/admin";
import { useToast } from "@/components/admin/ui/toast-context";

export function SrsReview({
  doc,
  onDocUpdated,
  onEditStep,
  onSubmitted,
}: {
  doc: SrsDocumentRow;
  onDocUpdated: (updated: SrsDocumentRow) => void;
  onEditStep: (step: number, highlightErrors?: boolean) => void;
  onSubmitted: (updated: SrsDocumentRow) => void;
}) {
  const { toast } = useToast();
  const data = normalizeSrsData(doc.data);
  const [confirmed, setConfirmed] = useState(data.confirmed);
  const [submitting, setSubmitting] = useState(false);

  const errors = validateAll({ ...data, confirmed }).filter((e) => e.key !== "confirmed");
  const warnings = getWarnings(data);
  const dupes = findDuplicateFeatures(data.features);
  const quality = checkFeatureQuality(data.features);
  const counts = priorityCounts(data.features);
  const completion = calcCompletion({ ...data, confirmed });

  async function toggleConfirmed(next: boolean) {
    setConfirmed(next);
    const nextData = { ...data, confirmed: next };
    const res = await apiJson<SrsDocumentRow>(`/api/admin/srs/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", data: nextData }),
    });
    if (res.ok) onDocUpdated(res.data);
    else toast(res.error, "error");
  }

  async function handleSubmit() {
    if (!confirmed) {
      toast("Tick the customer confirmation box before submitting.", "error");
      return;
    }
    setSubmitting(true);
    const res = await apiJson<SrsDocumentRow>(`/api/admin/srs/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "submit", data: { ...data, confirmed: true } }),
    });
    setSubmitting(false);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    toast(`SRS ${res.data.doc_id ?? ""} generated successfully!`);
    onSubmitted(res.data);
  }

  const renderVal = (v: string) =>
    isFilled(v) ? (
      <span className="whitespace-pre-wrap">{v}</span>
    ) : (
      <span className="italic text-amber-700 dark:text-amber-300">To Be Confirmed</span>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy dark:text-white">Requirements review</h1>
          <p className="text-sm text-charcoal/65 dark:text-zinc-400">
            {getSrsStr(data, "projectName") || doc.title} · {completion}% complete
          </p>
        </div>
        <button type="button" onClick={() => onEditStep(doc.current_step)} className={adminBtnSecondary}>
          <ArrowLeft className="size-4" /> Back to form
        </button>
      </div>

      {/* Summary */}
      <div className={`${adminCardClass} space-y-2 p-5`}>
        <h2 className="text-base font-semibold text-navy dark:text-white">Summary</h2>
        <p className="text-sm text-charcoal/80 dark:text-zinc-300">
          <strong>{getSrsStr(data, "customerName") || "Customer: To Be Confirmed"}</strong> —{" "}
          {getSrsStr(data, "contactPerson") || "contact to be confirmed"},{" "}
          {getSrsStr(data, "email") || "email to be confirmed"}.
        </p>
        <p className="text-sm text-charcoal/75 dark:text-zinc-400">
          {data.features.length} features ({counts.High ?? 0} High, {counts.Medium ?? 0} Medium, {counts.Low ?? 0} Low,{" "}
          {counts.Unclassified ?? 0} unclassified), {data.roles.length} roles, {data.integrations.length} integrations.
        </p>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-5 text-sm text-red-900 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
          <h2 className="font-semibold">Missing required information ({errors.length})</h2>
          <ul className="mt-2 space-y-1.5 text-xs">
            {errors.map((e, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEditStep(e.step ?? 1, true)}
                  className="rounded bg-red-200/70 px-2 py-0.5 font-semibold hover:bg-red-300/70 dark:bg-red-500/25"
                >
                  Step {e.step}
                </button>
                <span>{e.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings & Duplicates */}
      {(warnings.length > 0 || dupes.length > 0) && (
        <div className="rounded-2xl border border-amber-300/70 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <h2 className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="size-4" />
            Incomplete or worth checking ({warnings.length + dupes.length})
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs">
            {dupes.map((x, i) => (
              <li key={`d-${i}`} className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEditStep(3)}
                  className="rounded bg-amber-200/80 px-2 py-0.5 font-semibold dark:bg-amber-500/25"
                >
                  Step 3
                </button>
                <span>
                  {reqId(x.a)} and {reqId(x.b)} look like duplicates ({x.score}% match).
                </span>
              </li>
            ))}
            {warnings.map((w, i) => (
              <li key={`w-${i}`} className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEditStep(w.step)}
                  className="rounded bg-amber-200/80 px-2 py-0.5 font-semibold dark:bg-amber-500/25"
                >
                  Step {w.step}
                </button>
                <span>{w.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Quality Checklist */}
      {quality.length > 0 && (
        <div className={`${adminCardClass} overflow-hidden`}>
          <div className="border-b border-mist px-5 py-3.5 dark:border-zinc-800">
            <h2 className="text-base font-semibold text-navy dark:text-white">Requirement quality checklist</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead className="bg-paper/70 text-[11px] font-semibold uppercase tracking-wider text-charcoal/60 dark:bg-zinc-950/60 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-2.5">Requirement</th>
                  <th className="px-4 py-2.5 text-center">Clear</th>
                  <th className="px-4 py-2.5 text-center">Measurable</th>
                  <th className="px-4 py-2.5 text-center">Priority</th>
                  <th className="px-4 py-2.5 text-center">Acceptance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist dark:divide-zinc-800">
                {quality.map((q) => (
                  <tr key={q.id}>
                    <td className="px-4 py-2.5 font-medium text-navy dark:text-white">
                      <span className="mr-1.5 font-mono text-[11px] text-blue dark:text-cyan">{q.id}</span>
                      {q.name}
                    </td>
                    {(["clear", "measurable", "priority", "acceptance"] as const).map((k) => (
                      <td key={k} className="px-4 py-2.5 text-center">
                        {q.checks[k] ? (
                          <Check className="mx-auto size-4 text-emerald-500" />
                        ) : (
                          <X className="mx-auto size-4 text-charcoal/30 dark:text-zinc-600" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-mist px-5 py-2.5 text-[11px] text-charcoal/55 dark:border-zinc-800 dark:text-zinc-400">
            Automated heuristic: a description needs 8+ words without vague terms; measurable outcomes include numbers or testable conditions.
          </p>
        </div>
      )}

      {/* 12-Section Accordion */}
      <div className="space-y-3">
        {SRS_STEPS.map((s, i) => {
          const n = i + 1;
          const bad = errors.some((e) => e.step === n);
          const prog = stepProgress(data, n);
          const label = bad ? "Required fields missing" : prog > 0.85 ? "Complete" : "Incomplete";
          const badgeClass = bad
            ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
            : prog > 0.85
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
              : "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300";

          return (
            <details key={s.title} open={bad || n <= 3} className={`${adminCardClass} overflow-hidden`}>
              <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3.5 text-sm font-semibold text-navy dark:text-white">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-navy/5 text-xs font-bold text-navy dark:bg-zinc-800 dark:text-cyan">
                  {n}
                </span>
                <span className="flex-1">{s.title}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badgeClass}`}>{label}</span>
              </summary>
              <div className="space-y-4 border-t border-mist px-5 py-4 text-xs dark:border-zinc-800">
                {s.list && (
                  <div className="space-y-3">
                    {(data[s.list] as SrsItemBase[]).length === 0 ? (
                      <p className="italic text-amber-700 dark:text-amber-300">To Be Confirmed</p>
                    ) : (
                      (data[s.list] as SrsItemBase[]).map((it, j) => (
                        <div key={it.id} className="rounded-xl border border-mist bg-paper/50 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
                          <p className="font-semibold text-navy dark:text-white">
                            {s.list === "features" ? `${reqId(j)} · ` : ""}
                            {it.name || "Untitled"}
                            {it.status === "suggested" && (
                              <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                                Suggested · not confirmed
                              </span>
                            )}
                          </p>
                          <dl className="mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-[160px_1fr]">
                            {SRS_LISTS[s.list!].fields
                              .filter((f) => f.k !== "name")
                              .map((f) => (
                                <div key={f.k} className="contents">
                                  <dt className="font-medium text-charcoal/60 dark:text-zinc-400">{f.label}</dt>
                                  <dd className="text-charcoal/85 dark:text-zinc-200">{renderVal(it[f.k] ?? "")}</dd>
                                </div>
                              ))}
                          </dl>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {s.groups && (
                  <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[200px_1fr]">
                    {s.groups
                      .flatMap((g) => g.fields)
                      .map((f) => (
                        <div key={f.k} className="contents">
                          <dt className="font-medium text-charcoal/60 dark:text-zinc-400">{f.label}</dt>
                          <dd className="text-charcoal/85 dark:text-zinc-200">
                            {renderVal(getSrsStr(data, f.k))}
                            {s.nfr && data.nfrSuggested[f.k] && (
                              <div className="mt-1 text-amber-700 dark:text-amber-300">
                                <span className="mr-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold dark:bg-amber-500/20">
                                  Suggested · not confirmed
                                </span>
                                {data.nfrSuggested[f.k]}
                              </div>
                            )}
                          </dd>
                        </div>
                      ))}
                  </dl>
                )}

                {s.files && (
                  <p className="text-charcoal/80 dark:text-zinc-300">
                    <strong>Reference files:</strong>{" "}
                    {data.refFiles.length > 0 ? data.refFiles.map((f) => f.name).join(", ") : "To Be Confirmed"}
                  </p>
                )}

                <button type="button" onClick={() => onEditStep(n)} className={adminBtnSecondary}>
                  <Pencil className="size-3.5" /> Edit section
                </button>
              </div>
            </details>
          );
        })}
      </div>

      {/* Submit Box */}
      <div className={`${adminCardClass} space-y-4 p-6`}>
        <h2 className="font-display text-lg font-semibold text-navy dark:text-white">Submit and generate SRS</h2>
        <label className="flex cursor-pointer items-start gap-3 text-sm text-charcoal/80 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => void toggleConfirmed(e.target.checked)}
            className="mt-0.5 size-4 rounded border-mist"
          />
          <span>{SRS_CONFIRM_TEXT}</span>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={errors.length > 0 || submitting}
            onClick={() => void handleSubmit()}
            className={adminBtnPrimary}
          >
            <FileCheck2 className="size-4" />
            {submitting ? "Generating SRS…" : "Submit and generate SRS PDF"}
          </button>
          {errors.length > 0 && (
            <span className="text-xs font-medium text-red-600 dark:text-red-400">
              Complete the required fields listed above to enable submission.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

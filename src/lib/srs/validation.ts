/* ==========================================================================
   validation.ts — required fields, completion %, duplicates & quality checks
   ========================================================================== */
import {
  SRS_STEPS,
  getSrsStr,
  reqId,
  type SrsData,
  type SrsFeatureItem,
  type SrsFieldDef,
} from "./schema";

export const isFilled = (v: unknown): boolean => typeof v === "string" && v.trim() !== "";

export function validateField(f: SrsFieldDef, value: string): string {
  const v = value.trim();
  if (f.required && !v) return `${f.label} is required.`;
  if (!v) return "";
  if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
    return "Enter a valid email address.";
  }
  if (f.type === "tel" && (!/^[+()\-.\s\d]+$/.test(v) || v.replace(/\D/g, "").length < 7)) {
    return "Enter a valid phone number.";
  }
  if (f.type === "url" && !/^(https?:\/\/)?[^\s/$.?#][^\s]*\.[^\s]{2,}$/i.test(v)) {
    return "Enter a valid web address.";
  }
  if (f.type === "number" && (!Number.isFinite(Number(v)) || Number(v) < Number(f.min || 0))) {
    return `Enter an amount of at least ${f.min || "0"}.`;
  }
  return "";
}

export type SrsValidationError = { key: string; message: string; step?: number };

export function validateStep(data: SrsData, stepNo: number): SrsValidationError[] {
  const def = SRS_STEPS[stepNo - 1];
  if (!def) return [];
  const errors: SrsValidationError[] = [];

  for (const g of def.groups ?? []) {
    for (const f of g.fields) {
      if (f.conditional && getSrsStr(data, f.conditional) !== "Yes") continue;
      const msg = validateField(f, getSrsStr(data, f.k));
      if (msg) errors.push({ key: f.k, message: msg });
    }
  }

  const startDate = getSrsStr(data, "startDate");
  const endDate = getSrsStr(data, "endDate");
  if (stepNo === 10 && startDate && endDate && endDate < startDate) {
    errors.push({ key: "endDate", message: "Completion date cannot be before the start date." });
  }

  if (stepNo === 3) {
    if (!data.features.length) {
      errors.push({ key: "features", message: "Add at least one functional requirement." });
    }
    data.features.forEach((ft, i) => {
      if (!isFilled(ft.name) || !isFilled(ft.description)) {
        errors.push({ key: ft.id, message: `Feature ${i + 1} needs a name and a description.` });
      }
    });
  }

  if (stepNo === 4) {
    data.roles.forEach((r, i) => {
      if (!isFilled(r.name)) errors.push({ key: r.id, message: `Role ${i + 1} needs a name.` });
    });
  }

  if (stepNo === 9) {
    data.integrations.forEach((x, i) => {
      if (!isFilled(x.name)) errors.push({ key: x.id, message: `Integration ${i + 1} needs a name.` });
    });
  }

  return errors;
}

export function validateAll(data: SrsData): SrsValidationError[] {
  const out: SrsValidationError[] = [];
  SRS_STEPS.forEach((_, i) => {
    for (const err of validateStep(data, i + 1)) {
      out.push({ ...err, step: i + 1 });
    }
  });
  if (!data.confirmed) {
    out.push({ step: 12, key: "confirmed", message: "Customer confirmation has not been given." });
  }
  return out;
}

export function stepProgress(data: SrsData, stepNo: number): number {
  const def = SRS_STEPS[stepNo - 1];
  if (!def) return 0;
  let total = 0;
  let done = 0;

  for (const g of def.groups ?? []) {
    for (const f of g.fields) {
      if (f.noProgress) continue;
      if (f.conditional && getSrsStr(data, f.conditional) !== "Yes") continue;
      const w = f.required ? 2 : 1;
      total += w;
      if (isFilled(getSrsStr(data, f.k)) || (stepNo === 7 && data.recommendStack && f.tech)) done += w;
    }
  }

  if (def.list) {
    const items = data[def.list];
    const w = stepNo === 3 ? 8 : 4;
    total += w;
    if (items.length > 0) {
      const keys =
        def.list === "features"
          ? ["name", "description", "userRole", "behaviour", "priority", "acceptance"]
          : def.list === "roles"
            ? ["name", "description", "permissions"]
            : ["name", "purpose", "requirements"];
      let got = 0;
      for (const it of items) {
        for (const k of keys) {
          if (isFilled(it[k])) got += 1;
        }
      }
      done += (w * got) / (items.length * keys.length);
    }
  }

  if (stepNo === 12) {
    total += 2;
    if (data.confirmed) done += 2;
  }

  return total ? done / total : 0;
}

export function calcCompletion(data: SrsData): number {
  const weights = [3, 4, 5, 2, 2, 1, 1, 1, 1, 2, 1, 1];
  let sum = 0;
  let got = 0;
  weights.forEach((w, i) => {
    sum += w;
    got += w * stepProgress(data, i + 1);
  });
  return sum ? Math.round((100 * got) / sum) : 0;
}

const STOP = new Set(
  "a an and are as at be by can for from in into is it of on or shall should that the their them they this to user users will with system able allow must".split(
    " ",
  ),
);

function tokens(s: string): Set<string> {
  return new Set(
    String(s || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w && !STOP.has(w))
      .map((w) => (w.length > 3 ? w.replace(/s$/, "") : w)),
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let n = 0;
  a.forEach((t) => {
    if (b.has(t)) n += 1;
  });
  return n / (a.size + b.size - n);
}

export function findDuplicateFeatures(features: SrsFeatureItem[]): Array<{ a: number; b: number; score: number }> {
  const prep = features.map((f) => ({ n: tokens(f.name), d: tokens(f.description) }));
  const out: Array<{ a: number; b: number; score: number }> = [];
  for (let i = 0; i < features.length; i += 1) {
    for (let j = i + 1; j < features.length; j += 1) {
      const pi = prep[i]!;
      const pj = prep[j]!;
      const name = jaccard(pi.n, pj.n);
      const desc = jaccard(pi.d, pj.d);
      if (name >= 0.65 || (pi.d.size >= 4 && desc >= 0.6)) {
        out.push({ a: i, b: j, score: Math.round(100 * Math.max(name, desc)) });
      }
    }
  }
  return out;
}

const MEASURABLE = /\d|\bwithin\b|\bat least\b|\bat most\b|\bno more than\b|\bevery\b|\beach\b|\bonly\b|\bmust not\b/i;
const VAGUE = /\b(fast|easy|user[- ]friendly|good|nice|modern|simple|quick|efficient|etc|and so on|as needed|appropriate)\b/i;

export type FeatureQualityRow = {
  index: number;
  id: string;
  name: string;
  checks: { clear: boolean; measurable: boolean; priority: boolean; acceptance: boolean };
  passed: number;
};

export function checkFeatureQuality(features: SrsFeatureItem[]): FeatureQualityRow[] {
  return features.map((f, i) => {
    const words = f.description.trim().split(/\s+/).filter(Boolean).length;
    const checks = {
      clear: words >= 8 && !VAGUE.test(f.description),
      measurable: MEASURABLE.test(`${f.behaviour} ${f.acceptance} ${f.outputs}`),
      priority: isFilled(f.priority),
      acceptance: isFilled(f.acceptance),
    };
    return {
      index: i,
      id: reqId(i),
      name: f.name,
      checks,
      passed: Object.values(checks).filter(Boolean).length,
    };
  });
}

export function priorityCounts(features: SrsFeatureItem[]): Record<string, number> {
  const counts: Record<string, number> = { High: 0, Medium: 0, Low: 0, Unclassified: 0 };
  for (const f of features) {
    const key = f.priority || "Unclassified";
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

export function getWarnings(data: SrsData): Array<{ step: number; message: string }> {
  const out: Array<{ step: number; message: string }> = [];
  const want: Array<[number, string, string]> = [
    [2, "objectives", "Project objectives"],
    [2, "audience", "Target audience"],
    [2, "problem", "Current problem"],
    [2, "scopeOut", "Out-of-scope items"],
    [5, "nfrSecurity", "Security requirements"],
    [5, "nfrPerformance", "Performance requirements"],
    [8, "dataTypes", "Types of data to be stored"],
    [10, "endDate", "Expected completion date"],
    [10, "budget", "Budget range"],
    [11, "maintenance", "Maintenance requirements"],
  ];

  for (const [step, key, label] of want) {
    if (!isFilled(getSrsStr(data, key))) {
      out.push({ step, message: `${label} not provided — will show as “To Be Confirmed”.` });
    }
  }
  if (!data.roles.length) out.push({ step: 4, message: "No user roles defined." });

  data.features.forEach((f, i) => {
    const miss = (
      [
        ["userRole", "user role"],
        ["behaviour", "expected behaviour"],
        ["priority", "priority"],
        ["acceptance", "acceptance criteria"],
      ] as Array<[string, string]>
    )
      .filter(([k]) => !isFilled(f[k]))
      .map((x) => x[1]);
    if (miss.length) {
      out.push({ step: 3, message: `${reqId(i)} ${f.name || "(unnamed)"}: missing ${miss.join(", ")}.` });
    }
  });

  const suggested =
    [...data.features, ...data.roles, ...data.integrations].filter((x) => x.status === "suggested").length +
    Object.values(data.nfrSuggested).filter(Boolean).length;
  if (suggested) {
    out.push({
      step: 3,
      message: `${suggested} suggested item(s) not yet confirmed by the customer. They will be labelled as suggestions.`,
    });
  }
  return out;
}

export function formatCurrency(amount: number | null | undefined, currency = "INR"): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return "—";
  try {
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatShortDate(iso);
}

export function getMonthBuckets(months = 6): Array<{ key: string; label: string }> {
  const now = new Date();
  const buckets: Array<{ key: string; label: string }> = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(d);
    buckets.push({ key, label });
  }
  return buckets;
}

export async function apiJson<T = unknown>(
  url: string,
  init?: RequestInit,
): Promise<{ ok: true; data: T } | { ok: false; error: string; status: number }> {
  try {
    const res = await fetch(url, init);
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; data?: T; error?: string };
    if (!res.ok || json.ok === false) {
      return { ok: false, error: json.error || `Request failed (${res.status})`, status: res.status };
    }
    return { ok: true, data: (json.data ?? json) as T };
  } catch {
    return { ok: false, error: "Network error. Please try again.", status: 0 };
  }
}

export const adminInputClass =
  "w-full rounded-xl border border-mist bg-paper/70 px-3.5 py-2.5 text-sm text-charcoal transition placeholder:text-charcoal/40 focus:border-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue/10 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-cyan dark:focus:bg-zinc-900 dark:focus:text-white dark:focus:ring-cyan/15 dark:[color-scheme:dark]";

export const adminBtnPrimary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white";

export const adminBtnSecondary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-mist bg-white px-4 py-2 text-sm font-medium text-charcoal transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800";

export const adminBtnDanger =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60";

export const adminCardClass =
  "rounded-2xl border border-mist bg-white shadow-[0_1px_3px_rgba(11,31,74,0.04)] dark:border-zinc-800 dark:bg-zinc-900";

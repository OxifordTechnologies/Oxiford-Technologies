"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { adminBtnDanger, adminBtnSecondary } from "@/lib/admin/format";

type ToastKind = "success" | "error" | "info";
type Toast = { id: number; kind: ToastKind; message: string };
type ConfirmState = {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  resolve: (ok: boolean) => void;
};

type ToastContextValue = {
  toast: (message: string, kind?: ToastKind) => void;
  confirm: (opts: { title: string; message: string; confirmLabel?: string; danger?: boolean }) => Promise<boolean>;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const toast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);

  const confirm = useCallback(
    (opts: { title: string; message: string; confirmLabel?: string; danger?: boolean }) =>
      new Promise<boolean>((resolve) => {
        setConfirmState({ ...opts, resolve });
      }),
    [],
  );

  const closeConfirm = (accepted: boolean) => {
    if (!confirmState) return;
    confirmState.resolve(accepted);
    setConfirmState(null);
  };

  return (
    <ToastContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Toast stack */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((t) => {
          const Icon = t.kind === "success" ? CheckCircle2 : t.kind === "error" ? AlertCircle : Info;
          const colors =
            t.kind === "success"
              ? "border-emerald-200 bg-white text-emerald-900 dark:border-emerald-500/30 dark:bg-zinc-900 dark:text-emerald-200"
              : t.kind === "error"
                ? "border-red-200 bg-white text-red-900 dark:border-red-500/30 dark:bg-zinc-900 dark:text-red-200"
                : "border-mist bg-white text-charcoal dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${colors}`}
            >
              <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span className="flex-1">{t.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                aria-label="Dismiss notification"
                className="opacity-60 transition hover:opacity-100"
              >
                <X className="size-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Confirmation dialog */}
      {confirmState && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-message"
        >
          <div className="absolute inset-0 bg-midnight/40 backdrop-blur-xs" onClick={() => closeConfirm(false)} aria-hidden />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-mist bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
            <h2 id="confirm-title" className="text-lg font-semibold text-slate-900 dark:text-white">
              {confirmState.title}
            </h2>
            <p id="confirm-message" className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {confirmState.message}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => closeConfirm(false)} className={adminBtnSecondary}>
                Cancel
              </button>
              <button
                type="button"
                onClick={() => closeConfirm(true)}
                className={
                  confirmState.danger
                    ? adminBtnDanger
                    : "inline-flex min-h-10 items-center justify-center rounded-xl bg-blue px-4 py-2 text-sm font-semibold text-white hover:bg-navy dark:bg-cyan dark:text-midnight"
                }
              >
                {confirmState.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

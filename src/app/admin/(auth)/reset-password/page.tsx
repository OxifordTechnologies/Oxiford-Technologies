"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.updateUser({ password });
      if (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
      router.push("/admin/login?reset=success");
    } catch {
      setError("Could not update password. Open the recovery link from your email again.");
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-white">New password</h2>
        <p className="mt-1.5 text-sm text-sky-100/70">Choose a strong password (minimum 8 characters).</p>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-300" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-password" className="flex items-center gap-1.5 text-xs font-medium text-sky-100/90">
            <Lock className="size-3.5 text-sky-200/80" aria-hidden />
            New password
          </label>
          <div className="relative mt-1.5">
            <input
              id="new-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] py-2.5 pl-4 pr-11 text-sm text-white placeholder:text-white/40 transition focus:border-cyan focus:bg-white/[0.09] focus:outline-none focus:ring-4 focus:ring-cyan/15"
              placeholder="Minimum 8 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/55 transition hover:bg-white/10 hover:text-white"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="confirm-password" className="flex items-center gap-1.5 text-xs font-medium text-sky-100/90">
            <Lock className="size-3.5 text-sky-200/80" aria-hidden />
            Confirm new password
          </label>
          <div className="relative mt-1.5">
            <input
              id="confirm-password"
              type={showConfirm ? "text" : "password"}
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="block min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] py-2.5 pl-4 pr-11 text-sm text-white placeholder:text-white/40 transition focus:border-cyan focus:bg-white/[0.09] focus:outline-none focus:ring-4 focus:ring-cyan/15"
              placeholder="Re-enter password"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? "Hide password" : "Show password"}
              aria-pressed={showConfirm}
              className="absolute right-2.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/55 transition hover:bg-white/10 hover:text-white"
            >
              {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00c6ff] via-[#0095ff] to-[#1a6dff] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,149,255,0.4)] transition hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-50"
        >
          {loading ? <><Loader2 className="size-4 animate-spin" /> Updating…</> : "Update password"}
        </button>
      </form>
    </div>
  );
}

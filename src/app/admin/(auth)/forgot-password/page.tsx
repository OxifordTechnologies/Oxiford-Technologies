"use client";
import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/api/auth/callback?next=/admin/reset-password`;
      const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (err) setError(err.message);
      else setSent(true);
    } catch {
      setError("Could not send reset email. Confirm Supabase is configured.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-white">Reset password</h2>
        <p className="mt-1.5 text-sm text-sky-100/70">We will email you a secure recovery link.</p>
      </div>

      {sent ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" />
            <span>Check your inbox for a password reset link.</span>
          </div>
          <Link
            href="/admin/login"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-sky-200/20 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-sky-100/90 transition hover:border-cyan/45 hover:bg-white/[0.09] hover:text-white"
          >
            <ArrowLeft className="size-4" aria-hidden /> Return to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-300" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label htmlFor="reset-email" className="flex items-center gap-1.5 text-xs font-medium text-sky-100/90">
              <Mail className="size-3.5 text-sky-200/80" aria-hidden />
              Account email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm text-white placeholder:text-white/40 transition focus:border-cyan focus:bg-white/[0.09] focus:outline-none focus:ring-4 focus:ring-cyan/15"
              placeholder="oxifordtechnologies@gmail.com"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00c6ff] via-[#0095ff] to-[#1a6dff] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,149,255,0.4)] transition hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-50"
          >
            {loading ? <><Loader2 className="size-4 animate-spin" /> Sending…</> : "Send reset link"}
          </button>
          <Link
            href="/admin/login"
            className="flex items-center justify-center gap-1.5 pt-1 text-xs font-medium text-sky-100/70 transition hover:text-cyan"
          >
            <ArrowLeft className="size-3.5" aria-hidden /> Back to sign in
          </Link>
        </form>
      )}
    </div>
  );
}

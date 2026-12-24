"use client";
import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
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
      <div className="mb-6 flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-cyan/15 text-cyan">
          <Mail className="size-4.5" aria-hidden />
        </span>
        <div>
          <h1 className="text-lg font-semibold text-white">Reset password</h1>
          <p className="text-xs text-softwhite/65">We will email you a secure recovery link</p>
        </div>
      </div>

      {sent ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>Check your inbox for a password reset link.</span>
          </div>
          <Link href="/admin/login" className="block text-center text-sm font-medium text-cyan hover:underline">
            Return to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label htmlFor="reset-email" className="block text-xs font-medium text-softwhite/80">
              Account email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 block w-full rounded-xl border border-white/15 bg-midnight/70 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-cyan focus:outline-none focus:ring-4 focus:ring-cyan/15"
              placeholder="oxifordtechnologies@gmail.com"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan px-4 py-2.5 text-sm font-semibold text-midnight transition hover:bg-white disabled:opacity-50"
          >
            {loading ? <><Loader2 className="size-4 animate-spin" /> Sending…</> : "Send reset link"}
          </button>
          <Link href="/admin/login" className="block text-center text-xs text-softwhite/70 hover:text-cyan">
            ← Back to sign in
          </Link>
        </form>
      )}
    </div>
  );
}

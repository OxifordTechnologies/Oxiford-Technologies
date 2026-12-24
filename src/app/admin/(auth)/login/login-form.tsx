"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Globe, Loader2, Lock, LogIn, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({
  nextPath,
  initialError,
  resetSuccess,
  configured,
}: {
  nextPath: string;
  initialError?: string;
  resetSuccess?: boolean;
  configured: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError === "unauthorized"
      ? "Your account does not have active staff or admin access."
      : initialError === "not_configured"
        ? "Supabase environment variables are not configured yet. Add them to .env.local or Vercel Settings."
        : initialError === "auth_callback"
          ? "The authentication link is invalid or has expired."
          : null,
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) return;
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authErr) {
        setError(authErr.message);
        setLoading(false);
        return;
      }
      const target = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(target);
      router.refresh();
    } catch {
      setError("Could not reach the authentication server. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-white">Sign in</h2>
        <p className="mt-1.5 text-sm text-sky-100/70">Access the Oxiford Technologies admin dashboard.</p>
      </div>

      {resetSuccess && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-100">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" />
          <span>Your password has been updated. Sign in with your new password.</span>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-300" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="flex items-center gap-1.5 text-xs font-medium text-sky-100/90">
            <Mail className="size-3.5 text-sky-200/80" aria-hidden />
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={!configured || loading}
            className="mt-1.5 block min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm text-white placeholder:text-white/40 transition focus:border-cyan focus:bg-white/[0.09] focus:outline-none focus:ring-4 focus:ring-cyan/15 disabled:opacity-50"
            placeholder="Enter your email"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="flex items-center gap-1.5 text-xs font-medium text-sky-100/90">
              <Lock className="size-3.5 text-sky-200/80" aria-hidden />
              Password
            </label>
            <Link href="/admin/forgot-password" className="text-xs font-medium text-[#38bdf8] transition hover:text-cyan hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={!configured || loading}
              className="block min-h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] py-2.5 pl-4 pr-11 text-sm text-white placeholder:text-white/40 transition focus:border-cyan focus:bg-white/[0.09] focus:outline-none focus:ring-4 focus:ring-cyan/15 disabled:opacity-50"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/55 transition hover:bg-white/10 hover:text-white"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={!configured || loading}
          className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00c6ff] via-[#0095ff] to-[#1a6dff] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,149,255,0.4)] transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Signing in…
            </>
          ) : (
            <>
              <LogIn className="size-4" aria-hidden /> Sign in to dashboard
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3 text-xs text-sky-100/45">
        <span aria-hidden className="h-px flex-1 bg-white/10" />
        <span>or</span>
        <span aria-hidden className="h-px flex-1 bg-white/10" />
      </div>

      {/* Outlined Back to Public Website Button */}
      <Link
        href="/"
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-sky-200/20 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-sky-100/90 transition hover:border-cyan/45 hover:bg-white/[0.09] hover:text-white"
      >
        <Globe className="size-4 text-sky-200/80" aria-hidden />
        Back to public website
      </Link>
    </div>
  );
}

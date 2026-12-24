"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Lock } from "lucide-react";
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
      <div className="mb-6 flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-cyan/15 text-cyan">
          <Lock className="size-4.5" aria-hidden />
        </span>
        <div>
          <h1 className="text-lg font-semibold text-white">Sign in</h1>
          <p className="text-xs text-softwhite/65">Authorized personnel only</p>
        </div>
      </div>

      {resetSuccess && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>Your password has been updated. Sign in with your new password.</span>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-xs font-medium text-softwhite/80">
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
            className="mt-1.5 block w-full rounded-xl border border-white/15 bg-midnight/70 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-cyan focus:outline-none focus:ring-4 focus:ring-cyan/15 disabled:opacity-50"
            placeholder="admin@oxifordtechnologies.in"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-xs font-medium text-softwhite/80">
              Password
            </label>
            <Link href="/admin/forgot-password" className="text-xs text-cyan hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={!configured || loading}
            className="mt-1.5 block w-full rounded-xl border border-white/15 bg-midnight/70 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-cyan focus:outline-none focus:ring-4 focus:ring-cyan/15 disabled:opacity-50"
            placeholder="••••••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={!configured || loading}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan px-4 py-2.5 text-sm font-semibold text-midnight transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? <><Loader2 className="size-4 animate-spin" /> Signing in…</> : "Sign in to dashboard"}
        </button>
      </form>
    </div>
  );
}

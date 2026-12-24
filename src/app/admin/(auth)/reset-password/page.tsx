"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, KeyRound, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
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
      <div className="mb-6 flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-xl bg-cyan/15 text-cyan">
          <KeyRound className="size-4.5" aria-hidden />
        </span>
        <div>
          <h1 className="text-lg font-semibold text-white">Choose a new password</h1>
          <p className="text-xs text-softwhite/65">Minimum 8 characters</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-password" className="block text-xs font-medium text-softwhite/80">
            New password
          </label>
          <input
            id="new-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 block w-full rounded-xl border border-white/15 bg-midnight/70 px-4 py-2.5 text-sm text-white focus:border-cyan focus:outline-none focus:ring-4 focus:ring-cyan/15"
          />
        </div>
        <div>
          <label htmlFor="confirm-password" className="block text-xs font-medium text-softwhite/80">
            Confirm new password
          </label>
          <input
            id="confirm-password"
            type="password"
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="mt-1.5 block w-full rounded-xl border border-white/15 bg-midnight/70 px-4 py-2.5 text-sm text-white focus:border-cyan focus:outline-none focus:ring-4 focus:ring-cyan/15"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan px-4 py-2.5 text-sm font-semibold text-midnight transition hover:bg-white disabled:opacity-50"
        >
          {loading ? <><Loader2 className="size-4 animate-spin" /> Updating…</> : "Update password"}
        </button>
      </form>
    </div>
  );
}

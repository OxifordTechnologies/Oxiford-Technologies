import "server-only";
import { cache } from "react";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { ThemePreference } from "@/types/admin";

export type AdminContext = {
  userId: string;
  email: string;
  fullName: string | null;
  role: "admin" | "staff";
  themePreference: ThemePreference;
};

/**
 * Verifies the user via Supabase Auth getUser() (server-verified, never unverified cookies)
 * and checks active role in public.profiles. RLS enforces the same rules in Postgres.
 * Memoized with React.cache() so layout + page share a single auth lookup per request.
 */
const resolveDashboardUser = cache(async (): Promise<
  | { status: "not_configured" }
  | { status: "unauthenticated" }
  | { status: "unauthorized" }
  | { status: "ok"; user: AdminContext; supabase: SupabaseClient }
> => {
  if (!isSupabaseConfigured()) return { status: "not_configured" };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { status: "unauthenticated" };

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active, full_name, email, theme_preference")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[auth] profiles lookup failed:", profileError.message);
  }

  if (!profile || !profile.is_active || (profile.role !== "admin" && profile.role !== "staff")) {
    return { status: "unauthorized" };
  }

  return {
    status: "ok",
    supabase,
    user: {
      userId: user.id,
      email: profile.email ?? user.email ?? "",
      fullName: profile.full_name,
      role: profile.role,
      themePreference: (profile.theme_preference as ThemePreference) ?? "system",
    },
  };
});

/** Use in dashboard Server Components that need both the verified user and the memoized Supabase client. */
export async function requireDashboardSession(): Promise<{ user: AdminContext; supabase: SupabaseClient }> {
  const res = await resolveDashboardUser();
  if (res.status === "not_configured") redirect("/admin/login?error=not_configured");
  if (res.status === "unauthenticated") redirect("/admin/login");
  if (res.status === "unauthorized") redirect("/admin/login?error=unauthorized");
  return { user: res.user, supabase: res.supabase };
}

/** Use at the top of dashboard Server Components allowing both admin and staff roles. */
export async function requireDashboardUser(): Promise<AdminContext> {
  return (await requireDashboardSession()).user;
}

/** Use at the top of admin-only Server Components. */
export async function requireAdmin(): Promise<AdminContext> {
  const user = await requireDashboardUser();
  if (user.role !== "admin") redirect("/admin?error=forbidden");
  return user;
}

/** Use at the top of every /api/admin/* Route Handler. */
export async function authorizeApi(
  minRole: "staff" | "admin" = "staff",
): Promise<
  | { ok: true; user: AdminContext; supabase: SupabaseClient }
  | { ok: false; response: NextResponse }
> {
  const res = await resolveDashboardUser();
  if (res.status === "not_configured") {
    return { ok: false, response: NextResponse.json({ ok: false, error: "Supabase is not configured." }, { status: 503 }) };
  }
  if (res.status === "unauthenticated") {
    return { ok: false, response: NextResponse.json({ ok: false, error: "Authentication required." }, { status: 401 }) };
  }
  if (res.status === "unauthorized") {
    return { ok: false, response: NextResponse.json({ ok: false, error: "Access denied." }, { status: 403 }) };
  }
  if (minRole === "admin" && res.user.role !== "admin") {
    return { ok: false, response: NextResponse.json({ ok: false, error: "Administrator privileges required." }, { status: 403 }) };
  }
  return { ok: true, user: res.user, supabase: res.supabase };
}

import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AdminContext = { userId: string; email: string; fullName: string | null };

/**
 * Call at the top of every admin page, Server Action and admin Route Handler.
 * Uses getUser() (verified with Supabase Auth), not getSession() (unverified cookie),
 * then checks the role in public.profiles. RLS enforces the same rule in the database.
 */
export async function requireAdmin(): Promise<AdminContext> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active, full_name, email")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin" || !profile.is_active) redirect("/admin/login?error=unauthorized");
  return { userId: user.id, email: profile.email ?? user.email ?? "", fullName: profile.full_name };
}

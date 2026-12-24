import { isSupabaseConfigured } from "@/lib/supabase/public";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; reset?: string }>;
}) {
  const params = await searchParams;
  return (
    <LoginForm
      nextPath={params.next ?? "/admin"}
      initialError={params.error}
      resetSuccess={params.reset === "success"}
      configured={isSupabaseConfigured()}
    />
  );
}

import "server-only";
import { createClient } from "@supabase/supabase-js";

/** True when the public Supabase keys are present. Without them the site serves local sample content. */
export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

/**
 * Cookie-less anon client for PUBLIC content. It never reads cookies, so pages that use it can be
 * statically generated and revalidated. RLS still limits it to published rows only.
 */
export function createPublicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

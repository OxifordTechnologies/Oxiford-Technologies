import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerEnv } from "@/lib/env";

let cachedClient: SupabaseClient | null = null;
let cachedKey = "";

/**
 * Service-role client. BYPASSES RLS. Server-only (enforced by the "server-only" import).
 * Use it only after validating input, e.g. inserting a contact enquiry, and never for
 * admin actions: those must run through the session client so RLS still applies.
 */
export function createServiceClient() {
  const env = getServerEnv();
  const key = `${env.NEXT_PUBLIC_SUPABASE_URL}:${env.SUPABASE_SERVICE_ROLE_KEY}`;
  if (cachedClient && cachedKey === key) return cachedClient;
  cachedClient = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  cachedKey = key;
  return cachedClient;
}

/** True when the server-only keys needed for writing enquiries are present. */
export function isServiceConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      (process.env.IP_HASH_SALT?.length ?? 0) >= 16,
  );
}

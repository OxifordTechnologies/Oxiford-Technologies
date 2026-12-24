import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { NotificationType } from "@/types/admin";

export async function logAuditEvent(
  supabase: SupabaseClient,
  actorId: string | null,
  action: string,
  entityType: string,
  entityId?: string | null,
  metadata: Record<string, unknown> = {},
) {
  const { error } = await supabase.from("admin_audit_logs").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId ?? null,
    metadata,
  });
  if (error) console.error("[audit] failed to log event:", action, error.message);
}

export async function createNotification(
  supabase: SupabaseClient,
  input: {
    recipient_id?: string | null;
    type: NotificationType;
    title: string;
    message: string;
    link?: string | null;
    dedupe_key?: string | null;
    metadata?: Record<string, unknown>;
  },
) {
  const payload = {
    recipient_id: input.recipient_id ?? null,
    type: input.type,
    title: input.title.slice(0, 160),
    message: input.message.slice(0, 600),
    link: input.link ?? null,
    dedupe_key: input.dedupe_key ?? null,
    metadata: input.metadata ?? {},
  };
  const query = input.dedupe_key
    ? supabase.from("notifications").upsert(payload, { onConflict: "dedupe_key", ignoreDuplicates: true })
    : supabase.from("notifications").insert(payload);

  const { error } = await query;
  if (error) console.error("[notifications] insert failed:", error.message);
}

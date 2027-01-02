import { requireDashboardSession } from "@/lib/auth/require-admin";
import { ChatbotClient } from "@/components/admin/chatbot-client";
import { normalizeBuddyConfig } from "@/lib/chat/buddy-config";
import { DEFAULT_KNOWLEDGE_ENTRIES } from "@/lib/chat/knowledge-base";
import type { ChatbotKnowledgeRow, ChatbotUnansweredRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminChatbotPage() {
  const { user, supabase } = await requireDashboardSession();

  const [kbRes, unansweredRes, buddyRes] = await Promise.all([
    supabase
      .from("chatbot_knowledge")
      .select("*")
      .order("priority", { ascending: false })
      .order("updated_at", { ascending: false })
      .limit(500),
    supabase
      .from("chatbot_unanswered_questions")
      .select("*")
      .order("hit_count", { ascending: false })
      .order("last_asked_at", { ascending: false })
      .limit(200),
    supabase.from("site_settings").select("value").eq("key", "chatbot_buddy").maybeSingle(),
  ]);

  const migrationMissing = Boolean(
    kbRes.error &&
      (kbRes.error.code === "42P01" ||
        kbRes.error.code === "PGRST205" ||
        /does not exist|schema cache/i.test(kbRes.error.message ?? "")),
  );

  return (
    <ChatbotClient
      isAdmin={user.role === "admin"}
      migrationMissing={migrationMissing}
      builtInCount={DEFAULT_KNOWLEDGE_ENTRIES.length}
      initialKnowledge={(kbRes.data ?? []) as ChatbotKnowledgeRow[]}
      initialUnanswered={(unansweredRes.data ?? []) as ChatbotUnansweredRow[]}
      initialBuddyConfig={normalizeBuddyConfig(buddyRes.data?.value)}
    />
  );
}

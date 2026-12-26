import { requireDashboardSession } from "@/lib/auth/require-admin";
import { getAnalyticsSummary } from "@/lib/admin/analytics";
import { AnalyticsClient } from "@/components/admin/analytics-client";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const { supabase } = await requireDashboardSession();
  const initialData = await getAnalyticsSummary(supabase, "30d");
  return <AnalyticsClient initialData={initialData} />;
}

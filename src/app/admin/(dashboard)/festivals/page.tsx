import { requireDashboardSession } from "@/lib/auth/require-admin";
import { normalizeFestivalThemeConfig } from "@/lib/festivals/themes";
import { FestivalsClient } from "@/components/admin/festivals-client";

export const dynamic = "force-dynamic";

export default async function AdminFestivalsPage() {
  const { user, supabase } = await requireDashboardSession();

  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "festival_theme")
    .maybeSingle();

  const initialConfig = normalizeFestivalThemeConfig(data?.value);

  return <FestivalsClient isAdmin={user.role === "admin"} initialConfig={initialConfig} />;
}

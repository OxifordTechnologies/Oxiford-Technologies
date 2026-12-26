import { requireDashboardSession } from "@/lib/auth/require-admin";
import { MediaClient } from "@/components/admin/media-client";
import type { MediaAssetRow } from "@/types/admin";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const { user, supabase } = await requireDashboardSession();
  const { data } = await supabase
    .from("media_assets")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const initialItems: MediaAssetRow[] = (data ?? []).map((row) => {
    if (row.bucket === "site-media" && !row.is_private) {
      const { data: pub } = supabase.storage.from("site-media").getPublicUrl(row.path);
      return { ...(row as MediaAssetRow), public_url: pub.publicUrl };
    }
    return { ...(row as MediaAssetRow), public_url: null };
  });

  return <MediaClient isAdmin={user.role === "admin"} initialItems={initialItems} />;
}

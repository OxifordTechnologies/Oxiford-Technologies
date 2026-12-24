import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  return NextResponse.json({ ok: true });
}

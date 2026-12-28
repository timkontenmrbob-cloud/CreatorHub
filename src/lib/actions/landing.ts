"use server";

import { updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { LANDING_TAG } from "@/lib/landing-data";

/** Dipanggil setelah admin menyimpan, supaya landing langsung memakai isi terbaru. */
export async function refreshLanding(): Promise<void> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  const { data: admin } = await supabase.rpc("is_admin", { check_user_id: data.user.id });
  if (admin) updateTag(LANDING_TAG);
}

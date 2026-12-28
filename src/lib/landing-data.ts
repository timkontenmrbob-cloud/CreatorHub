import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types/database";
import { DEFAULT_CONTENT, mergeContent, type SiteContent } from "./content";
import { mapRewardRow, sortRewards } from "./supabase/rewards";
import { getSupabaseEnv } from "./supabase/config";
import { OFFICIAL_REWARDS, type Reward } from "./types/reward";

export const LANDING_TAG = "landing";

/** Isi landing dan hadiah dari database. Disimpan sebentar, dan langsung diperbarui saat admin menyimpan. */
export async function getLandingData(): Promise<{ content: SiteContent; rewards: Reward[] }> {
  "use cache";
  cacheTag(LANDING_TAG);
  cacheLife("minutes");

  const { url, publishableKey, isConfigured } = getSupabaseEnv();
  if (!isConfigured) return { content: DEFAULT_CONTENT, rewards: OFFICIAL_REWARDS };

  const supabase = createClient<Database>(url, publishableKey, { auth: { persistSession: false } });
  const [isi, hadiah] = await Promise.all([
    supabase.from("site_content").select("content").eq("id", "landing").maybeSingle(),
    supabase.from("rewards").select("*").eq("availability", true),
  ]);

  return {
    content: mergeContent(isi.data?.content),
    rewards: hadiah.error ? OFFICIAL_REWARDS : sortRewards((hadiah.data ?? []).map(mapRewardRow)),
  };
}

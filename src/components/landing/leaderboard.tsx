"use client";

import { useEffect, useState } from "react";
import {
  fetchLeaderboardCreators,
  fetchLeaderboardVideos,
  getRollingThreeMonthsPeriod,
} from "@/lib/supabase/leaderboard";
import type { LeaderboardCreator, LeaderboardVideo } from "@/lib/types/leaderboard";
import { CreatorList } from "@/components/leaderboard/creator-list";
import { VideoGallery } from "@/components/leaderboard/video-gallery";

export function LandingLeaderboard() {
  const [tab, setTab] = useState<"kreator" | "video">("kreator");
  const [creators, setCreators] = useState<LeaderboardCreator[] | null>(null);
  const [videos, setVideos] = useState<LeaderboardVideo[] | null>(null);

  useEffect(() => {
    let batal = false;
    const periode = getRollingThreeMonthsPeriod();
    fetchLeaderboardCreators(periode, 5)
      .then((d) => !batal && setCreators(d))
      .catch(() => !batal && setCreators([]));
    fetchLeaderboardVideos(periode, 10)
      .then((d) => !batal && setVideos(d))
      .catch(() => !batal && setVideos([]));
    return () => {
      batal = true;
    };
  }, []);

  const isi = tab === "kreator" ? creators : videos;

  return (
    <section id="peringkat">
      <div className="w sec">
        <div className="kepala">
          <h2>Kreator &amp; Konten Terpopuler</h2>
          <p className="sub">
            {tab === "kreator" ? "Kreator terbaik 3 bulan terakhir." : "Video dengan views tertinggi. Cocok jadi inspirasi."}
          </p>
        </div>
        <div className="tab" role="group" aria-label="Jenis peringkat">
          <button type="button" aria-pressed={tab === "kreator"} onClick={() => setTab("kreator")}>
            Top 5 Kreator
          </button>
          <button type="button" aria-pressed={tab === "video"} onClick={() => setTab("video")}>
            Top Trending Videos
          </button>
        </div>
        {isi === null ? (
          <div className="sk h-80 w-full max-w-[812px] mx-auto" />
        ) : isi.length === 0 ? (
          <div className="kartu w-full max-w-[812px] mx-auto text-center !py-12 text-lg font-semibold">
            Belum ada konten yang masuk leaderboard periode ini.
          </div>
        ) : tab === "kreator" ? (
          <div className="kartu w-full max-w-[812px] mx-auto !py-2.5">
            <CreatorList creators={creators ?? []} />
          </div>
        ) : (
          <VideoGallery videos={videos ?? []} />
        )}
      </div>
    </section>
  );
}

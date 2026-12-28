"use client";

import { useEffect, useState } from "react";
import { fetchLeaderboardCreators, fetchLeaderboardVideos, getRollingThreeMonthsPeriod } from "@/lib/supabase/leaderboard";
import type { LeaderboardCreator, LeaderboardVideo } from "@/lib/types/leaderboard";
import { StatCard } from "@/components/dashboard/stat-card";
import { CreatorList } from "@/components/leaderboard/creator-list";
import { VideoGallery } from "@/components/leaderboard/video-gallery";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { Tabs } from "@/components/ui/tabs";
import { formatPoints, formatViews } from "@/lib/utils";

export default function AdminLeaderboardPage() {
  const [tab, setTab] = useState<"creators" | "videos">("creators");
  const [creators, setCreators] = useState<LeaderboardCreator[]>([]);
  const [videos, setVideos] = useState<LeaderboardVideo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const periode = getRollingThreeMonthsPeriod();
    Promise.all([fetchLeaderboardCreators(periode, 20), fetchLeaderboardVideos(periode, 25)])
      .then(([c, v]) => {
        if (!active) return;
        setCreators(c);
        setVideos(v);
      })
      .catch((err) => console.error("Error loading admin leaderboard:", err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const jumlah = (k: "totalPoints" | "totalViews" | "approvedVideos") => creators.reduce((n, c) => n + c[k], 0);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <PageTitle action={<span className="text-sm font-semibold text-text-secondary">3 bulan terakhir</span>}>Peringkat</PageTitle>
      {loading ? (
        <>
          <div className="sk h-32" />
          <div className="sk h-96" />
        </>
      ) : (
        <>
          <section aria-label="Ringkasan" className="grid grid-cols-4 gap-2 sm:gap-3.5">
            <StatCard label="Kreator" value={creators.length} icon="person" tone="biru" />
            <StatCard label="Video" value={jumlah("approvedVideos")} icon="clapper_board" tone="merah" />
            <StatCard label="Views" value={formatViews(jumlah("totalViews"))} icon="eyes" tone="hijau" />
            <StatCard label="Poin" value={formatPoints(jumlah("totalPoints"))} icon="coin" tone="emas" />
          </section>
          <Tabs
            label="Jenis peringkat"
            value={tab}
            onChange={setTab}
            items={[
              { value: "creators", label: "Kreator" },
              { value: "videos", label: "Video trending" },
            ]}
          />
          {tab === "videos" ? (
            <VideoGallery videos={videos} isAdmin onThumbnailChange={(id, url) => setVideos((l) => l.map((v) => (v.id === id ? { ...v, thumbnailUrl: url ?? undefined } : v)))} />
          ) : creators.length === 0 ? (
            <EmptyState icon="trophy" title="Belum ada kreator di peringkat" />
          ) : (
            <Card className="px-4 sm:px-6 py-1.5">
              <CreatorList creators={creators} />
            </Card>
          )}
        </>
      )}
    </div>
  );
}

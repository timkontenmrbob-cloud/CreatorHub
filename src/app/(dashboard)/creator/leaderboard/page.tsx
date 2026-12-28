"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import {
  fetchLeaderboardCreators,
  fetchLeaderboardVideos,
  fetchUserLeaderboardRank,
  getRollingThreeMonthsPeriod,
} from "@/lib/supabase/leaderboard";
import { LeaderboardCreator, LeaderboardVideo, UserRankInfo } from "@/lib/types/leaderboard";
import { CreatorList } from "@/components/leaderboard/creator-list";
import { VideoGallery } from "@/components/leaderboard/video-gallery";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { I3 } from "@/components/ui/i3";
import { PageTitle } from "@/components/ui/page-title";
import { Tabs } from "@/components/ui/tabs";

export default function CreatorLeaderboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const userUid = user?.uid;
  const [activeTab, setActiveTab] = useState<"creators" | "videos">("creators");
  const [creators, setCreators] = useState<LeaderboardCreator[]>([]);
  const [videos, setVideos] = useState<LeaderboardVideo[]>([]);
  const [userRank, setUserRank] = useState<UserRankInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const currentPeriod = getRollingThreeMonthsPeriod();

    Promise.all([
      fetchLeaderboardCreators(currentPeriod, 5),
      fetchLeaderboardVideos(currentPeriod, 10),
      userUid ? fetchUserLeaderboardRank(userUid, currentPeriod) : Promise.resolve(null),
    ])
      .then(([creatorsData, videosData, rankData]) => {
        if (!active) return;
        setCreators(creatorsData);
        setVideos(videosData);
        setUserRank(rankData);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error loading creator leaderboard:", err);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userUid]);

  return (
    <div className="stag flex flex-col gap-4 lg:gap-5">
      <PageTitle>Peringkat</PageTitle>

      {userRank && (
        <section className="rounded-[22px] bg-hero p-5 sm:p-7 flex items-center gap-4">
          <I3 name="trophy" size={64} />
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl leading-tight font-extrabold">Kamu di peringkat {userRank.rank}</h2>
            <p className="text-text-secondary">dari {userRank.totalCreators} kreator, 3 bulan terakhir</p>
          </div>
        </section>
      )}

      <Tabs
        label="Jenis peringkat"
        value={activeTab}
        onChange={setActiveTab}
        items={[
          { value: "creators", label: "Kreator" },
          { value: "videos", label: "Video trending" },
        ]}
      />

      {loading ? (
        <div className="sk h-96" />
      ) : activeTab === "videos" ? (
        <VideoGallery videos={videos} />
      ) : creators.length === 0 ? (
        <EmptyState icon="trophy" title="Belum ada kreator di peringkat" actionLabel="Kirim video" onAction={() => router.push("/creator/submit")} />
      ) : (
        <Card className="px-4 sm:px-6 py-1.5">
          <CreatorList creators={creators} currentId={userUid} />
        </Card>
      )}
    </div>
  );
}

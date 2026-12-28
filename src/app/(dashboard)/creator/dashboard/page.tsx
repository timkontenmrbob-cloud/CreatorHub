"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { fetchWalletSummary } from "@/lib/supabase/wallet";
import { fetchCreatorSubmissions, fetchCreatorSubmissionStats } from "@/lib/supabase/submissions";
import { fetchCreatorRedemptions, fetchRewardsCatalog } from "@/lib/supabase/rewards";
import { WalletSummary, getDaysUntilExpiration } from "@/lib/types/wallet";
import { Submission } from "@/lib/types/submission";
import { REDEMPTION_STATUS_LABELS, Redemption, Reward } from "@/lib/types/reward";
import { STATUS_VIDEO } from "@/lib/submission-status";
import { StatCard } from "@/components/dashboard/stat-card";
import { RewardPath } from "@/components/dashboard/reward-path";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { I3 } from "@/components/ui/i3";
import { PageTitle } from "@/components/ui/page-title";
import { formatDayMonthWIB, formatPoints, formatShortDateWIB, formatViews } from "@/lib/utils";

export default function CreatorDashboardPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [loaded, setLoaded] = useState(false);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [recentRedemptions, setRecentRedemptions] = useState<Redemption[]>([]);
  const [stats, setStats] = useState<{
    totalSubmissions: number;
    pendingSubmissions: number;
    approvedSubmissions: number;
    rejectedSubmissions: number;
    totalClaimedViews: number;
    totalEstimatedPendingPoints: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const userId = user?.uid;
    if (!userId) return;

    Promise.all([
      fetchWalletSummary(userId),
      fetchCreatorSubmissionStats(userId),
      fetchCreatorSubmissions(userId),
      fetchCreatorRedemptions(userId),
      fetchRewardsCatalog(),
    ])
      .then(([walletData, statsData, subsData, redemptionsData, catalog]) => {
        if (!active) return;
        setWallet(walletData);
        setStats(statsData);
        setSubmissions(subsData);
        setRecentRedemptions(redemptionsData);
        setRewards(catalog.filter((r) => r.isAvailable));
        setLoaded(true);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error loading dashboard data:", err);
        setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const availablePoin = wallet ? wallet.availablePoints : (user?.totalAvailablePoin || 0);
  const pendingPoin = wallet
    ? wallet.pendingPoints
    : stats
    ? stats.totalEstimatedPendingPoints
    : (user?.pendingPoin || 0);
  const verifiedViews =
    submissions
      .filter((s) => s.status === "approved")
      .reduce((acc, s) => acc + (s.verifiedViews || 0), 0) ||
    (user?.totalVerifiedViews || 0);

  const submissionCount = stats ? stats.totalSubmissions : (user?.submissionCount || 0);
  const expiringSoonPoin = wallet?.expiringSoonPoints || 0;
  const nearestExpDate = wallet?.nearestExpirationDate;
  const daysUntilExp = nearestExpDate ? getDaysUntilExpiration(nearestExpDate) : null;

  const revisionRequiredSub = submissions.find((s) => s.status === "requires_revision");
  const latestRedemption =
    recentRedemptions.find((r) => ["pending", "processing", "ready"].includes(r.status)) ?? null;

  if (!loaded) {
    return (
      <div className="flex flex-col gap-4">
        <div className="sk h-11 w-52" />
        <div className="sk h-64" />
        <div className="sk h-32" />
        <div className="sk h-72" />
      </div>
    );
  }

  const hampirHangus = expiringSoonPoin > 0 && nearestExpDate;

  return (
    <div className="stag flex flex-col gap-4 lg:gap-5">
      <PageTitle>Halo, {(user?.displayName || "Kreator").split(" ")[0]}</PageTitle>

      <RewardPath points={availablePoin} rewards={rewards} />

      {revisionRequiredSub && (
        <Card className="p-4 flex items-center gap-3.5">
          <I3 name="page_facing_up" size={40} />
          <b className="flex-1 min-w-0">Admin minta bukti tambahan</b>
          <Link href="/creator/my-contents">
            <Button variant="secondary">Kirim bukti</Button>
          </Link>
        </Card>
      )}

      {latestRedemption && (
        <Card className="p-4 flex items-center gap-3.5">
          <I3 name="package" size={40} />
          <span className="flex-1 min-w-0">
            <b className="block truncate">{latestRedemption.rewardNameSnapshot}</b>
            <span className="text-sm text-text-secondary">{REDEMPTION_STATUS_LABELS[latestRedemption.status]}</span>
          </span>
          <Link href="/creator/my-rewards">
            <Button variant="secondary">Lihat</Button>
          </Link>
        </Card>
      )}

      <section aria-label="Ringkasan" className="grid grid-cols-4 gap-2 sm:gap-3.5">
        <StatCard label="Poin" value={formatPoints(availablePoin)} icon="coin" tone="emas" />
        <StatCard label="Dicek admin" value={formatPoints(pendingPoin)} icon="hourglass_not_done" tone="biru" />
        <StatCard label="Views" value={formatViews(verifiedViews)} icon="eyes" tone="hijau" />
        <StatCard label="Video" value={submissionCount} icon="clapper_board" tone="merah" />
      </section>

      <div className={`grid gap-4 ${hampirHangus ? "lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : ""}`}>
        {submissions.length === 0 ? (
          <EmptyState
            icon="clapper_board"
            title="Belum ada video"
            actionLabel="Kirim video pertama"
            onAction={() => router.push("/creator/submit")}
          />
        ) : (
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Videoku</h2>
              <Link href="/creator/my-contents" className="min-h-11 flex items-center font-bold text-brand-ink">
                Lihat semua
              </Link>
            </div>
            {submissions.slice(0, 3).map((sub) => (
              <a
                key={sub.id}
                href={sub.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 py-3.5 border-t border-border-subtle first-of-type:border-0"
              >
                <span className="grid place-items-center w-13 h-13 rounded-[15px] bg-card-elevated shrink-0">
                  <I3 name="clapper_board" size={30} />
                </span>
                <span className="flex-1 min-w-0">
                  <b className="block truncate">
                    {sub.platform === "tiktok" ? "TikTok" : "Reels"}, {formatDayMonthWIB(sub.postingDate)}
                  </b>
                  <span className="text-sm text-text-secondary">{formatPoints(sub.claimedViews)} views</span>
                </span>
                {sub.status === "approved" ? (
                  <Badge variant="success">+{formatPoints(sub.approvedPoints || 0)} poin</Badge>
                ) : (
                  <Badge variant={STATUS_VIDEO[sub.status].variant}>{STATUS_VIDEO[sub.status].label}</Badge>
                )}
              </a>
            ))}
          </Card>
        )}

        {hampirHangus && (
          <Card className="p-5 flex flex-col items-center justify-center text-center gap-3">
            <I3 name="hourglass_not_done" size={72} />
            <h2 className="text-[22px] leading-tight font-bold">
              {formatPoints(expiringSoonPoin)} poin hangus {daysUntilExp !== null && daysUntilExp <= 1 ? "hari ini" : formatShortDateWIB(nearestExpDate)}
            </h2>
            <Link href="/creator/reward-shop" className="w-full">
              <Button variant="secondary" className="w-full">Tukar sekarang</Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}

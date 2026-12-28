"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { fetchWalletSummary } from "@/lib/supabase/wallet";
import {
  fetchCreatorSubmissions,
  fetchCreatorSubmissionStats,
} from "@/lib/supabase/submissions";
import { WalletSummary, getDaysUntilExpiration } from "@/lib/types/wallet";
import { Submission } from "@/lib/types/submission";
import { OFFICIAL_REWARDS, Redemption } from "@/lib/types/reward";
import { fetchCreatorRedemptions } from "@/lib/supabase/rewards";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Coins,
  Hourglass,
  Eye,
  Film,
  PlusCircle,
  Sparkles,
  Clock,
  Gift,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  XCircle,
} from "lucide-react";
import { formatPoints, formatViews, formatDate } from "@/lib/utils";

export default function CreatorDashboardPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [now] = useState(() => Date.now());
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
    ])
      .then(([walletData, statsData, subsData, redemptionsData]) => {
        if (!active) return;
        setWallet(walletData);
        setStats(statsData);
        setSubmissions(subsData);
        setRecentRedemptions(redemptionsData);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error loading dashboard data:", err);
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

  // Most recent approved submission for notification
  const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
  const recentApprovedSub = submissions.find(
    (s) =>
      s.status === "approved" &&
      !!s.reviewedAt &&
      now - new Date(s.reviewedAt).getTime() < SEVEN_DAYS
  );
  const revisionRequiredSub = submissions.find((s) => s.status === "requires_revision");
  const latestRedemption =
    recentRedemptions.find((r) => ["pending", "processing", "ready"].includes(r.status)) ?? null;

  // Dynamic next target reward from official 13 catalog items
  const sortedRewards = [...OFFICIAL_REWARDS].sort((a, b) => a.requiredPoin - b.requiredPoin);
  const nextReward =
    sortedRewards.find((r) => r.requiredPoin > availablePoin) ||
    sortedRewards[sortedRewards.length - 1];
  const progressPercent = nextReward
    ? Math.min(100, Math.round((availablePoin / nextReward.requiredPoin) * 100))
    : 100;
  const pointsRemaining = Math.max(0, nextReward.requiredPoin - availablePoin);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-[20px] bg-card-surface border border-border-subtle">
        <div className="relative z-10 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            Halo, {user?.displayName || "Creator"}
          </h1>
        </div>

        <div className="relative z-10 shrink-0">
          <Link href="/creator/submit">
            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto shadow-lg shadow-brand-blue/30 gap-2"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Submit Video</span>
            </Button>
          </Link>
        </div>

      </div>

      {/* Verification Success Notification Banner */}
      {recentApprovedSub && (
        <div className="p-4 sm:p-5 rounded-[20px] bg-status-success/10 border border-status-success/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-status-success/20 text-status-success shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-text-primary">
                  Video disetujui
                </span>
                <Badge variant="success" size="sm">
                  +{formatPoints(recentApprovedSub.approvedPoints || 0)} Poin
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link href="/creator/my-points">
              <Button variant="primary" size="sm" className="text-xs shadow-md shadow-brand-blue/20">
                Lihat Poin
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Revision Required Alert Banner */}
      {revisionRequiredSub && (
        <div className="p-4 sm:p-5 rounded-[20px] bg-status-warning/10 border border-status-warning/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-status-warning/20 text-status-warning shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-text-primary block">
                Perlu bukti tambahan
              </span>
              <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
                Admin minta screenshot tambahan untuk salah satu videomu.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link href="/creator/my-contents">
              <Button variant="secondary" size="sm" className="text-xs">
                Upload Bukti
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Recent Redemption Notification Banner */}
      {latestRedemption && (
        <div className="p-4 sm:p-5 rounded-[20px] bg-brand-blue/10 border border-brand-blue/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-blue/20 text-brand-blue shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-text-primary">
                  Status Hadiah: {latestRedemption.rewardNameSnapshot}
                </span>
                <Badge
                  variant={
                    latestRedemption.status === "completed"
                      ? "success"
                      : latestRedemption.status === "rejected"
                      ? "error"
                      : "warning"
                  }
                  size="sm"
                >
                  {latestRedemption.status === "pending"
                    ? "Menunggu Diproses"
                    : latestRedemption.status === "processing"
                    ? "Sedang Diproses"
                    : latestRedemption.status === "ready"
                    ? "Siap Digunakan"
                    : latestRedemption.status === "completed"
                    ? "Selesai"
                    : "Ditolak"}
                </Badge>
              </div>
              <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
                {latestRedemption.status === "completed"
                  ? "Hadiahmu telah selesai diproses oleh tim Mr.BOB."
                  : latestRedemption.status === "rejected"
                  ? "Klaim reward dibatalkan dan poin telah dikembalikan ke dompetmu."
                  : "Sedang diproses tim Mr.BOB."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link href="/creator/my-rewards">
              <Button variant="secondary" size="sm" className="text-xs">
                Lihat Detail
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Expiration Notification Banner (if points are expiring within 30 days) */}
      {expiringSoonPoin > 0 && (
        <div
          className={`p-4 sm:p-5 rounded-[20px] border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg ${
            daysUntilExp !== null && daysUntilExp <= 7
              ? "bg-status-error/10 border-status-error/30"
              : "bg-status-warning/10 border-status-warning/30"
          }`}
        >
          <div className="flex items-start sm:items-center gap-3">
            <div
              className={`p-2.5 rounded-xl shrink-0 ${
                daysUntilExp !== null && daysUntilExp <= 7
                  ? "bg-status-error/20 text-status-error"
                  : "bg-status-warning/20 text-status-warning"
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-text-primary">
                  Poin akan kedaluwarsa
                </span>
                <Badge
                  variant={daysUntilExp !== null && daysUntilExp <= 7 ? "error" : "warning"}
                  size="sm"
                >
                  {daysUntilExp !== null && daysUntilExp <= 1
                    ? "Hari Terakhir!"
                    : daysUntilExp !== null
                    ? `${daysUntilExp} Hari Lagi`
                    : "Segera Kadaluarsa"}
                </Badge>
              </div>
              <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
                <strong>{formatPoints(expiringSoonPoin)} Poin</strong> akan hangus. Pakai sebelum kedaluwarsa.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link href="/creator/reward-shop">
              <Button
                variant={daysUntilExp !== null && daysUntilExp <= 7 ? "danger" : "primary"}
                size="sm"
                className="text-xs"
              >
                Tukar Hadiah Sekarang
              </Button>
            </Link>
            <Link href="/creator/my-points">
              <Button variant="ghost" size="sm" className="text-xs text-text-secondary hover:text-text-primary">
                Rincian Lot
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Poin Tersedia"
          value={formatPoints(availablePoin)}
          unit="Poin"
          icon={Coins}
          accentColor="blue"
        />

        <StatCard
          title="Poin Pending"
          value={formatPoints(pendingPoin)}
          unit="Poin"
          subtitle="Menunggu dicek admin"
          icon={Hourglass}
          accentColor="yellow"
        />

        <StatCard
          title="Views Disetujui"
          value={formatViews(verifiedViews)}
          unit="Views"
          icon={Eye}
          accentColor="green"
        />

        <StatCard
          title="Video Dikirim"
          value={submissionCount}
          unit="Video"
          icon={Film}
          accentColor="red"
        />
      </div>

      {/* Next reward target */}
      <Card className="p-5 bg-card-surface border-border-subtle">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="min-w-0">
            <p className="text-xs text-text-secondary">Target berikutnya</p>
            <p className="text-sm font-bold text-text-primary truncate">{nextReward.name}</p>
          </div>
          <Link href="/creator/reward-shop" className="shrink-0">
            <Button variant="outline" size="sm" className="text-xs">
              Lihat Hadiah
            </Button>
          </Link>
        </div>
        <div className="w-full h-2 rounded-full bg-bg-secondary overflow-hidden">
          <div
            className="h-full bg-brand-blue rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <p className="text-xs text-text-secondary mt-2">
          {pointsRemaining > 0
            ? `${formatPoints(availablePoin)} / ${formatPoints(nextReward.requiredPoin)} Poin · kurang ${formatPoints(pointsRemaining)}`
            : "Poinmu cukup untuk hadiah ini."}
        </p>
      </Card>

      {/* Recent Submissions Section with Empty State */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-text-primary">
              Video Terakhir
            </h3>
          </div>
          <Link href="/creator/my-contents">
            <Button variant="ghost" size="sm" className="text-xs text-brand-blue">
              Lihat Semua
            </Button>
          </Link>
        </div>

        {submissions.length === 0 ? (
          <EmptyState
            icon={Film}
            title="Belum ada video"
            description="Submit video pertamamu untuk mulai dapat poin."
            actionLabel="Submit Video"
            onAction={() => {
              router.push("/creator/submit");
            }}
          />
        ) : (
          <div className="space-y-3">
            {submissions.slice(0, 3).map((sub) => (
              <Card
                key={sub.id}
                className="p-4 sm:p-5 bg-card-surface border-border-subtle rounded-2xl hover:border-border-subtle/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={sub.platform === "tiktok" ? "brand" : "warning"}
                      size="sm"
                      className="capitalize font-semibold text-[11px]"
                    >
                      {sub.platform === "tiktok" ? "TikTok" : "Instagram Reels"}
                    </Badge>

                    {sub.status === "approved" && (
                      <Badge variant="success" size="sm" className="gap-1 text-[11px]">
                        <CheckCircle2 className="w-3 h-3" /> Disetujui
                      </Badge>
                    )}
                    {sub.status === "under_review" && (
                      <Badge variant="warning" size="sm" className="gap-1 text-[11px]">
                        <Clock className="w-3 h-3" /> Sedang Direview
                      </Badge>
                    )}
                    {sub.status === "requires_revision" && (
                      <Badge variant="warning" size="sm" className="gap-1 text-[11px]">
                        <AlertTriangle className="w-3 h-3" /> Perlu Bukti
                      </Badge>
                    )}
                    {sub.status === "rejected" && (
                      <Badge variant="error" size="sm" className="gap-1 text-[11px]">
                        <XCircle className="w-3 h-3" /> Ditolak
                      </Badge>
                    )}
                    {sub.status === "submitted" && (
                      <Badge variant="brand" size="sm" className="gap-1 text-[11px]">
                        <Clock className="w-3 h-3" /> Menunggu Review
                      </Badge>
                    )}

                    <span className="text-[11px] text-text-secondary hidden sm:inline">
                      • Diajukan {formatDate(sub.submittedAt)}
                    </span>
                  </div>

                  <a
                    href={sub.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm font-bold text-text-primary hover:text-brand-blue flex items-center gap-1.5 truncate group"
                  >
                    <span className="truncate">{sub.videoUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70 group-hover:opacity-100" />
                  </a>

                  <p className="text-[11px] text-text-secondary">
                    Tanggal Posting: {formatDate(sub.postingDate)}
                  </p>
                </div>

                <div className="flex items-center gap-5 shrink-0 border-t sm:border-t-0 sm:border-l border-border-subtle pt-2 sm:pt-0 sm:pl-5">
                  <div>
                    <span className="text-[10px] text-text-secondary block">Views</span>
                    <span className="text-xs sm:text-sm font-bold text-text-primary font-mono flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-text-secondary" />
                      {formatViews(sub.claimedViews)}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-text-secondary block">
                      {sub.status === "approved" ? "Poin" : "Estimasi Poin"}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-brand-blue font-mono flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      {sub.status === "approved" && typeof sub.approvedPoints === "number"
                        ? formatPoints(sub.approvedPoints)
                        : formatPoints(sub.estimatedPoints ?? 0)}{" "}
                      Poin
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

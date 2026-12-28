"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { fetchWalletSummary, fetchPointLots, fetchPointTransactions } from "@/lib/supabase/wallet";
import { WalletSummary, PointLot, PointTransaction, getDaysUntilExpiration } from "@/lib/types/wallet";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { I3 } from "@/components/ui/i3";
import { PageTitle } from "@/components/ui/page-title";
import { formatPoints, formatShortDateWIB } from "@/lib/utils";

const IKON_RIWAYAT: Record<string, string> = {
  earned: "coin",
  bonus: "coin",
  redeemed: "wrapped_gift",
  expired: "hourglass_not_done",
};

function getReadableLotSource(lot: PointLot): {
  label: string;
  url?: string | null;
} {
  if (lot.sourceType === "views") {
    if (lot.sourcePlatform === "instagram") {
      return { label: "Konten Instagram", url: lot.sourceUrl };
    }
    if (lot.sourcePlatform === "tiktok") {
      return { label: "Konten TikTok", url: lot.sourceUrl };
    }
    return { label: "Konten Video", url: lot.sourceUrl };
  }
  if (lot.sourceType === "bonus") {
    return { label: "Bonus dari Admin" };
  }
  if (lot.sourceType === "adjustment") {
    return { label: "Penyesuaian Poin" };
  }
  return { label: "Poin Masuk" };
}

export default function MyPointsPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [lots, setLots] = useState<PointLot[]>([]);
  const [transactions, setTransactions] = useState<PointTransaction[]>([]);

  useEffect(() => {
    let active = true;
    const userId = user?.uid;
    if (!userId) {
      return;
    }

    Promise.all([
      fetchWalletSummary(userId),
      fetchPointLots(userId),
      fetchPointTransactions(userId, 50),
    ])
      .then(([walletData, lotsData, txData]) => {
        if (!active) return;
        setWallet(walletData);
        setLots(lotsData);
        setTransactions(txData);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error loading points data:", err);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const availablePoints = wallet?.availablePoints || 0;
  const pendingPoints = wallet?.pendingPoints || 0;
  const redeemedPoints = wallet?.redeemedPoints || 0;
  const expiredPoints = wallet?.expiredPoints || 0;

  // Yang paling cepat hangus di atas, karena itu yang dipakai duluan saat menukar.
  const activeLots = lots
    .filter((l) => l.remainingPoints > 0 && getDaysUntilExpiration(l.expiresAt) > 0)
    .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime());

  const hasAnyData = lots.length > 0 || transactions.length > 0 || availablePoints > 0;

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="sk h-11 w-40" />
        <div className="sk h-32" />
        <div className="sk h-80" />
      </div>
    );
  }

  return (
    <div className="stag flex flex-col gap-4 lg:gap-5">
      <PageTitle
        action={
          <Link href="/creator/reward-shop">
            <Button>Tukar hadiah</Button>
          </Link>
        }
      >
        Poinku
      </PageTitle>

      <section aria-label="Ringkasan" className="grid grid-cols-4 gap-2 sm:gap-3.5">
        <StatCard label="Tersedia" value={formatPoints(availablePoints)} icon="coin" tone="emas" />
        <StatCard label="Dicek admin" value={formatPoints(pendingPoints)} icon="hourglass_not_done" tone="biru" />
        <StatCard label="Ditukar" value={formatPoints(redeemedPoints)} icon="wrapped_gift" tone="hijau" />
        <StatCard label="Hangus" value={formatPoints(expiredPoints)} icon="crescent_moon" tone="merah" />
      </section>

      {!hasAnyData ? (
        <EmptyState
          icon="coin"
          title="Belum ada poin"
          description="Poin masuk setelah videomu disetujui."
          actionLabel="Kirim video"
          onAction={() => router.push("/creator/submit")}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 items-start">
          <Card className="p-5">
            <h2 className="text-lg font-bold mb-1">Masa berlaku</h2>
            {activeLots.length === 0 && <p className="py-6 text-center text-text-secondary">Tidak ada poin aktif</p>}
            {activeLots.map((lot) => {
              const sisa = getDaysUntilExpiration(lot.expiresAt);
              return (
                <div key={lot.id} className="flex items-center gap-3 py-3.5 border-t border-border-subtle first-of-type:border-0">
                  <span className="flex-1 min-w-0">
                    <b className="block">{formatPoints(lot.remainingPoints)} poin</b>
                    <span className="text-sm text-text-secondary">{getReadableLotSource(lot).label}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-semibold">{formatShortDateWIB(lot.expiresAt)}</span>
                    <Badge variant={sisa <= 7 ? "error" : sisa <= 30 ? "warning" : "neutral"}>{sisa} hari lagi</Badge>
                  </span>
                </div>
              );
            })}
          </Card>

          <Card className="p-5">
            <h2 className="text-lg font-bold mb-1">Riwayat</h2>
            {transactions.length === 0 && <p className="py-6 text-center text-text-secondary">Belum ada riwayat</p>}
            {transactions.map((tx) => {
              const masuk =
                tx.transactionType === "earned" ||
                tx.transactionType === "bonus" ||
                (tx.transactionType === "adjustment" && tx.amount > 0);
              return (
                <div key={tx.id} className="flex items-center gap-3 py-3.5 border-t border-border-subtle first-of-type:border-0">
                  <I3 name={IKON_RIWAYAT[tx.transactionType] ?? "coin"} size={34} />
                  <span className="flex-1 min-w-0">
                    <b className="block text-sm leading-snug">{tx.description.replace(/^Penukaran Reward: /, "Tukar ")}</b>
                    <span className="text-sm text-text-secondary">{formatShortDateWIB(tx.createdAt)}</span>
                  </span>
                  <b className={`tabular-nums whitespace-nowrap ${masuk ? "text-status-success" : "text-text-secondary"}`}>
                    {masuk ? "+" : "−"}
                    {formatPoints(Math.abs(tx.amount))}
                  </b>
                </div>
              );
            })}
          </Card>
        </div>
      )}
    </div>
  );
}

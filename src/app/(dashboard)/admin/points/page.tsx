"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { I3 } from "@/components/ui/i3";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { Pilih } from "@/components/ui/pilih";
import { fetchAdminTransactionLedger, fetchAdminWalletMetrics, triggerExpireOverdueLots } from "@/lib/supabase/wallet";
import type { PointTransactionType } from "@/lib/types/wallet";
import { formatPoints, formatShortDateWIB } from "@/lib/utils";

const JENIS: Record<PointTransactionType, { label: string; ikon: string; masuk: boolean }> = {
  earned: { label: "Dari video", ikon: "clapper_board", masuk: true },
  bonus: { label: "Ditambah admin", ikon: "coin", masuk: true },
  adjustment: { label: "Disesuaikan", ikon: "coin", masuk: true },
  reversed: { label: "Dikurangi admin", ikon: "coin", masuk: false },
  redeemed: { label: "Ditukar hadiah", ikon: "wrapped_gift", masuk: false },
  expired: { label: "Hangus", ikon: "hourglass_not_done", masuk: false },
};

type Saringan = "semua" | PointTransactionType;

export default function AdminPointsPage() {
  const [data, setData] = useState<{
    angka: Awaited<ReturnType<typeof fetchAdminWalletMetrics>>;
    riwayat: Awaited<ReturnType<typeof fetchAdminTransactionLedger>>;
  } | null>(null);
  const [saringan, setSaringan] = useState<Saringan>("semua");
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState<{ type: "success" | "error"; isi: string } | null>(null);

  const muat = useCallback(
    () =>
      Promise.all([fetchAdminWalletMetrics(), fetchAdminTransactionLedger(100)])
        .then(([angka, riwayat]) => setData({ angka, riwayat }))
        .catch(() => setPesan({ type: "error", isi: "Data poin belum bisa dibuka. Coba lagi." })),
    []
  );

  useEffect(() => {
    void muat();
  }, [muat]);

  const hanguskan = async () => {
    setSibuk(true);
    setPesan(null);
    try {
      const h = await triggerExpireOverdueLots();
      setPesan({ type: "success", isi: h.totalPointsExpired ? `${formatPoints(h.totalPointsExpired)} poin lewat 6 bulan sudah dihanguskan.` : "Tidak ada poin yang lewat 6 bulan." });
      await muat();
    } catch {
      setPesan({ type: "error", isi: "Belum berhasil. Coba lagi." });
    } finally {
      setSibuk(false);
    }
  };

  if (!data) {
    return (
      <div className="flex flex-col gap-4">
        <PageTitle>Poin</PageTitle>
        {pesan ? <Notice type={pesan.type}>{pesan.isi}</Notice> : <div className="sk h-96" />}
      </div>
    );
  }

  const riwayat = data.riwayat.filter((t) => saringan === "semua" || t.transactionType === saringan);

  return (
    <div className="stag flex flex-col gap-4 lg:gap-5">
      <PageTitle
        action={
          <Link href="/admin/creators">
            <Button>Ubah poin kreator</Button>
          </Link>
        }
      >
        Poin
      </PageTitle>
      {pesan && (
        <Notice type={pesan.type} onClose={() => setPesan(null)}>
          {pesan.isi}
        </Notice>
      )}
      <section aria-label="Ringkasan" className="grid grid-cols-4 gap-2 sm:gap-3.5">
        <StatCard label="Aktif" value={formatPoints(data.angka.totalInCirculation)} icon="coin" tone="emas" />
        <StatCard label="Diberikan" value={formatPoints(data.angka.totalIssued)} icon="clapper_board" tone="merah" />
        <StatCard label="Ditukar" value={formatPoints(data.angka.totalRedeemed)} icon="wrapped_gift" tone="hijau" />
        <StatCard label="Hangus" value={formatPoints(data.angka.totalExpired)} icon="hourglass_not_done" tone="biru" />
      </section>

      <Card className="overflow-visible p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 mb-2">
          <h2 className="text-lg font-bold">Riwayat</h2>
          <Pilih<Saringan>
            value={saringan}
            onChange={setSaringan}
            className="w-48"
            options={[{ value: "semua", label: "Semua" }, ...Object.entries(JENIS).map(([k, v]) => ({ value: k as Saringan, label: v.label }))]}
          />
        </div>
        {riwayat.length === 0 && <p className="py-10 text-center text-text-secondary">Belum ada</p>}
        {riwayat.map((t) => {
          const j = JENIS[t.transactionType] ?? JENIS.adjustment;
          return (
            <div key={t.id} className="flex items-center gap-3.5 py-3.5 border-t border-border-subtle">
              <I3 name={j.ikon} size={34} />
              <span className="flex-1 min-w-0">
                <b className="block truncate">{t.userFullName || "Kreator"}</b>
                <span className="block text-sm text-text-secondary">{t.description.replace(/^Penukaran Reward: /, "Tukar ")}</span>
              </span>
              <span className="text-right">
                <b className={`block tabular-nums ${j.masuk ? "text-status-success" : "text-text-secondary"}`}>
                  {j.masuk ? "+" : "−"}
                  {formatPoints(t.amount)}
                </b>
                <span className="text-sm text-text-secondary">{formatShortDateWIB(t.createdAt)}</span>
              </span>
            </div>
          );
        })}
      </Card>

      <Button variant="outline" className="self-start" onClick={hanguskan} isLoading={sibuk}>
        Hanguskan poin lewat 6 bulan
      </Button>
    </div>
  );
}

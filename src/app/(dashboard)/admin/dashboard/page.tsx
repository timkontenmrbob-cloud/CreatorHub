"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/context/auth-context";
import { fetchAdminRedemptions } from "@/lib/supabase/rewards";
import { fetchAdminSubmissions } from "@/lib/supabase/submissions";
import { fetchAdminWalletMetrics, fetchCreatorsWithBalances } from "@/lib/supabase/wallet";
import type { Redemption } from "@/lib/types/reward";
import type { AdminSubmissionItem } from "@/lib/types/submission";
import { StatCard } from "@/components/dashboard/stat-card";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { I3 } from "@/components/ui/i3";
import { PageTitle } from "@/components/ui/page-title";
import { formatPoints, formatShortDateWIB } from "@/lib/utils";

const MENUNGGU = ["submitted", "under_review"];

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<{
    antre: AdminSubmissionItem[];
    hadiah: Redemption[];
    kreator: number;
    poin: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAdminSubmissions(), fetchAdminRedemptions("pending"), fetchCreatorsWithBalances(), fetchAdminWalletMetrics()])
      .then(([video, hadiah, kreator, poin]) => {
        if (!active) return;
        setData({
          antre: video.filter((v) => MENUNGGU.includes(v.status)),
          hadiah,
          kreator: kreator.length,
          poin: poin.totalInCirculation,
        });
      })
      .catch((err) => console.error("Error loading admin summary:", err));
    return () => {
      active = false;
    };
  }, []);

  if (!data) {
    return (
      <div className="flex flex-col gap-4">
        <div className="sk h-11 w-52" />
        <div className="sk h-32" />
        <div className="sk h-80" />
      </div>
    );
  }

  return (
    <div className="stag flex flex-col gap-4 lg:gap-5">
      <PageTitle>Halo, {(user?.displayName || "Admin").split(" ")[0]}</PageTitle>

      <section aria-label="Ringkasan" className="grid grid-cols-4 gap-2 sm:gap-3.5">
        <StatCard label="Perlu dicek" value={data.antre.length} icon="clapper_board" tone="merah" />
        <StatCard label="Minta hadiah" value={data.hadiah.length} icon="package" tone="biru" />
        <StatCard label="Kreator" value={formatPoints(data.kreator)} icon="person" tone="hijau" />
        <StatCard label="Poin aktif" value={formatPoints(data.poin)} icon="coin" tone="emas" />
      </section>

      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Video menunggu</h2>
            <Link href="/admin/verifications">
              <Button variant={data.antre.length ? "primary" : "secondary"}>Cek video</Button>
            </Link>
          </div>
          {data.antre.length === 0 && <Kosong ikon="check_mark_button" teks="Semua video sudah dicek" />}
          {data.antre.slice(0, 5).map((v) => (
            <div key={v.id} className="flex items-center gap-3.5 py-3.5 border-t border-border-subtle first-of-type:mt-2">
              <Avatar name={v.creatorName} src={v.creatorAvatar || undefined} />
              <span className="flex-1 min-w-0">
                <b className="block truncate">{v.creatorName}</b>
                <span className="text-sm text-text-secondary">{v.platform === "tiktok" ? "TikTok" : "Reels"}</span>
              </span>
              <span className="text-right">
                <b className="block">{formatPoints(v.claimedViews)} views</b>
                <span className="text-sm text-text-secondary">{formatShortDateWIB(v.submittedAt)}</span>
              </span>
            </div>
          ))}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Permintaan hadiah</h2>
            <Link href="/admin/redemptions">
              <Button variant="secondary">Proses</Button>
            </Link>
          </div>
          {data.hadiah.length === 0 && <Kosong ikon="package" teks="Tidak ada yang menunggu" />}
          {data.hadiah.slice(0, 5).map((h) => (
            <div key={h.id} className="flex items-center gap-3.5 py-3.5 border-t border-border-subtle first-of-type:mt-2">
              <Avatar name={h.creatorName} src={h.creatorAvatar || undefined} />
              <span className="flex-1 min-w-0">
                <b className="block truncate">{h.rewardNameSnapshot}</b>
                <span className="text-sm text-text-secondary">{h.creatorName}</span>
              </span>
              <span className="text-sm text-text-secondary">{formatShortDateWIB(h.requestedAt)}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

function Kosong({ ikon, teks }: { ikon: string; teks: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center font-semibold">
      <I3 name={ikon} size={56} />
      {teks}
    </div>
  );
}

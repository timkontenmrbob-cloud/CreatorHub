"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, TrendingDown, TrendingUp } from "lucide-react";
import { Batang } from "@/components/admin/analytics/batang";
import { Costs } from "@/components/admin/analytics/costs";
import { Finalize } from "@/components/admin/analytics/finalize";
import { Formats } from "@/components/admin/analytics/formats";
import { CreatorList } from "@/components/leaderboard/creator-list";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { Pilih } from "@/components/ui/pilih";
import { Tabs } from "@/components/ui/tabs";
import { downloadQuarterlyPdf } from "@/lib/pdf/download";
import { getLatestCompletedQuarter } from "@/lib/supabase/analytics";
import type { MonthlyBreakdownItem, QoQMetric, QuarterlyAnalyticsData, QuarterName } from "@/lib/types/analytics";
import { formatPoints } from "@/lib/utils";

type Ukuran = "verifiedViews" | "submittedVideos" | "participatingCreators" | "pointsIssued";

const UKURAN: { value: Ukuran; label: string }[] = [
  { value: "verifiedViews", label: "Views" },
  { value: "submittedVideos", label: "Video" },
  { value: "participatingCreators", label: "Kreator" },
  { value: "pointsIssued", label: "Poin" },
];

export default function AdminAnalyticsPage() {
  const [{ year, quarter }, setPeriode] = useState(() => {
    const q = getLatestCompletedQuarter();
    return { year: q.year, quarter: q.quarter as QuarterName };
  });
  const [data, setData] = useState<QuarterlyAnalyticsData | null>(null);
  const [gagal, setGagal] = useState<string | null>(null);
  const [ukuran, setUkuran] = useState<Ukuran>("verifiedViews");
  const [unduh, setUnduh] = useState(false);

  const ambil = useCallback(async () => {
    const res = await fetch(`/api/admin/analytics?year=${year}&quarter=${quarter}`);
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.data) throw new Error("Analitik belum bisa dibuka. Coba lagi.");
    return json.data as QuarterlyAnalyticsData;
  }, [year, quarter]);

  useEffect(() => {
    let active = true;
    ambil()
      .then((d) => active && setData(d))
      .catch((e: Error) => active && setGagal(e.message));
    return () => {
      active = false;
    };
  }, [ambil]);

  const segarkan = async () => setData(await ambil());

  const pindahPeriode = (p: Partial<{ year: number; quarter: QuarterName }>) => {
    setData(null);
    setGagal(null);
    setPeriode((lama) => ({ ...lama, ...p }));
  };

  const unduhPdf = async () => {
    setUnduh(true);
    setGagal(null);
    try {
      await downloadQuarterlyPdf(year, quarter);
    } catch {
      setGagal("Laporannya belum bisa diunduh. Coba lagi.");
    } finally {
      setUnduh(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <PageTitle
        action={
          <Button onClick={unduhPdf} isLoading={unduh} disabled={!data}>
            {!unduh && <Download className="w-4.5 h-4.5" />}
            Unduh PDF
          </Button>
        }
      >
        Analitik
      </PageTitle>

      <div className="flex items-center gap-2.5">
        <Pilih<number>
          className="w-28 shrink-0"
          value={year}
          onChange={(y) => pindahPeriode({ year: y })}
          options={[2026, 2025].map((y) => ({ value: y, label: String(y) }))}
        />
        <Tabs<QuarterName>
          label="Kuartal"
          value={quarter}
          onChange={(q) => pindahPeriode({ quarter: q })}
          items={(["Q1", "Q2", "Q3", "Q4"] as const).map((q) => ({ value: q, label: q }))}
        />
      </div>

      {gagal && <Notice type="error">{gagal}</Notice>}
      {!data ? (
        !gagal && (
          <>
            <div className="sk h-40" />
            <div className="sk h-72" />
          </>
        )
      ) : (
        <>
          <section aria-label="Angka utama" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            <Angka label="Views" nilai={data.kpis.totalVerifiedViews} beda={data.qoq.verifiedViews} />
            <Angka label="Video dikirim" nilai={data.kpis.totalSubmissions} beda={data.qoq.submissions} />
            <Angka label="Kreator ikut" nilai={data.kpis.participatingCreators} beda={data.qoq.creators} />
            <Angka label="Poin diberikan" nilai={data.kpis.totalPointsIssued} beda={data.qoq.pointsIssued} />
          </section>

          <Finalize period={data.period} snapshot={data.activeSnapshot} onChange={segarkan} />

          <div className="grid gap-4 lg:gap-5 lg:grid-cols-2 items-start">
            <Card className="p-4 sm:p-6 flex flex-col gap-5">
              <h2 className="text-lg font-bold">Per bulan</h2>
              <Tabs label="Yang dilihat" value={ukuran} onChange={setUkuran} items={UKURAN} />
              <Batang isi={data.monthlyBreakdown.map((m: MonthlyBreakdownItem) => ({ label: m.monthName, nilai: m[ukuran], teks: formatPoints(m[ukuran]) }))} />
            </Card>

            <Card className="p-4 sm:p-6 flex flex-col gap-5">
              <h2 className="text-lg font-bold">Hasil cek video</h2>
              <Batang
                isi={[
                  ["Disetujui", data.kpis.approvedCount],
                  ["Ditolak", data.kpis.rejectedCount],
                  ["Menunggu", data.kpis.pendingCount],
                ].map(([label, n]) => ({ label: String(label), nilai: Number(n), teks: formatPoints(Number(n)) }))}
              />
            </Card>

            <Card className="p-4 sm:p-6 flex flex-col gap-5">
              <h2 className="text-lg font-bold">Platform</h2>
              <Batang isi={data.platformComparison.map((p) => ({ label: p.platform, nilai: p.totalVerifiedViews, teks: `${formatPoints(p.totalVerifiedViews)} views` }))} />
            </Card>

            <Formats jenis={data.contentFormats} videos={data.topVideos} onChange={segarkan} />

            <Card className="p-4 sm:p-6">
              <h2 className="text-lg font-bold mb-1">Kreator teratas</h2>
              {data.topCreators.length === 0 ? <p className="py-6 text-center text-text-secondary">Belum ada</p> : <CreatorList creators={data.topCreators} />}
            </Card>

            <Costs biaya={data.rewardCosts} year={year} quarter={quarter} onChange={segarkan} />
          </div>
        </>
      )}
    </div>
  );
}

function Angka({ label, nilai, beda }: { label: string; nilai: number; beda: QoQMetric<number> }) {
  const naik = beda.difference >= 0;
  const Panah = naik ? TrendingUp : TrendingDown;
  return (
    <Card className="p-4 sm:p-5 min-w-0">
      <b className="block text-[26px] sm:text-[32px] leading-tight font-extrabold tabular-nums">{formatPoints(nilai)}</b>
      <span className="block text-sm text-text-secondary">{label}</span>
      {beda.percentageChange !== null && (
        <span className={`mt-1.5 flex items-center gap-1 text-sm font-bold ${naik ? "text-status-success" : "text-status-error"}`}>
          <Panah className="w-4 h-4" />
          {Math.abs(beda.percentageChange)}% dari kuartal lalu
        </span>
      )}
    </Card>
  );
}

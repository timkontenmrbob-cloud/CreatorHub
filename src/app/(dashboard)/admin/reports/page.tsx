"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { I3 } from "@/components/ui/i3";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { Tabs } from "@/components/ui/tabs";
import { downloadQuarterlyPdf } from "@/lib/pdf/download";
import type { QuarterName } from "@/lib/types/analytics";

const KUARTAL: { key: QuarterName; bulan: string }[] = [
  { key: "Q1", bulan: "Januari sampai Maret" },
  { key: "Q2", bulan: "April sampai Juni" },
  { key: "Q3", bulan: "Juli sampai September" },
  { key: "Q4", bulan: "Oktober sampai Desember" },
];

export default function AdminReportsPage() {
  const [tahun, setTahun] = useState<"2025" | "2026">("2026");
  const [unduh, setUnduh] = useState<QuarterName | null>(null);
  const [gagal, setGagal] = useState(false);

  const ambil = async (q: QuarterName) => {
    setUnduh(q);
    setGagal(false);
    try {
      await downloadQuarterlyPdf(Number(tahun), q);
    } catch {
      setGagal(true);
    } finally {
      setUnduh(null);
    }
  };

  return (
    <div className="max-w-3xl flex flex-col gap-4 lg:gap-5">
      <PageTitle
        action={
          <Tabs
            label="Tahun"
            value={tahun}
            onChange={setTahun}
            items={[
              { value: "2025", label: "2025" },
              { value: "2026", label: "2026" },
            ]}
          />
        }
      >
        Laporan
      </PageTitle>
      {gagal && (
        <Notice type="error" onClose={() => setGagal(false)}>
          Laporannya belum bisa diunduh. Coba lagi.
        </Notice>
      )}
      <Card className="px-4 sm:px-6 py-1.5">
        {KUARTAL.map((k) => (
          <div key={k.key} className="flex items-center gap-3.5 py-4 border-t border-border-subtle first:border-0">
            <I3 name="notebook" size={40} />
            <span className="flex-1 min-w-0">
              <b className="block">
                {k.key} {tahun}
              </b>
              <span className="text-sm text-text-secondary">{k.bulan}</span>
            </span>
            <Button variant="secondary" onClick={() => ambil(k.key)} isLoading={unduh === k.key} disabled={!!unduh}>
              {unduh !== k.key && <Download className="w-4.5 h-4.5" />}
              PDF
            </Button>
          </div>
        ))}
      </Card>
    </div>
  );
}

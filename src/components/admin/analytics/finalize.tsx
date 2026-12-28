"use client";

import { useState } from "react";
import { AreaTeks } from "@/components/ui/area-teks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { I3 } from "@/components/ui/i3";
import { Notice } from "@/components/ui/notice";
import type { QuarterlySnapshot, QuarterPeriod } from "@/lib/types/analytics";
import { formatShortDateWIB } from "@/lib/utils";
import { kirimAnalitik } from "./kirim";

/** Mengunci angka laporan satu kuartal. Mengunci ulang butuh alasan dan versi lamanya tetap disimpan. */
export function Finalize({ period, snapshot, onChange }: { period: QuarterPeriod; snapshot?: QuarterlySnapshot | null; onChange: () => Promise<void> }) {
  const [buka, setBuka] = useState(false);
  const [alasan, setAlasan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);

  const kunci = async () => {
    if (snapshot && !alasan.trim()) return setGagal("Tulis alasannya dulu.");
    setSibuk(true);
    setGagal(null);
    try {
      await kirimAnalitik({ action: "finalize_snapshot", year: period.year, quarter: period.quarter, revisionReason: snapshot ? alasan.trim() : undefined });
      await onChange();
      setBuka(false);
      setAlasan("");
    } catch (e) {
      setGagal((e as Error).message);
    } finally {
      setSibuk(false);
    }
  };

  return (
    <Card className="p-4 sm:px-6 flex items-center gap-4">
      <I3 name={snapshot ? "shield" : "hourglass_not_done"} size={40} />
      <span className="flex-1 min-w-0">
        <b className="block">{snapshot ? `Angka dikunci, versi ${snapshot.version}` : "Angka belum dikunci"}</b>
        <span className="text-sm text-text-secondary">{snapshot ? formatShortDateWIB(snapshot.cutoffAt) : "Masih bisa berubah"}</span>
      </span>
      <Button variant="outline" onClick={() => setBuka(true)}>
        {snapshot ? "Kunci ulang" : "Kunci"}
      </Button>
      <Dialog isOpen={buka} onClose={() => !sibuk && setBuka(false)} title={`Kunci angka ${period.quarterLabel}?`} className="max-w-md">
        <div className="flex flex-col gap-4">
          <p>
            {period.isCurrentQuarter
              ? "Kuartal ini belum selesai. Lebih baik dikunci setelah kuartalnya berakhir."
              : "Angka yang tampil sekarang disimpan sebagai laporan resmi."}
          </p>
          {snapshot && <AreaTeks label="Kenapa dikunci ulang?" value={alasan} onChange={(e) => setAlasan(e.target.value)} />}
          {gagal && <Notice type="error">{gagal}</Notice>}
          <Button size="lg" onClick={kunci} isLoading={sibuk}>
            Kunci angka
          </Button>
        </div>
      </Dialog>
    </Card>
  );
}

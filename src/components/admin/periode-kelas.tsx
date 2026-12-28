"use client";

import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/notice";
import { Pilih } from "@/components/ui/pilih";
import { Saklar } from "@/components/ui/saklar";
import { bacaJadwal, tanggalPanjang } from "@/lib/klaim";
import { daftarPeriode, sudahPenuh, type PeriodePenuh } from "@/lib/periode";
import { tandaiPeriode } from "@/lib/supabase/editor";
import { fetchRewardsCatalog } from "@/lib/supabase/rewards";
import type { Redemption, Reward } from "@/lib/types/reward";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  penuh: PeriodePenuh;
  onUbah: (penuh: PeriodePenuh) => void;
  penukaran: Redemption[];
}

/** Admin menutup periode yang penuh, untuk satu program atau semuanya. */
export function PeriodeKelas({ isOpen, onClose, penuh, onUbah, penukaran }: Props) {
  const [kelas, setKelas] = useState<Reward[]>([]);
  const [program, setProgram] = useState("");
  const [proses, setProses] = useState<string | null>(null);
  const [gagal, setGagal] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetchRewardsCatalog().then((d) => setKelas(d.filter((r) => r.rewardType === "class_program")));
  }, [isOpen]);

  const ids = program ? [program] : kelas.map((k) => k.id);

  const ubah = async (tanggal: string, buka: boolean) => {
    setProses(tanggal);
    setGagal(null);
    try {
      onUbah(await tandaiPeriode(tanggal, ids, !buka));
    } catch (e) {
      setGagal((e as Error).message);
    } finally {
      setProses(null);
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Periode kelas" className="max-w-lg max-h-[90dvh] overflow-y-auto">
      <div className="flex flex-col gap-4">
        <Pilih
          label="Program"
          value={program}
          onChange={setProgram}
          options={[{ value: "", label: "Semua program" }, ...kelas.map((k) => ({ value: k.id, label: k.name }))]}
        />
        {gagal && <Notice type="error">{gagal}</Notice>}
        <div className="divide-y divide-border-subtle border-y border-border-subtle">
          {daftarPeriode().map((t) => {
            const tutup = ids.filter((id) => sudahPenuh(penuh, t, id)).length;
            const terjadwal = penukaran.filter(
              (r) => r.status === "ready" && ids.includes(r.rewardId) && bacaJadwal(r.fulfillmentNotes).tanggal === t
            ).length;
            const status = tutup === 0 ? "Buka" : tutup === ids.length ? "Penuh" : `Penuh di ${tutup} program`;
            return (
              <div key={t} className="flex items-center gap-4 py-2.5">
                <span className="flex-1 min-w-0">
                  <b className="block leading-snug">{tanggalPanjang(t)}</b>
                  <span className={`block text-sm ${tutup ? "text-status-error" : "text-text-secondary"}`}>
                    {status}
                    {terjadwal > 0 && `, ${terjadwal} kreator terjadwal`}
                  </span>
                </span>
                <Saklar
                  label={`Buka ${tanggalPanjang(t)}`}
                  checked={tutup < ids.length || ids.length === 0}
                  disabled={proses !== null || ids.length === 0}
                  onChange={(v) => void ubah(t, v)}
                />
              </div>
            );
          })}
        </div>
      </div>
    </Dialog>
  );
}

"use client";

import { useState } from "react";
import { Pilih } from "@/components/ui/pilih";
import { I3 } from "@/components/ui/i3";
import { bacaJadwal, kodeTiket, linkTiket, tanggalPanjang } from "@/lib/klaim";
import { daftarPeriode, sudahPenuh, type PeriodePenuh } from "@/lib/periode";
import type { Redemption } from "@/lib/types/reward";

/** Tiket kelas atau voucher milik kreator. Hilang setelah dipakai atau penukarannya ditolak. */
export function TiketHadiah({ red, nama, whatsapp, penuh }: { red: Redemption; nama: string; whatsapp: string; penuh: PeriodePenuh }) {
  const [pilihan, setPilihan] = useState("");
  const { tanggal, catatan } = bacaJadwal(red.fulfillmentNotes);
  const voucher = red.rewardType === "voucher";
  const periode = daftarPeriode();
  // Kalau yang dipilih ternyata penuh, pindah ke periode terdekat yang masih buka.
  const buka = periode.filter((t) => !sudahPenuh(penuh, t, red.rewardId));
  const diminta = buka.includes(pilihan) ? pilihan : (buka.find((t) => t !== tanggal) ?? "");
  const baris = [
    [voucher ? "Kode voucher" : "Kode tiket", kodeTiket(red.id)],
    ["Atas nama", nama],
    ...(voucher ? [] : [["Masuk kelas", tanggal ? tanggalPanjang(tanggal) : "Belum dijadwalkan"]]),
  ];
  return (
    <div className="rounded-[22px] bg-hero p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <I3 name={voucher ? "ticket" : "graduation_cap"} size={64} />
        <h2 className="flex-1 min-w-0 text-lg sm:text-xl leading-tight font-extrabold">{red.rewardNameSnapshot}</h2>
      </div>
      <dl className="grid sm:grid-cols-3 gap-x-6 gap-y-3 border-t-2 border-dashed border-aksen/40 pt-4">
        {baris.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-sm text-text-secondary">{k}</dt>
            <dd className="font-extrabold break-words select-text">{v}</dd>
          </div>
        ))}
      </dl>
      {catatan && <p className="whitespace-pre-line break-words">{catatan}</p>}
      <p className="text-sm text-text-secondary">Tidak bisa dipindahkan ke orang lain.</p>
      {!voucher && (
        <Pilih
          label={tanggal ? "Pindah ke periode" : "Mau masuk periode"}
          className="sm:max-w-sm"
          value={diminta}
          onChange={setPilihan}
          options={periode
            .filter((t) => t !== tanggal)
            .map((t) => ({ value: t, label: tanggalPanjang(t), ...(!buka.includes(t) && { mati: true, ket: "Penuh" }) }))}
        />
      )}
      <a
        href={linkTiket(whatsapp, { id: red.id, nama, hadiah: red.rewardNameSnapshot, jenis: red.rewardType, periode: voucher ? undefined : diminta })}
        target="_blank"
        rel="noopener noreferrer"
        className="tekan self-stretch sm:self-start inline-flex items-center justify-center min-h-13 px-6 rounded-[14px] bg-card-surface border border-border-subtle hover:border-aksen font-bold"
      >
        {voucher ? "Pakai lewat WA" : tanggal ? "Ubah jadwal lewat WA" : "Atur jadwal lewat WA"}
      </a>
    </div>
  );
}

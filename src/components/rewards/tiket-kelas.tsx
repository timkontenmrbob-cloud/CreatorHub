"use client";

import { I3 } from "@/components/ui/i3";
import { bacaJadwal, kodeTiket, linkTiket, tanggalPanjang } from "@/lib/klaim";
import type { Redemption } from "@/lib/types/reward";

/** Tiket kelas milik kreator. Hilang setelah kelasnya selesai atau penukarannya ditolak. */
export function TiketKelas({ red, nama, whatsapp }: { red: Redemption; nama: string; whatsapp: string }) {
  const { tanggal, catatan } = bacaJadwal(red.fulfillmentNotes);
  return (
    <div className="rounded-[22px] bg-hero p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <I3 name="graduation_cap" size={64} />
        <h2 className="flex-1 min-w-0 text-lg sm:text-xl leading-tight font-extrabold">{red.rewardNameSnapshot}</h2>
      </div>
      <dl className="grid sm:grid-cols-3 gap-x-6 gap-y-3 border-t-2 border-dashed border-aksen/40 pt-4">
        {[
          ["Kode tiket", kodeTiket(red.id)],
          ["Atas nama", nama],
          ["Masuk kelas", tanggal ? tanggalPanjang(tanggal) : "Belum dijadwalkan"],
        ].map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dt className="text-sm text-text-secondary">{k}</dt>
            <dd className="font-extrabold break-words select-text">{v}</dd>
          </div>
        ))}
      </dl>
      {catatan && <p className="whitespace-pre-line break-words">{catatan}</p>}
      <p className="text-sm text-text-secondary">Tidak bisa dipindahkan ke orang lain.</p>
      <a
        href={linkTiket(whatsapp, { id: red.id, nama, program: red.rewardNameSnapshot })}
        target="_blank"
        rel="noopener noreferrer"
        className="tekan self-stretch sm:self-start inline-flex items-center justify-center min-h-13 px-6 rounded-[14px] bg-card-surface border border-border-subtle hover:border-aksen font-bold"
      >
        {tanggal ? "Ubah jadwal lewat WA" : "Atur jadwal lewat WA"}
      </a>
    </div>
  );
}

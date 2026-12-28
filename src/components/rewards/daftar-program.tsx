"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JAM_BELAJAR, PROGRAM, syaratProgram } from "@/lib/program";

/** Penjelasan tiap program, dibuka satu per satu seperti FAQ. */
export function DaftarProgram({ tutup, selesai, onPilih }: { tutup: string[]; selesai: string[]; onPilih: (nama: string) => void }) {
  const [terbuka, setTerbuka] = useState<string | null>(null);
  const daftar = PROGRAM.filter((p) => !tutup.includes(p.id));
  const bidang = [...new Set(daftar.map((p) => p.bidang))];

  return (
    <div className="flex flex-col gap-6">
      {bidang.map((b) => (
        <section key={b}>
          <h3 className="text-sm font-bold text-text-secondary">{b}</h3>
          <div className="divide-y divide-border-subtle border-b border-border-subtle">
            {daftar
              .filter((p) => p.bidang === b)
              .map((p) => {
                const buka = terbuka === p.id;
                const syarat = syaratProgram(p, tutup, selesai);
                return (
                  <div key={p.id}>
                    <button
                      type="button"
                      aria-expanded={buka}
                      onClick={() => setTerbuka(buka ? null : p.id)}
                      className="w-full min-h-13 py-2 flex items-center gap-3 text-left font-bold"
                    >
                      <span className="flex-1">
                        {p.nama}
                        {syarat && <span className="block text-sm font-normal text-text-secondary">Setelah {syarat}</span>}
                      </span>
                      <ChevronDown className={`w-5 h-5 shrink-0 text-text-secondary transition-transform duration-300 ease-[var(--spring)] ${buka ? "rotate-180" : ""}`} />
                    </button>
                    {buka && (
                      <div className="redup pb-4 flex flex-col gap-3">
                        <p>{p.isi}</p>
                        {p.materi.length > 0 && (
                          <ul className="list-disc pl-5 marker:text-aksen">
                            {p.materi.map((m) => (
                              <li key={m}>{m}</li>
                            ))}
                          </ul>
                        )}
                        <p className="text-sm text-text-secondary">Materi dijelaskan {p.inggris}% dalam bahasa Inggris</p>
                        {!syarat && (
                          <Button variant="secondary" className="self-start" onClick={() => onPilih(p.nama)}>
                            Pilih {p.nama}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </section>
      ))}
      <p>
        <b className="block text-sm">Pilihan jam belajar</b>
        {JAM_BELAJAR}
      </p>
    </div>
  );
}

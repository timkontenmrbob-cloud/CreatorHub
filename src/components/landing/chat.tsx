"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/logo";
import type { SiteContent } from "@/lib/content";

interface Pesan {
  siapa: "kami" | "aku";
  teks: string;
  status?: "mengetik" | "baru";
}

const JUMLAH_PILIHAN = 4;

/** Tanya jawab bergaya WhatsApp. Isinya diambil dari daftar pertanyaan yang sama dengan bagian FAQ. */
export function Chat({ faq }: { faq: SiteContent["faq"] }) {
  const [log, setLog] = useState<Pesan[]>(() => [
    { siapa: "kami", teks: "Halo! Mau tanya apa sebelum ikut?" },
    ...(faq[0] ? ([{ siapa: "aku", teks: faq[0].tanya }, { siapa: "kami", teks: faq[0].jawab }] as Pesan[]) : []),
  ]);
  const [pilihan, setPilihan] = useState<number[]>(() => faq.map((_, i) => i).slice(1, JUMLAH_PILIHAN + 1));
  const [sibuk, setSibuk] = useState(false);
  const berikut = useRef(JUMLAH_PILIHAN + 1);
  const waktu = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const daftar = waktu.current;
    return () => daftar.forEach(clearTimeout);
  }, []);

  const tanyakan = (posisi: number) => {
    if (sibuk) return;
    const { tanya, jawab } = faq[pilihan[posisi]];
    const nanti = (f: () => void, ms: number) => waktu.current.push(setTimeout(f, ms));

    setSibuk(true);
    setLog((l) => [...l, { siapa: "aku", teks: tanya }]);
    if (faq.length > pilihan.length) {
      // Pertanyaan yang sudah dijawab diganti pertanyaan berikutnya.
      let calon = berikut.current % faq.length;
      while (pilihan.includes(calon)) calon = (calon + 1) % faq.length;
      berikut.current = calon + 1;
      setPilihan((p) => p.map((x, i) => (i === posisi ? calon : x)));
    }
    nanti(() => setLog((l) => [...l, { siapa: "kami", teks: "", status: "mengetik" }]), 650);
    nanti(() => {
      setLog((l) => l.map((p) => (p.status === "mengetik" ? { siapa: "kami", teks: jawab, status: "baru" } : p)));
      setSibuk(false);
    }, 1900 + Math.min(jawab.length, 200) * 6);
  };

  const mengetik = log.some((p) => p.status === "mengetik");

  return (
    <div className="chat">
      <div className="siapa">
        <span className="muka">
          <Logo height={38} />
        </span>
        <span>
          <b>Mr.BOB Creator Hub</b>
          {mengetik ? "sedang mengetik..." : "Tanya jawab"}
        </span>
      </div>
      <div className="pesan" role="log" aria-label="Tanya jawab" tabIndex={0}>
        <div>
          {log.map((p, i) => (
            <div key={i} className="baru">
              <div>
                <div className={`bub ${p.siapa}`}>
                  {p.status === "mengetik" ? (
                    <span className="ketik" aria-label="Sedang mengetik">
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : (
                    <span className={p.status === "baru" ? "balas" : undefined}>{p.teks}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="tanya" role="group" aria-label="Pilih pertanyaan">
        {pilihan.map((nomor, posisi) => (
          <button key={posisi} type="button" disabled={sibuk} onClick={() => tanyakan(posisi)}>
            {faq[nomor].tanya}
          </button>
        ))}
      </div>
    </div>
  );
}

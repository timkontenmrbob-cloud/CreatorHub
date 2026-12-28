"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductPhoto } from "@/components/rewards/product-photo";
import type { Reward } from "@/lib/types/reward";
import { formatPoints } from "@/lib/utils";

interface RewardStageProps {
  rewards: Reward[];
  onOpen: (reward: Reward) => void;
  onAll: () => void;
}

/** Jarak kartu ke tengah lewat jalan terpendek, karena urutannya melingkar. */
function jarak(i: number, posisi: number, n: number) {
  const d = (((i - posisi) % n) + n) % n;
  return d > n / 2 ? d - n : d;
}

/** Satu hadiah di depan, tetangganya mundur ke belakang, lebih gelap dan sedikit buram. */
export function RewardStage({ rewards, onOpen, onAll }: RewardStageProps) {
  const [aktif, setAktif] = useState(0);
  const [tarik, setTarik] = useState(0);
  const mulai = useRef<{ x: number; lebar: number; id: number } | null>(null);
  const baruDigeser = useRef(false);
  const n = rewards.length;
  if (!n) return null;

  const pindah = (langkah: number) => setAktif((a) => (((a + langkah) % n) + n) % n);

  const lepas = (batal: boolean) => {
    if (!mulai.current) return;
    if (!batal && Math.abs(tarik) > 0.15) pindah(tarik < 0 ? Math.max(1, Math.round(-tarik)) : -Math.max(1, Math.round(tarik)));
    mulai.current = null;
    setTarik(0);
  };

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Pilihan hadiah">
      <div
        className={tarik ? "panggung ditarik" : "panggung"}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          baruDigeser.current = false;
          mulai.current = { x: e.clientX, lebar: Math.min(e.currentTarget.clientWidth * 0.62, 300), id: e.pointerId };
        }}
        onPointerMove={(e) => {
          const m = mulai.current;
          if (!m) return;
          const dx = e.clientX - m.x;
          if (!baruDigeser.current && Math.abs(dx) < 8) return;
          if (!baruDigeser.current) {
            baruDigeser.current = true;
            e.currentTarget.setPointerCapture(m.id);
          }
          setTarik(Math.max(-2, Math.min(2, dx / m.lebar)));
        }}
        onPointerUp={() => lepas(false)}
        onPointerCancel={() => lepas(true)}
        onClickCapture={(e) => {
          // Lepas setelah menggeser bukan berarti klik.
          if (baruDigeser.current) e.stopPropagation();
          baruDigeser.current = false;
        }}
      >
        {rewards.map((r, i) => {
          const d = jarak(i, aktif, n) + tarik;
          const jauh = Math.abs(d);
          const tengah = i === aktif;
          return (
            <button
              key={r.id}
              type="button"
              className="produk"
              tabIndex={tengah ? 0 : -1}
              aria-hidden={!tengah}
              aria-label={tengah ? `${r.name}, ${formatPoints(r.requiredPoin)} poin, lihat detail` : undefined}
              onClick={() => (tengah ? onOpen(r) : setAktif(i))}
              style={{
                transform: `translateX(calc(-50% + ${(d * (jauh > 1 ? 0.5 + 0.12 / jauh : 0.62) * 100).toFixed(2)}%)) scale(${Math.max(0.5, 1 - jauh * 0.2).toFixed(3)})`,
                filter: jauh ? `blur(${Math.min(jauh * 2.5, 6).toFixed(2)}px) brightness(${Math.max(0.4, 1 - jauh * 0.35).toFixed(3)})` : "none",
                opacity: jauh > 2.4 ? 0 : 1,
                visibility: jauh > 3 ? "hidden" : "visible",
                zIndex: 20 - Math.round(jauh * 4),
              }}
            >
              <ProductPhoto reward={r} />
              <span className="isi">
                <b className="nama">{r.name}</b>
                <span className="harga">{formatPoints(r.requiredPoin)} Poin</span>
                <span className="setara">{r.stock === 0 ? "Stok habis" : `${formatPoints(r.requiredPoin * 100)} views`}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {rewards[aktif]?.name}
      </p>
      <div className="kendali">
        <button type="button" className="panah" aria-label="Hadiah sebelumnya" onClick={() => pindah(-1)}>
          <ChevronLeft size={22} strokeWidth={2.6} />
        </button>
        <button type="button" className="btn muda" onClick={onAll}>
          Lihat semua hadiah
        </button>
        <button type="button" className="panah" aria-label="Hadiah berikutnya" onClick={() => pindah(1)}>
          <ChevronRight size={22} strokeWidth={2.6} />
        </button>
      </div>
    </div>
  );
}

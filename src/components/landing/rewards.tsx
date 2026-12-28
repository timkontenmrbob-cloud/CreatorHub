"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { RewardImage } from "@/components/rewards/reward-image";
import type { Reward } from "@/lib/types/reward";
import { formatPoints } from "@/lib/utils";

const poin = (r: Reward) => `${formatPoints(r.requiredPoin)} Poin`;
const views = (r: Reward) => `${formatPoints(r.requiredPoin * 100)} views`;

export function LandingRewards({ rewards }: { rewards: Reward[] }) {
  const [detail, setDetail] = useState<Reward | null>(null);
  const [semua, setSemua] = useState(false);
  const rak = useRef<HTMLDivElement>(null);

  const geser = (arah: 1 | -1) => {
    const el = rak.current;
    if (!el) return;
    const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: arah * el.clientWidth * 0.88, behavior: diam ? "auto" : "smooth" });
  };

  return (
    <section id="hadiah" className="abu">
      <div className="w sec">
        <h2>Pilihan Hadiah</h2>
        <div className="rak" ref={rak}>
          {rewards.map((r, i) => (
            // Hadiah terakhir jadi kartu lebar kalau sendirian di barisnya.
            <article key={r.id} className={i === rewards.length - 1 && rewards.length % 4 === 1 ? "kartu puncak" : "kartu"}>
              <RewardImage reward={r} size={72} />
              <h3>{r.name}</h3>
              <span className="emas text-[17px]">{poin(r)}</span>
              <span className="font-semibold text-text-secondary">{views(r)}</span>
              <button type="button" className="btn muda" onClick={() => setDetail(r)}>
                Lihat Detail
              </button>
            </article>
          ))}
        </div>
        <div className="hp">
          <button type="button" className="panah" aria-label="Hadiah sebelumnya" onClick={() => geser(-1)}>
            <ChevronLeft size={22} strokeWidth={2.6} />
          </button>
          <button type="button" className="btn muda" onClick={() => setSemua(true)}>
            Lihat semua hadiah
          </button>
          <button type="button" className="panah" aria-label="Hadiah berikutnya" onClick={() => geser(1)}>
            <ChevronRight size={22} strokeWidth={2.6} />
          </button>
        </div>
      </div>

      <Dialog isOpen={semua && !detail} onClose={() => setSemua(false)} title="Pilihan Hadiah" className="max-w-md">
        <div className="max-h-[62dvh] overflow-y-auto -mx-2 px-2">
          {rewards.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setDetail(r)}
              className="w-full flex items-center gap-3.5 text-left py-3 border-t border-border-subtle first:border-0"
            >
              <RewardImage reward={r} size={46} />
              <span className="flex-1 min-w-0">
                <b className="block text-base leading-tight">{r.name}</b>
                <span className="text-sm text-text-secondary">{views(r)}</span>
              </span>
              <span className="emas text-sm">{poin(r)}</span>
            </button>
          ))}
        </div>
      </Dialog>

      <Dialog isOpen={!!detail} onClose={() => setDetail(null)} title=" " className="max-w-md">
        {detail && (
          <div className="flex flex-col items-center text-center gap-3.5 -mt-8">
            <RewardImage reward={detail} size={128} />
            <h3 className="text-2xl font-bold leading-tight">{detail.name}</h3>
            <div className="flex items-center gap-2.5">
              <span className="emas text-[17px]">{poin(detail)}</span>
              <b className="text-text-secondary">{views(detail)}</b>
            </div>
            <p className="text-[17px] text-text-secondary">{detail.description}</p>
            {detail.redemptionTerms && <p className="text-sm text-text-secondary">{detail.redemptionTerms}</p>}
            <Link href="/register" className="btn utama besar w-full">
              Daftar untuk Klaim
            </Link>
          </div>
        )}
      </Dialog>
    </section>
  );
}

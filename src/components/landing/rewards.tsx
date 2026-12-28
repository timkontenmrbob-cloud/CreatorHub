"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog } from "@/components/ui/dialog";
import { ProductCard } from "@/components/rewards/product-card";
import { ProductPhoto } from "@/components/rewards/product-photo";
import { RewardStage } from "./reward-stage";
import type { Reward } from "@/lib/types/reward";
import { formatPoints } from "@/lib/utils";

const poin = (r: Reward) => `${formatPoints(r.requiredPoin)} Poin`;
const views = (r: Reward) => `${formatPoints(r.requiredPoin * 100)} views`;

export function LandingRewards({ rewards }: { rewards: Reward[] }) {
  const [detail, setDetail] = useState<Reward | null>(null);
  const [semua, setSemua] = useState(false);

  return (
    <section id="hadiah" className="abu">
      <div className="w sec">
        <h2>Pilihan Hadiah</h2>
        <RewardStage rewards={rewards} onOpen={setDetail} onAll={() => setSemua(true)} />
      </div>

      <Dialog isOpen={semua && !detail} onClose={() => setSemua(false)} title="Pilihan Hadiah" className="max-w-3xl">
        <div className="max-h-[68dvh] overflow-y-auto -mx-2 px-2 pb-1 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
          {rewards.map((r) => (
            <ProductCard key={r.id} reward={r} note={r.stock === 0 ? undefined : views(r)} onClick={() => setDetail(r)} />
          ))}
        </div>
      </Dialog>

      <Dialog isOpen={!!detail} onClose={() => setDetail(null)} title=" " className="max-w-md max-h-[92dvh] overflow-y-auto">
        {detail && (
          <div className="flex flex-col items-center text-center gap-3.5 -mt-8">
            <ProductPhoto reward={detail} className="max-w-[260px] rounded-[24px]" />
            <h3 className="text-2xl font-bold leading-tight">{detail.name}</h3>
            <div className="flex items-center gap-2.5">
              <span className="text-2xl font-extrabold text-harga">{poin(detail)}</span>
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

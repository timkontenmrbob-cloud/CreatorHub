"use client";

import { useState } from "react";
import Link from "next/link";
import { RewardImage } from "@/components/rewards/reward-image";
import type { Reward } from "@/lib/types/reward";
import { calculatePointsFromViews, formatPoints } from "@/lib/utils";

const MIN = 1000;
const MAX = 1_000_000;

export function Calculator({ rewards }: { rewards: Reward[] }) {
  const [views, setViews] = useState(50_000);
  const poin = calculatePointsFromViews(views);
  const terbaik = rewards
    .filter((r) => r.requiredPoin <= poin)
    .reduce<Reward | null>((a, r) => (!a || r.requiredPoin > a.requiredPoin ? r : a), null);
  const termurah = rewards.reduce<Reward | null>((a, r) => (!a || r.requiredPoin < a.requiredPoin ? r : a), null);
  const tampil = terbaik ?? termurah;

  return (
    <section id="hitung">
      <div className="w sec">
        <div className="kepala">
          <h2>Berapa Poin dari Videomu?</h2>
          <p className="sub">
            <b>1.000 views = 10 Poin</b>
          </p>
        </div>
        <div className="hitung">
          <div className="kartu">
            <div className="angka" aria-live="polite">
              <div className="bg-tint text-brand-ink">
                <b>{formatPoints(views)}</b>views
              </div>
              <strong className="text-3xl text-text-secondary">=</strong>
              <div className="bg-emas text-emas-ink">
                <b>{formatPoints(poin)}</b>Poin
              </div>
            </div>
            <input
              className="geser"
              type="range"
              min={MIN}
              max={MAX}
              step={1000}
              value={views}
              onChange={(e) => setViews(Number(e.target.value))}
              style={{ "--p": `${((views - MIN) / (MAX - MIN)) * 100}%` } as React.CSSProperties}
              aria-label="Estimasi views video"
            />
            <div className="flex justify-between font-semibold text-text-secondary">
              <span>1.000</span>
              <span>500.000</span>
              <span>1.000.000</span>
            </div>
          </div>
          <div className="kartu hasil">
            {tampil && (
              <>
                <b className="text-lg">{terbaik ? "Bisa ditukar dengan" : "Hadiah terdekat"}</b>
                <RewardImage reward={tampil} size={104} />
                <div className="nama-hadiah text-[22px] leading-tight font-bold">
                  <h3>{tampil.name}</h3>
                  {rewards.map((r) => (
                    <span key={r.id} className="simpan" aria-hidden>
                      {r.name}
                    </span>
                  ))}
                </div>
                <span className="text-text-secondary">Butuh {formatPoints(tampil.requiredPoin)} Poin</span>
              </>
            )}
          </div>
        </div>
        <Link href="/register" className="btn utama besar self-center">
          Mulai Kumpulkan Poin
        </Link>
      </div>
    </section>
  );
}

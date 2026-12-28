"use client";

import React, { useState } from "react";
import Image from "next/image";
import { RewardCatalogCard } from "@/components/rewards/reward-catalog-card";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { OFFICIAL_REWARDS, Reward } from "@/lib/types/reward";
import { formatPoints } from "@/lib/utils";
import Link from "next/link";

export function RewardsPreview() {
  const [activeModalReward, setActiveModalReward] = useState<Reward | null>(null);

  return (
    <section id="rewards" className="py-20 sm:py-24 bg-bg-secondary/40 border-t border-border-subtle/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-12 space-y-3">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary">
            Pilihan Hadiah
          </h2>
        </div>

        {/* Compact catalog matching the creator reward shop */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {OFFICIAL_REWARDS.map((reward) => (
            <RewardCatalogCard
              key={reward.id}
              reward={reward}
              onOpenDetail={setActiveModalReward}
            />
          ))}
        </div>
      </div>

      {/* Detail Dialog Modal */}
      {activeModalReward && (
        <Dialog
          isOpen={!!activeModalReward}
          onClose={() => setActiveModalReward(null)}
          title={activeModalReward.name}
        >
          <div className="space-y-5 pt-2">
            {activeModalReward.image && (
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-card-elevated border border-border-subtle">
                <Image
                  src={activeModalReward.image}
                  alt={activeModalReward.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 500px"
                  className="object-cover"
                />
              </div>
            )}

            <div className="p-4 rounded-xl bg-card-elevated border border-border-subtle flex items-center justify-between">
              <span className="text-xs text-text-secondary">Poin yang Dibutuhkan</span>
              <span className="text-lg font-black text-brand-blue font-mono">
                {formatPoints(activeModalReward.requiredPoin)} Poin
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xs sm:text-sm text-text-primary leading-relaxed">
                {activeModalReward.description}
              </p>
            </div>


            <div className="pt-2 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveModalReward(null)}
              >
                Tutup
              </Button>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  Daftar untuk Klaim
                </Button>
              </Link>
            </div>
          </div>
        </Dialog>
      )}
    </section>
  );
}

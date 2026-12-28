"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { fetchRewardsCatalog } from "@/lib/supabase/rewards";
import { fetchWalletSummary } from "@/lib/supabase/wallet";
import { Reward } from "@/lib/types/reward";
import { KlaimHadiah } from "@/components/rewards/klaim-hadiah";
import { ProductCard } from "@/components/rewards/product-card";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { I3 } from "@/components/ui/i3";
import { PageTitle } from "@/components/ui/page-title";
import { formatPoints } from "@/lib/utils";

export default function RewardShopPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [availablePoints, setAvailablePoints] = useState(0);

  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);

  const [berhasil, setBerhasil] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetchRewardsCatalog(),
      user?.uid ? fetchWalletSummary(user.uid) : Promise.resolve(null),
    ])
      .then(([catalog, wallet]) => {
        if (!active) return;
        setRewards(catalog);
        if (wallet) {
          setAvailablePoints(wallet.availablePoints);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error loading reward shop data:", err);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const tampil = rewards.filter((r) => r.isAvailable);
  const cukup = tampil.filter((r) => r.requiredPoin <= availablePoints && r.stock !== 0);
  const nanti = tampil.filter((r) => !cukup.includes(r));

  return (
    <div className="stag flex flex-col gap-4 lg:gap-5">
      <PageTitle
        action={
          <span className="emas sm:hidden min-h-11 !gap-2 !px-4 text-[17px]">
            <I3 name="coin" size={24} />
            {formatPoints(availablePoints)} poin
          </span>
        }
      >
        Tukar hadiah
      </PageTitle>

      {loading ? (
        <>
          <div className="sk h-44" />
          <div className="sk h-96" />
        </>
      ) : (
        <>
          {cukup.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">Poinmu cukup</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3.5">
                {cukup.map((r) => (
                  <ProductCard key={r.id} reward={r} onClick={() => setSelectedReward(r)} />
                ))}
              </div>
            </section>
          )}

          {nanti.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">Kumpulkan lagi</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3.5">
                {nanti.map((r) => (
                  <ProductCard
                    key={r.id}
                    reward={r}
                    note={r.requiredPoin > availablePoints ? `Kurang ${formatPoints(r.requiredPoin - availablePoints)} poin` : undefined}
                    onClick={() => setSelectedReward(r)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <KlaimHadiah
        reward={selectedReward}
        poin={availablePoints}
        onClose={() => setSelectedReward(null)}
        onBerhasil={(hasil) => {
          setAvailablePoints(hasil.remainingBalance);
          setBerhasil(selectedReward?.rewardType === "merchandise" ? `${hasil.rewardName} segera diproses` : `${hasil.rewardName} sudah jadi`);
        }}
      />

      <Dialog isOpen={!!berhasil} onClose={() => setBerhasil(null)} title=" " className="max-w-sm">
        {berhasil && (
          <div className="flex flex-col items-center text-center gap-4 -mt-8">
            <I3 name="wrapped_gift" size={112} />
            <h2 className="text-2xl leading-tight font-extrabold">{berhasil}</h2>
            <Button size="lg" className="w-full" onClick={() => router.push("/creator/my-rewards")}>
              Lihat hadiahku
            </Button>
          </div>
        )}
      </Dialog>
    </div>
  );
}

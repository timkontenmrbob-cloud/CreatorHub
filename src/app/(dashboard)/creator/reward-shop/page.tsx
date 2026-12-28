"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { fetchRewardsCatalog, redeemReward } from "@/lib/supabase/rewards";
import { fetchWalletSummary } from "@/lib/supabase/wallet";
import { Reward } from "@/lib/types/reward";
import { RewardImage } from "@/components/rewards/reward-image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { I3 } from "@/components/ui/i3";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { formatPoints } from "@/lib/utils";

export default function RewardShopPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [availablePoints, setAvailablePoints] = useState(0);

  // Detail Modal state
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [recipientName, setRecipientName] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [contactWhatsapp, setContactWhatsapp] = useState("");
  const [formError, setFormError] = useState("");

  // Confirmation Dialog state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Success Dialog state
  const [successInfo, setSuccessInfo] = useState<{
    rewardName: string;
    pointsSpent: number;
    remainingBalance: number;
  } | null>(null);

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

  const handleOpenDetail = (reward: Reward) => {
    setSelectedReward(reward);
    setFormError("");
    setShippingAddress("");
    setRecipientName(user?.displayName || "");
    if (user?.phoneNumber) {
      setContactWhatsapp(user.phoneNumber);
    }
  };

  const handleProceedToConfirm = () => {
    if (!selectedReward) return;

    if (availablePoints < selectedReward.requiredPoin) {
      setFormError("Poinmu belum cukup.");
      return;
    }

    if (selectedReward.rewardType === "merchandise") {
      if (!recipientName.trim()) {
        setFormError("Isi nama penerima dulu.");
        return;
      }
      if (!shippingAddress.trim()) {
        setFormError("Isi alamatnya dulu.");
        return;
      }
      if (!contactWhatsapp.trim()) {
        setFormError("Isi nomor WhatsApp dulu.");
        return;
      }
    }

    setFormError("");
    setConfirmOpen(true);
  };

  const handleConfirmRedemption = async () => {
    if (!selectedReward || !user?.uid) return;

    setSubmitting(true);
    setFormError("");

    try {
      const idempotencyKey = `redeem_${user.uid}_${selectedReward.id}_${Date.now()}`;
      const res = await redeemReward({
        creatorId: user.uid,
        rewardId: selectedReward.id,
        recipientName: recipientName.trim() || undefined,
        shippingAddress: shippingAddress.trim() || undefined,
        contactWhatsapp: contactWhatsapp.trim() || undefined,
        idempotencyKey,
      });

      // Update local available points
      setAvailablePoints(res.remainingBalance);
      setSuccessInfo({
        rewardName: res.rewardName,
        pointsSpent: res.pointsSpent,
        remainingBalance: res.remainingBalance,
      });

      // Close confirm and detail
      setConfirmOpen(false);
      setSelectedReward(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Belum berhasil. Coba lagi sebentar.";
      setFormError(msg);
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const tampil = rewards.filter((r) => r.isAvailable);
  const cukup = tampil.filter((r) => r.requiredPoin <= availablePoints && r.stock !== 0);
  const nanti = tampil.filter((r) => !cukup.includes(r));
  const barang = selectedReward?.rewardType === "merchandise";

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
              <div className="grid grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3.5">
                {cukup.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleOpenDetail(r)}
                    className="tekan min-w-0 rounded-[22px] bg-card-surface border border-border-subtle hover:border-aksen px-1.5 py-3.5 sm:p-5 flex flex-col items-center gap-2 text-center"
                  >
                    <RewardImage reward={r} size={64} />
                    <b className="flex-1 text-sm leading-tight line-clamp-3">{r.name}</b>
                    <span className="emas text-sm">{formatPoints(r.requiredPoin)}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {nanti.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">Kumpulkan lagi</h2>
              <Card className="px-4 sm:px-5 py-1 lg:grid lg:grid-cols-2 lg:gap-x-10">
                {nanti.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleOpenDetail(r)}
                    className="w-full min-w-0 flex items-center gap-3.5 py-3.5 text-left border-t border-border-subtle first:border-0 lg:[&:nth-child(2)]:border-0"
                  >
                    <RewardImage reward={r} size={48} />
                    <span className="flex-1 min-w-0">
                      <b className="block text-sm leading-tight">{r.name}</b>
                      <span className="text-sm text-text-secondary">
                        {r.stock === 0 ? "Stok habis" : `Kurang ${formatPoints(r.requiredPoin - availablePoints)}`}
                      </span>
                    </span>
                    <span className="emas text-sm">{formatPoints(r.requiredPoin)}</span>
                  </button>
                ))}
              </Card>
            </section>
          )}
        </>
      )}

      <Dialog
        isOpen={!!selectedReward}
        onClose={() => {
          if (submitting) return;
          if (confirmOpen) setConfirmOpen(false);
          else setSelectedReward(null);
        }}
        title={confirmOpen ? "Tukar sekarang?" : " "}
        className="max-w-md max-h-[90dvh] overflow-y-auto"
      >
        {selectedReward && !confirmOpen && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col items-center text-center gap-3 -mt-8">
              <RewardImage reward={selectedReward} size={112} />
              <h2 className="text-2xl leading-tight font-extrabold tracking-tight">{selectedReward.name}</h2>
              <span className="emas text-lg">{formatPoints(selectedReward.requiredPoin)} poin</span>
            </div>
            <p>{selectedReward.description}</p>
            {selectedReward.redemptionTerms && <p className="text-sm text-text-secondary">{selectedReward.redemptionTerms}</p>}

            {selectedReward.stock === 0 ? (
              <Notice type="warning">Stoknya sedang habis.</Notice>
            ) : availablePoints < selectedReward.requiredPoin ? (
              <Notice type="warning">Kurang {formatPoints(selectedReward.requiredPoin - availablePoints)} poin lagi.</Notice>
            ) : (
              <>
                {barang && (
                  <>
                    <Input label="Nama penerima" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} autoComplete="name" />
                    <label className="flex flex-col gap-1.5 text-sm font-bold">
                      Alamat lengkap
                      <textarea
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        rows={3}
                        autoComplete="street-address"
                        placeholder="Jalan, kecamatan, kota, kode pos"
                        className="rounded-[13px] bg-card-surface border-[1.5px] border-border-subtle px-4 py-3 text-base font-medium placeholder:text-text-secondary placeholder:font-normal outline-none focus:border-aksen"
                      />
                    </label>
                    <Input label="Nomor WhatsApp" type="tel" value={contactWhatsapp} onChange={(e) => setContactWhatsapp(e.target.value)} autoComplete="tel" />
                    <p className="text-sm text-text-secondary">Ongkir ditanggung penerima. Admin mengabari biayanya lewat WhatsApp.</p>
                  </>
                )}
                {formError && <Notice type="error">{formError}</Notice>}
                <Button size="lg" onClick={handleProceedToConfirm}>
                  Tukar hadiah
                </Button>
              </>
            )}
          </div>
        )}
        {selectedReward && confirmOpen && (
          <div className="flex flex-col gap-4">
            <dl className="rounded-[20px] bg-hero px-4.5 py-2">
              {[
                [selectedReward.name, `${formatPoints(selectedReward.requiredPoin)} poin`],
                ["Sisa poin", formatPoints(availablePoints - selectedReward.requiredPoin)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt>{k}</dt>
                  <dd className="font-bold whitespace-nowrap">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col sm:flex-row-reverse gap-2.5">
              <Button size="lg" className="flex-1" onClick={handleConfirmRedemption} isLoading={submitting}>
                Ya, tukar
              </Button>
              <Button size="lg" variant="outline" className="flex-1" onClick={() => setConfirmOpen(false)} disabled={submitting}>
                Kembali
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog isOpen={!!successInfo} onClose={() => setSuccessInfo(null)} title=" " className="max-w-sm">
        {successInfo && (
          <div className="flex flex-col items-center text-center gap-4 -mt-8">
            <I3 name="wrapped_gift" size={112} />
            <h2 className="text-2xl leading-tight font-extrabold">{successInfo.rewardName} segera diproses</h2>
            <p>Sisa poinmu {formatPoints(successInfo.remainingBalance)}.</p>
            <Button size="lg" className="w-full" onClick={() => router.push("/creator/my-rewards")}>
              Lihat hadiahku
            </Button>
          </div>
        )}
      </Dialog>
    </div>
  );
}

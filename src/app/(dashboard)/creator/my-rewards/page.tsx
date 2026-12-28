"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { fetchCreatorRedemptions } from "@/lib/supabase/rewards";
import { Redemption, RedemptionStatus } from "@/lib/types/reward";
import { TiketHadiah } from "@/components/rewards/tiket-hadiah";
import { DEFAULT_CONTENT } from "@/lib/content";
import type { PeriodePenuh } from "@/lib/periode";
import { fetchPeriodePenuh, fetchProgramTutup, fetchSiteContent } from "@/lib/supabase/editor";
import { RewardImage } from "@/components/rewards/reward-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { LABEL_CARA, bacaJadwal, bacaPengiriman, berupaTiket, kodeTiket, programSelesai, tanggalPanjang } from "@/lib/klaim";
import { formatPoints, formatShortDateWIB } from "@/lib/utils";

const STATUS: Record<RedemptionStatus, { label: string; variant: "success" | "warning" | "error" | "neutral" }> = {
  pending: { label: "Menunggu", variant: "neutral" },
  processing: { label: "Diproses", variant: "warning" },
  ready: { label: "Siap", variant: "success" },
  completed: { label: "Selesai", variant: "success" },
  rejected: { label: "Ditolak", variant: "error" },
};

export default function MyRewardsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);

  const [whatsapp, setWhatsapp] = useState(DEFAULT_CONTENT.kontak.whatsapp);

  const [programTutup, setProgramTutup] = useState<string[]>([]);
  const [penuh, setPenuh] = useState<PeriodePenuh>({});

  useEffect(() => {
    fetchProgramTutup()
      .then(setProgramTutup)
      .catch(() => {});
    fetchPeriodePenuh()
      .then(setPenuh)
      .catch(() => {});
    fetchSiteContent()
      .then((c) => c.kontak.whatsapp && setWhatsapp(c.kontak.whatsapp))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const userId = user?.uid;
    if (!userId) {
      return;
    }

    fetchCreatorRedemptions(userId)
      .then((data) => {
        if (!active) return;
        setRedemptions(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error loading redemptions:", err);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const tiket = redemptions.filter((r) => berupaTiket(r.rewardType) && r.status !== "completed" && r.status !== "rejected");
  const lainnya = redemptions.filter((r) => !tiket.includes(r));

  return (
    <div className="stag flex flex-col gap-4 lg:gap-5">
      <PageTitle
        action={
          <Link href="/creator/reward-shop">
            <Button>Tukar hadiah</Button>
          </Link>
        }
      >
        Hadiahku
      </PageTitle>

      {loading ? (
        <div className="sk h-72" />
      ) : redemptions.length === 0 ? (
        <EmptyState
          icon="wrapped_gift"
          title="Belum ada hadiah yang ditukar"
          actionLabel="Pilih hadiah"
          onAction={() => router.push("/creator/reward-shop")}
        />
      ) : (
        <>
          {tiket.map((red) => (
            <TiketHadiah
              key={red.id}
              red={red}
              nama={red.recipientName || user?.displayName || ""}
              whatsapp={whatsapp}
              penuh={penuh}
              programTutup={programTutup}
              selesai={programSelesai(redemptions)}
            />
          ))}
          {lainnya.length > 0 && (
            <Card className="px-5 py-1.5">
              {lainnya.map((red) => {
                const tiketan = berupaTiket(red.rewardType);
                const { tanggal, program, catatan } = tiketan
                  ? bacaJadwal(red.fulfillmentNotes)
                  : { tanggal: "", program: "", catatan: red.fulfillmentNotes ?? "" };
                const kirim = red.rewardType === "merchandise" ? bacaPengiriman(red.shippingAddress) : null;
                const ambil = kirim?.cara === "ambil";
                return (
                  <div key={red.id} className="flex items-start sm:items-center gap-3.5 py-4 border-t border-border-subtle first:border-0">
                    <RewardImage
                      reward={{
                        id: red.rewardId,
                        name: red.rewardNameSnapshot,
                        requiredPoin: red.requiredPointsSnapshot,
                        category: "Merchandise",
                        rewardType: red.rewardType ?? "merchandise",
                        stock: null,
                        description: "",
                        isAvailable: true,
                        image: red.rewardImage,
                      }}
                      size={56}
                    />
                    <div className="flex-1 min-w-0">
                      <b className="block leading-snug">{red.rewardNameSnapshot}</b>
                      <span className="block text-sm text-text-secondary">
                        {formatShortDateWIB(red.requestedAt)}, {formatPoints(red.requiredPointsSnapshot)} poin
                      </span>
                      {kirim && (
                        <span className="block text-sm text-text-secondary">
                          {LABEL_CARA[kirim.cara]}
                          {kirim.ukuran && `, ukuran ${kirim.ukuran}`}
                        </span>
                      )}
                      {tiketan && (
                        <span className="block text-sm text-text-secondary">
                          {kodeTiket(red.id)}
                          {program && `, ${program}`}
                          {tanggal && `, masuk ${tanggalPanjang(tanggal)}`}
                        </span>
                      )}
                      {red.status === "rejected" ? (
                        <span className="block text-sm">Poinmu sudah dikembalikan. {red.rejectionReason}</span>
                      ) : (
                        catatan && (
                          <span className="block text-sm">
                            {ambil || tiketan ? "Catatan" : "Resi"}{" "}
                            <b className="select-all">{catatan.replace(/^(nomor\s*resi|resi|kode\s*voucher|voucher|kode)\s*:\s*/i, "").trim()}</b>
                          </span>
                        )
                      )}
                    </div>
                    <Badge variant={STATUS[red.status].variant}>{ambil && red.status === "ready" ? "Siap diambil" : STATUS[red.status].label}</Badge>
                  </div>
                );
              })}
            </Card>
          )}
        </>
      )}
    </div>
  );
}

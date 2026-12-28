"use client";

import { useState } from "react";
import { I3 } from "@/components/ui/i3";
import { rewardIcon, type Reward } from "@/lib/types/reward";

/** Foto hadiah dari admin. Kalau belum ada atau gagal dimuat, ikon 3D yang tampil. */
export function RewardImage({ reward, size }: { reward: Reward; size: number }) {
  const [gagal, setGagal] = useState<string | null>(null);
  if (reward.image && gagal !== reward.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={reward.image}
        alt=""
        width={size}
        height={size}
        // Di landing, foto bisa gagal sebelum halaman siap menangkap onError.
        ref={(el) => {
          if (el?.complete && el.naturalWidth === 0) setGagal(reward.image ?? null);
        }}
        onError={() => setGagal(reward.image ?? null)}
        className="shrink-0 rounded-[18%] object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return <I3 name={rewardIcon(reward)} size={size} />;
}

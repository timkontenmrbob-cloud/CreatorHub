"use client";

import { useState } from "react";
import { rewardIcon, type Reward } from "@/lib/types/reward";
import { cn } from "@/lib/utils";

/** Foto produk persegi selebar wadahnya. Foto admin memenuhi kotak, ikon 3D di tengah kalau belum ada foto. */
export function ProductPhoto({ reward, className }: { reward: Reward; className?: string }) {
  const [gagal, setGagal] = useState<string | null>(null);
  const foto = reward.image && gagal !== reward.image ? reward.image : null;
  return (
    <span className={cn("grid place-items-center w-full aspect-square overflow-hidden bg-hero", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={foto ?? "ikon"}
        src={foto ?? `/icons/besar/${rewardIcon(reward)}.webp`}
        alt=""
        draggable={false}
        loading="lazy"
        // Di landing, foto bisa gagal sebelum halaman siap menangkap onError.
        ref={(el) => {
          if (foto && el?.complete && el.naturalWidth === 0) setGagal(foto);
        }}
        onError={() => foto && setGagal(foto)}
        className={foto ? "w-full h-full object-cover" : "w-[62%] h-[62%] object-contain"}
      />
    </span>
  );
}

import type { Reward } from "@/lib/types/reward";
import { formatPoints } from "@/lib/utils";
import { ProductPhoto } from "./product-photo";

interface ProductCardProps {
  reward: Reward;
  /** Baris kecil di bawah poin. */
  note?: string;
  onClick: () => void;
}

/** Kartu hadiah gaya toko: foto besar, nama, lalu poin. */
export function ProductCard({ reward, note, onClick }: ProductCardProps) {
  const habis = reward.stock === 0;
  return (
    <button
      type="button"
      onClick={onClick}
      className="tekan min-w-0 flex flex-col text-left rounded-[22px] overflow-hidden bg-card-surface border border-border-subtle hover:border-aksen"
    >
      <span className="relative block w-full">
        <ProductPhoto reward={reward} className={habis ? "grayscale opacity-60" : undefined} />
        {habis && <span className="absolute left-2.5 top-2.5 rounded-full bg-card-surface px-3 py-1 text-sm font-bold">Stok habis</span>}
      </span>
      <span className="flex-1 flex flex-col gap-1 p-3 sm:p-4">
        <b className="text-[15px] sm:text-base leading-snug line-clamp-2 min-h-[2.75em]">{reward.name}</b>
        <span className="text-lg sm:text-xl leading-tight font-extrabold text-emas-ink tabular-nums">{formatPoints(reward.requiredPoin)} poin</span>
        {note && <span className="text-sm text-text-secondary">{note}</span>}
      </span>
    </button>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RewardImage } from "@/components/rewards/reward-image";
import type { Reward } from "@/lib/types/reward";
import { cn, formatPoints } from "@/lib/utils";

const JUMLAH = 5;

/** Lima hadiah di sekitar poin kreator: yang sudah cukup berwarna, yang belum abu-abu. */
export function RewardPath({ points, rewards }: { points: number; rewards: Reward[] }) {
  const urut = [...rewards].sort((a, b) => a.requiredPoin - b.requiredPoin);
  const posisi = urut.findIndex((r) => r.requiredPoin > points);
  const target = posisi === -1 ? null : urut[posisi];
  const mulai = Math.max(0, Math.min((posisi === -1 ? urut.length : posisi) - 3, urut.length - JUMLAH));
  const jalur = urut.slice(mulai, mulai + JUMLAH);
  const sebelum = posisi > 0 ? urut[posisi - 1].requiredPoin : 0;
  const maju = target ? Math.round(((points - sebelum) / (target.requiredPoin - sebelum)) * 100) : 100;

  return (
    <section aria-label="Target hadiah" className="isolate rounded-[22px] lg:rounded-[26px] bg-hero px-3.5 py-5 sm:p-8 flex flex-col gap-5 sm:gap-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="flex-[999_1_260px] text-2xl sm:text-[26px] leading-tight font-extrabold tracking-tight">
          {target ? `${formatPoints(target.requiredPoin - points)} poin lagi, ${target.name} jadi milikmu` : "Poinmu cukup untuk semua hadiah"}
        </h2>
        <Link href="/creator/submit" className="flex-[1_0_auto]">
          <Button size="lg" className="w-full">Kirim video</Button>
        </Link>
      </div>
      <ol className="grid" style={{ gridTemplateColumns: `repeat(${Math.max(jalur.length, 1)}, minmax(0, 1fr))` }}>
        {jalur.map((r, i) => {
          const dapat = r.requiredPoin <= points;
          const berikut = r.id === target?.id;
          return (
            <li key={r.id} className="relative flex flex-col items-center gap-1.5 text-center">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -z-10 top-[23px] sm:top-[34px] right-1/2 w-full h-[5px]"
                  style={{
                    background: dapat
                      ? "var(--aksen)"
                      : berikut
                      ? `linear-gradient(to right, var(--aksen) ${maju}%, var(--line) ${maju}%)`
                      : "var(--line)",
                  }}
                />
              )}
              <span
                className={cn(
                  "relative grid place-items-center w-[50px] h-[50px] sm:w-[72px] sm:h-[72px] rounded-full bg-card-surface border-[3px]",
                  dapat ? "border-aksen" : "border-border-subtle [&_img]:grayscale [&_img]:opacity-50"
                )}
              >
                <span className="scale-[.72] sm:scale-100">
                  <RewardImage reward={r} size={40} />
                </span>
              </span>
              <b className="px-0.5 text-[12px] sm:text-sm leading-tight line-clamp-2">{r.name.replace(/^Free Program |^Free |( Merchandise| Mr\.BOB Kampung Inggris| Mr\.BOB)$/g, "")}</b>
              <span className="text-[12px] sm:text-sm font-semibold text-text-secondary">{formatPoints(r.requiredPoin)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

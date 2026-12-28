"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Image as ImageIcon, Play } from "lucide-react";
import type { LeaderboardVideo } from "@/lib/types/leaderboard";
import { normalizeVideoUrl } from "@/lib/video-url";
import { ThumbnailModal } from "@/components/admin/thumbnail-modal";
import { Dialog } from "@/components/ui/dialog";
import { I3 } from "@/components/ui/i3";
import { formatPoints } from "@/lib/utils";

interface VideoGalleryProps {
  videos: LeaderboardVideo[];
  isAdmin?: boolean;
  onThumbnailChange?: (videoId: string, newUrl: string | null) => void;
}

/** Alamat pemutar resmi TikTok atau Instagram. Null kalau video tidak bisa diputar di dalam halaman. */
function getEmbedUrl(rawUrl: string): string | null {
  const { isValid, data } = normalizeVideoUrl(rawUrl);
  if (!isValid || !data?.displayId) return null;
  if (data.platform === "tiktok") {
    return /^[0-9]+$/.test(data.displayId) ? `https://www.tiktok.com/embed/v2/${data.displayId}` : null;
  }
  return `https://www.instagram.com/reel/${data.displayId}/embed/`;
}

const LATAR = ["bg-tint", "bg-emas", "bg-info/12", "bg-status-success/12"];
const namaPlatform = (v: LeaderboardVideo) => (v.platform.toLowerCase().includes("tiktok") ? "TikTok" : "Instagram Reels");
const alamat = (v: LeaderboardVideo) => (/^https?:\/\//i.test(v.videoUrl) ? v.videoUrl : `https://${v.videoUrl}`);

function Sampul({ video, urutan }: { video: LeaderboardVideo; urutan: number }) {
  const [gagal, setGagal] = useState<string | null>(null);
  if (video.thumbnailUrl && gagal !== video.thumbnailUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={video.thumbnailUrl}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setGagal(video.thumbnailUrl ?? null)}
        className="absolute inset-0 w-full h-full object-cover"
      />
    );
  }
  return (
    <span className={`absolute inset-0 grid place-items-center ${LATAR[urutan % LATAR.length]}`}>
      <I3 name="clapper_board" size={84} />
    </span>
  );
}

function Pemutar({ video }: { video: LeaderboardVideo }) {
  const embed = getEmbedUrl(video.videoUrl);
  const [siap, setSiap] = useState(false);
  const [lama, setLama] = useState(false);

  useEffect(() => {
    if (siap || !embed) return;
    const t = setTimeout(() => setLama(true), 9000);
    return () => clearTimeout(t);
  }, [siap, embed]);

  return (
    <div className="flex flex-col gap-3.5">
      <div className="relative mx-auto w-full max-w-[325px] h-[min(58dvh,578px)] rounded-[20px] overflow-hidden bg-card-elevated">
        {embed ? (
          <>
            {!siap && <span className="sk absolute inset-0" />}
            {lama && !siap && (
              <span className="absolute inset-0 grid place-items-center p-6 text-center text-sm font-semibold">
                Masih memuat, koneksi sedang lambat. Kamu juga bisa menontonnya langsung di {namaPlatform(video)}.
              </span>
            )}
            <iframe
              src={embed}
              title={`Video ${video.creatorName}`}
              className={`relative w-full h-full border-0 transition-opacity ${siap ? "opacity-100" : "opacity-0"}`}
              allow="encrypted-media; fullscreen; picture-in-picture"
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"
              onLoad={() => setSiap(true)}
            />
          </>
        ) : (
          <span className="absolute inset-0 grid place-items-center p-6 text-center text-sm font-semibold">
            Video ini hanya bisa ditonton di {namaPlatform(video)}.
          </span>
        )}
      </div>
      <div className="flex items-center justify-between">
        <b className="text-[17px]">{formatPoints(video.views)} views</b>
        <span className="emas">+{formatPoints(video.points)} Poin</span>
      </div>
      <a
        href={alamat(video)}
        target="_blank"
        rel="noopener noreferrer"
        className="tekan flex items-center justify-center gap-2 min-h-12 rounded-xl bg-tint text-brand-ink font-bold"
      >
        Tonton di {namaPlatform(video)}
        <ExternalLink size={18} strokeWidth={2.6} />
      </a>
    </div>
  );
}

export function VideoGallery({ videos, isAdmin = false, onThumbnailChange }: VideoGalleryProps) {
  const [dibuka, setDibuka] = useState<LeaderboardVideo | null>(null);
  const [gantiSampul, setGantiSampul] = useState<LeaderboardVideo | null>(null);
  const rak = useRef<HTMLDivElement>(null);

  const geser = (arah: 1 | -1) => {
    const el = rak.current;
    if (!el) return;
    const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: arah * el.clientWidth * 0.88, behavior: diam ? "auto" : "smooth" });
  };

  if (videos.length === 0) {
    return (
      <div className="rounded-[22px] bg-card-surface border border-border-subtle py-12 px-6 text-center font-semibold">
        Belum ada konten yang masuk leaderboard periode ini.
      </div>
    );
  }

  const panah = "tekan w-12 h-12 rounded-full bg-card-surface border border-border-subtle grid place-items-center";

  return (
    <div className="flex flex-col gap-4 min-w-0">
      <div
        ref={rak}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-pl-4 -mx-4 px-4 [scrollbar-width:none] lg:grid lg:grid-cols-5 lg:gap-x-4 lg:gap-y-7 lg:mx-0 lg:px-0 lg:overflow-visible"
      >
        {videos.map((v, i) => (
          <div key={v.id} className="basis-[56%] sm:basis-[30%] shrink-0 snap-start min-w-0 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={v.isAnonymous}
              onClick={() => setDibuka(v)}
              aria-label={v.isAnonymous ? "Video disembunyikan kreatornya" : `Putar video ${v.creatorName}`}
              className="tekan relative w-full aspect-[9/16] rounded-[20px] overflow-hidden"
            >
              {v.isAnonymous ? (
                <span className="absolute inset-0 bg-card-elevated grid place-items-center">
                  <I3 name="shield" size={72} />
                </span>
              ) : (
                <>
                  <Sampul video={v} urutan={i} />
                  <span className="absolute right-3 bottom-3 w-12.5 h-12.5 rounded-full bg-white/95 text-brand grid place-items-center shadow-[0_8px_24px_rgba(31,29,43,.22)]">
                    <Play size={22} fill="currentColor" className="ml-0.5" />
                  </span>
                </>
              )}
              <span className="pita absolute top-2.5 left-3">{v.rank}</span>
            </button>
            <div>
              <b className="block text-[17px] leading-tight truncate">{v.isAnonymous ? "Kreator anonim" : v.creatorName}</b>
              <span className="text-sm text-text-secondary">{namaPlatform(v)}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <b className="text-sm">{formatPoints(v.views)} views</b>
              <span className="emas text-sm !px-2.5 !py-1">+{formatPoints(v.points)} Poin</span>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setGantiSampul(v)}
                className="tekan min-h-11 rounded-xl border border-border-subtle bg-card-surface text-sm font-bold flex items-center justify-center gap-2"
              >
                <ImageIcon size={17} />
                Ganti gambar
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="flex lg:hidden items-center justify-between">
        <button type="button" className={panah} aria-label="Video sebelumnya" onClick={() => geser(-1)}>
          <ChevronLeft size={22} strokeWidth={2.6} />
        </button>
        <button type="button" className={panah} aria-label="Video berikutnya" onClick={() => geser(1)}>
          <ChevronRight size={22} strokeWidth={2.6} />
        </button>
      </div>

      <Dialog
        isOpen={!!dibuka}
        onClose={() => setDibuka(null)}
        title={dibuka?.creatorName}
        description={dibuka ? namaPlatform(dibuka) : undefined}
        className="max-w-sm"
      >
        {dibuka && <Pemutar key={dibuka.id} video={dibuka} />}
      </Dialog>

      {gantiSampul && (
        <ThumbnailModal
          isOpen
          onClose={() => setGantiSampul(null)}
          submissionId={gantiSampul.id}
          videoUrl={gantiSampul.videoUrl}
          platform={gantiSampul.platform}
          creatorName={gantiSampul.creatorName}
          currentThumbnailUrl={gantiSampul.thumbnailUrl}
          onSuccess={(newUrl) => onThumbnailChange?.(gantiSampul.id, newUrl)}
        />
      )}
    </div>
  );
}

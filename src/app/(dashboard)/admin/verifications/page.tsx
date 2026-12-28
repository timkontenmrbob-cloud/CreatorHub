"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ExternalLink, Image as ImageIcon, Search } from "lucide-react";
import { ThumbnailModal } from "@/components/admin/thumbnail-modal";
import { AreaTeks } from "@/components/ui/area-teks";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { I3 } from "@/components/ui/i3";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { useAuth } from "@/lib/context/auth-context";
import { STATUS_VIDEO } from "@/lib/submission-status";
import {
  approveSubmission,
  fetchAdminSubmissions,
  fetchSubmissionDetail,
  rejectSubmission,
  requestAdditionalEvidence,
} from "@/lib/supabase/submissions";
import type { AdminSubmissionItem, SubmissionStatus } from "@/lib/types/submission";
import { calculatePointsFromViews, formatDate, formatPoints, formatShortDateWIB } from "@/lib/utils";

type Saringan = "menunggu" | "bukti" | "setuju" | "tolak";

const SARINGAN: { id: Saringan; label: string; status: SubmissionStatus[] }[] = [
  { id: "menunggu", label: "Menunggu", status: ["submitted", "under_review"] },
  { id: "bukti", label: "Perlu bukti", status: ["requires_revision"] },
  { id: "setuju", label: "Disetujui", status: ["approved"] },
  { id: "tolak", label: "Ditolak", status: ["rejected"] },
];

const KEPUTUSAN = {
  tolak: { judul: "Tolak video ini?", label: "Alasan untuk kreator", tombol: "Tolak video" },
  bukti: { judul: "Minta bukti", label: "Bukti apa yang dibutuhkan?", tombol: "Kirim permintaan" },
};

/** Hari ke-1 adalah hari posting, batasnya hari ke-30 pukul 23:59 WIB. */
function lewatBatas(v: AdminSubmissionItem): boolean {
  const posting = new Date(`${v.postingDate}T00:00:00+07:00`).getTime();
  return new Date(v.submittedAt).getTime() >= posting + 30 * 24 * 60 * 60 * 1000;
}

export default function AdminVerificationsPage() {
  const { user } = useAuth();
  const [semua, setSemua] = useState<AdminSubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saringan, setSaringan] = useState<Saringan>("menunggu");
  const [cari, setCari] = useState("");
  const [pilihan, setPilihan] = useState<string | null>(null);
  const [pesan, setPesan] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const muat = useCallback(
    () =>
      fetchAdminSubmissions()
        .then(setSemua)
        .catch(() => setPesan({ type: "error", message: "Daftar video belum bisa dibuka. Coba lagi." }))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    void muat();
  }, [muat]);

  const jumlah = useMemo(
    () => Object.fromEntries(SARINGAN.map((s) => [s.id, semua.filter((v) => s.status.includes(v.status)).length])) as Record<Saringan, number>,
    [semua]
  );

  const daftar = useMemo(() => {
    const status = SARINGAN.find((s) => s.id === saringan)!.status;
    const kata = cari.trim().toLowerCase();
    const hasil = semua.filter(
      (v) => status.includes(v.status) && (!kata || `${v.creatorName} ${v.creatorEmail} ${v.videoUrl}`.toLowerCase().includes(kata))
    );
    // Yang paling lama menunggu dicek duluan.
    return saringan === "menunggu" ? hasil.reverse() : hasil;
  }, [semua, saringan, cari]);

  // Di komputer video pertama langsung terbuka. Di HP daftar tampil dulu.
  const terbuka = daftar.find((v) => v.id === pilihan) ?? null;
  const tampil = terbuka ?? daftar[0] ?? null;

  const selesai = async (message: string) => {
    setPesan({ type: "success", message });
    setPilihan(null);
    await muat();
  };

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <PageTitle>Cek video</PageTitle>

      {pesan && (
        <Notice type={pesan.type} onClose={() => setPesan(null)}>
          {pesan.message}
        </Notice>
      )}

      <div role="group" aria-label="Status video" className={`grid grid-cols-4 gap-2 sm:gap-3.5 ${terbuka ? "max-lg:hidden" : ""}`}>
        {SARINGAN.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={saringan === s.id}
            onClick={() => {
              setSaringan(s.id);
              setPilihan(null);
            }}
            className={`tekan min-w-0 rounded-[18px] sm:rounded-[22px] bg-card-surface border-2 px-1 py-3 sm:p-5 text-center sm:text-left ${
              saringan === s.id ? "border-aksen" : "border-border-subtle"
            }`}
          >
            <b className="block text-[22px] sm:text-[32px] leading-tight font-extrabold tabular-nums">{loading ? "–" : jumlah[s.id]}</b>
            <span className="text-[12px] sm:text-sm text-text-secondary">{s.label}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="sk h-[560px]" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(270px,1fr)_minmax(0,2.2fr)] items-start">
          <Card aria-label="Antrean" className={`p-3 flex flex-col gap-1 ${terbuka ? "max-lg:hidden" : ""}`}>
            <Input
              aria-label="Cari video"
              placeholder="Cari nama atau link"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              leftIcon={<Search className="w-4.5 h-4.5" />}
              className="mb-1"
            />
            {daftar.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-10 text-center font-semibold">
                <I3 name={cari ? "eyes" : "check_mark_button"} size={56} />
                {cari ? "Tidak ketemu" : saringan === "menunggu" ? "Semua video sudah dicek" : "Belum ada"}
              </div>
            )}
            <div className="flex flex-col gap-1 lg:max-h-[620px] lg:overflow-y-auto">
              {daftar.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setPilihan(v.id)}
                  aria-current={tampil?.id === v.id}
                  className={`flex items-center gap-3 p-3 rounded-2xl text-left hover:bg-card-elevated ${tampil?.id === v.id ? "lg:bg-tint" : ""}`}
                >
                  <Avatar name={v.creatorName} src={v.creatorAvatar || undefined} />
                  <span className="flex-1 min-w-0">
                    <b className="block truncate">{v.creatorName}</b>
                    <span className="text-sm text-text-secondary">{v.platform === "tiktok" ? "TikTok" : "Reels"}</span>
                  </span>
                  <span className="text-right">
                    <b className="block text-sm">{formatPoints(v.claimedViews)}</b>
                    <span className="text-sm text-text-secondary">{formatShortDateWIB(v.submittedAt)}</span>
                  </span>
                </button>
              ))}
            </div>
          </Card>

          {tampil && user && (
            <div className={terbuka ? "" : "max-lg:hidden"}>
              <button type="button" onClick={() => setPilihan(null)} className="lg:hidden min-h-11 mb-2 flex items-center gap-1 font-bold text-brand-ink">
                <ChevronLeft className="w-5 h-5" />
                Antrean
              </button>
              <Rincian key={`${tampil.id}-${tampil.updatedAt}`} video={tampil} adminId={user.uid} onDone={selesai} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Rincian({ video, adminId, onDone }: { video: AdminSubmissionItem; adminId: string; onDone: (pesan: string) => Promise<void> }) {
  const [detail, setDetail] = useState<AdminSubmissionItem | null>(null);
  const [views, setViews] = useState(video.verifiedViews ?? video.claimedViews);
  const [fotoKe, setFotoKe] = useState(0);
  const [perbesar, setPerbesar] = useState(false);
  const [sampul, setSampul] = useState(false);
  const [putusan, setPutusan] = useState<"tolak" | "bukti" | null>(null);
  const [alasan, setAlasan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchSubmissionDetail(video.id).then((d) => {
      if (active) setDetail(d ?? video);
    });
    return () => {
      active = false;
    };
  }, [video]);

  const bukti = detail?.evidence ?? [];
  const foto = bukti[Math.min(fotoKe, bukti.length - 1)];
  const poin = calculatePointsFromViews(views);
  const platform = video.platform === "tiktok" ? "TikTok" : "Instagram";
  const final = video.status === "approved" || video.status === "rejected";
  const terlaluBanyak = views > video.claimedViews;

  const kerjakan = async (kerja: () => Promise<unknown>, pesan: string) => {
    setSibuk(true);
    setGagal(null);
    try {
      await kerja();
      await onDone(pesan);
    } catch (e) {
      setGagal(e instanceof Error && e.message ? e.message : "Belum berhasil. Coba lagi.");
      setSibuk(false);
    }
  };

  const setujui = () =>
    kerjakan(() => approveSubmission(video.id, adminId, { verifiedViews: views }), `${video.creatorName} dapat ${formatPoints(poin)} poin.`);

  const putuskan = () => {
    const isi = alasan.trim();
    if (!isi) return setGagal("Tulis dulu, supaya kreator tahu.");
    return putusan === "tolak"
      ? kerjakan(() => rejectSubmission(video.id, adminId, { rejectionReason: isi }), `Video ${video.creatorName} ditolak.`)
      : kerjakan(() => requestAdditionalEvidence(video.id, adminId, { requestNotes: isi }), `Permintaan bukti terkirim ke ${video.creatorName}.`);
  };

  return (
    <Card aria-label="Rincian video" className="p-4 sm:p-6 grid gap-5 sm:gap-6.5 sm:grid-cols-[236px_minmax(0,1fr)]">
      <div className="flex flex-col gap-2.5">
        {!detail ? (
          <div className="sk aspect-[9/16] max-h-[420px] w-full" />
        ) : foto?.publicUrl ? (
          <button type="button" onClick={() => setPerbesar(true)} aria-label="Perbesar screenshot" className="tekan aspect-[9/16] max-h-[420px] w-full rounded-[20px] overflow-hidden border border-border-subtle bg-card-elevated">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={foto.publicUrl} alt="Screenshot insight" className="w-full h-full object-contain" />
          </button>
        ) : (
          <div className="aspect-[9/16] max-h-[420px] w-full rounded-[20px] bg-card-elevated grid place-items-center p-6 text-center text-sm font-semibold text-text-secondary">
            {foto ? "Screenshot sudah dihapus otomatis" : "Tidak ada screenshot"}
          </div>
        )}
        {bukti.length > 1 && (
          <div className="flex gap-2">
            {bukti.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={i === fotoKe}
                onClick={() => setFotoKe(i)}
                className={`tekan flex-1 min-h-11 rounded-xl text-sm font-bold ${i === fotoKe ? "bg-tint text-brand-ink" : "bg-card-elevated"}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="min-w-0 flex flex-col gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="flex-1 min-w-0 text-[25px] leading-tight font-extrabold tracking-tight truncate">{video.creatorName}</h2>
            <Badge variant={STATUS_VIDEO[video.status].variant}>{STATUS_VIDEO[video.status].label}</Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={/^https?:\/\//i.test(video.videoUrl) ? video.videoUrl : `https://${video.videoUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="tekan inline-flex items-center gap-2 min-h-11 px-5 rounded-full bg-tint text-brand-ink font-bold"
            >
              Buka video di {platform}
              <ExternalLink className="w-4.5 h-4.5" />
            </a>
            {video.status === "approved" && (
              <button type="button" onClick={() => setSampul(true)} className="tekan inline-flex items-center gap-2 min-h-11 px-5 rounded-full border border-border-subtle font-bold">
                <ImageIcon className="w-4.5 h-4.5" />
                Ganti gambar
              </button>
            )}
          </div>
        </div>

        <dl className="border-y border-border-subtle divide-y divide-border-subtle">
          {[
            ["Diposting", formatDate(video.postingDate)],
            ["Views dari kreator", formatPoints(video.claimedViews)],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3">
              <dt className="text-text-secondary">{k}</dt>
              <dd className="font-bold">{v}</dd>
            </div>
          ))}
        </dl>

        {lewatBatas(video) && <Notice type="warning">Dikirim lewat dari 30 hari setelah posting.</Notice>}
        {video.adminNotes && <p className="rounded-2xl bg-card-elevated p-3.5 text-sm">{video.adminNotes}</p>}

        {final ? (
          video.status === "approved" && (
            <div className="flex items-center justify-between rounded-2xl bg-hero px-4 py-3.5">
              <b>Poin yang diberikan</b>
              <span className="emas text-[19px]">
                <I3 name="coin" size={24} />
                {formatPoints(video.approvedPoints ?? 0)}
              </span>
            </div>
          )
        ) : (
          <>
            <Input
              label="Views di screenshot"
              inputMode="numeric"
              value={views ? formatPoints(views) : ""}
              onChange={(e) => setViews(Number(e.target.value.replace(/\D/g, "").slice(0, 10)))}
              error={terlaluBanyak ? "Tidak boleh lebih dari views dari kreator." : undefined}
              className="text-xl font-bold"
            />
            <div className="flex items-center justify-between rounded-2xl bg-hero px-4 py-3.5">
              <b>Poin yang masuk</b>
              <span className="emas text-[19px]">
                <I3 name="coin" size={24} />
                {formatPoints(poin)}
              </span>
            </div>
            {gagal && !putusan && <Notice type="error">{gagal}</Notice>}
            <div className="mt-auto grid grid-cols-2 gap-2.5">
              <Button size="lg" className="col-span-2" onClick={setujui} isLoading={sibuk && !putusan} disabled={sibuk || !poin || terlaluBanyak}>
                Setujui, beri {formatPoints(poin)} poin
              </Button>
              {(["bukti", "tolak"] as const).map((p) => (
                <Button
                  key={p}
                  variant="outline"
                  disabled={sibuk}
                  onClick={() => {
                    setAlasan("");
                    setGagal(null);
                    setPutusan(p);
                  }}
                >
                  {p === "bukti" ? "Minta bukti" : "Tolak"}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>

      <Dialog isOpen={!!putusan} onClose={() => !sibuk && setPutusan(null)} title={putusan ? KEPUTUSAN[putusan].judul : undefined} className="max-w-md">
        {putusan && (
          <div className="flex flex-col gap-4">
            <AreaTeks label={KEPUTUSAN[putusan].label} value={alasan} onChange={(e) => setAlasan(e.target.value)} autoFocus />
            {gagal && <Notice type="error">{gagal}</Notice>}
            <Button size="lg" variant={putusan === "tolak" ? "danger" : "primary"} onClick={putuskan} isLoading={sibuk}>
              {KEPUTUSAN[putusan].tombol}
            </Button>
          </div>
        )}
      </Dialog>

      <Dialog isOpen={perbesar} onClose={() => setPerbesar(false)} title="Screenshot insight" className="max-w-2xl max-h-[94dvh] overflow-y-auto">
        {foto?.publicUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={foto.publicUrl} alt="Screenshot insight" className="w-full rounded-2xl" />
        )}
      </Dialog>

      {sampul && (
        <ThumbnailModal
          isOpen
          onClose={() => setSampul(false)}
          submissionId={video.id}
          videoUrl={video.videoUrl}
          platform={video.platform}
          creatorName={video.creatorName}
          onSuccess={() => {}}
        />
      )}
    </Card>
  );
}

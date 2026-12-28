"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { ProgramSatuan } from "@/components/admin/program-satuan";
import { PilihProgram } from "@/components/rewards/pilih-program";
import { kelasSatuan } from "@/lib/program";
import { PeriodeKelas } from "@/components/admin/periode-kelas";
import { RewardImage } from "@/components/rewards/reward-image";
import { AreaTeks } from "@/components/ui/area-teks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Pilih } from "@/components/ui/pilih";
import { PageTitle } from "@/components/ui/page-title";
import { useAuth } from "@/lib/context/auth-context";
import { nomorWA } from "@/lib/content";
import { LABEL_CARA, bacaJadwal, bacaPengiriman, berupaTiket, kodeTiket, programTiket, tanggalPanjang, tulisJadwal } from "@/lib/klaim";
import { daftarPeriode, sudahPenuh, type PeriodePenuh } from "@/lib/periode";
import { fetchPeriodePenuh, fetchProgramTutup } from "@/lib/supabase/editor";
import { fetchAdminRedemptions, processAdminRedemption } from "@/lib/supabase/rewards";
import type { Redemption, RedemptionStatus } from "@/lib/types/reward";
import { formatPoints, formatShortDateWIB } from "@/lib/utils";

const SARINGAN: { id: RedemptionStatus; label: string }[] = [
  { id: "pending", label: "Menunggu" },
  { id: "processing", label: "Diproses" },
  { id: "ready", label: "Siap" },
  { id: "completed", label: "Selesai" },
  { id: "rejected", label: "Ditolak" },
];

const LANJUT: Partial<Record<RedemptionStatus, { ke: "processing" | "ready" | "completed"; tombol: string }>> = {
  pending: { ke: "processing", tombol: "Mulai proses" },
  processing: { ke: "ready", tombol: "Tandai siap" },
  ready: { ke: "completed", tombol: "Tandai selesai" },
};

// Kelas tidak dikemas atau dikirim, jadi langsung dari menunggu ke terjadwal.
const LANJUT_KELAS: typeof LANJUT = {
  pending: { ke: "ready", tombol: "Simpan jadwal" },
  processing: { ke: "ready", tombol: "Simpan jadwal" },
  ready: { ke: "completed", tombol: "Sudah masuk kelas" },
};

const LANJUT_VOUCHER: typeof LANJUT = {
  ready: { ke: "completed", tombol: "Tandai sudah dipakai" },
};

const gambar = (r: Redemption) => ({
  id: r.rewardId,
  name: r.rewardNameSnapshot,
  requiredPoin: r.requiredPointsSnapshot,
  category: "Merchandise" as const,
  rewardType: r.rewardType ?? ("merchandise" as const),
  stock: null,
  description: "",
  isAvailable: true,
  image: r.rewardImage,
});

export default function AdminRedemptionsPage() {
  const { user } = useAuth();
  const [semua, setSemua] = useState<Redemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saringan, setSaringan] = useState<RedemptionStatus>("pending");
  const [dibuka, setDibuka] = useState<Redemption | null>(null);
  const [catatan, setCatatan] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [penuh, setPenuh] = useState<PeriodePenuh>({});
  const [program, setProgram] = useState("");
  const [programTutup, setProgramTutup] = useState<string[]>([]);
  const [aturProgram, setAturProgram] = useState(false);
  const [aturPeriode, setAturPeriode] = useState(false);
  const [cari, setCari] = useState("");
  const [menolak, setMenolak] = useState(false);
  const [alasan, setAlasan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  const muat = useCallback(
    () =>
      fetchAdminRedemptions("all")
        .then(setSemua)
        .catch((e) => console.error("Error loading admin redemptions:", e))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    void muat();
    fetchProgramTutup().then(setProgramTutup).catch(() => {});
    fetchPeriodePenuh().then(setPenuh).catch(() => {});
  }, [muat]);

  const buka = (r: Redemption) => {
    setDibuka(r);
    const jadwal = r.rewardType === "class_program" ? bacaJadwal(r.fulfillmentNotes) : { tanggal: "", program: "", catatan: r.fulfillmentNotes || "" };
    setTanggal(jadwal.tanggal);
    setProgram(r.rewardType === "class_program" && kelasSatuan(r.rewardNameSnapshot) ? programTiket(r) : "");
    setCatatan(jadwal.catatan);
    setAlasan("");
    setMenolak(false);
    setGagal(null);
  };

  const kelas = dibuka?.rewardType === "class_program";
  const satuan = kelas && kelasSatuan(dibuka.rewardNameSnapshot);
  const voucher = dibuka?.rewardType === "voucher";

  const kerjakan = async (action: "processing" | "ready" | "completed" | "reject") => {
    if (!dibuka || !user) return;
    if (action === "reject" && !alasan.trim()) return setGagal("Tulis alasannya, supaya kreator tahu.");
    if (satuan && action !== "reject" && !program) return setGagal("Pilih programnya dulu.");
    if (kelas && action === "ready" && !tanggal) return setGagal("Pilih periodenya dulu.");
    setSibuk(true);
    setGagal(null);
    try {
      // Dicek ulang ke database, karena admin lain bisa baru saja menandai periodenya penuh.
      if (kelas && action === "ready" && tanggal !== bacaJadwal(dibuka.fulfillmentNotes).tanggal) {
        const terbaru = await fetchPeriodePenuh();
        setPenuh(terbaru);
        if (sudahPenuh(terbaru, tanggal, dibuka.rewardId)) throw new Error("Periode ini sudah penuh. Pilih periode lain.");
      }
      await processAdminRedemption({
        redemptionId: dibuka.id,
        adminId: user.uid,
        action,
        fulfillmentNotes: (kelas ? tulisJadwal({ tanggal, program, catatan }) : catatan.trim()) || undefined,
        rejectionReason: action === "reject" ? alasan.trim() : undefined,
      });
      setPesan(
        action === "reject"
          ? `Ditolak. Poin ${dibuka.creatorName} sudah dikembalikan.`
          : `${dibuka.rewardNameSnapshot} pindah ke ${SARINGAN.find((s) => s.id === action)!.label}.`
      );
      setDibuka(null);
      await muat();
    } catch (e) {
      setGagal(e instanceof Error && e.message ? e.message : "Belum berhasil. Coba lagi.");
    } finally {
      setSibuk(false);
    }
  };

  // Kode tiket atau nama dicari di semua status, supaya tiket yang sudah dipakai juga ketahuan.
  const kata = cari.trim().toLowerCase();
  const daftar = semua.filter((r) =>
    kata
      ? (berupaTiket(r.rewardType) && kodeTiket(r.id).toLowerCase().includes(kata)) || r.creatorName?.toLowerCase().includes(kata)
      : r.status === saringan
  );
  const lanjut = dibuka ? (kelas ? LANJUT_KELAS : voucher ? LANJUT_VOUCHER : LANJUT)[dibuka.status] : undefined;
  const barang = dibuka?.rewardType === "merchandise";
  const kirim = barang ? bacaPengiriman(dibuka?.shippingAddress) : null;
  const ambil = kirim?.cara === "ambil";

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <PageTitle
        action={
          <div className="flex gap-2.5">
            <Button variant="outline" onClick={() => setAturPeriode(true)}>
              Periode kelas
            </Button>
            <Button variant="outline" onClick={() => setAturProgram(true)}>
              Program satuan
            </Button>
          </div>
        }
      >
        Permintaan hadiah
      </PageTitle>
      <ProgramSatuan isOpen={aturProgram} onClose={() => setAturProgram(false)} tutup={programTutup} onUbah={setProgramTutup} />
      <PeriodeKelas isOpen={aturPeriode} onClose={() => setAturPeriode(false)} penuh={penuh} onUbah={setPenuh} penukaran={semua} />
      {pesan && (
        <Notice type="success" onClose={() => setPesan(null)}>
          {pesan}
        </Notice>
      )}

      <div role="group" aria-label="Status permintaan" className="grid grid-cols-5 gap-1.5 sm:gap-3.5">
        {SARINGAN.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={saringan === s.id}
            onClick={() => setSaringan(s.id)}
            className={`tekan min-w-0 rounded-[18px] sm:rounded-[22px] bg-card-surface border-2 px-0.5 py-3 sm:p-5 text-center sm:text-left ${
              saringan === s.id ? "border-aksen" : "border-border-subtle"
            }`}
          >
            <b className="block text-[22px] sm:text-[32px] leading-tight font-extrabold tabular-nums">
              {loading ? "–" : semua.filter((r) => r.status === s.id).length}
            </b>
            <span className="text-[12px] sm:text-sm text-text-secondary">{s.label}</span>
          </button>
        ))}
      </div>

      <Input
        aria-label="Cari kode tiket atau nama"
        placeholder="Cari kode tiket atau nama"
        value={cari}
        onChange={(e) => setCari(e.target.value)}
        leftIcon={<Search className="w-4.5 h-4.5" />}
        autoComplete="off"
      />

      {loading ? (
        <div className="sk h-80" />
      ) : daftar.length === 0 ? (
        <EmptyState icon="package" title={kata ? "Tidak ketemu" : saringan === "pending" ? "Tidak ada yang menunggu" : "Belum ada"} />
      ) : (
        <Card className="px-4 sm:px-5 py-1">
          {daftar.map((r) => (
            <button key={r.id} type="button" onClick={() => buka(r)} className="w-full flex items-center gap-3.5 py-3.5 text-left border-t border-border-subtle first:border-0">
              <RewardImage reward={gambar(r)} size={48} />
              <span className="flex-1 min-w-0">
                <b className="block leading-tight">{r.rewardNameSnapshot}</b>
                <span className="block text-sm text-text-secondary truncate">{r.creatorName}</span>
              </span>
              <span className="hidden sm:inline-flex emas text-sm">{formatPoints(r.requiredPointsSnapshot)}</span>
              <span className="sm:w-24 text-right text-sm text-text-secondary">
                {kata ? SARINGAN.find((s) => s.id === r.status)!.label : formatShortDateWIB(r.requestedAt)}
              </span>
            </button>
          ))}
        </Card>
      )}

      <Dialog isOpen={!!dibuka} onClose={() => !sibuk && setDibuka(null)} title={dibuka?.rewardNameSnapshot} className="max-w-lg max-h-[90dvh] overflow-y-auto">
        {dibuka && (
          <div className="flex flex-col gap-4">
            <dl className="border-y border-border-subtle divide-y divide-border-subtle">
              {[
                [voucher ? "Kode voucher" : "Kode tiket", kelas || voucher ? kodeTiket(dibuka.id) : null],
                ["Kreator", dibuka.creatorName],
                ["Poin", formatPoints(dibuka.requiredPointsSnapshot)],
                [kelas || voucher ? "Atas nama" : "Penerima", dibuka.recipientName],
                ["Program", !lanjut ? program : null],
                ["Masuk kelas", !lanjut && tanggal ? tanggalPanjang(tanggal) : null],
                ["Ukuran", kirim?.ukuran],
                ["Cara terima", kirim && LABEL_CARA[kirim.cara]],
                ["Alamat", kirim?.alamat],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-3">
                    <dt className="text-text-secondary">{k}</dt>
                    <dd className="font-bold text-right select-text whitespace-pre-line break-words min-w-0">{v}</dd>
                  </div>
                ))}
            </dl>
            {dibuka.contactWhatsapp && (
              <a
                href={`https://wa.me/${nomorWA(dibuka.contactWhatsapp)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tekan self-start inline-flex items-center gap-2 min-h-11 px-5 rounded-full bg-tint text-brand-ink font-bold"
              >
                Chat {dibuka.contactWhatsapp}
                <ExternalLink className="w-4.5 h-4.5" />
              </a>
            )}

            {!lanjut ? (
              <>
                <Badge className="self-start" variant={dibuka.status === "completed" ? "success" : "error"}>
                  {SARINGAN.find((s) => s.id === dibuka.status)!.label}
                </Badge>
                {(dibuka.rejectionReason || catatan) && <p>{dibuka.rejectionReason || catatan}</p>}
              </>
            ) : menolak ? (
              <>
                <AreaTeks label="Alasan untuk kreator" value={alasan} onChange={(e) => setAlasan(e.target.value)} autoFocus />
                {gagal && <Notice type="error">{gagal}</Notice>}
                <div className="flex flex-col sm:flex-row-reverse gap-2.5">
                  <Button size="lg" variant="danger" className="flex-1" onClick={() => kerjakan("reject")} isLoading={sibuk}>
                    Tolak, kembalikan poin
                  </Button>
                  <Button size="lg" variant="outline" className="flex-1" onClick={() => setMenolak(false)} disabled={sibuk}>
                    Kembali
                  </Button>
                </div>
              </>
            ) : (
              <>
                {satuan && <PilihProgram value={program} onChange={setProgram} tutup={programTutup} />}
                {kelas && (
                  <Pilih
                    label="Periode masuk"
                    value={tanggal}
                    onChange={setTanggal}
                    options={[...new Set([bacaJadwal(dibuka.fulfillmentNotes).tanggal, ...daftarPeriode()])]
                      .filter(Boolean)
                      .sort()
                      .map((t) => ({
                        value: t,
                        label: tanggalPanjang(t),
                        ...(sudahPenuh(penuh, t, dibuka.rewardId) && { mati: true, ket: "Penuh" }),
                      }))}
                  />
                )}
                <Input label={kelas || voucher || ambil ? "Catatan untuk kreator" : barang ? "Nomor resi" : "Kode atau info untuk kreator"} value={catatan} onChange={(e) => setCatatan(e.target.value)} />
                {gagal && <Notice type="error">{gagal}</Notice>}
                <div className="flex flex-col sm:flex-row-reverse gap-2.5">
                  <Button size="lg" className="flex-1" onClick={() => kerjakan(lanjut.ke)} isLoading={sibuk}>
                    {lanjut.tombol}
                  </Button>
                  {kelas && dibuka.status === "ready" && (
                    <Button size="lg" variant="secondary" className="flex-1" onClick={() => kerjakan("ready")} disabled={sibuk}>
                      Ubah jadwal
                    </Button>
                  )}
                  <Button size="lg" variant="outline" className="flex-1" onClick={() => setMenolak(true)} disabled={sibuk}>
                    Tolak
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}

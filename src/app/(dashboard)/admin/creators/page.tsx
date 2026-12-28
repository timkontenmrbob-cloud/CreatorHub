"use client";

import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { I3 } from "@/components/ui/i3";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { Tabs } from "@/components/ui/tabs";
import { nomorWA } from "@/lib/content";
import { refreshLanding } from "@/lib/actions/landing";
import { reducePoints, updateCreator } from "@/lib/supabase/editor";
import { fetchCreatorsWithBalances, issuePointsLot, type CreatorBalance } from "@/lib/supabase/wallet";
import { formatPoints } from "@/lib/utils";

export default function AdminCreatorsPage() {
  const [kreator, setKreator] = useState<CreatorBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [cari, setCari] = useState("");
  const [dibuka, setDibuka] = useState<string | null>(null);

  const muat = useCallback(
    () =>
      fetchCreatorsWithBalances()
        .then(setKreator)
        .catch((e) => console.error("Error loading creators:", e))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    void muat();
  }, [muat]);

  const kata = cari.trim().toLowerCase();
  const daftar = kreator.filter((k) => `${k.fullName} ${k.email} ${k.tiktokUsername} ${k.instagramUsername}`.toLowerCase().includes(kata));
  const terpilih = kreator.find((k) => k.id === dibuka);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <PageTitle>Kreator</PageTitle>
      <Input aria-label="Cari kreator" placeholder="Cari nama, email, atau username" value={cari} onChange={(e) => setCari(e.target.value)} leftIcon={<Search className="w-4.5 h-4.5" />} />

      {loading ? (
        <div className="sk h-96" />
      ) : daftar.length === 0 ? (
        <EmptyState icon="person" title={kata ? "Tidak ketemu" : "Belum ada kreator"} />
      ) : (
        <Card className="px-4 sm:px-5 py-1">
          {daftar.map((k) => (
            <button key={k.id} type="button" onClick={() => setDibuka(k.id)} className="w-full flex items-center gap-3.5 py-3.5 text-left border-t border-border-subtle first:border-0">
              <Avatar name={k.fullName} src={k.avatarUrl || undefined} size="lg" />
              <span className="flex-1 min-w-0">
                <b className="block truncate">{k.fullName}</b>
                <span className="block text-sm text-text-secondary truncate">
                  {k.tiktokUsername || k.instagramUsername ? `@${k.tiktokUsername || k.instagramUsername}` : k.email}
                </span>
              </span>
              <span className="emas">{formatPoints(k.availablePoints)} poin</span>
            </button>
          ))}
        </Card>
      )}

      <Dialog isOpen={!!terpilih} onClose={() => setDibuka(null)} title={terpilih?.fullName} description={terpilih?.email} className="max-w-lg max-h-[90dvh] overflow-y-auto">
        {terpilih && <EditKreator key={terpilih.id} kreator={terpilih} onSaved={muat} />}
      </Dialog>
    </div>
  );
}

function EditKreator({ kreator, onSaved }: { kreator: CreatorBalance; onSaved: () => Promise<void> }) {
  const awal = {
    fullName: kreator.fullName,
    tiktokUsername: kreator.tiktokUsername,
    instagramUsername: kreator.instagramUsername,
    whatsappNumber: kreator.whatsappNumber,
  };
  const [profil, setProfil] = useState(awal);
  const [arah, setArah] = useState<"tambah" | "kurangi">("tambah");
  const [jumlah, setJumlah] = useState(0);
  const [alasan, setAlasan] = useState("");
  // Kunci yang sama dipakai saat mencoba ulang, supaya poin tidak masuk dua kali.
  const [kunci, setKunci] = useState(() => crypto.randomUUID());
  const [sibuk, setSibuk] = useState<"profil" | "poin" | null>(null);
  const [pesan, setPesan] = useState<{ di: "profil" | "poin"; type: "success" | "error"; isi: string } | null>(null);

  const berubah = (Object.keys(awal) as (keyof typeof awal)[]).some((k) => awal[k] !== profil[k]);
  const sisa = kreator.availablePoints + (arah === "tambah" ? jumlah : -jumlah);

  const kerjakan = async (di: "profil" | "poin", kerja: () => Promise<unknown>, isi: string) => {
    setSibuk(di);
    setPesan(null);
    try {
      await kerja();
      await Promise.all([onSaved(), refreshLanding().catch(() => {})]);
      setPesan({ di, type: "success", isi });
      return true;
    } catch (e) {
      setPesan({ di, type: "error", isi: e instanceof Error && e.message ? e.message : "Belum berhasil. Coba lagi." });
      return false;
    } finally {
      setSibuk(null);
    }
  };

  const simpanPoin = async () => {
    if (alasan.trim().length < 3) return setPesan({ di: "poin", type: "error", isi: "Tulis alasannya dulu." });
    const ok = await kerjakan(
      "poin",
      () =>
        arah === "tambah"
          ? issuePointsLot(kreator.id, jumlah, "bonus", undefined, alasan.trim(), kunci)
          : reducePoints(kreator.id, jumlah, alasan.trim(), kunci),
      `${arah === "tambah" ? "Ditambah" : "Dikurangi"} ${formatPoints(jumlah)} poin.`
    );
    if (!ok) return;
    setJumlah(0);
    setAlasan("");
    setKunci(crypto.randomUUID());
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-[22px] bg-hero p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <b>Poin sekarang</b>
          <span className="emas text-xl">
            <I3 name="coin" size={26} />
            {formatPoints(kreator.availablePoints)}
          </span>
        </div>
        <Tabs
          label="Ubah poin"
          value={arah}
          onChange={setArah}
          items={[
            { value: "tambah", label: "Tambah" },
            { value: "kurangi", label: "Kurangi" },
          ]}
        />
        <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-2.5">
          <Input label="Poin" inputMode="numeric" placeholder="0" value={jumlah ? formatPoints(jumlah) : ""} onChange={(e) => setJumlah(Number(e.target.value.replace(/\D/g, "").slice(0, 7)))} />
          <Input label="Alasan" placeholder="Tampil di riwayat kreator" value={alasan} onChange={(e) => setAlasan(e.target.value)} />
        </div>
        {pesan?.di === "poin" && <Notice type={pesan.type}>{pesan.isi}</Notice>}
        <Button size="lg" onClick={simpanPoin} isLoading={sibuk === "poin"} disabled={!jumlah || sisa < 0}>
          {sisa < 0 ? "Poinnya tidak cukup" : jumlah ? `Jadikan ${formatPoints(sisa)} poin` : "Ubah poin"}
        </Button>
      </section>

      <section className="flex flex-col gap-4">
        <Input label="Nama" value={profil.fullName} onChange={(e) => setProfil({ ...profil, fullName: e.target.value })} />
        <div className="grid grid-cols-2 gap-2.5">
          <Input label="TikTok" value={profil.tiktokUsername} onChange={(e) => setProfil({ ...profil, tiktokUsername: e.target.value })} />
          <Input label="Instagram" value={profil.instagramUsername} onChange={(e) => setProfil({ ...profil, instagramUsername: e.target.value })} />
        </div>
        <Input label="WhatsApp" type="tel" value={profil.whatsappNumber} onChange={(e) => setProfil({ ...profil, whatsappNumber: e.target.value })} />
        {pesan?.di === "profil" && <Notice type={pesan.type}>{pesan.isi}</Notice>}
        <div className="flex gap-2.5">
          {kreator.whatsappNumber && (
            <a href={`https://wa.me/${nomorWA(kreator.whatsappNumber)}`} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline">
                Chat
                <ExternalLink className="w-4 h-4" />
              </Button>
            </a>
          )}
          <Button
            size="lg"
            variant="secondary"
            className="flex-1"
            disabled={!berubah || !profil.fullName.trim()}
            isLoading={sibuk === "profil"}
            onClick={() => kerjakan("profil", () => updateCreator(kreator.id, profil), "Profil tersimpan.")}
          >
            Simpan profil
          </Button>
        </div>
      </section>
    </div>
  );
}

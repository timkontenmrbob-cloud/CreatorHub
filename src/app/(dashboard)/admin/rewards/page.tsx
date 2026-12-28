"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, ExternalLink, Pencil, Plus } from "lucide-react";
import { DaftarUrut, pindah } from "@/components/editor/daftar-urut";
import { StatusSimpan } from "@/components/editor/status-simpan";
import { RewardImage } from "@/components/rewards/reward-image";
import { AreaTeks } from "@/components/ui/area-teks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { FOTO_BOLEH, cekFoto } from "@/components/ui/pilih-foto";
import { Saklar } from "@/components/ui/saklar";
import { Tabs } from "@/components/ui/tabs";
import { TombolHapus } from "@/components/ui/tombol-hapus";
import { refreshLanding } from "@/lib/actions/landing";
import { useAutosave } from "@/lib/hooks/use-autosave";
import { createReward, deleteReward, fetchEditorRewards, updateReward, uploadRewardImage } from "@/lib/supabase/editor";
import { sortRewards } from "@/lib/supabase/rewards";
import type { Reward } from "@/lib/types/reward";
import { formatPoints } from "@/lib/utils";

const angka = (teks: string) => teks.replace(/\D/g, "").slice(0, 8);
const KOLOM = "lg:grid lg:grid-cols-[64px_minmax(0,1fr)_120px_120px_62px_44px] lg:gap-4 lg:items-center";
const ISIAN =
  "w-full h-11.5 rounded-xl border-[1.5px] border-transparent bg-transparent px-3 font-semibold outline-none hover:bg-card-elevated focus:bg-card-surface focus:border-aksen aria-invalid:border-status-error";

/** Isian angka boleh kosong sebentar saat diketik, tapi yang kosong tidak ikut disimpan. */
function IsianAngka({ nilai, onSave, label, placeholder, bolehKosong }: {
  nilai: number | null;
  onSave: (n: number | null) => void;
  label: string;
  placeholder?: string;
  bolehKosong?: boolean;
}) {
  const [draf, setDraf] = useState<string | null>(null);
  const teks = draf ?? (nilai === null ? "" : String(nilai));
  const salah = !bolehKosong && !Number(teks);
  return (
    <input
      aria-label={label}
      aria-invalid={salah}
      inputMode="numeric"
      placeholder={placeholder}
      value={teks && formatPoints(Number(teks))}
      onChange={(e) => {
        const isi = angka(e.target.value);
        setDraf(isi);
        if (isi !== "" && (bolehKosong || Number(isi) > 0)) onSave(Number(isi));
        else if (isi === "" && bolehKosong) onSave(null);
      }}
      onBlur={() => setDraf(null)}
      className={ISIAN}
    />
  );
}

export default function AdminRewardsPage() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [lengkap, setLengkap] = useState(true);
  const [loading, setLoading] = useState(true);
  const [pesan, setPesan] = useState<string | null>(null);
  const [dibuka, setDibuka] = useState<string | null>(null);
  const [menambah, setMenambah] = useState(false);
  const [unggah, setUnggah] = useState<string | null>(null);
  const { status, error, simpan, batal, ulangi } = useAutosave();
  const pilihFoto = useRef<HTMLInputElement>(null);
  const fotoUntuk = useRef<string | null>(null);
  // Urutan terbaru selama digeser, karena beberapa geseran bisa terjadi sebelum layar digambar ulang.
  const terkini = useRef(rewards);
  useEffect(() => {
    terkini.current = rewards;
  }, [rewards]);

  useEffect(() => {
    fetchEditorRewards()
      .then((d) => {
        setRewards(sortRewards(d.rewards));
        setLengkap(d.lengkap);
      })
      .catch((e: Error) => setPesan(e.message))
      .finally(() => setLoading(false));
  }, []);

  const ubah = (id: string, isi: Partial<Reward>, tunda?: number) => {
    setRewards((lama) => lama.map((r) => (r.id === id ? { ...r, ...isi } : r)));
    if (isi.name !== undefined && !isi.name.trim()) return;
    for (const [k, v] of Object.entries(isi)) {
      simpan(`${id}:${k}`, () => updateReward(id, { [k]: v } as Partial<Reward>), tunda);
    }
  };

  const geser = (dari: number, ke: number) => {
    terkini.current = pindah(terkini.current, dari, ke);
    setRewards(terkini.current);
  };

  const simpanUrutan = () => {
    const berubah = terkini.current.map((r, i) => ({ ...r, sortOrder: i + 1 })).filter((r, i) => terkini.current[i].sortOrder !== r.sortOrder);
    if (!berubah.length) return;
    const urutan = new Map(berubah.map((r) => [r.id, r.sortOrder]));
    setRewards((lama) => lama.map((r) => (urutan.has(r.id) ? { ...r, sortOrder: urutan.get(r.id) } : r)));
    simpan("urutan", async () => {
      await Promise.all(berubah.map((r) => updateReward(r.id, { sortOrder: r.sortOrder })));
    }, 300);
  };

  const tambah = async () => {
    setMenambah(true);
    setPesan(null);
    try {
      const terakhir = Math.max(0, ...rewards.map((r) => r.sortOrder ?? 0));
      const baru = await createReward(terakhir ? terakhir + 1 : null);
      setRewards((lama) => [...lama, baru]);
      setDibuka(baru.id);
    } catch (e) {
      setPesan((e as Error).message);
    } finally {
      setMenambah(false);
    }
  };

  const hapus = async (id: string) => {
    setPesan(null);
    batal(`${id}:`);
    try {
      await deleteReward(id);
      setRewards((lama) => lama.filter((r) => r.id !== id));
      setDibuka(null);
      await refreshLanding().catch(() => {});
    } catch (e) {
      setPesan((e as Error).message);
    }
  };

  const gantiFoto = (id: string) => {
    fotoUntuk.current = id;
    pilihFoto.current?.click();
  };

  const kirimFoto = async (file: File) => {
    const id = fotoUntuk.current;
    if (!id) return;
    const alasan = cekFoto(file);
    if (alasan) return setPesan(alasan);
    setPesan(null);
    setUnggah(id);
    try {
      ubah(id, { image: await uploadRewardImage(id, file) }, 0);
    } catch (e) {
      setPesan((e as Error).message);
    } finally {
      setUnggah(null);
    }
  };

  const tombolFoto = (r: Reward, ukuran: number) => (
    <button
      type="button"
      onClick={() => gantiFoto(r.id)}
      aria-label={`Ganti foto ${r.name}`}
      className="tekan relative grid place-items-center rounded-2xl bg-card-elevated shrink-0"
      style={{ width: ukuran, height: ukuran }}
    >
      {unggah === r.id ? <span className="sk w-full h-full" /> : <RewardImage reward={r} size={r.image ? ukuran : Math.round(ukuran * 0.7)} />}
      <span className="absolute -right-1.5 -bottom-1.5 w-7 h-7 rounded-full bg-card-surface border border-border-subtle grid place-items-center">
        <Camera className="w-3.5 h-3.5" />
      </span>
    </button>
  );

  const rinci = rewards.find((r) => r.id === dibuka);

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <PageTitle
        action={
          <div className="flex items-center gap-4">
            {!loading && <StatusSimpan status={status} onRetry={ulangi} />}
            <a href="/#hadiah" target="_blank" className="hidden sm:block">
              <Button variant="outline">
                Lihat di landing
                <ExternalLink className="w-4 h-4" />
              </Button>
            </a>
          </div>
        }
      >
        Katalog hadiah
      </PageTitle>

      {(pesan || error) && (
        <Notice type="error" onClose={pesan ? () => setPesan(null) : undefined}>
          {pesan || error}
        </Notice>
      )}
      {!loading && !lengkap && <Notice type="warning">Stok, urutan, dan foto baru bisa disimpan setelah database editor dipasang.</Notice>}

      <input
        ref={pilihFoto}
        type="file"
        accept={FOTO_BOLEH}
        aria-label="Pilih foto hadiah"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void kirimFoto(f);
        }}
      />

      {loading ? (
        <div className="sk h-[560px]" />
      ) : (
        <Card className="px-4 lg:px-5 py-3">
          <div className={`hidden ${KOLOM} pr-11 pb-1.5 text-sm font-bold text-text-secondary`}>
            <span>Foto</span>
            <span className="pl-3">Nama</span>
            <span className="pl-3">Poin</span>
            <span className="pl-3">Stok</span>
            <span>Tampil</span>
          </div>
          <DaftarUrut
            items={rewards}
            getKey={(r) => r.id}
            onMove={geser}
            onDrop={simpanUrutan}
            render={(r) => (
              <>
                <button type="button" onClick={() => setDibuka(r.id)} className="lg:hidden w-full flex items-center gap-3.5 text-left">
                  <RewardImage reward={r} size={48} />
                  <span className="flex-1 min-w-0">
                    <b className="block text-sm leading-tight">{r.name}</b>
                    <span className="text-sm text-text-secondary">
                      {r.isAvailable ? (r.stock === null ? "Stok bebas" : `Stok ${formatPoints(r.stock)}`) : "Disembunyikan"}
                    </span>
                  </span>
                  <span className="emas text-sm">{formatPoints(r.requiredPoin)}</span>
                </button>
                <div className={`hidden ${KOLOM}`}>
                  {tombolFoto(r, 58)}
                  <input
                    aria-label="Nama hadiah"
                    aria-invalid={!r.name.trim()}
                    value={r.name}
                    onChange={(e) => ubah(r.id, { name: e.target.value })}
                    className={ISIAN}
                  />
                  <IsianAngka label={`Poin ${r.name}`} nilai={r.requiredPoin} onSave={(n) => ubah(r.id, { requiredPoin: n ?? 1 })} />
                  <IsianAngka label={`Stok ${r.name}`} nilai={r.stock} onSave={(n) => ubah(r.id, { stock: n })} placeholder="Bebas" bolehKosong />
                  <Saklar label={`Tampilkan ${r.name}`} checked={r.isAvailable} onChange={(v) => ubah(r.id, { isAvailable: v }, 0)} />
                  <button type="button" onClick={() => setDibuka(r.id)} aria-label={`Rincian ${r.name}`} className="tekan w-11 h-11 rounded-xl grid place-items-center text-text-secondary hover:bg-card-elevated">
                    <Pencil className="w-4.5 h-4.5" />
                  </button>
                </div>
              </>
            )}
          />
          <Button variant="secondary" className="w-full mt-2 min-h-12" onClick={tambah} isLoading={menambah}>
            <Plus className="w-4.5 h-4.5" />
            Tambah hadiah
          </Button>
        </Card>
      )}

      <Dialog isOpen={!!rinci} onClose={() => setDibuka(null)} title="Rincian hadiah" className="max-w-lg max-h-[90dvh] overflow-y-auto">
        {rinci && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              {tombolFoto(rinci, 88)}
              <div className="flex-1 min-w-0 flex items-center justify-between gap-3">
                <b>Tampil di katalog</b>
                <Saklar label="Tampil di katalog" checked={rinci.isAvailable} onChange={(v) => ubah(rinci.id, { isAvailable: v }, 0)} />
              </div>
            </div>
            {rinci.image && (
              <button type="button" onClick={() => ubah(rinci.id, { image: "" }, 0)} className="self-start min-h-11 text-sm font-bold text-text-secondary">
                Pakai ikon, bukan foto
              </button>
            )}
            <Input label="Nama" value={rinci.name} onChange={(e) => ubah(rinci.id, { name: e.target.value })} error={rinci.name.trim() ? undefined : "Isi namanya."} />
            <div className="grid grid-cols-2 gap-2.5">
              <Input
                label="Poin"
                inputMode="numeric"
                value={rinci.requiredPoin ? formatPoints(rinci.requiredPoin) : ""}
                error={rinci.requiredPoin ? undefined : "Minimal 1."}
                onChange={(e) => {
                  const n = Number(angka(e.target.value));
                  if (n) ubah(rinci.id, { requiredPoin: n });
                  else {
                    batal(`${rinci.id}:requiredPoin`);
                    setRewards((l) => l.map((r) => (r.id === rinci.id ? { ...r, requiredPoin: 0 } : r)));
                  }
                }}
              />
              <Input
                label="Stok"
                inputMode="numeric"
                placeholder="Bebas"
                value={rinci.stock === null ? "" : formatPoints(rinci.stock)}
                onChange={(e) => {
                  const n = angka(e.target.value);
                  ubah(rinci.id, { stock: n === "" ? null : Number(n) });
                }}
              />
            </div>
            <Tabs
              label="Jenis hadiah"
              value={rinci.rewardType}
              onChange={(v) => ubah(rinci.id, { rewardType: v }, 0)}
              items={[
                { value: "merchandise", label: "Barang" },
                { value: "voucher", label: "Voucher" },
                { value: "class_program", label: "Kelas" },
              ]}
            />
            <AreaTeks label="Keterangan" value={rinci.description} onChange={(e) => ubah(rinci.id, { description: e.target.value })} />
            <AreaTeks label="Ketentuan" value={rinci.redemptionTerms ?? ""} onChange={(e) => ubah(rinci.id, { redemptionTerms: e.target.value })} />
            {(pesan || error) && <Notice type="error">{pesan || error}</Notice>}
            <div className="flex items-center justify-between">
              <TombolHapus label="Hapus hadiah" onDelete={() => void hapus(rinci.id)} />
              <StatusSimpan status={status} onRetry={ulangi} />
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

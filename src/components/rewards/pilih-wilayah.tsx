"use client";

import { useEffect, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import type { Wilayah } from "@/lib/klaim";

type Kecamatan = [nama: string, ...kodePos: string[]];
type Kota = [nama: string, kecamatan: Kecamatan[]];

// Data dari @nusawilayah/data (MIT), dipecah satu berkas per provinsi di public/wilayah.
async function ambil<T>(berkas: string): Promise<T> {
  const res = await fetch(`/wilayah/${berkas}.json`);
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/** Provinsi, kota, kecamatan, lalu kode pos, satu daftar pada satu waktu. */
export function PilihWilayah({ onPilih }: { onPilih: (wilayah: Wilayah, kodePos: string) => void }) {
  const [daftarProvinsi, setDaftarProvinsi] = useState<[nama: string, kode: string][] | null>(null);
  const [daftarKota, setDaftarKota] = useState<Kota[] | null>(null);
  const [provinsi, setProvinsi] = useState<[nama: string, kode: string] | null>(null);
  const [kota, setKota] = useState<Kota | null>(null);
  const [kecamatan, setKecamatan] = useState<Kecamatan | null>(null);
  const [cari, setCari] = useState("");
  const [gagal, setGagal] = useState(false);
  const [ulang, setUlang] = useState(0);

  const kode = provinsi?.[1];
  useEffect(() => {
    let aktif = true;
    const kerja = kode
      ? ambil<Kota[]>(kode).then((d) => aktif && setDaftarKota(d))
      : ambil<[string, string][]>("provinsi").then((d) => aktif && setDaftarProvinsi(d));
    kerja.catch(() => aktif && setGagal(true));
    return () => {
      aktif = false;
    };
  }, [kode, ulang]);

  const mundur = (ke: "provinsi" | "kota" | "kecamatan") => {
    setCari("");
    setGagal(false);
    setKecamatan(null);
    if (ke === "kecamatan") return;
    setKota(null);
    if (ke === "kota") return;
    setProvinsi(null);
    setDaftarKota(null);
  };

  const pilihKecamatan = (k: Kecamatan) => {
    setCari("");
    if (k.length > 2) setKecamatan(k);
    else onPilih({ provinsi: provinsi![0], kota: kota![0], kecamatan: k[0] }, k[1] ?? "");
  };

  const [label, pilihan]: [string, { nama: string; klik: () => void }[] | undefined] = kecamatan
    ? [
        "kode pos",
        kecamatan.slice(1).map((k) => ({
          nama: k,
          klik: () => onPilih({ provinsi: provinsi![0], kota: kota![0], kecamatan: kecamatan[0] }, k),
        })),
      ]
    : kota
      ? ["kecamatan", kota[1].map((k) => ({ nama: k[0], klik: () => pilihKecamatan(k) }))]
      : provinsi
        ? ["kota atau kabupaten", daftarKota?.map((k) => ({ nama: k[0], klik: () => (setCari(""), setKota(k)) }))]
        : ["provinsi", daftarProvinsi?.map((p) => ({ nama: p[0], klik: () => (setCari(""), setProvinsi(p)) }))];

  const tampil = pilihan?.filter((p) => p.nama.toLowerCase().includes(cari.trim().toLowerCase()));
  const jejak = [
    provinsi && { nama: provinsi[0], ke: "provinsi" as const },
    kota && { nama: kota[0], ke: "kota" as const },
    kecamatan && { nama: kecamatan[0], ke: "kecamatan" as const },
  ].filter((j) => !!j);

  return (
    <div className="flex flex-col gap-3">
      {jejak.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {jejak.map((j) => (
            <button
              key={j.ke}
              type="button"
              aria-label={`Ganti ${j.nama}`}
              onClick={() => mundur(j.ke)}
              className="tekan min-h-11 px-4 rounded-full bg-tint text-brand-ink text-sm font-bold"
            >
              {j.nama}
            </button>
          ))}
        </div>
      )}
      <Input
        aria-label={`Cari ${label}`}
        placeholder={`Cari ${label}`}
        inputMode={kecamatan ? "numeric" : undefined}
        value={cari}
        onChange={(e) => setCari(e.target.value)}
        leftIcon={<Search className="w-4.5 h-4.5" />}
        autoComplete="off"
      />
      {gagal ? (
        <>
          <Notice type="error">Daftar wilayah belum terbuka. Periksa internetmu, lalu coba lagi.</Notice>
          <Button
            variant="secondary"
            onClick={() => {
              setGagal(false);
              setUlang((n) => n + 1);
            }}
          >
            Coba lagi
          </Button>
        </>
      ) : !tampil ? (
        <div className="sk h-[44dvh]" />
      ) : (
        <div key={label} className="h-[44dvh] overflow-y-auto overscroll-contain -mx-2">
          {tampil.map((p) => (
            <button
              key={p.nama}
              type="button"
              onClick={p.klik}
              className="w-full min-h-12 px-3 py-2 rounded-xl flex items-center gap-3 text-left font-semibold hover:bg-card-elevated"
            >
              <span className="flex-1">{p.nama}</span>
              {!kecamatan && <ChevronRight className="w-4.5 h-4.5 shrink-0 text-text-secondary" />}
            </button>
          ))}
          {tampil.length === 0 && <p className="px-3 py-6 text-center text-text-secondary">Tidak ketemu. Coba ejaan lain.</p>}
        </div>
      )}
    </div>
  );
}

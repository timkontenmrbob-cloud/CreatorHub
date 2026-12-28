import { nomorWA } from "./content";
import type { Reward } from "./types/reward";

export type CaraTerima = "ambil" | "kirim";

export interface Wilayah {
  provinsi: string;
  kota: string;
  kecamatan: string;
}

export interface Alamat extends Wilayah {
  jalan: string;
  patokan: string;
  kodePos: string;
}

export const UKURAN_KAOS = ["S", "M", "L", "XL", "XXL"] as const;

export const LABEL_CARA: Record<CaraTerima, string> = { ambil: "Ambil di kantor", kirim: "Dikirim" };

export const pakaiUkuran = (r: Pick<Reward, "name" | "rewardType">) =>
  r.rewardType === "merchandise" && /shirt|kaos|hoodie|jaket|jersey/i.test(r.name);

export const nomorWASah = (nomor: string) => /^\d{10,15}$/.test(nomorWA(nomor));

const satuBaris = (teks: string) => teks.replace(/\s+/g, " ").trim();

/** Alamat siap tempel ke label paket. */
export function tulisAlamat(a: Alamat): string {
  return [
    satuBaris(a.jalan),
    a.patokan.trim() && `Patokan: ${satuBaris(a.patokan)}`,
    `Kec. ${a.kecamatan}, ${a.kota}`,
    `${a.provinsi} ${a.kodePos}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/**
 * Cara terima, ukuran, dan alamat disimpan bersama di kolom `shipping_address`:
 * baris pertama cara terima, lalu ukuran kalau ada, sisanya alamat.
 */
export function tulisPengiriman(cara: CaraTerima, ukuran: string, alamat: string): string {
  return [LABEL_CARA[cara], ukuran && `Ukuran ${ukuran}`, cara === "kirim" && alamat].filter(Boolean).join("\n");
}

export interface Pengiriman {
  cara: CaraTerima;
  ukuran?: string;
  alamat?: string;
}

/** Kebalikan dari tulisPengiriman. Penukaran lama hanya berisi alamat, jadi dianggap dikirim. */
export function bacaPengiriman(teks?: string | null): Pengiriman | null {
  if (!teks?.trim()) return null;
  const [awal, ...sisa] = teks.split("\n");
  if (awal !== LABEL_CARA.ambil && awal !== LABEL_CARA.kirim) return { cara: "kirim", alamat: teks };
  const ukuran = sisa[0]?.match(/^Ukuran (S|M|L|XL|XXL)$/)?.[1];
  if (ukuran) sisa.shift();
  return { cara: awal === LABEL_CARA.ambil ? "ambil" : "kirim", ukuran, alamat: sisa.join("\n") || undefined };
}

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

/** Kode tiket kelas, diturunkan dari id penukaran supaya selalu sama dan tidak perlu disimpan. */
export const kodeTiket = (idPenukaran: string) => `BOB-${idPenukaran.replace(/-/g, "").slice(0, 8).toUpperCase()}`;

export interface Jadwal {
  /** YYYY-MM-DD, atau kosong. */
  tanggal: string;
  catatan: string;
}

/** Tanggal masuk kelas disimpan di baris pertama `fulfillment_notes`, catatan admin di bawahnya. */
export const tulisJadwal = (j: Jadwal) => [j.tanggal && `Masuk ${j.tanggal}`, j.catatan.trim()].filter(Boolean).join("\n");

export function bacaJadwal(teks?: string | null): Jadwal {
  const cocok = (teks ?? "").match(/^Masuk (\d{4}-\d{2}-\d{2})(?:\n|$)/);
  return { tanggal: cocok?.[1] ?? "", catatan: (teks ?? "").slice(cocok?.[0].length ?? 0) };
}

export const tanggalPanjang = (tanggal: string) =>
  new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export function linkTiket(whatsapp: string, r: { id: string; nama: string; program: string }): string {
  const pesan = `Halo, saya mau atur jadwal kelas dari Creator Hub.\n\nNama: ${r.nama}\nProgram: ${r.program}\nKode tiket: ${kodeTiket(r.id)}`;
  return `https://wa.me/${nomorWA(whatsapp)}?text=${encodeURIComponent(pesan)}`;
}

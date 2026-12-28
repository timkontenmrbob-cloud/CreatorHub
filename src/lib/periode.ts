/** Periode kelas dimulai tiap dua minggu, selalu Senin, dihitung dari tanggal ini. */
const AWAL = Date.UTC(2026, 11, 28);
const HARI = 86_400_000;
const DUA_MINGGU = 14 * HARI;

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Periode yang belum dimulai menurut tanggal WIB, format YYYY-MM-DD. */
export function daftarPeriode(jumlah = 13, sekarang = Date.now()): string[] {
  const hariIni = Date.parse(iso(sekarang + 7 * 3_600_000));
  const berikut = Math.max(1, Math.floor((hariIni - AWAL) / DUA_MINGGU) + 1);
  return Array.from({ length: jumlah }, (_, i) => iso(AWAL + (berikut + i) * DUA_MINGGU));
}

/** Tanggal periode ke daftar id program yang penuh di periode itu. */
export type PeriodePenuh = Record<string, string[]>;

export const sudahPenuh = (penuh: PeriodePenuh, tanggal: string, program: string) => !!penuh[tanggal]?.includes(program);

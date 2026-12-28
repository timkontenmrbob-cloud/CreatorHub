import type { QuarterName } from "../types/analytics";

/** Mengunduh laporan PDF satu kuartal. Melempar error kalau gagal. */
export async function downloadQuarterlyPdf(year: number, quarter: QuarterName): Promise<void> {
  const res = await fetch(`/api/admin/analytics/pdf?year=${year}&quarter=${quarter}`);
  if (!res.ok) throw new Error("Gagal mengunduh PDF.");
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = `Laporan-UGC-MrBOB-${quarter}-${year}.pdf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Mengirim perubahan ke analitik. Pesan gagal dari server dipakai apa adanya. */
export async function kirimAnalitik(isi: Record<string, unknown>): Promise<void> {
  const res = await fetch("/api/admin/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(isi),
  });
  if (res.ok) return;
  const json = await res.json().catch(() => ({}));
  throw new Error(json.error || "Belum tersimpan. Coba lagi.");
}

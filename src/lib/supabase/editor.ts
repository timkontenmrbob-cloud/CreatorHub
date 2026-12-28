import { createClient } from "./client";
import { mapRewardRow } from "./rewards";
import { mergeContent, type SiteContent } from "../content";
import type { PeriodePenuh } from "../periode";
import type { Reward } from "../types/reward";

/** Pesan saat bagian database untuk editor belum dipasang. */
export const BELUM_SIAP = "Bagian ini belum bisa disimpan karena database editor belum dipasang.";

interface DbError {
  code?: string;
  message?: string;
}

// PGRST202/204/205 dan 42P01/42703/42883: fungsi, kolom, atau tabelnya belum ada.
const belumDipasang = (e: DbError) => /^(PGRST20[245]|42P01|42703|42883)$/.test(e.code ?? "");

function lempar(error: DbError, pesan: string): never {
  if (belumDipasang(error)) throw new Error(BELUM_SIAP);
  // P0001 adalah pesan yang ditulis sendiri di fungsi database, jadi aman ditampilkan.
  throw new Error(error.code === "P0001" && error.message ? error.message : pesan);
}

// ---------------------------------------------------------------- hadiah

/** Semua hadiah termasuk yang disembunyikan. Gagal berarti gagal, tidak diganti daftar bawaan. */
export async function fetchEditorRewards(): Promise<{ rewards: Reward[]; lengkap: boolean }> {
  const { data, error } = await createClient().from("rewards").select("*");
  if (error) throw new Error("Katalog belum bisa dibuka. Coba lagi.");
  return {
    rewards: (data ?? []).map(mapRewardRow),
    // Kolom stok dan urutan ada setelah database editor dipasang.
    lengkap: !data?.length || "sort_order" in data[0],
  };
}

function keBaris(r: Partial<Reward>) {
  return {
    ...(r.name !== undefined && { name: r.name.trim() }),
    ...(r.requiredPoin !== undefined && { required_points: r.requiredPoin }),
    ...(r.stock !== undefined && { stock: r.stock }),
    ...(r.description !== undefined && { description: r.description }),
    ...(r.redemptionTerms !== undefined && { redemption_terms: r.redemptionTerms || null }),
    ...(r.isAvailable !== undefined && { availability: r.isAvailable }),
    ...(r.image !== undefined && { image_path: r.image ?? "" }),
    ...(r.sortOrder !== undefined && { sort_order: r.sortOrder }),
    ...(r.rewardType !== undefined && { reward_type: r.rewardType }),
  };
}

export async function updateReward(id: string, ubah: Partial<Reward>): Promise<void> {
  const { data, error } = await createClient().from("rewards").update(keBaris(ubah)).eq("id", id).select("id");
  if (error) lempar(error, "Belum tersimpan. Coba lagi.");
  // Tanpa izin, database tidak memberi pesan gagal, hanya nol baris yang berubah.
  if (!data?.length) throw new Error("Belum tersimpan. Akun ini tidak punya izin mengubah hadiah.");
}

export async function createReward(sortOrder: number | null): Promise<Reward> {
  const { data, error } = await createClient()
    .from("rewards")
    .insert({
      id: `reward-${crypto.randomUUID().slice(0, 8)}`,
      name: "Hadiah baru",
      required_points: 100,
      image_path: "",
      reward_type: "merchandise",
      description: "",
      availability: false,
      ...(sortOrder !== null && { sort_order: sortOrder }),
    })
    .select("*")
    .single();
  if (error) lempar(error, "Hadiah baru belum bisa ditambah. Coba lagi.");
  return mapRewardRow(data);
}

export async function deleteReward(id: string): Promise<void> {
  const { data, error } = await createClient().from("rewards").delete().eq("id", id).select("id");
  if (error?.code === "23503") throw new Error("Hadiah ini pernah ditukar, jadi tidak bisa dihapus. Matikan Tampil saja.");
  if (error || !data?.length) throw new Error("Belum terhapus. Coba lagi.");
}

/** Mengecilkan foto di perangkat admin supaya halaman tetap ringan. */
async function kecilkan(file: File, sisi = 640): Promise<Blob> {
  const gambar = await createImageBitmap(file);
  const skala = Math.min(1, sisi / Math.min(gambar.width, gambar.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(gambar.width * skala);
  kanvas.height = Math.round(gambar.height * skala);
  kanvas.getContext("2d")!.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  return new Promise((selesai, gagal) =>
    kanvas.toBlob((b) => (b ? selesai(b) : gagal(new Error("Gambarnya tidak bisa dibaca."))), "image/webp", 0.86)
  );
}

export async function uploadRewardImage(id: string, file: File): Promise<string> {
  const foto = await kecilkan(file).catch(() => {
    throw new Error("Gambarnya tidak bisa dibaca. Coba gambar lain.");
  });
  const ext = foto.type === "image/webp" ? "webp" : "png";
  const wadah = createClient().storage.from("reward-images");
  const jalur = `${id}/${Date.now()}.${ext}`;
  const { error } = await wadah.upload(jalur, foto, { contentType: foto.type, cacheControl: "31536000" });
  if (error) throw new Error(/bucket not found/i.test(error.message) ? BELUM_SIAP : "Foto belum terkirim. Coba lagi.");
  return wadah.getPublicUrl(jalur).data.publicUrl;
}

// ---------------------------------------------------------------- landing

export async function fetchSiteContent(): Promise<SiteContent> {
  const { data, error } = await createClient().from("site_content").select("content").eq("id", "landing").maybeSingle();
  if (error) lempar(error, "Isi landing belum bisa dibuka. Coba lagi.");
  return mergeContent(data?.content);
}

export async function saveSiteContent(content: SiteContent, userId: string): Promise<void> {
  const { error } = await createClient()
    .from("site_content")
    .upsert({ id: "landing", content: JSON.parse(JSON.stringify(content)), updated_at: new Date().toISOString(), updated_by: userId });
  if (error) lempar(error, "Belum tersimpan. Coba lagi.");
}

// ---------------------------------------------------------------- periode kelas

const PERIODE_ID = "periode_kelas";

/** Periode yang ditandai penuh oleh admin. Disimpan di `site_content` bersama isi lain yang diatur admin. */
export async function fetchPeriodePenuh(): Promise<PeriodePenuh> {
  const { data, error } = await createClient().from("site_content").select("content").eq("id", PERIODE_ID).maybeSingle();
  if (error) lempar(error, "Periode kelas belum bisa dibuka. Coba lagi.");
  const penuh = (data?.content as { penuh?: unknown } | null)?.penuh;
  if (typeof penuh !== "object" || penuh === null) return {};
  return Object.fromEntries(Object.entries(penuh).filter((x): x is [string, string[]] => Array.isArray(x[1])));
}

/** Membaca isi terbaru dulu, supaya perubahan admin lain tidak tertimpa. */
export async function tandaiPeriode(tanggal: string, program: string[], penuh: boolean): Promise<PeriodePenuh> {
  const semua = await fetchPeriodePenuh();
  const sisa = (semua[tanggal] ?? []).filter((id) => !program.includes(id));
  semua[tanggal] = penuh ? [...sisa, ...program] : sisa;
  if (!semua[tanggal].length) delete semua[tanggal];
  const { error } = await createClient()
    .from("site_content")
    .upsert({ id: PERIODE_ID, content: { penuh: semua }, updated_at: new Date().toISOString() });
  if (error) lempar(error, "Belum tersimpan. Coba lagi.");
  return semua;
}

// ---------------------------------------------------------------- program kelas satuan

const PROGRAM_ID = "program_satuan";

/** Id program yang tidak dibuka untuk kelas satuan. Program baru otomatis terbuka. */
export async function fetchProgramTutup(): Promise<string[]> {
  const { data, error } = await createClient().from("site_content").select("content").eq("id", PROGRAM_ID).maybeSingle();
  if (error) lempar(error, "Daftar program belum bisa dibuka. Coba lagi.");
  const tutup = (data?.content as { tutup?: unknown } | null)?.tutup;
  return Array.isArray(tutup) ? tutup.filter((x): x is string => typeof x === "string") : [];
}

export async function bukaProgram(id: string, buka: boolean): Promise<string[]> {
  const sisa = (await fetchProgramTutup()).filter((x) => x !== id);
  const tutup = buka ? sisa : [...sisa, id];
  const { error } = await createClient()
    .from("site_content")
    .upsert({ id: PROGRAM_ID, content: { tutup }, updated_at: new Date().toISOString() });
  if (error) lempar(error, "Belum tersimpan. Coba lagi.");
  return tutup;
}

// ---------------------------------------------------------------- kreator

export async function updateCreator(
  id: string,
  isi: { fullName: string; tiktokUsername: string; instagramUsername: string; whatsappNumber: string }
): Promise<void> {
  const { error } = await createClient().rpc("admin_update_creator", {
    p_user_id: id,
    p_full_name: isi.fullName,
    p_tiktok_username: isi.tiktokUsername.replace(/^@+/, ""),
    p_instagram_username: isi.instagramUsername.replace(/^@+/, ""),
    p_whatsapp_number: isi.whatsappNumber,
  });
  if (error) lempar(error, "Belum tersimpan. Coba lagi.");
}

export async function reducePoints(id: string, points: number, alasan: string, kunci: string): Promise<void> {
  const { error } = await createClient().rpc("admin_reduce_points", {
    p_user_id: id,
    p_points: points,
    p_description: alasan,
    p_idempotency_key: kunci,
  });
  if (error) lempar(error, "Poin belum berubah. Coba lagi.");
}

/**
 * Semua tulisan landing yang bisa diedit admin.
 * Nilai di sini adalah isi bawaan. Yang tampil adalah isi dari tabel `site_content`,
 * dan bagian yang belum pernah diedit memakai isi bawaan ini.
 */
export interface SiteContent {
  hero: { judul: string; judulWarna: string; isi: string };
  keunggulan: { ikon: string; teks: string }[];
  langkah: { judul: string; isi: string }[];
  faq: { tanya: string; jawab: string }[];
  ajakan: { judul: string; catatan: string };
  kontak: {
    whatsapp: string;
    pesanWhatsapp: string;
    alamat: string;
    tiktok: string;
    instagram: string;
    website: string;
  };
}

export const IKON_PILIHAN = [
  "check_mark_button",
  "coin",
  "wrapped_gift",
  "graduation_cap",
  "mobile_phone",
  "video_camera",
  "clapper_board",
  "tshirt",
  "ticket",
  "trophy",
  "eyes",
  "studio_microphone",
  "house_with_garden",
] as const;

export const DEFAULT_CONTENT: SiteContent = {
  hero: {
    judul: "Mr.BOB",
    judulWarna: "Creator Hub",
    isi: "Posting video tentang Mr.BOB di TikTok atau Reels, kumpulkan poin dari views, tukar dengan hadiah.",
  },
  keunggulan: [
    { ikon: "check_mark_button", teks: "Tanpa minimal followers" },
    { ikon: "coin", teks: "1.000 views = 10 Poin" },
    { ikon: "wrapped_gift", teks: "Hadiah mulai 1.000 views" },
    { ikon: "graduation_cap", teks: "Kelas gratis sampai 3 bulan" },
  ],
  langkah: [
    { judul: "Bikin Video", isi: "Konten tentang Mr.BOB di TikTok atau IG Reels. Akun harus publik." },
    { judul: "Submit", isi: "Kirim link + screenshot views, maksimal 30 hari setelah posting." },
    { judul: "Diverifikasi", isi: "Admin cek views. 1.000 views = 10 Poin." },
    { judul: "Tukar Hadiah", isi: "Pakai poin untuk merch atau kelas. Poin berlaku 6 bulan." },
  ],
  faq: [
    {
      tanya: "Apa sih Mr.BOB Creator Hub itu?",
      jawab:
        "Tempat videomu berubah jadi hadiah! Posting video tentang Mr.BOB di TikTok atau Reels, kumpulkan poin dari views, lalu tukar dengan berbagai hadiah hingga kesempatan belajar gratis di Mr.BOB Kampung Inggris. Terbuka untuk siapa saja tanpa minimal followers.",
    },
    {
      tanya: "Berapa poin yang saya dapat?",
      jawab: "Setiap 1.000 views = 10 Poin (dibulatkan ke bawah). Contoh: 25.000 views = 250 Poin.",
    },
    {
      tanya: "Berapa lama batas submit?",
      jawab: "30 hari sejak video diposting (hari posting = hari ke-1), sampai pukul 23:59 WIB di hari ke-30.",
    },
    {
      tanya: "Apakah poin bisa dikumpulkan?",
      jawab: "Bisa. Poin dari semua videomu dijumlahkan jadi satu saldo, selama masih berlaku.",
    },
    {
      tanya: "Siapa aja yang boleh ikut?",
      jawab: "Siapa saja, tanpa minimal followers. Alumni, member, calon member, atau kreator umum.",
    },
    {
      tanya: "Berapa lama poin berlaku?",
      jawab: "6 bulan sejak disetujui. Saat tukar hadiah, poin yang paling dekat kedaluwarsa dipakai duluan.",
    },
    { tanya: "Platform apa yang didukung?", jawab: "TikTok dan Instagram Reels. Akun dan video harus publik." },
    {
      tanya: "Bisa submit ulang kalau views naik?",
      jawab: "Tidak. Tiap video hanya bisa disubmit sekali, jadi submit saat views sudah tinggi.",
    },
    {
      tanya: "Apa yang perlu disiapkan saat submit?",
      jawab: "Link video, tanggal posting, jumlah views, screenshot insight views.",
    },
  ],
  ajakan: { judul: "Siap Ubah Views Jadi Hadiah?", catatan: "" },
  kontak: {
    whatsapp: "0851-1753-4236",
    pesanWhatsapp: "Halo, saya mau tanya soal Mr.BOB Creator Hub.",
    alamat: "Jl. Asparaga No.61, Tegalsari, Tulungrejo, Kec. Pare, Kabupaten Kediri, Jawa Timur 64212",
    tiktok: "https://tiktok.com/@mrbobkampunginggris",
    instagram: "https://instagram.com/mrbobkampunginggris",
    website: "https://mrbobkampunginggris.com",
  },
};

const objek = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Teks yang dikenal diambil, sisanya tetap memakai isi bawaan. */
function gabungTeks<T extends Record<string, string>>(bawaan: T, isi: unknown): T {
  if (!objek(isi)) return bawaan;
  const hasil = { ...bawaan };
  for (const k of Object.keys(bawaan) as (keyof T)[]) {
    const v = isi[k as string];
    if (typeof v === "string") hasil[k] = v as T[keyof T];
  }
  return hasil;
}

function gabungDaftar<T extends Record<string, string>>(bawaan: T[], isi: unknown): T[] {
  if (!Array.isArray(isi)) return bawaan;
  const kosong = Object.fromEntries(Object.keys(bawaan[0]).map((k) => [k, ""])) as T;
  return isi.filter(objek).map((x) => gabungTeks(kosong, x));
}

/** Isi dari database bisa kosong atau berbentuk lama, jadi selalu dirapikan sebelum ditampilkan. */
export function mergeContent(isi: unknown): SiteContent {
  const d = DEFAULT_CONTENT;
  if (!objek(isi)) return d;
  const langkah = gabungDaftar(d.langkah, isi.langkah);
  return {
    hero: gabungTeks(d.hero, isi.hero),
    keunggulan: gabungDaftar(d.keunggulan, isi.keunggulan).map((k) => ({
      ...k,
      ikon: (IKON_PILIHAN as readonly string[]).includes(k.ikon) ? k.ikon : IKON_PILIHAN[0],
    })),
    langkah: d.langkah.map((bawaan, i) => langkah[i] ?? bawaan),
    faq: gabungDaftar(d.faq, isi.faq),
    ajakan: gabungTeks(d.ajakan, isi.ajakan),
    kontak: gabungTeks(d.kontak, isi.kontak),
  };
}

/** 0851-1753-4236, +62 851 1753 4236, dan 62851... semuanya jadi 6285117534236. */
export function nomorWA(nomor: string): string {
  const angka = nomor.replace(/\D/g, "");
  if (angka.startsWith("0")) return `62${angka.slice(1)}`;
  if (angka.startsWith("8")) return `62${angka}`;
  return angka;
}

export function linkWA(kontak: SiteContent["kontak"]): string {
  return `https://wa.me/${nomorWA(kontak.whatsapp)}?text=${encodeURIComponent(kontak.pesanWhatsapp)}`;
}

/** Hanya alamat web biasa yang boleh jadi link, supaya isian admin tidak bisa menjalankan skrip. */
export function linkAman(url: string): string {
  return /^https?:\/\//i.test(url.trim()) ? url.trim() : "#";
}

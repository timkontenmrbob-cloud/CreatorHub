/** Ganti versinya setiap kali isi ketentuan berubah, supaya ketahuan versi mana yang disetujui kreator. */
export const VERSI_KETENTUAN = "2026-12-29";

export const KETENTUAN: { judul: string; isi: string }[] = [
  {
    judul: "Konten",
    isi: "Konten wajib merupakan karya sendiri, relevan dengan Mr.BOB, tidak melanggar hak cipta, dan tetap dapat diakses secara publik selama proses verifikasi.",
  },
  {
    judul: "Manipulasi",
    isi: "Creator dilarang melakukan manipulasi views, likes, maupun engagement dalam bentuk apa pun.",
  },
  {
    judul: "Validasi",
    isi: "Poin diberikan berdasarkan performa organik yang telah diverifikasi. Views berbayar tidak dihitung sebagai reward. Mr.BOB berhak melakukan verifikasi ulang.",
  },
  {
    judul: "Reward",
    isi: "Poin berlaku selama 6 bulan dan dapat ditukarkan sesuai ketentuan reward yang berlaku.",
  },
  {
    judul: "Hak Penggunaan Konten",
    isi: "Creator mengizinkan Mr.BOB menggunakan dan mempublikasikan ulang konten yang dikirimkan untuk kebutuhan promosi, termasuk iklan berbayar dengan otorisasi tambahan dari creator.",
  },
  {
    judul: "Pelanggaran & Perubahan",
    isi: "Mr.BOB berhak menolak konten, membatalkan poin terkait pelanggaran, atau menonaktifkan akun serta memperbarui ketentuan program dengan pemberitahuan kepada creator.",
  },
];

/** Disimpan di data akun (user_metadata) saat kreator menekan "Saya setuju". */
export const catatanSetuju = () => ({ terms_accepted_at: new Date().toISOString(), terms_version: VERSI_KETENTUAN });

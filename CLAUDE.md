@AGENTS.md

# Aturan desain Mr.BOB Creator Hub

- Warna hanya lewat variabel di `src/app/globals.css`. Merah pekat (`bg-brand`) untuk satu tombol utama per layar. Emas hanya untuk poin milik kreator. Harga hadiah memakai merah (`text-harga`).
- Setiap layar harus terbaca di tema terang dan gelap, HP dan komputer.
- Di HP: tidak ada tabel atau tab yang digeser ke samping (kecuali galeri video dan panggung hadiah di landing), statistik satu baris, tombol minimal 44px, isian 16px.
- Ikon 3D dari `public/icons` lewat `<I3>`. Ikon garis (lucide) hanya untuk tindakan kecil.
- Kalimat pendek, bahasa Indonesia santai. SELALU hapus keterangan yang tidak penting ("Klik tombol di bawah", "Satu klik lagi", "Kalau kamu tidak mendaftar, abaikan", "Dikirim ke ...") di halaman website. Judul dan tombol harus cukup jelas sendiri. Yang tetap ditulis hanya biaya, batas waktu, dan hal yang tidak bisa dibatalkan. Email beda: tetap pakai keterangan singkat yang jelas (kenapa email ini datang, apa yang terjadi kalau diabaikan). Jangan pakai titik tengah sebagai pemisah.
- Kunci layout: isi yang berganti (nama hadiah, pertanyaan, angka) tidak boleh menggeser atau mengubah ukuran yang lain. Sediakan tempat setinggi isi terpanjang, misalnya dengan menumpuk semua isinya di satu sel grid (`.nama-hadiah`, `.tanya`). Tombol tidak boleh berganti tulisan sendiri saat diklik.
- Jangan pakai `alert`, `confirm`, `<select>`, tanggal bawaan browser, atau atribut `title`. Pakai `Dialog`, `TombolHapus`, `Pilih`, `Tanggal`.
- Pesan gagal bilang apa yang harus dilakukan, tanpa istilah teknis.
- Jangan mengarang testimoni, angka, atau aktivitas pengguna.

# Isi yang diedit admin

- Hadiah (`rewards`) dan tulisan landing (`site_content`) dibaca landing dan aplikasi dari database yang sama. Bawaannya di `src/lib/content.ts`.
- Setiap perubahan isi yang tampil di landing diikuti `refreshLanding()`.
- Editor menyimpan otomatis lewat `useAutosave`.
- `profiles`, `redemptions`, dan `point_transactions` tidak terhubung langsung, jadi profil diambil dengan query terpisah.

# Klaim hadiah

- Cara terima, ukuran, dan alamat disimpan bersama di `redemptions.shipping_address`. Tulis dan baca hanya lewat `src/lib/klaim.ts`.
- Daftar provinsi sampai kode pos ada di `public/wilayah`, satu berkas per provinsi.
- Tiket kelas dan voucher: berlaku tanpa batas waktu dan tidak bisa dipindahkan ke orang lain. Kodenya dari id penukaran, tanggal masuk di `fulfillment_notes`, lewat `src/lib/klaim.ts`.
- Voucher langsung bisa dipakai begitu ditukar (tampil sebagai "Siap"), admin hanya menandai sudah dipakai.
- Dashboard memakai tulisan "Creator Hub", bukan logo. Ikon kirim video memakai HP (`mobile_phone`), bukan kamera.
- Periode kelas tiap 2 minggu, selalu Senin, dihitung dari 28 Desember 2026 (`src/lib/periode.ts`). Periode penuh ditandai admin per program, disimpan di `site_content` id `periode_kelas`.
- Kelas Satuan: kreator memilih satu program dari `src/lib/program.ts`. Program yang tidak dibuka diatur admin, disimpan di `site_content` id `program_satuan`.
- Jenjang program satuan: Speaking dan yang berdiri sendiri (Career Clinic, Writing, Gogo Talk) bebas. Grammar, Pronunciation, Vocabulary, Listening, Translation mulai dari level paling atas, level berikutnya terbuka setelah yang sebelumnya selesai (`syaratProgram`). Admin boleh memilih level mana pun.
- Ikon poin (`coin`) adalah koin emas berhuruf B.
- Dropdown program hanya berisi yang bisa diambil dan tidak dikelompokkan. Pengelompokan per bidang hanya di keterangan program.

# Persetujuan ketentuan

- Isinya di `src/lib/ketentuan.ts`. Setiap isinya berubah, ganti `VERSI_KETENTUAN`.
- Pop up muncul saat menekan Daftar. Akun baru lewat Google menyetujuinya saat melengkapi profil. Waktu dan versinya disimpan di `user_metadata` (`terms_accepted_at`, `terms_version`).

# Verifikasi email

- Daftar pakai email wajib memasukkan kode dari email sebelum bisa masuk. "Confirm email" di Supabase harus selalu nyala, kalau mati akun langsung aktif tanpa verifikasi.
- Isi emailnya di `supabase/templates/confirm-signup.html`, dipasang manual di Supabase bagian Emails. Harus memuat `{{ .Token }}`. Jangan tambah keterangan masa berlaku atau peringatan lain.
- Akun yang belum memasukkan kode dan mencoba masuk langsung dibawa ke halaman kode. Akun Google tidak perlu kode.

# Admin

- Peran admin hanya dibaca dari tabel `admin_roles`. Jangan pernah memberi akses dari alamat email yang ditulis di kode atau trigger.
- Superadmin tidak bisa diubah dari halaman tim, hanya lewat database.

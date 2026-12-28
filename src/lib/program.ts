export interface Program {
  id: string;
  nama: string;
  bidang: string;
  /** Porsi bahasa Inggris saat materi dijelaskan, dalam persen. */
  inggris: number;
  isi: string;
  materi: string[];
}

/** Urutan tampil. Yang berjenjang harus diambil dari level paling atas, sisanya bebas. */
const BIDANG = [
  { nama: "Speaking", berjenjang: false },
  { nama: "Grammar", berjenjang: true },
  { nama: "Pronunciation", berjenjang: true },
  { nama: "Vocabulary", berjenjang: true },
  { nama: "Listening", berjenjang: true },
  { nama: "Translation", berjenjang: true },
  { nama: "Berdiri sendiri", berjenjang: false },
];

/** Program Mr.BOB sesuai brosur "Penjelasan Programs". Di dalam satu bidang, urutannya adalah jenjangnya. */
const SEMUA: Program[] = [
  { id: "walky-talky", nama: "Walky Talky", bidang: "Speaking", inggris: 50, isi: "Capai speaking milestones pertamamu! Di sini kamu bakal belajar menyusun kalimat (building sentences) dan paham basic grammar dengan cara yang simpel.", materi: ["Speaking milestone", "Building sentence", "Basic grammar"] },
  { id: "speak-up-1", nama: "Speak Up 1", bidang: "Speaking", inggris: 60, isi: "Fokus buat kamu yang mau confidence building. Kita bakal banyak praktik daily conversation lewat sesi seru bareng: pairing, grouping, sampai individual speaking.", materi: ["Confidence building", "Prepared practice", "Daily conversation: pairing, grouping, individual speaking"] },
  { id: "speak-up-2", nama: "Speak Up 2", bidang: "Speaking", inggris: 70, isi: "Rahasia biar bisa speak without thinking! Kamu bakal belajar building idea supaya bicara lebih lama tanpa stuck, dan cara jitu buat eliminating filler.", materi: ["How to speak without thinking", "Building idea", "Speaking longer without stuck", "Erasing filler"] },
  { id: "speak-up-3", nama: "Speak Up 3", bidang: "Speaking", inggris: 90, isi: "Tingkatkan kualitas bicaramu agar lebih koheren dan kohesif. Kita bakal fokus pada cara organizing idea dan mengasah critical thinking kamu.", materi: ["How to speak coherently and cohesively", "Organizing idea", "Critical thinking"] },
  { id: "my-show", nama: "My Show", bidang: "Speaking", inggris: 100, isi: "Saatnya mastering professional presentation! Kamu bakal dilatih jadi presenter ala TEDTalks yang keren sambil belajar cara organizing engaging slides.", materi: ["Mastering professional presentation", "TEDTalks speaker", "Organizing engaging slides"] },
  { id: "quicky", nama: "Quicky", bidang: "Speaking", inggris: 100, isi: "Jago public speaking ala Toastmasters! Di sini kamu bisa asah performa lewat impromptu maupun prepared speech biar makin pede di depan umum.", materi: ["Public speaking performance", "Toastmasters", "Impromptu dan prepared speech"] },
  { id: "speak-up-100", nama: "Speak Up 100", bidang: "Speaking", inggris: 100, isi: "Tantang dirimu di kelas Full English Practice! Di sini kamu bakal asah kemampuan diskusi secara mendalam lewat praktik seru ala MUN (Model United Nations) style.", materi: ["Full English practice", "Discussion", "MUN style practice"] },
  { id: "grand-speaking", nama: "Grand Speaking", bidang: "Speaking", inggris: 100, isi: "Siap bicara di level tinggi! Di sini kamu bakal belajar speaking critically & scientifically dengan menggunakan model debat National University Debating Championship (NUDC).", materi: ["National University Debating Championship model", "Speaking critically & scientifically"] },
  { id: "pronun-first", nama: "Pronun First", bidang: "Pronunciation", inggris: 50, isi: "Perbaiki pelafalan dasar lewat tongue therapy! Kamu akan belajar mengenal phonetic symbol serta cara tepat memahami vowel & syllable stress.", materi: ["Phonetic symbol", "Understanding vowel & syllable stress", "Tongue therapy"] },
  { id: "pronun-second", nama: "Pronun Second", bidang: "Pronunciation", inggris: 60, isi: "Makin mahir dengan active pronunciation! Di sini kita bedah phonetic symbol lebih dalam, mulai dari consonant, suffix sound, hingga teknik pop sound.", materi: ["Phonetic symbol", "Consonant", "Suffix sound", "Pop sound", "Active pronunciation"] },
  { id: "pronun-wow", nama: "Pronun WOW", bidang: "Pronunciation", inggris: 70, isi: "Biar bicaramu makin luwes lewat natural pronunciation! Fokus pada pengaturan intonation & word stress melalui praktik active pronunciation yang intensif.", materi: ["Natural pronunciation", "Intonation & word stress", "Active pronunciation"] },
  { id: "zip-zip", nama: "ZIP-ZIP", bidang: "Listening", inggris: 80, isi: "Kelas active listening yang seru buat kamu mastering notetaking. Latihannya dibuat IELTS-like practice supaya makin terbiasa dengar materi akademik.", materi: ["Active listening class", "Mastering notetaking", "IELTS-like practice"] },
  { id: "zuper-talk", nama: "Zuper Talk", bidang: "Listening", inggris: 90, isi: "Kelas kombinasi listening & speaking yang aktif dan produktif. Pas banget buat kamu yang mau asah skill lewat practice.", materi: ["Listening & speaking class", "Active & productive listening"] },
  { id: "tic-talk", nama: "Tic Talk", bidang: "Vocabulary", inggris: 60, isi: "Perkaya kata-katamu lewat vocabulary building! Kamu bakal belajar understanding part of speech secara mendalam melalui sesi passive English practice yang santai namun tetap efektif.", materi: ["Vocabulary building", "Understanding part of speech", "Passive English practice"] },
  { id: "tic-talk-2", nama: "Tic Talk 2", bidang: "Vocabulary", inggris: 70, isi: "Perdalam kemampuanmu lewat intensive vocabulary mastery! Di sini kamu bakal belajar penggunaan prefix & suffix serta cara efektif menambah kosakata melalui metode reading to vocabulary.", materi: ["Intensive vocabulary mastery", "Prefix & suffix", "Reading to vocabulary"] },
  { id: "word-stock", nama: "Word Stock", bidang: "Vocabulary", inggris: 80, isi: "Perluas jangkauan bicaramu dengan academic vocabulary! Di kelas ini, kamu akan menguasai phrasal verb & collocation serta belajar cara menyusun concise sentence agar komunikasimu lebih padat dan jelas.", materi: ["Academic vocabulary", "Phrasal verb & collocation", "Concise sentence"] },
  { id: "gogo-talk", nama: "Gogo Talk", bidang: "Berdiri sendiri", inggris: 70, isi: "Belajar grammar for speaking tanpa pusing! Pakai easy grammar concept yang bikin kamu paham tata bahasa secara praktis saat bicara.", materi: ["Grammar for speaking", "Easy grammar concept"] },
  { id: "3gp-1", nama: "3GP 1", bidang: "Grammar", inggris: 50, isi: "Pahami fondasi bahasa Inggris dengan cara seru! Kamu akan mempelajari Basic Tenses, Verb Optimization, serta perbedaan Verbal & Nominal Sentences. Cocok untuk kamu yang ingin mulai membangun kalimat yang kuat dan tepat.", materi: ["Basic tenses", "Verb optimization", "Verbal & nominal sentences"] },
  { id: "3gp-2", nama: "3GP 2", bidang: "Grammar", inggris: 50, isi: "Detail itu penting! Di sini, kamu akan belajar Detailed Part of Speech, Word Classification & Function, dan menyusun Noun Phrases. Fokus pada ketepatan pemilihan kata agar komunikasi kamu jadi lebih profesional dan efektif.", materi: ["Detailed part of speech", "Word classification", "Noun phrase"] },
  { id: "3gp-3", nama: "3GP 3", bidang: "Grammar", inggris: 60, isi: "Tingkatkan kemampuanmu ke level berikutnya! Kita akan mengimplementasikan Essential Grammar, Passive Voice, hingga Question Words. Saatnya membuat struktur kalimat yang lebih bervariasi dan kompleks dengan percaya diri.", materi: ["Essential grammar", "Tenses & part of speech implementation", "Passive voice & question word"] },
  { id: "3gp-4", nama: "3GP 4", bidang: "Grammar", inggris: 70, isi: "Siap untuk tantangan akademik? Kelas ini fokus pada Adjective Clauses, Academic Writing, dan TOEFL Preparation. Sangat pas untuk kamu yang sedang mempersiapkan studi lanjut atau sertifikasi bahasa Inggris.", materi: ["Adjective clause", "Academic writing", "TOEFL preparation"] },
  { id: "3gp-5", nama: "3GP 5", bidang: "Grammar", inggris: 80, isi: "Kuasai struktur tingkat tinggi melalui Noun & Adverbial Clauses. Kelas ini didesain khusus untuk pemantapan Academic Writing dan TOEFL Preparation agar skor dan tulisan kamu mencapai standar maksimal.", materi: ["Noun & adverbial clause", "Academic writing", "TOEFL preparation"] },
  { id: "translate-talk-1", nama: "Translate & Talk 1", bidang: "Translation", inggris: 70, isi: "Di program Translate and Talk ini, kamu bakal 80% translate dan 20% talk untuk benar-benar mastering cara menerjemahkan yang mudah dipahami, dan diberikan tips mudah tanpa pusing.", materi: ["80% translate, 20% talk", "Mastering how to translate well"] },
  { id: "translate-talk-2", nama: "Translate & Talk 2", bidang: "Translation", inggris: 70, isi: "Lanjutan perjalanan Translation-mu! Di kelas ini, fokus utama kamu mempelajari konsep lebih banyak lagi tentang Translation. Kamu akan melatih ketajaman logika bahasa sekaligus keberanian berbicara. Cocok banget buat kamu yang ingin mahir menerjemahkan kalimat dengan akurat dan tetap luwes.", materi: [] },
  { id: "writing", nama: "Writing", bidang: "Berdiri sendiri", inggris: 70, isi: "Sampaikan idemu lewat tulisan! Di sini kamu akan belajar composing argumentative essay, cara elaborating ideas yang mendalam, hingga teknik effective writing agar tulisanmu makin tajam dan berbobot.", materi: ["Composing argumentative essay", "Elaborating ideas", "Effective writing"] },
  { id: "career-clinic", nama: "Career Clinic", bidang: "Berdiri sendiri", inggris: 70, isi: "Persiapan karier jadi lebih mantap dengan job interview preparation, sesi mock ups, sampai check semua kebutuhan rekrutmenmu.", materi: ["Job interview preparation", "Interview mock ups", "Job recruitment checks"] },
];

export const PROGRAM = BIDANG.flatMap((b) => SEMUA.filter((p) => p.bidang === b.nama));

/**
 * Nama program yang harus diselesaikan dulu, atau null kalau boleh langsung diambil.
 * Level yang sedang ditutup admin dilewati, supaya level di atasnya tidak ikut terkunci.
 */
export function syaratProgram(p: Program, tutup: string[], selesai: string[]): string | null {
  if (!BIDANG.find((b) => b.nama === p.bidang)?.berjenjang) return null;
  const jenjang = PROGRAM.filter((x) => x.bidang === p.bidang);
  const posisi = jenjang.indexOf(p);
  const sebelum = jenjang.slice(0, posisi).findLast((x) => !tutup.includes(x.id));
  // Sudah lulus level sebelumnya, level ini, atau yang lebih tinggi.
  if (!sebelum || jenjang.slice(jenjang.indexOf(sebelum)).some((x) => selesai.includes(x.nama))) return null;
  return sebelum.nama;
}

export const JAM_BELAJAR = "07.00, 08.30, 10.00, 12.30, 14.00";

/** Hadiah "Kelas Satuan" berarti kreator memilih satu program dari daftar di atas. */
export const kelasSatuan = (namaHadiah: string) => /kelas satuan/i.test(namaHadiah);

/** Program tersimpan sebagai baris "Program <nama>". Nama yang tidak dikenal dianggap catatan biasa. */
export const tulisProgram = (nama: string) => `Program ${nama}`;
export const bacaProgram = (baris?: string | null) => PROGRAM.find((p) => tulisProgram(p.nama) === baris?.split("\n")[0])?.nama ?? "";

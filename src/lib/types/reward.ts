export type RewardType = "merchandise" | "voucher" | "class_program";

export type RedemptionStatus =
  | "pending"
  | "processing"
  | "ready"
  | "completed"
  | "rejected";

export interface Reward {
  id: string;
  name: string;
  requiredPoin: number;
  category: "Merchandise" | "Voucher" | "Program Kelas";
  rewardType: RewardType;
  /** null = tidak dibatasi. */
  stock: number | null;
  description: string;
  isAvailable: boolean;
  image?: string;
  /** Urutan tampil. Kosong = diurutkan dari poin terkecil. */
  sortOrder?: number | null;
  badge?: string;
  redemptionTerms?: string;
}

export interface RedemptionAllocation {
  id: string;
  redemptionId: string;
  pointLotId: string;
  allocatedPoints: number;
  originalExpirationDate: string;
  createdAt: string;
}

export interface Redemption {
  id: string;
  creatorId: string;
  rewardId: string;
  requiredPointsSnapshot: number;
  rewardNameSnapshot: string;
  status: RedemptionStatus;
  requestedAt: string;
  processedAt?: string | null;
  processedBy?: string | null;
  fulfillmentNotes?: string | null;
  rejectionReason?: string | null;
  recipientName?: string | null;
  shippingAddress?: string | null;
  contactWhatsapp?: string | null;
  idempotencyKey?: string | null;
  createdAt: string;
  updatedAt: string;
  // Enriched fields
  creatorName?: string;
  creatorEmail?: string;
  creatorAvatar?: string | null;
  rewardType?: RewardType;
  rewardImage?: string;
  allocations?: RedemptionAllocation[];
}

export const REDEMPTION_STATUS_LABELS: Record<RedemptionStatus, string> = {
  pending: "Menunggu Diproses",
  processing: "Sedang Diproses",
  ready: "Siap Digunakan / Diambil",
  completed: "Selesai",
  rejected: "Ditolak / Dibatalkan",
};

/**
 * Official Reward Catalog from Section 5 of Master Blueprint
 * Fixed required points: 10 to 50,000 Poin
 */
export const OFFICIAL_REWARDS: Reward[] = [
  {
    id: "reward-1",
    name: "Keychain Mr.BOB",
    requiredPoin: 10,
    category: "Merchandise",
    rewardType: "merchandise",
    stock: 500,
    description: "Gantungan kunci eksklusif bertema Mr.BOB Kampung Inggris.",
    isAvailable: true,
    redemptionTerms: "Dapat diambil langsung di kantor Mr.BOB Pare atau dikirimkan ke alamat creator.",
  },
  {
    id: "reward-2",
    name: "Notebook Merchandise",
    requiredPoin: 50,
    category: "Merchandise",
    rewardType: "merchandise",
    stock: 250,
    description: "Buku catatan spiral premium Mr.BOB untuk mencatat vocab & materi.",
    isAvailable: true,
    redemptionTerms: "Buku catatan spiral A5 bergaris Mr.BOB. Pengiriman via ekspedisi atau pick-up Pare.",
  },
  {
    id: "reward-3",
    name: "T-Shirt Mr.BOB Kampung Inggris",
    requiredPoin: 75,
    category: "Merchandise",
    rewardType: "merchandise",
    stock: 150,
    description: "Kaos cotton combed eksklusif official Mr.BOB Kampung Inggris.",
    isAvailable: true,
    badge: "Popular",
    redemptionTerms: "Tersedia ukuran S, M, L, XL, XXL. Mohon sertakan ukuran dan alamat lengkap.",
  },
  {
    id: "reward-4",
    name: "Free Program Kelas Satuan 2 Minggu Non Camp",
    requiredPoin: 100,
    category: "Program Kelas",
    rewardType: "class_program",
    stock: 80,
    description: "Akses gratis program kelas satuan pilihan durasi 2 minggu.",
    isAvailable: true,
    redemptionTerms: "Berlaku untuk 1 kelas speaking/grammar pada periode masuk terdekat di Pare.",
  },
  {
    id: "reward-5",
    name: "Voucher Belajar Rp250.000",
    requiredPoin: 200,
    category: "Voucher",
    rewardType: "voucher",
    stock: 100,
    description: "Voucher potongan biaya pendaftaran kursus senilai Rp250.000.",
    isAvailable: true,
    badge: "Best Value",
    redemptionTerms: "Kode voucher digital akan dikirimkan dan dapat dipakai saat registrasi program camp atau non-camp.",
  },
  {
    id: "reward-6",
    name: "Free Program Kelas Satuan 1 Bulan Non Camp",
    requiredPoin: 500,
    category: "Program Kelas",
    rewardType: "class_program",
    stock: 50,
    description: "Gratis kelas satuan full 1 bulan untuk upgrade speaking/grammar.",
    isAvailable: true,
    redemptionTerms: "Termasuk modul belajar resmi, sertifikat penyelesaian, dan bimbingan tutor Mr.BOB.",
  },
  {
    id: "reward-7",
    name: "Free Super Private Class Speaking Akselerasi",
    requiredPoin: 1000,
    category: "Program Kelas",
    rewardType: "class_program",
    stock: 25,
    description: "Sesi privat intensif 1-on-1 bersama Master Tutor Mr.BOB.",
    isAvailable: true,
    badge: "Exclusive",
    redemptionTerms: "Jadwal privat online/offline disesuaikan dengan kesepakatan bersama Master Tutor Mr.BOB.",
  },
  {
    id: "reward-8",
    name: "Free Program Kelas 2 Minggu Non Camp",
    requiredPoin: 2500,
    category: "Program Kelas",
    rewardType: "class_program",
    stock: 30,
    description: "Paket lengkap program tatap muka 2 minggu non camp di Pare.",
    isAvailable: true,
    redemptionTerms: "Meliputi seluruh rangkaian kelas harian reguler selama 2 minggu kalender di Pare.",
  },
  {
    id: "reward-9",
    name: "Free Program Kelas 1 Bulan Non Camp",
    requiredPoin: 5000,
    category: "Program Kelas",
    rewardType: "class_program",
    stock: 20,
    description: "Paket kursus 1 bulan penuh non camp di Mr.BOB Kampung Inggris.",
    isAvailable: true,
    redemptionTerms: "Paket program intensif 1 bulan tatap muka langsung di Pare Kediri (tidak termasuk asrama).",
  },
  {
    id: "reward-10",
    name: "Free Program Kelas 1 Bulan 5-up",
    requiredPoin: 7500,
    category: "Program Kelas",
    rewardType: "class_program",
    stock: 15,
    description: "Paket program intensif 1 bulan paket asrama 5-up English area.",
    isAvailable: true,
    redemptionTerms: "Termasuk fasilitas asrama english area 24 jam, kaos official, dan modul belajar 1 bulan.",
  },
  {
    id: "reward-11",
    name: "Free Program Kelas 2 Bulan 5-up",
    requiredPoin: 10000,
    category: "Program Kelas",
    rewardType: "class_program",
    stock: 10,
    description: "Paket lengkap belajar 2 bulan asrama 5-up garansi lancar speaking.",
    isAvailable: true,
    redemptionTerms: "Termasuk asrama 5-up 2 bulan, modul lengkap, pendampingan harian, dan outbound Pare.",
  },
  {
    id: "reward-12",
    name: "Free Program Kelas 3 Bulan 5-up",
    requiredPoin: 20000,
    category: "Program Kelas",
    rewardType: "class_program",
    stock: 8,
    description: "Program intensif transformasi bahasa Inggris 3 bulan penuh.",
    isAvailable: true,
    redemptionTerms: "Transformasi speaking dari level dasar hingga mahir dengan kurikulum komprehensif Mr.BOB 3 bulan.",
  },
  {
    id: "reward-13",
    name: "Free Program Kelas 3 Bulan 7-up",
    requiredPoin: 50000,
    category: "Program Kelas",
    rewardType: "class_program",
    stock: 5,
    description: "The Ultimate Journey: 3 bulan paket asrama 7-up all-inclusive VIP.",
    isAvailable: true,
    badge: "Ultimate Reward",
    redemptionTerms: "Paket VIP all-inclusive: fasilitas asrama ber-AC 7-up, pendampingan khusus, dan VIP event pass.",
  },
];

/** Ikon 3D pengganti foto. Dipakai kalau admin belum mengunggah foto hadiahnya. */
export function rewardIcon(reward: Pick<Reward, "id" | "name" | "rewardType">): string {
  const nama = reward.name.toLowerCase();
  if (/keychain|gantungan/.test(nama)) return "key";
  if (/notebook|buku/.test(nama)) return "notebook";
  if (/shirt|kaos/.test(nama)) return "tshirt";
  if (/private|speaking/.test(nama)) return "studio_microphone";
  if (/7-up/.test(nama)) return "trophy";
  if (/\d-up/.test(nama)) return "house_with_garden";
  if (reward.rewardType === "voucher") return "ticket";
  if (reward.rewardType === "merchandise") return "wrapped_gift";
  return "graduation_cap";
}

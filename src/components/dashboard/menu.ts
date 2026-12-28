export interface MenuItem {
  label: string;
  href: string;
  icon: string;
  superAdminOnly?: boolean;
}

/** Satu kelompok = satu tombol di bar bawah HP. Di komputer semuanya tampil berurutan di sidebar. */
export interface MenuGroup {
  label: string;
  icon: string;
  items: MenuItem[];
}

export const CREATOR_MENU: MenuGroup[] = [
  { label: "Beranda", icon: "house", items: [{ label: "Beranda", href: "/creator/dashboard", icon: "house" }] },
  {
    label: "Video",
    icon: "mobile_phone",
    items: [
      { label: "Kirim video", href: "/creator/submit", icon: "mobile_phone" },
      { label: "Videoku", href: "/creator/my-contents", icon: "clapper_board" },
    ],
  },
  {
    label: "Hadiah",
    icon: "wrapped_gift",
    items: [
      { label: "Poinku", href: "/creator/my-points", icon: "coin" },
      { label: "Tukar hadiah", href: "/creator/reward-shop", icon: "wrapped_gift" },
      { label: "Hadiahku", href: "/creator/my-rewards", icon: "package" },
    ],
  },
  {
    label: "Saya",
    icon: "person",
    items: [
      { label: "Peringkat", href: "/creator/leaderboard", icon: "trophy" },
      { label: "Pengaturan", href: "/creator/settings", icon: "gear" },
    ],
  },
];

export const ADMIN_MENU: MenuGroup[] = [
  { label: "Ringkasan", icon: "house", items: [{ label: "Ringkasan", href: "/admin/dashboard", icon: "house" }] },
  {
    label: "Cek",
    icon: "clapper_board",
    items: [
      { label: "Cek video", href: "/admin/verifications", icon: "clapper_board" },
      { label: "Permintaan hadiah", href: "/admin/redemptions", icon: "package" },
    ],
  },
  {
    label: "Editor",
    icon: "page_facing_up",
    items: [
      { label: "Katalog hadiah", href: "/admin/rewards", icon: "wrapped_gift" },
      { label: "Isi landing", href: "/admin/landing", icon: "page_facing_up" },
    ],
  },
  {
    label: "Lainnya",
    icon: "bar_chart",
    items: [
      { label: "Kreator", href: "/admin/creators", icon: "person" },
      { label: "Poin", href: "/admin/points", icon: "coin" },
      { label: "Peringkat", href: "/admin/leaderboard", icon: "trophy" },
      { label: "Analitik", href: "/admin/analytics", icon: "bar_chart" },
      { label: "Laporan", href: "/admin/reports", icon: "notebook" },
      { label: "Tim admin", href: "/admin/team", icon: "shield", superAdminOnly: true },
      { label: "Aturan main", href: "/admin/settings", icon: "gear" },
    ],
  },
];

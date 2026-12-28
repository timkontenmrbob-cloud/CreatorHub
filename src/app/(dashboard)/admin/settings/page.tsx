import { Card } from "@/components/ui/card";
import { I3 } from "@/components/ui/i3";
import { PageTitle } from "@/components/ui/page-title";

const ATURAN = [
  { ikon: "coin", judul: "1.000 views = 10 poin", isi: "Dibulatkan ke bawah" },
  { ikon: "hourglass_not_done", judul: "Video dikirim maksimal 30 hari", isi: "Hari posting dihitung hari ke-1, sampai 23:59 WIB" },
  { ikon: "wrapped_gift", judul: "Poin berlaku 6 bulan", isi: "Yang paling cepat hangus dipakai duluan" },
  { ikon: "mobile_phone", judul: "TikTok dan Instagram Reels", isi: "Satu video hanya bisa dikirim sekali" },
  { ikon: "page_facing_up", judul: "Screenshot maksimal 5 MB", isi: "JPG, PNG, atau WEBP" },
];

export default function AdminSettingsPage() {
  return (
    <div className="max-w-2xl flex flex-col gap-4">
      <PageTitle>Aturan main</PageTitle>
      <Card className="px-4 sm:px-6 py-1.5">
        {ATURAN.map((a) => (
          <div key={a.judul} className="flex items-center gap-4 py-4 border-t border-border-subtle first:border-0">
            <I3 name={a.ikon} size={40} />
            <span>
              <b className="block">{a.judul}</b>
              <span className="text-sm text-text-secondary">{a.isi}</span>
            </span>
          </div>
        ))}
      </Card>
    </div>
  );
}

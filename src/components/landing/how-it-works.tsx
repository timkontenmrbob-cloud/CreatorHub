import { Card } from "@/components/ui/card";
import {
  Video,
  UploadCloud,
  CheckCheck,
  Gift,
} from "lucide-react";

export function HowItWorks() {
  const steps = [
    { step: "01", icon: Video, title: "Bikin Video", description: "Konten tentang Mr.BOB di TikTok atau IG Reels. Akun harus publik." },
    { step: "02", icon: UploadCloud, title: "Submit", description: "Kirim link + screenshot views, maksimal 30 hari setelah posting." },
    { step: "03", icon: CheckCheck, title: "Diverifikasi", description: "Admin cek views. 1.000 views = 10 Poin." },
    { step: "04", icon: Gift, title: "Tukar Hadiah", description: "Pakai poin untuk merch atau kelas. Poin berlaku 6 bulan." },
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-24 bg-bg-secondary/40 border-t border-border-subtle/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-12 space-y-3">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary">
            4 Langkah Mudah
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="p-4 sm:p-6 bg-card-surface border-border-subtle flex flex-col justify-between hover:border-border-subtle/90 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-3 sm:mb-5">
                    <span className="text-base sm:text-xl font-bold font-mono text-text-secondary/50">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-card-elevated border border-border-subtle flex items-center justify-center text-brand-blue">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-text-primary mb-2 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

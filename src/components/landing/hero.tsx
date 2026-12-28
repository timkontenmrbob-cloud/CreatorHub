import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Gift,
  CheckCircle2,
  Coins,
  ShieldCheck,
} from "lucide-react";

export function LandingHero() {
  return (
    <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden bg-bg-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Clean Main Headline */}
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-text-primary leading-[1.12]">
            Mr.BOB <span className="text-brand-blue">Creator Hub</span>
          </h1>

          {/* Natural Supporting Description */}
          <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-2xl mx-auto font-normal">
            Posting video tentang Mr.BOB di TikTok atau Reels, kumpulkan poin dari views, tukar dengan hadiah.
          </p>

          {/* Primary Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link href="/register" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto text-sm sm:text-base px-8 py-3.5 font-medium shadow-md shadow-brand-blue/20"
              >
                Gabung Gratis
              </Button>
            </Link>
            <a href="#rewards" className="w-full sm:w-auto">
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto text-sm sm:text-base px-7 py-3.5 border-border-subtle hover:bg-card-elevated"
              >
                <Gift className="w-4 h-4 mr-1.5 text-brand-blue" />
                Lihat Hadiah
              </Button>
            </a>
          </div>

          {/* Trust Indicators */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-status-success" />
              <span>Tanpa minimal followers</span>
            </div>
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-brand-blue" />
              <span>1.000 Views = 10 Poin</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-blue" />
              <span>Diverifikasi admin</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import { I3 } from "./i3";
import { cn } from "@/lib/utils";

const KUNCI = "tema";

function langganan(panggil: () => void) {
  const pengamat = new MutationObserver(panggil);
  pengamat.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => pengamat.disconnect();
}

export function ThemeToggle({ className }: { className?: string }) {
  const gelap = useSyncExternalStore(
    langganan,
    () => document.documentElement.dataset.theme === "dark",
    () => false
  );

  const ganti = () => {
    const baru = !gelap;
    if (baru) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem(KUNCI, baru ? "dark" : "light");
    } catch {
      // Penyimpanan browser bisa dimatikan, tema tetap berganti untuk kunjungan ini.
    }
  };

  const aktif = "bg-card-surface shadow-[0_2px_8px_rgba(20,16,30,.18)]";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={gelap}
      aria-label="Tema gelap"
      onClick={ganti}
      className={cn("flex p-1 rounded-full bg-track", className)}
    >
      <span className={cn("w-9 h-9 rounded-full grid place-items-center transition-colors", !gelap && aktif)}>
        <I3 name="sun" size={22} />
      </span>
      <span className={cn("w-9 h-9 rounded-full grid place-items-center transition-colors", gelap && aktif)}>
        <I3 name="crescent_moon" size={22} />
      </span>
    </button>
  );
}

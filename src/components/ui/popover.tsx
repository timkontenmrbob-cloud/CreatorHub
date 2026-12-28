"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface PopoverProps {
  label?: string;
  /** Isi tombol pembuka. */
  value: React.ReactNode;
  children: (close: () => void) => React.ReactNode;
  disabled?: boolean;
  className?: string;
  panelClassName?: string;
}

/** Isian yang membuka panel di bawahnya. Dipakai pilihan dan tanggal supaya tidak memakai tampilan bawaan browser. */
export function Popover({ label, value, children, disabled, className, panelClassName }: PopoverProps) {
  const [buka, setBuka] = useState(false);
  const [atas, setAtas] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!buka) return;
    const pembuka = tombol.current;
    const luar = (e: PointerEvent) => {
      if (!wadah.current?.contains(e.target as Node)) setBuka(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setBuka(false);
      tombol.current?.focus();
    };
    document.addEventListener("pointerdown", luar);
    document.addEventListener("keydown", esc, true);
    return () => {
      document.removeEventListener("pointerdown", luar);
      document.removeEventListener("keydown", esc, true);
      // Pilihan yang diklik sudah hilang, jadi fokus dikembalikan ke tombolnya.
      if (document.activeElement === document.body) pembuka?.focus();
    };
  }, [buka]);

  return (
    <div ref={wadah} className={cn("relative flex flex-col gap-1.5 min-w-0", className)}>
      {label && <span className="text-sm font-bold">{label}</span>}
      <button
        ref={tombol}
        type="button"
        disabled={disabled}
        aria-label={label}
        aria-expanded={buka}
        onClick={() => {
          const r = tombol.current?.getBoundingClientRect();
          setAtas(!!r && innerHeight - r.bottom < 380 && r.top > 380);
          setBuka(!buka);
        }}
        className={cn(
          "flex items-center gap-2 w-full h-12 rounded-[13px] bg-card-surface border-[1.5px] border-border-subtle px-4 text-base font-medium text-left disabled:opacity-50",
          buka && "border-aksen"
        )}
      >
        {value}
      </button>
      {buka && (
        <div
          className={cn(
            "muncul absolute left-0 z-30 min-w-full rounded-[20px] bg-card-surface border border-border-subtle p-2 shadow-[0_14px_44px_rgba(var(--bayang),.22)]",
            atas ? "bottom-[54px] origin-bottom" : "top-full mt-1.5 origin-top",
            panelClassName
          )}
        >
          {children(() => setBuka(false))}
        </div>
      )}
    </div>
  );
}

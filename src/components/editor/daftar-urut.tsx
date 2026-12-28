"use client";

import { useRef, useState } from "react";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

interface DaftarUrutProps<T> {
  items: T[];
  getKey: (item: T, index: number) => string;
  /** Dipanggil terus selama digeser. */
  onMove: (dari: number, ke: number) => void;
  /** Dipanggil sekali saat dilepas. */
  onDrop?: () => void;
  render: (item: T, index: number) => React.ReactNode;
  className?: string;
}

export function pindah<T>(isi: T[], dari: number, ke: number): T[] {
  const hasil = [...isi];
  hasil.splice(ke, 0, ...hasil.splice(dari, 1));
  return hasil;
}

/** Daftar yang urutannya diatur lewat pegangan di kanan: digeser, atau tombol panah di keyboard. */
export function DaftarUrut<T>({ items, getKey, onMove, onDrop, render, className }: DaftarUrutProps<T>) {
  const baris = useRef<(HTMLLIElement | null)[]>([]);
  const [aktif, setAktif] = useState<number | null>(null);

  const geser = (y: number) => {
    if (aktif === null) return;
    const tetangga = [aktif - 1, aktif + 1].find((i) => {
      const r = baris.current[i]?.getBoundingClientRect();
      if (!r || i >= items.length) return false;
      const tengah = r.top + r.height / 2;
      return i < aktif ? y < tengah : y > tengah;
    });
    if (tetangga === undefined) return;
    onMove(aktif, tetangga);
    setAktif(tetangga);
  };

  return (
    <ul className={className}>
      {items.map((item, i) => (
        <li
          key={getKey(item, i)}
          ref={(el) => {
            baris.current[i] = el;
          }}
          className={cn(
            "flex items-center gap-2 py-2.5 border-t border-border-subtle first:border-0",
            aktif === i && "bg-tint rounded-2xl"
          )}
        >
          <div className="flex-1 min-w-0">{render(item, i)}</div>
          <button
            type="button"
            aria-label={`Pindahkan urutan ${i + 1}`}
            className="w-9 h-11 grid place-items-center shrink-0 text-text-secondary cursor-grab active:cursor-grabbing touch-none"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setAktif(i);
            }}
            onPointerMove={(e) => geser(e.clientY)}
            onPointerUp={() => {
              if (aktif !== null) onDrop?.();
              setAktif(null);
            }}
            onPointerCancel={() => setAktif(null)}
            onKeyDown={(e) => {
              const ke = e.key === "ArrowUp" ? i - 1 : e.key === "ArrowDown" ? i + 1 : -1;
              if (ke < 0 || ke >= items.length) return;
              e.preventDefault();
              onMove(i, ke);
              onDrop?.();
            }}
          >
            <GripVertical className="w-5 h-5" />
          </button>
        </li>
      ))}
    </ul>
  );
}

"use client";

import { useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Popover } from "./popover";

interface TanggalProps {
  label?: string;
  /** Format YYYY-MM-DD, atau kosong. */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
}

const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const baca = (v: string) => new Date(`${v}T00:00:00`);

function Kalender({ value, onPick, min, max }: { value: string; onPick: (v: string) => void; min?: string; max?: string }) {
  const [bulan, setBulan] = useState(() => {
    const d = value ? baca(value) : max ? baca(max) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const y = bulan.getFullYear();
  const m = bulan.getMonth();
  const kosong = (bulan.getDay() + 6) % 7;
  const jumlah = new Date(y, m + 1, 0).getDate();
  const panah = "w-11 h-11 rounded-full grid place-items-center hover:bg-card-elevated disabled:opacity-30";

  return (
    <div className="w-[308px] max-w-[calc(100vw-48px)]">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Bulan sebelumnya" className={panah} disabled={!!min && iso(y, m, 1) <= min} onClick={() => setBulan(new Date(y, m - 1, 1))}>
          <ChevronLeft className="w-5 h-5" />
        </button>
        <b>{bulan.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</b>
        <button type="button" aria-label="Bulan berikutnya" className={panah} disabled={!!max && iso(y, m, jumlah) >= max} onClick={() => setBulan(new Date(y, m + 1, 1))}>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center">
        {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((h) => (
          <span key={h} className="py-1.5 text-xs font-semibold text-text-secondary">{h}</span>
        ))}
        {Array.from({ length: kosong }, (_, i) => (
          <span key={`k${i}`} />
        ))}
        {Array.from({ length: jumlah }, (_, i) => {
          const v = iso(y, m, i + 1);
          return (
            <button
              key={v}
              type="button"
              aria-pressed={v === value}
              disabled={(!!max && v > max) || (!!min && v < min)}
              onClick={() => onPick(v)}
              className={`tekan h-11 rounded-full text-sm font-semibold disabled:opacity-30 ${v === value ? "bg-brand text-white" : "hover:bg-card-elevated"}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Tanggal({ label, value, onChange, min, max }: TanggalProps) {
  return (
    <Popover
      label={label}
      value={
        <>
          <span className={`flex-1 truncate ${value ? "" : "text-text-secondary"}`}>
            {value ? baca(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "Pilih"}
          </span>
          <Calendar className="w-4.5 h-4.5 shrink-0 text-text-secondary" />
        </>
      }
    >
      {(tutup) => (
        <Kalender
          value={value}
          min={min}
          max={max}
          onPick={(v) => {
            onChange(v);
            tutup();
          }}
        />
      )}
    </Popover>
  );
}

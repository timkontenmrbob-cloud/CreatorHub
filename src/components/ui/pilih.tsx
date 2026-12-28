"use client";

import { Check, ChevronDown } from "lucide-react";
import { Popover } from "./popover";

interface PilihProps<T extends string | number> {
  label?: string;
  value: T;
  onChange: (value: T) => void;
  /** `ket` tampil di kanan, misalnya alasan pilihan itu mati. */
  options: { value: T; label: string; mati?: boolean; ket?: string }[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function Pilih<T extends string | number>({ label, value, onChange, options, placeholder = "Pilih", disabled, className }: PilihProps<T>) {
  const kini = options.find((o) => o.value === value);
  return (
    <Popover
      label={label}
      disabled={disabled}
      className={className}
      panelClassName="max-h-72 overflow-y-auto"
      value={
        <>
          <span className={`flex-1 truncate ${kini ? "" : "text-text-secondary"}`}>{kini?.label ?? placeholder}</span>
          <ChevronDown className="w-4.5 h-4.5 shrink-0 text-text-secondary" />
        </>
      }
    >
      {(tutup) =>
        options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            disabled={o.mati}
            onClick={() => {
              onChange(o.value);
              tutup();
            }}
            className={`w-full min-h-11 px-3 py-2 rounded-xl flex items-center gap-2 text-left text-sm font-semibold enabled:hover:bg-card-elevated disabled:opacity-60 disabled:cursor-not-allowed ${
              o.value === value ? "bg-tint text-brand-ink" : ""
            }`}
          >
            <span className="flex-1">{o.label}</span>
            {o.ket && <span className="text-text-secondary">{o.ket}</span>}
            {o.value === value && <Check className="w-4.5 h-4.5" />}
          </button>
        ))
      }
    </Popover>
  );
}

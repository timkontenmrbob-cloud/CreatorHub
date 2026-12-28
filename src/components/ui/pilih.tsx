"use client";

import { Fragment } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Popover } from "./popover";

interface PilihProps<T extends string | number> {
  label?: string;
  value: T;
  onChange: (value: T) => void;
  /** `ket` tampil di kanan, misalnya alasan pilihan itu mati. `grup` menjadi judul di atas pilihan pertamanya. */
  options: { value: T; label: string; mati?: boolean; ket?: string; grup?: string }[];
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
        options.map((o, i) => (
          <Fragment key={o.value}>
            {o.grup && o.grup !== options[i - 1]?.grup && (
              <span className="block px-3 pt-3 pb-1 text-sm font-bold text-text-secondary">{o.grup}</span>
            )}
            <button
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
          </Fragment>
        ))
      }
    </Popover>
  );
}

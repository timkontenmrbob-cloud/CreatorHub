"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import { I3 } from "./i3";

interface PilihFotoProps {
  label: string;
  preview: string | null;
  fileName?: string;
  onPick: (file: File) => void;
  onRemove: () => void;
}

export const FOTO_BOLEH = "image/jpeg,image/png,image/webp";

/** Null kalau gambarnya boleh dipakai, atau alasan kenapa tidak. */
export function cekFoto(file: File): string | null {
  if (!FOTO_BOLEH.split(",").includes(file.type)) return "Pilih gambar JPG, PNG, atau WEBP.";
  if (file.size > 5 * 1024 * 1024) return "Gambarnya terlalu besar. Maksimal 5 MB.";
  return null;
}

export function PilihFoto({ label, preview, fileName, onPick, onRemove }: PilihFotoProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-bold">{label}</span>
      <input
        ref={input}
        type="file"
        accept={FOTO_BOLEH}
        aria-label={label}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
          e.target.value = "";
        }}
      />
      {preview ? (
        <div className="flex items-center gap-3.5 p-3 rounded-2xl border-[1.5px] border-border-subtle">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="" className="w-15 h-19 object-cover rounded-xl shrink-0" />
          <b className="flex-1 min-w-0 text-sm truncate">{fileName}</b>
          <button type="button" onClick={() => input.current?.click()} className="min-h-11 px-2 text-sm font-bold text-brand-ink">
            Ganti
          </button>
          <button type="button" onClick={onRemove} aria-label="Hapus gambar" className="w-11 h-11 grid place-items-center text-text-secondary">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="tekan flex flex-col items-center justify-center gap-2 min-h-32 rounded-2xl border-2 border-dashed border-border-subtle hover:border-aksen font-bold"
        >
          <I3 name="page_facing_up" size={44} />
          Pilih gambar
        </button>
      )}
    </div>
  );
}

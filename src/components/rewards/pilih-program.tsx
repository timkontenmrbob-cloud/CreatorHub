"use client";

import { Pilih } from "@/components/ui/pilih";
import { PROGRAM } from "@/lib/program";

interface Props {
  value: string;
  onChange: (nama: string) => void;
  /** Id program yang tidak dibuka untuk kelas satuan. */
  tutup: string[];
  onLihat?: () => void;
  className?: string;
}

export function PilihProgram({ value, onChange, tutup, onLihat, className }: Props) {
  return (
    <div className={className}>
      <Pilih
        label="Program"
        placeholder="Pilih program"
        value={value}
        onChange={onChange}
        options={PROGRAM.filter((p) => !tutup.includes(p.id) || p.nama === value).map((p) => ({ value: p.nama, label: p.nama, ket: p.bidang }))}
      />
      {onLihat && (
        <button type="button" onClick={onLihat} className="min-h-11 text-sm font-bold text-brand-ink underline underline-offset-4">
          Lihat keterangan program
        </button>
      )}
    </div>
  );
}

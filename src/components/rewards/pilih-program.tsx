"use client";

import { Pilih } from "@/components/ui/pilih";
import { PROGRAM, syaratProgram } from "@/lib/program";

interface Props {
  value: string;
  onChange: (nama: string) => void;
  /** Id program yang tidak dibuka untuk kelas satuan. */
  tutup: string[];
  /** Program yang sudah dijalani kreator. Kosong berarti admin, yang boleh memilih level mana pun. */
  selesai?: string[];
  onLihat?: () => void;
  className?: string;
}

export function PilihProgram({ value, onChange, tutup, selesai, onLihat, className }: Props) {
  return (
    <div className={className}>
      <Pilih
        label="Program"
        placeholder="Pilih program"
        value={value}
        onChange={onChange}
        options={PROGRAM.filter(
          (p) => p.nama === value || (!tutup.includes(p.id) && !(selesai && syaratProgram(p, tutup, selesai)))
        ).map((p) => ({ value: p.nama, label: p.nama }))}
      />
      {onLihat && (
        <button type="button" onClick={onLihat} className="min-h-11 text-sm font-bold text-brand-ink underline underline-offset-4">
          Lihat keterangan program
        </button>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/notice";
import { Saklar } from "@/components/ui/saklar";
import { PROGRAM } from "@/lib/program";
import { bukaProgram } from "@/lib/supabase/editor";

/** Admin memilih program mana yang boleh diambil sebagai kelas satuan. */
export function ProgramSatuan({ isOpen, onClose, tutup, onUbah }: { isOpen: boolean; onClose: () => void; tutup: string[]; onUbah: (tutup: string[]) => void }) {
  const [proses, setProses] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);

  const ubah = async (id: string, buka: boolean) => {
    setProses(true);
    setGagal(null);
    try {
      onUbah(await bukaProgram(id, buka));
    } catch (e) {
      setGagal((e as Error).message);
    } finally {
      setProses(false);
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title="Program kelas satuan" className="max-w-lg max-h-[90dvh] overflow-y-auto">
      <div className="flex flex-col gap-4">
        {gagal && <Notice type="error">{gagal}</Notice>}
        <div className="divide-y divide-border-subtle border-y border-border-subtle">
          {PROGRAM.map((p) => (
            <div key={p.id} className="flex items-center gap-4 py-2">
              <span className="flex-1 min-w-0">
                <b className="block leading-snug">{p.nama}</b>
                <span className="block text-sm text-text-secondary">{p.bidang}</span>
              </span>
              <Saklar label={`Buka ${p.nama}`} checked={!tutup.includes(p.id)} disabled={proses} onChange={(v) => void ubah(p.id, v)} />
            </div>
          ))}
        </div>
      </div>
    </Dialog>
  );
}

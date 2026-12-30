"use client";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { KETENTUAN } from "@/lib/ketentuan";

interface KetentuanDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSetuju: () => void;
  memproses: boolean;
}

/** Persetujuan sebelum akun dibuat. Tombolnya selalu terlihat, hanya isinya yang digulir. */
export function KetentuanDialog({ isOpen, onClose, onSetuju, memproses }: KetentuanDialogProps) {
  return (
    <Dialog isOpen={isOpen} onClose={() => !memproses && onClose()} title="Terms & Conditions">
      <ol tabIndex={0} aria-label="Isi ketentuan" className="max-h-[56dvh] overflow-y-auto overscroll-contain -mx-2 px-2 flex flex-col gap-4">
        {KETENTUAN.map((k, i) => (
          <li key={k.judul} className="grid grid-cols-[1.5rem_minmax(0,1fr)] leading-relaxed">
            <b>{i + 1}.</b>
            <div>
              <b>{k.judul}</b>
              <p className="text-text-secondary">{k.isi}</p>
            </div>
          </li>
        ))}
      </ol>
      <Button type="button" size="lg" className="w-full mt-5 rounded-full" onClick={onSetuju} isLoading={memproses}>
        Saya setuju
      </Button>
    </Dialog>
  );
}

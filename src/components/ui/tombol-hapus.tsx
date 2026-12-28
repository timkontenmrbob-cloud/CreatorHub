"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

/** Klik pertama bertanya, klik kedua menghapus. */
export function TombolHapus({ label, onDelete }: { label: string; onDelete: () => void }) {
  const [yakin, setYakin] = useState(false);

  useEffect(() => {
    if (!yakin) return;
    const t = setTimeout(() => setYakin(false), 3000);
    return () => clearTimeout(t);
  }, [yakin]);

  return (
    <button
      type="button"
      aria-label={yakin ? undefined : label}
      onClick={() => (yakin ? onDelete() : setYakin(true))}
      className={`tekan min-w-11 min-h-11 rounded-xl grid place-items-center text-sm font-bold whitespace-nowrap ${
        yakin ? "px-4 bg-status-error/10 text-status-error" : "text-text-secondary hover:text-status-error"
      }`}
    >
      {yakin ? "Yakin hapus?" : <Trash2 className="w-4.5 h-4.5" />}
    </button>
  );
}

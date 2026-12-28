import { Check, Loader2 } from "lucide-react";
import type { SaveStatus } from "@/lib/hooks/use-autosave";

export function StatusSimpan({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  if (status === "gagal") {
    return (
      <button type="button" onClick={onRetry} className="tekan min-h-11 px-4 rounded-full bg-status-error/10 text-status-error text-sm font-bold">
        Coba simpan lagi
      </button>
    );
  }
  return (
    <span role="status" className="flex items-center gap-1.5 text-sm font-bold text-text-secondary">
      {status === "menyimpan" ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Menyimpan
        </>
      ) : (
        <>
          <Check className="w-4 h-4 text-status-success" strokeWidth={3} />
          Tersimpan
        </>
      )}
    </span>
  );
}

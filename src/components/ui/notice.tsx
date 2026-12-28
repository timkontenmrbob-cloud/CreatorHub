import { X } from "lucide-react";

interface NoticeProps {
  type: "success" | "error" | "warning";
  children: React.ReactNode;
  onClose?: () => void;
}

const WARNA = {
  success: "bg-status-success/10 text-status-success",
  error: "bg-status-error/10 text-status-error",
  warning: "bg-status-warning/10 text-status-warning",
};

export function Notice({ type, children, onClose }: NoticeProps) {
  return (
    <div role={type === "error" ? "alert" : "status"} className={`muncul flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ${WARNA[type]}`}>
      <span className="flex-1 min-w-0">{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Tutup pesan" className="w-11 h-11 -my-2 -mr-2 grid place-items-center shrink-0">
          <X className="w-4.5 h-4.5" />
        </button>
      )}
    </div>
  );
}

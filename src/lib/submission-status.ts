import type { SubmissionStatus } from "./types/submission";

type Variant = "success" | "warning" | "error" | "neutral" | "brand";

/** Nama dan warna status video, sama di halaman kreator dan admin. */
export const STATUS_VIDEO: Record<SubmissionStatus, { label: string; variant: Variant }> = {
  draft: { label: "Draft", variant: "neutral" },
  submitted: { label: "Dicek admin", variant: "neutral" },
  under_review: { label: "Dicek admin", variant: "neutral" },
  requires_revision: { label: "Perlu bukti", variant: "warning" },
  approved: { label: "Disetujui", variant: "success" },
  rejected: { label: "Ditolak", variant: "error" },
};

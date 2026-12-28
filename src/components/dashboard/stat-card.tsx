import { I3 } from "@/components/ui/i3";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  /** Warna kotak ikon. */
  tone?: "emas" | "merah" | "hijau" | "biru";
}

const LATAR = {
  emas: "bg-emas",
  merah: "bg-tint",
  hijau: "bg-status-success/12",
  biru: "bg-info/12",
};

export function StatCard({ label, value, icon, tone = "merah" }: StatCardProps) {
  return (
    <div className="min-w-0 rounded-[18px] sm:rounded-[22px] bg-card-surface border border-border-subtle px-1 py-3 sm:py-5 flex flex-col items-center gap-1 sm:gap-1.5 text-center">
      <span className={`grid place-items-center rounded-[15px] w-10 h-10 sm:w-13 sm:h-13 ${LATAR[tone]}`}>
        <span className="scale-75 sm:scale-100">
          <I3 name={icon} size={32} />
        </span>
      </span>
      <b className="text-lg sm:text-[28px] leading-tight font-extrabold tabular-nums">{value}</b>
      <span className="text-[12px] sm:text-sm leading-tight text-text-secondary">{label}</span>
    </div>
  );
}

import { GraduationCap, Package, Ticket } from "lucide-react";
import type { Reward } from "@/lib/types/reward";

export function RewardIcon({ category, className }: { category: Reward["category"]; className?: string }) {
  const Icon = category === "Merchandise" ? Package : category === "Voucher" ? Ticket : GraduationCap;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}

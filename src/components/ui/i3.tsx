import Image from "next/image";
import { cn } from "@/lib/utils";

/** Ikon 3D dari public/icons. */
export function I3({ name, size = 28, className }: { name: string; size?: number; className?: string }) {
  return (
    <Image
      src={`/icons/${name}.png`}
      alt=""
      width={size}
      height={size}
      unoptimized
      className={cn("shrink-0", className)}
      style={{ width: size, height: size }}
    />
  );
}

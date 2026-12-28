import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** Tinggi logo dalam piksel. */
  height?: number;
  /** Selalu pakai versi putih, untuk latar gelap seperti footer. */
  putih?: boolean;
  className?: string;
}

export function Logo({ height = 62, putih = false, className }: LogoProps) {
  const ukuran = { height, width: "auto", maxWidth: "none" } as const;
  const alt = "Mr.BOB Kampung Inggris Super Seru!";
  return (
    <span className={cn("inline-block shrink-0 select-none", className)}>
      {!putih && (
        <Image src="/brand/logo-terang.png" alt={alt} width={480} height={479} priority className="logo-terang" style={ukuran} />
      )}
      <Image
        src="/brand/logo-gelap.png"
        alt={putih ? alt : ""}
        width={480}
        height={479}
        className={putih ? undefined : "logo-gelap"}
        style={ukuran}
      />
    </span>
  );
}

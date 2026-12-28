import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center gap-6 px-4 py-8">
      <Link href="/" aria-label="Ke beranda">
        <Logo height={124} />
      </Link>
      <div className="w-full max-w-[440px]">{children}</div>
    </main>
  );
}

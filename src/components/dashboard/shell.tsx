"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { I3 } from "@/components/ui/i3";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "./dashboard-header";
import type { MenuGroup } from "./menu";

interface ShellProps {
  role: "creator" | "admin";
  menu: MenuGroup[];
  children: React.ReactNode;
}

/** Kerangka dashboard: sidebar di komputer, bar bawah di HP. */
export function DashboardShell({ role, menu, children }: ShellProps) {
  const pathname = usePathname();
  const { isSuperAdmin } = useAuth();
  const [bukaGrup, setBukaGrup] = useState<string | null>(null);

  const grup = menu.map((g) => ({ ...g, items: g.items.filter((i) => !i.superAdminOnly || isSuperAdmin) }));
  const aktif = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const terbuka = grup.find((g) => g.label === bukaGrup);
  const beranda = grup[0].items[0].href;

  return (
    <div className="h-dvh overflow-hidden bg-bg-main flex print:h-auto print:overflow-visible">
      <aside className="hidden lg:flex w-60 shrink-0 flex-col m-4 mr-0 p-3.5 rounded-[26px] bg-card-surface border border-border-subtle print:hidden">
        <Link href={beranda} className="self-start px-2.5 pt-1.5 pb-4" aria-label="Mr.BOB Creator Hub">
          <Logo height={82} />
        </Link>
        <nav aria-label="Menu" className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-0.5">
          {grup.flatMap((g) => g.items).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={aktif(item.href) ? "page" : undefined}
              className={cn(
                "tekan flex items-center gap-3 min-h-11.5 px-3 rounded-[13px] text-sm",
                aktif(item.href)
                  ? "bg-tint text-brand-ink font-bold"
                  : "font-semibold text-text-secondary hover:bg-card-elevated"
              )}
            >
              <I3 name={item.icon} size={26} />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="flex-1 min-w-0 h-full overflow-y-auto overscroll-y-none print:h-auto print:overflow-visible">
        <DashboardHeader role={role} homeHref={beranda} />
        <main className="px-4 lg:px-7 pt-2 pb-32 lg:pb-8 w-full max-w-[1320px] mx-auto">{children}</main>
      </div>

      {terbuka && <div className="fixed inset-0 z-30 lg:hidden" onClick={() => setBukaGrup(null)} />}
      <nav
        aria-label="Menu"
        className="lg:hidden fixed z-40 left-5 right-5 bottom-[max(14px,env(safe-area-inset-bottom))] mx-auto max-w-[420px] print:hidden"
      >
        {terbuka && (
          <div className="muncul origin-bottom absolute bottom-full mb-2.5 inset-x-0 p-2 rounded-[24px] bg-card-surface border border-border-subtle shadow-[0_12px_34px_rgba(20,16,30,.18)]">
            {terbuka.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setBukaGrup(null)}
                aria-current={aktif(item.href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 min-h-13 px-4 rounded-[17px] text-base font-semibold",
                  aktif(item.href) && "bg-tint text-brand-ink"
                )}
              >
                <I3 name={item.icon} size={30} />
                {item.label}
              </Link>
            ))}
          </div>
        )}
        <div className="flex p-[5px] rounded-full bg-card-surface border border-border-subtle shadow-[0_12px_34px_rgba(20,16,30,.18)]">
          {grup.map((g) => {
            const sini = g.items.some((i) => aktif(i.href));
            const kelas = cn(
              "tekan flex-1 min-h-14.5 rounded-full flex flex-col items-center justify-center gap-0.5 text-[12px] font-bold",
              sini || bukaGrup === g.label ? "bg-tint text-brand-ink" : "text-text-secondary"
            );
            const isi = (
              <>
                <I3 name={g.icon} size={26} />
                {g.label}
              </>
            );
            return g.items.length === 1 ? (
              <Link key={g.label} href={g.items[0].href} onClick={() => setBukaGrup(null)} aria-current={sini ? "page" : undefined} className={kelas}>
                {isi}
              </Link>
            ) : (
              <button
                key={g.label}
                type="button"
                aria-expanded={bukaGrup === g.label}
                onClick={() => setBukaGrup(bukaGrup === g.label ? null : g.label)}
                className={kelas}
              >
                {isi}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

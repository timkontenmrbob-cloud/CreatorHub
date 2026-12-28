"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { Avatar } from "@/components/ui/avatar";
import { I3 } from "@/components/ui/i3";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LogOut, User, Settings, Shield } from "lucide-react";
import { fetchWalletSummary } from "@/lib/supabase/wallet";
import { formatPoints } from "@/lib/utils";
import {
  fetchUserNotifications,
  markAsRead,
  markAllAsRead,
} from "@/lib/supabase/notifications";
import { AppNotification } from "@/lib/types/notification";

interface DashboardHeaderProps {
  homeHref: string;
  role: "creator" | "admin";
}

export function DashboardHeader({ homeHref, role }: DashboardHeaderProps) {
  const { user, isAdmin, logout } = useAuth();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[] | null>(null);
  const [poin, setPoin] = useState<number | null>(null);
  const userUid = user?.uid;

  useEffect(() => {
    if (!userUid || role !== "creator") return;
    let batal = false;
    fetchWalletSummary(userUid)
      .then((w) => !batal && setPoin(w.availablePoints))
      .catch(() => {});
    return () => {
      batal = true;
    };
  }, [userUid, role]);

  useEffect(() => {
    if (!userUid) return;
    const uid = userUid;
    let cancelled = false;
    async function load() {
      try {
        const data = await fetchUserNotifications(uid, isAdmin);
        if (!cancelled) {
          setNotifications(data);
        }
      } catch (err) {
        console.warn("Failed to load notifications:", err);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [userUid, isAdmin]);

  const notifList = notifications || [];
  const unreadCount = notifList.filter((n) => !n.isRead).length;

  const handleNotificationClick = (notif: AppNotification) => {
    if (user?.uid && !notif.isRead) {
      markAsRead(user.uid, notif.id);
      setNotifications((prev) =>
        (prev || []).map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
      );
    }
    setNotifOpen(false);
    if (notif.href) {
      router.push(notif.href);
    }
  };

  const handleMarkAllRead = () => {
    if (!user?.uid) return;
    markAllAsRead(
      user.uid,
      notifList.map((n) => n.id)
    );
    setNotifications((prev) => (prev || []).map((n) => ({ ...n, isRead: true })));
  };

  const ikonNotif = (type: string) => {
    if (type.startsWith("points")) return "coin";
    if (type.startsWith("redemption")) return "wrapped_gift";
    if (type === "submission_approved") return "check_mark_button";
    return "clapper_board";
  };

  const formatRelativeTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 1) return "Baru saja";
      if (diffMins < 60) return `${diffMins} mnt`;
      if (diffHours < 24) return `${diffHours} jam`;
      if (diffDays < 7) return `${diffDays} hari`;
      return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    } catch {
      return "";
    }
  };

  const inisial = (user?.displayName || "K").trim().charAt(0).toUpperCase();
  const bulat = "tekan w-11.5 h-11.5 rounded-full bg-card-surface border border-border-subtle grid place-items-center";
  const barisMenu = "flex items-center gap-3 min-h-11 px-3 rounded-xl text-sm font-semibold hover:bg-card-elevated";

  return (
    <header className="sticky top-0 z-20 bg-bg-main/90 backdrop-blur-md px-4 lg:px-7 py-3 flex items-center gap-2.5 w-full max-w-[1320px] mx-auto print:hidden">
      <Link href={homeHref} className="lg:hidden mr-auto" aria-label="Mr.BOB Creator Hub">
        <Logo height={52} />
      </Link>
      <span className="hidden lg:block mr-auto" />

      {poin !== null && (
        <Link href="/creator/my-points" className="emas tekan hidden sm:inline-flex min-h-11.5 !px-4.5 text-base">
          <I3 name="coin" size={24} />
          {formatPoints(poin)} poin
        </Link>
      )}

      <ThemeToggle />

      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setNotifOpen(!notifOpen);
            setDropdownOpen(false);
          }}
          className={bulat}
          aria-label={unreadCount ? `Notifikasi, ${unreadCount} baru` : "Notifikasi"}
          aria-expanded={notifOpen}
        >
          <I3 name="bell" size={24} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-brand text-white text-[12px] font-extrabold grid place-items-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
            <div className="muncul origin-top-right fixed sm:absolute inset-x-4 sm:inset-x-auto sm:right-0 top-20 sm:top-full sm:mt-2 sm:w-96 max-h-[70dvh] overflow-y-auto rounded-[24px] bg-card-surface border border-border-subtle shadow-[0_18px_44px_rgba(20,16,30,.18)] p-2 z-50">
              <div className="flex items-center justify-between min-h-11 px-3">
                <h2 className="text-base font-bold">Notifikasi</h2>
                {unreadCount > 0 && (
                  <button type="button" onClick={handleMarkAllRead} className="min-h-11 text-sm font-bold text-brand-ink">
                    Tandai dibaca
                  </button>
                )}
              </div>
              {notifications === null ? (
                <div className="sk h-16 m-2" />
              ) : notifList.length === 0 ? (
                <p className="py-10 text-center text-sm font-semibold text-text-secondary">Belum ada notifikasi</p>
              ) : (
                notifList.map((n) => (
                  <button
                    type="button"
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    className={`w-full flex items-start gap-3 text-left p-3 rounded-2xl ${n.isRead ? "hover:bg-card-elevated" : "bg-tint"} mb-1`}
                  >
                    <I3 name={ikonNotif(n.type)} size={34} />
                    <span className="flex-1 min-w-0">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-bold truncate">{n.title}</span>
                        <span className="text-xs text-text-secondary shrink-0">{formatRelativeTime(n.createdAt)}</span>
                      </span>
                      <span className="block text-xs text-text-secondary line-clamp-2">{n.message}</span>
                    </span>
                  </button>
                ))
              )}
            </div>
          </>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => {
            setDropdownOpen(!dropdownOpen);
            setNotifOpen(false);
          }}
          className="tekan block rounded-full"
          aria-label="Menu akun"
          aria-expanded={dropdownOpen}
        >
          {user?.photoURL ? (
            <Avatar name={user.displayName} src={user.photoURL} className="!w-11.5 !h-11.5" />
          ) : (
            <span className="w-11.5 h-11.5 rounded-full bg-tint text-brand-ink font-extrabold grid place-items-center">{inisial}</span>
          )}
        </button>

        {dropdownOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
            <div className="muncul origin-top-right absolute right-0 mt-2 w-64 rounded-[24px] bg-card-surface border border-border-subtle shadow-[0_18px_44px_rgba(20,16,30,.18)] p-2 z-50">
              <div className="px-3 py-2.5">
                <p className="text-sm font-bold truncate">{user?.displayName}</p>
                <p className="text-xs text-text-secondary truncate">{user?.email}</p>
              </div>
              {isAdmin && (
                <Link
                  href={role === "admin" ? "/creator/dashboard" : "/admin/dashboard"}
                  onClick={() => setDropdownOpen(false)}
                  className={barisMenu}
                >
                  {role === "admin" ? <User className="w-4.5 h-4.5" /> : <Shield className="w-4.5 h-4.5" />}
                  {role === "admin" ? "Buka tampilan kreator" : "Buka halaman admin"}
                </Link>
              )}
              <Link
                href={role === "admin" ? "/admin/settings" : "/creator/settings"}
                onClick={() => setDropdownOpen(false)}
                className={barisMenu}
              >
                <Settings className="w-4.5 h-4.5" />
                {role === "admin" ? "Aturan main" : "Pengaturan"}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                }}
                className={`${barisMenu} w-full text-status-error`}
              >
                <LogOut className="w-4.5 h-4.5" />
                Keluar
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

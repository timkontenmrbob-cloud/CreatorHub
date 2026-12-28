"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { isProfileComplete } from "@/lib/supabase/auth";
import { Button } from "@/components/ui/button";
import { I3 } from "@/components/ui/i3";
import Link from "next/link";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "creator" | "admin" | "super_admin";
}

export function ProtectedRoute({
  children,
  requiredRole = "creator",
}: ProtectedRouteProps) {
  const { user, loading, isAdmin, isSuperAdmin, isConfigured } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && isConfigured) {
      if (!user) {
        router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      } else if (!isAdmin && !isProfileComplete(user) && pathname !== "/complete-profile") {
        router.push("/complete-profile");
      }
    }
  }, [loading, isConfigured, user, isAdmin, router, pathname]);

  if (loading) {
    return (
      <div className="min-h-dvh p-4 lg:p-8 flex flex-col gap-4 max-w-6xl mx-auto">
        <div className="sk h-11 w-48" />
        <div className="sk h-52" />
        <div className="sk h-32" />
        <div className="sk flex-1" />
      </div>
    );
  }

  if (!isConfigured) {
    return <Pesan judul="Halaman ini sedang disiapkan" tujuan="/" tombol="Ke beranda" />;
  }

  // Diarahkan lewat useEffect di atas.
  if (!user || (!isAdmin && !isProfileComplete(user))) return null;

  if (requiredRole === "super_admin" && !isSuperAdmin) {
    return <Pesan judul="Halaman ini khusus admin utama" tujuan="/admin/dashboard" tombol="Ke ringkasan" />;
  }

  if (requiredRole === "admin" && !isAdmin) {
    return <Pesan judul="Halaman ini khusus admin" tujuan="/creator/dashboard" tombol="Ke halaman kreator" />;
  }

  return <>{children}</>;
}

function Pesan({ judul, tujuan, tombol }: { judul: string; tujuan: string; tombol: string }) {
  return (
    <div className="min-h-[80dvh] flex flex-col items-center justify-center gap-5 p-6 text-center">
      <I3 name="shield" size={96} />
      <h1 className="text-2xl font-extrabold">{judul}</h1>
      <Link href={tujuan}>
        <Button size="lg">{tombol}</Button>
      </Link>
    </div>
  );
}

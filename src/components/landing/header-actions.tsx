"use client";

import Link from "next/link";
import { useAuth } from "@/lib/context/auth-context";
import { isProfileComplete } from "@/lib/supabase/auth";

export function HeaderActions() {
  const { user, isAdmin } = useAuth();
  if (user) {
    const tujuan = isAdmin ? "/admin/dashboard" : isProfileComplete(user) ? "/creator/dashboard" : "/complete-profile";
    return (
      <div className="akun">
        <Link href={tujuan} className="btn utama">
          Buka Dashboard
        </Link>
      </div>
    );
  }
  return (
    <div className="akun">
      <Link href="/login" className="btn kedua">
        Masuk
      </Link>
      <Link href="/register" className="btn utama">
        Gabung Gratis
      </Link>
    </div>
  );
}

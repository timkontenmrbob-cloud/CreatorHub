"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { isValidIndonesianPhone, isProfileComplete, setujuiKetentuan } from "@/lib/supabase/auth";
import { UserProfile } from "@/lib/types/user";
import { AuthCard, AuthCardLoading } from "@/components/auth/auth-card";
import { KetentuanDialog } from "@/components/auth/ketentuan-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

interface CompleteProfileFormProps {
  user: UserProfile;
}

function CompleteProfileForm({ user }: CompleteProfileFormProps) {
  const router = useRouter();
  const { completeProfile, logout, supabaseUser } = useAuth();
  // Akun dari Google belum pernah melihat ketentuan.
  const sudahSetuju = !!supabaseUser?.user_metadata?.terms_accepted_at;
  const [ketentuan, setKetentuan] = useState(false);

  const [fullName, setFullName] = useState(user.displayName || "");
  const [whatsappNumber, setWhatsappNumber] = useState(user.phoneNumber || "");
  const [tiktokUsername, setTiktokUsername] = useState(user.tiktokUsername || "");
  const [instagramUsername, setInstagramUsername] = useState(user.instagramUsername || "");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const simpan = async (setujuBaru: boolean) => {
    if (isSubmitting) return;
    setFormError(null);

    const cleanName = fullName.trim();
    const cleanPhone = whatsappNumber.trim().replace(/[\s-]/g, "");
    const cleanTiktok = tiktokUsername.trim().replace(/^@+/, "");
    const cleanInstagram = instagramUsername.trim().replace(/^@+/, "");

    // 1. Validate Full Name
    if (!cleanName) {
      setFormError("Isi nama lengkap dulu.");
      return;
    }

    // 2. Validate WhatsApp Number
    if (!cleanPhone) {
      setFormError("Isi nomor WhatsApp dulu.");
      return;
    }

    if (!isValidIndonesianPhone(cleanPhone)) {
      setFormError("Nomor WhatsApp belum benar. Contohnya 08123456789.");
      return;
    }

    // 3. Validate at least one social media handle
    if (!cleanTiktok && !cleanInstagram) {
      setFormError("Isi username TikTok atau Instagram dulu.");
      return;
    }

    if (!sudahSetuju && !setujuBaru) {
      setKetentuan(true);
      return;
    }

    setIsSubmitting(true);
    try {
      if (setujuBaru) await setujuiKetentuan();
      // 1. Save profile & 2. Mark completed & 3. Re-fetch from server
      await completeProfile({
        fullName: cleanName,
        whatsappNumber: cleanPhone,
        tiktokUsername: cleanTiktok || undefined,
        instagramUsername: cleanInstagram || undefined,
      });

      // 4. Authoritative redirect to dashboard with router refresh
      router.refresh();
      router.push("/creator/dashboard");
    } catch (err: unknown) {
      const error = err as Error;
      setFormError(error.message || "Belum tersimpan. Coba lagi.");
      setIsSubmitting(false);
      setKetentuan(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <AuthCard title="Lengkapi profilmu">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          simpan(false);
        }}
        className="flex flex-col gap-4" noValidate>
        <Input label="Nama lengkap" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" required />
        <Input
          label="Nomor WhatsApp"
          type="tel"
          placeholder="08123456789"
          value={whatsappNumber}
          onChange={(e) => setWhatsappNumber(e.target.value)}
          autoComplete="tel"
          required
        />
        <div className="grid grid-cols-2 gap-2.5">
          <Input label="TikTok" placeholder="username" value={tiktokUsername} onChange={(e) => setTiktokUsername(e.target.value)} />
          <Input label="Instagram" placeholder="username" value={instagramUsername} onChange={(e) => setInstagramUsername(e.target.value)} />
        </div>
        {formError && <Notice type="error">{formError}</Notice>}
        <Button type="submit" size="lg" className="rounded-full" isLoading={isSubmitting}>
          Simpan
        </Button>
      </form>
      <button type="button" onClick={handleLogout} className="min-h-11 text-sm font-bold text-text-secondary">
        Keluar dari {user.email}
      </button>
      <KetentuanDialog isOpen={ketentuan} onClose={() => setKetentuan(false)} onSetuju={() => simpan(true)} memproses={isSubmitting} />
    </AuthCard>
  );
}

export default function CompleteProfilePage() {
  const router = useRouter();
  const { user, loading, isAdmin } = useAuth();

  // Route protection guards
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (isAdmin) {
        router.push("/admin/dashboard");
      } else if (isProfileComplete(user)) {
        router.push("/creator/dashboard");
      }
    }
  }, [user, loading, isAdmin, router]);

  // Formulir tetap terpasang saat menyimpan, supaya isian dan pesan gagalnya tidak hilang.
  if (!user) return <AuthCardLoading />;

  // Once user is loaded and verified to have incomplete profile
  return <CompleteProfileForm user={user} />;
}

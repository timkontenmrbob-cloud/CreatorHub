"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { isValidIndonesianPhone, isProfileComplete } from "@/lib/supabase/auth";
import { UserProfile } from "@/lib/types/user";
import { AuthCard, AuthCardLoading } from "@/components/auth/auth-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

interface CompleteProfileFormProps {
  user: UserProfile;
}

function CompleteProfileForm({ user }: CompleteProfileFormProps) {
  const router = useRouter();
  const { completeProfile, logout } = useAuth();

  const [fullName, setFullName] = useState(user.displayName || "");
  const [whatsappNumber, setWhatsappNumber] = useState(user.phoneNumber || "");
  const [tiktokUsername, setTiktokUsername] = useState(user.tiktokUsername || "");
  const [instagramUsername, setInstagramUsername] = useState(user.instagramUsername || "");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

    setIsSubmitting(true);
    try {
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
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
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
        <p className="text-sm text-text-secondary">Isi salah satu, TikTok atau Instagram.</p>
        {formError && <Notice type="error">{formError}</Notice>}
        <Button type="submit" size="lg" className="rounded-full" isLoading={isSubmitting}>
          Simpan
        </Button>
      </form>
      <button type="button" onClick={handleLogout} className="min-h-11 text-sm font-bold text-text-secondary">
        Keluar dari {user.email}
      </button>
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

  if (loading || !user) return <AuthCardLoading />;

  // Once user is loaded and verified to have incomplete profile
  return <CompleteProfileForm user={user} />;
}

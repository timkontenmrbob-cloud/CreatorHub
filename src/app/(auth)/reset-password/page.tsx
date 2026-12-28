"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { updatePassword, isProfileComplete } from "@/lib/supabase/auth";
import { AuthCard, AuthCardLoading } from "@/components/auth/auth-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { user, loading, isAdmin } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (loading) return <AuthCardLoading />;

  if (!user) {
    return (
      <AuthCard title="Link sudah tidak berlaku">
        <Link href="/forgot-password" className="tekan flex items-center justify-center min-h-13 rounded-full bg-brand text-white font-bold">
          Minta link baru
        </Link>
      </AuthCard>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    setSaving(true);
    try {
      await updatePassword(password);
      if (isAdmin) router.push("/admin/dashboard");
      else router.push(isProfileComplete(user) ? "/creator/dashboard" : "/complete-profile");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan kata sandi.");
      setSaving(false);
    }
  };

  return (
    <AuthCard title="Kata sandi baru">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Kata sandi baru"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          error={error ?? undefined}
          required
        />
        <Button type="submit" size="lg" className="rounded-full" isLoading={saving}>
          Simpan
        </Button>
      </form>
    </AuthCard>
  );
}

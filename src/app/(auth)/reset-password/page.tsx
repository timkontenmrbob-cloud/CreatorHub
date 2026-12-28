"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { updatePassword, isProfileComplete } from "@/lib/supabase/auth";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { user, loading, isAdmin } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (loading) {
    return (
      <Card className="p-8 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-brand-blue" />
      </Card>
    );
  }

  if (!user) {
    return (
      <Card className="p-6 sm:p-8 rounded-[24px] bg-card-surface border-border-subtle text-center">
        <h2 className="text-xl font-bold text-text-primary">Link sudah tidak berlaku</h2>
        <p className="mt-2 text-sm text-text-secondary">Minta link baru untuk atur ulang kata sandi.</p>
        <Link href="/forgot-password" className="mt-6 inline-block">
          <Button variant="primary">Minta Link Baru</Button>
        </Link>
      </Card>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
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
    <Card className="p-6 sm:p-8 rounded-[24px] bg-card-surface border-border-subtle">
      <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight text-center">
        Kata Sandi Baru
      </h2>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <Input
          label="Kata Sandi Baru"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          error={error ?? undefined}
          required
        />
        <Button type="submit" variant="primary" size="lg" isLoading={saving} className="w-full justify-center">
          Simpan
        </Button>
      </form>
    </Card>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  isProfileComplete,
  isSafeLocalRedirect,
  resendConfirmation,
  resetPassword,
} from "@/lib/supabase/auth";
import { AlertCircle, Eye, EyeOff, MailCheck } from "lucide-react";

type Mode = "login" | "register" | "forgot";

const TITLES: Record<Mode, string> = {
  login: "Masuk",
  register: "Buat Akun",
  forgot: "Lupa Kata Sandi",
};

export function EmailAuthCard({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRedirect = searchParams.get("redirect");
  const redirectUrl = isSafeLocalRedirect(requestedRedirect) ? requestedRedirect : "";
  const errorParam = searchParams.get("error");

  const { login, register, user, loading, isAdmin, isConfigured } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [resent, setResent] = useState(false);

  const displayError = error || errorParam;

  // Already signed in: send to the right place
  useEffect(() => {
    if (loading || !user) return;
    if (isAdmin) router.push("/admin/dashboard");
    else if (!isProfileComplete(user)) router.push("/complete-profile");
    else router.push(redirectUrl || "/creator/dashboard");
  }, [user, loading, isAdmin, redirectUrl, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isConfigured) {
      setError("Layanan login sedang dalam pemeliharaan.");
      return;
    }
    if (!email.trim()) {
      setError("Isi email dulu.");
      return;
    }
    if (mode === "register" && !name.trim()) {
      setError("Isi nama kamu dulu.");
      return;
    }
    if (mode !== "forgot" && password.length < (mode === "register" ? 8 : 1)) {
      setError(mode === "register" ? "Kata sandi minimal 8 karakter." : "Isi kata sandi.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else if (mode === "register") {
        const result = await register({ displayName: name, email, password });
        if (result.needsEmailConfirmation) {
          setSentTo(email.trim());
          setCooldown(60);
        }
      } else {
        await resetPassword(email);
        setSentTo(email.trim());
        setCooldown(60);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!sentTo || cooldown > 0) return;
    setError(null);
    setResent(false);
    try {
      if (mode === "forgot") await resetPassword(sentTo);
      else await resendConfirmation(sentTo);
      setResent(true);
      setCooldown(60);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal mengirim ulang.");
    }
  };

  // "Check your email" state
  if (sentTo) {
    return (
      <Card className="p-6 sm:p-8 rounded-[24px] bg-card-surface border-border-subtle text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
          <MailCheck className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-text-primary">Cek email kamu</h2>
        <p className="mt-2 text-sm text-text-secondary">
          Kami kirim link {mode === "forgot" ? "untuk atur ulang kata sandi" : "konfirmasi"} ke
          <br />
          <span className="font-semibold text-text-primary">{sentTo}</span>
        </p>

        {displayError && <p className="mt-4 text-xs text-status-error">{displayError}</p>}
        {resent && !displayError && <p className="mt-4 text-xs text-status-success">Email terkirim ulang.</p>}

        <div className="mt-6 space-y-2">
          <Button
            type="button"
            variant="secondary"
            className="w-full justify-center"
            onClick={handleResend}
            disabled={cooldown > 0}
          >
            {cooldown > 0 ? `Kirim ulang (${cooldown})` : "Kirim ulang"}
          </Button>
          <p className="text-xs text-text-secondary/70">Tidak ada? Cek folder Spam.</p>
        </div>

        <Link href="/login" className="mt-6 inline-block text-xs text-brand-blue hover:underline">
          Kembali ke halaman masuk
        </Link>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8 rounded-[24px] bg-card-surface border-border-subtle">
      <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight text-center">
        {TITLES[mode]}
      </h2>
      {mode === "forgot" && (
        <p className="mt-1 text-center text-sm text-text-secondary">Kami kirim link ke emailmu.</p>
      )}

      {displayError && (
        <div
          role="alert"
          className="mt-5 p-3 rounded-xl bg-status-error/15 border border-status-error/30 text-xs text-status-error flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
          <span>{displayError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {mode === "register" && (
          <Input
            label="Nama"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
        )}

        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          inputMode="email"
          placeholder="nama@email.com"
          required
        />

        {mode !== "forgot" && (
          <div className="space-y-1.5">
            <div className="relative">
              <Input
                label="Kata Sandi"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                placeholder={mode === "register" ? "Minimal 8 karakter" : undefined}
                className="pr-11"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 bottom-2.5 p-0.5 text-text-secondary hover:text-text-primary"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {mode === "login" && (
              <div className="text-right">
                <Link href="/forgot-password" className="text-xs text-brand-blue hover:underline">
                  Lupa kata sandi?
                </Link>
              </div>
            )}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={submitting}
          className="w-full justify-center"
        >
          {mode === "login" ? "Masuk" : mode === "register" ? "Daftar" : "Kirim Link"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        {mode === "login" ? (
          <>
            Belum punya akun?{" "}
            <Link href="/register" className="font-semibold text-brand-blue hover:underline">
              Daftar
            </Link>
          </>
        ) : (
          <>
            {mode === "register" ? "Sudah punya akun? " : ""}
            <Link href="/login" className="font-semibold text-brand-blue hover:underline">
              {mode === "register" ? "Masuk" : "Kembali ke halaman masuk"}
            </Link>
          </>
        )}
      </p>
    </Card>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { AuthCard } from "@/components/auth/auth-card";
import { GoogleButton } from "@/components/auth/google-button";
import { KetentuanDialog } from "@/components/auth/ketentuan-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  EMAIL_BELUM_VERIFIKASI,
  isProfileComplete,
  isSafeLocalRedirect,
  resendConfirmation,
  resetPassword,
  verifikasiKode,
} from "@/lib/supabase/auth";
import { Notice } from "@/components/ui/notice";
import { Eye, EyeOff } from "lucide-react";

type Mode = "login" | "register" | "forgot";

const TITLES: Record<Mode, string> = {
  login: "Masuk ke akunmu",
  register: "Buat akun",
  forgot: "Lupa kata sandi",
};

const TOMBOL_KEDUA =
  "tekan flex items-center justify-center min-h-13 rounded-full border border-border-subtle bg-card-surface font-bold hover:border-aksen";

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
  const [kode, setKode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [resent, setResent] = useState(false);
  const [ketentuan, setKetentuan] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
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

    if (mode === "register") setKetentuan(true);
    else kirim();
  };

  const kirim = async () => {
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
      const pesan = err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.";
      if (mode === "login" && pesan === EMAIL_BELUM_VERIFIKASI) {
        // Pendaftarannya belum selesai, jadi dilanjutkan dengan kode baru.
        setSentTo(email.trim());
        setCooldown(60);
        await resendConfirmation(email).catch((e: Error) => setError(e.message));
      } else {
        setError(pesan);
      }
    } finally {
      setSubmitting(false);
      setKetentuan(false);
    }
  };

  const handleKode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sentTo) return;
    setError(null);
    setResent(false);
    if (kode.length < 6) {
      setError("Isi kode dari email dulu.");
      return;
    }
    setSubmitting(true);
    try {
      await verifikasiKode(sentTo, kode);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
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

  if (sentTo && mode !== "forgot") {
    return (
      <AuthCard title="Masukkan kode dari email">
        <p className="text-center font-bold break-words">{sentTo}</p>
        <form onSubmit={handleKode} className="flex flex-col gap-4" noValidate>
          <Input
            aria-label="Kode verifikasi"
            value={kode}
            onChange={(e) => setKode(e.target.value.replace(/\D/g, "").slice(0, 10))}
            autoComplete="one-time-code"
            inputMode="numeric"
            className="!h-16 text-center !text-3xl !font-extrabold tracking-[.2em]"
            autoFocus
          />
          {displayError && <Notice type="error">{displayError}</Notice>}
          {resent && !displayError && <Notice type="success">Kode baru sudah dikirim.</Notice>}
          <Button type="submit" size="lg" isLoading={submitting} className="rounded-full">
            Verifikasi
          </Button>
        </form>
        <button type="button" onClick={handleResend} disabled={cooldown > 0} className={`${TOMBOL_KEDUA} disabled:opacity-50 tabular-nums`}>
          {cooldown > 0 ? `Kirim ulang (${cooldown})` : "Kirim ulang"}
        </button>
        <button
          type="button"
          onClick={() => {
            setSentTo(null);
            setKode("");
            setError(null);
            setResent(false);
          }}
          className="min-h-11 text-sm font-bold text-text-secondary"
        >
          Ganti email
        </button>
      </AuthCard>
    );
  }

  if (sentTo) {
    return (
      <AuthCard title="Cek email kamu">
        <p className="text-center font-bold break-words">{sentTo}</p>
        {displayError && <Notice type="error">{displayError}</Notice>}
        {resent && !displayError && <Notice type="success">Email sudah dikirim ulang.</Notice>}
        <Button type="button" size="lg" className="rounded-full" onClick={handleResend} disabled={cooldown > 0}>
          {cooldown > 0 ? `Kirim ulang (${cooldown})` : "Kirim ulang"}
        </Button>
        <Link href="/login" className={TOMBOL_KEDUA}>
          Kembali
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={TITLES[mode]}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {mode === "register" && (
          <Input label="Nama" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Masukkan nama" required />
        )}
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          inputMode="email"
          placeholder="Masukkan email"
          required
        />
        {mode !== "forgot" && (
          <div className="relative">
            <Input
              label="Kata sandi"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              placeholder={mode === "register" ? "Minimal 8 karakter" : "Masukkan kata sandi"}
              className="!pr-13"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-1 bottom-0.5 w-11 h-11 grid place-items-center text-text-secondary"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        )}
        {mode === "login" && (
          <Link href="/forgot-password" className="self-end -my-2 min-h-11 flex items-center text-sm font-bold text-brand-ink">
            Lupa kata sandi?
          </Link>
        )}
        {displayError && <Notice type="error">{displayError}</Notice>}
        <Button type="submit" size="lg" isLoading={submitting} className="rounded-full">
          {mode === "login" ? "Masuk" : mode === "register" ? "Daftar" : "Kirim link"}
        </Button>
      </form>
      <Link href={mode === "login" ? "/register" : "/login"} className={TOMBOL_KEDUA}>
        {mode === "login" ? "Buat akun baru" : mode === "register" ? "Sudah punya akun" : "Kembali"}
      </Link>
      {mode !== "forgot" && isConfigured && (
        <>
          <div className="flex items-center gap-3 text-sm font-semibold text-text-secondary before:flex-1 before:h-px before:bg-border-subtle after:flex-1 after:h-px after:bg-border-subtle">
            atau
          </div>
          <GoogleButton onError={setError} />
        </>
      )}
      <KetentuanDialog isOpen={ketentuan} onClose={() => setKetentuan(false)} onSetuju={kirim} memproses={submitting} />
    </AuthCard>
  );
}

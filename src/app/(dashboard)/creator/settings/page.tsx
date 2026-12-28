"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/context/auth-context";
import { updateUserProfile } from "@/lib/supabase/auth";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { Saklar } from "@/components/ui/saklar";
import { UserProfile } from "@/lib/types/user";

function SettingsForm({
  user,
  refreshProfile,
}: {
  user: UserProfile | null;
  refreshProfile: () => Promise<void>;
}) {
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [tiktokUsername, setTiktokUsername] = useState(user?.tiktokUsername || "");
  const [instagramUsername, setInstagramUsername] = useState(user?.instagramUsername || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");
  const [publicConsent, setPublicConsent] = useState(
    user?.publicLeaderboardConsent !== false
  );

  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      await updateUserProfile(user.uid, {
        displayName: displayName.trim(),
        tiktokUsername: tiktokUsername.trim().replace(/^@/, ""),
        instagramUsername: instagramUsername.trim().replace(/^@/, ""),
        phoneNumber: phoneNumber.trim(),
        publicLeaderboardConsent: publicConsent,
      });
      await refreshProfile();
      setSuccessMessage("Profil tersimpan.");
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(error.message || "Belum tersimpan. Coba lagi.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex items-center gap-4 pb-5 mb-5 border-b border-border-subtle">
        <Avatar name={user?.displayName} src={user?.photoURL} size="lg" />
        <div className="min-w-0">
          <b className="block text-lg truncate">{user?.displayName}</b>
          <span className="block text-sm text-text-secondary truncate">{user?.email}</span>
        </div>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-4.5">
        <Input label="Nama lengkap" value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="name" required />
        <Input label="Nomor WhatsApp" type="tel" placeholder="0812xxxxxxx" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} autoComplete="tel" />
        <div className="grid grid-cols-2 gap-2.5">
          <Input label="TikTok" placeholder="@username" value={tiktokUsername} onChange={(e) => setTiktokUsername(e.target.value)} />
          <Input label="Instagram" placeholder="@username" value={instagramUsername} onChange={(e) => setInstagramUsername(e.target.value)} />
        </div>
        <div className="flex items-center gap-4">
          <span className="flex-1">
            <b className="block">Tampilkan namaku di peringkat</b>
            <span className="text-sm text-text-secondary">Kalau dimatikan, namamu jadi Kreator Anonim.</span>
          </span>
          <Saklar label="Tampilkan namaku di peringkat" checked={publicConsent} onChange={setPublicConsent} />
        </div>
        {successMessage && <Notice type="success">{successMessage}</Notice>}
        {errorMessage && <Notice type="error">{errorMessage}</Notice>}
        <Button type="submit" size="lg" isLoading={isSaving}>
          Simpan
        </Button>
      </form>
    </Card>
  );
}

export default function CreatorSettingsPage() {
  const { user, refreshProfile } = useAuth();

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-4">
      <PageTitle>Profil</PageTitle>

      <SettingsForm
        key={user?.uid || "empty"}
        user={user}
        refreshProfile={refreshProfile}
      />
    </div>
  );
}

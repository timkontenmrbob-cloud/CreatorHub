"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import { SupportedPlatform, normalizeVideoUrl } from "@/lib/video-url";
import {
  saveSubmissionDraft,
  submitFinalVideo,
  checkVideoEligibility,
  fetchCreatorDrafts,
} from "@/lib/supabase/submissions";
import { calculatePointsFromViews, formatPoints } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { I3 } from "@/components/ui/i3";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { PilihFoto, cekFoto } from "@/components/ui/pilih-foto";
import { Tanggal } from "@/components/ui/tanggal";
import { ChevronLeft } from "lucide-react";

function SubmitContentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const draftIdParam = searchParams.get("draft") || searchParams.get("draftId");
  const { user } = useAuth();

  // Form State (Fresh by default: platform null, empty inputs, no files, agreement unchecked)
  const [platform, setPlatform] = useState<SupportedPlatform | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [postingDate, setPostingDate] = useState("");
  const [currentViews, setCurrentViews] = useState<number | "">("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<string | null>(null);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(draftIdParam);
  const [confirmedTerms, setConfirmedTerms] = useState(false);

  // Status, Duplicate Handling, Decision Dialog & Modals
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [duplicateError, setDuplicateError] = useState<{
    isOwnSubmission?: boolean;
    message: string;
    normalizedIdentifier?: string;
  } | null>(null);

  const urlInputRef = useRef<HTMLInputElement>(null);

  // Explicit form reset function (resets all 12 state dimensions)
  const resetForm = React.useCallback(() => {
    setPlatform(null);
    setVideoUrl("");
    setPostingDate("");
    setCurrentViews("");
    setEvidenceFile(null);
    if (evidencePreview) {
      URL.revokeObjectURL(evidencePreview);
    }
    setEvidencePreview(null);
    setActiveDraftId(null);
    setConfirmedTerms(false);
    setFeedback(null);
    setDuplicateError(null);
    setShowDecisionModal(false);
    setShowLeaveConfirm(false);
  }, [evidencePreview]);

  // Detect unsaved user input
  const hasUnsavedChanges = useMemo(() => {
    return Boolean(
      platform !== null ||
        videoUrl.trim() !== "" ||
        postingDate !== "" ||
        currentViews !== "" ||
        evidenceFile !== null ||
        confirmedTerms !== false
    );
  }, [platform, videoUrl, postingDate, currentViews, evidenceFile, confirmedTerms]);

  // Maximum allowed posting date is today (WIB)
  const todayStr = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }, []);

  // Listen for navigation clicks to "/creator/submit" to ensure form is completely fresh
  useEffect(() => {
    const handleLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (href === "/creator/submit" || href === "/creator/submit/") {
        resetForm();
      }
    };
    window.addEventListener("click", handleLinkClick);
    return () => window.removeEventListener("click", handleLinkClick);
  }, [resetForm]);

  // Pre-load draft if draftId is supplied in query
  useEffect(() => {
    if (!draftIdParam || !user?.uid) return;

    let active = true;
    fetchCreatorDrafts(user.uid).then((drafts) => {
      if (!active) return;
      const match = drafts.find((d) => d.id === draftIdParam);
      if (match) {
        setPlatform(match.platform);
        setVideoUrl(match.videoUrl);
        setPostingDate(match.postingDate);
        if (match.currentViews) setCurrentViews(match.currentViews);
        setActiveDraftId(match.id);
        setConfirmedTerms(false);
        setFeedback(null);
        setDuplicateError(null);
      }
    });

    return () => {
      active = false;
    };
  }, [draftIdParam, user?.uid]);

  // URL normalization and validation feedback
  const urlValidation = useMemo(() => {
    if (!videoUrl.trim()) return null;
    return normalizeVideoUrl(videoUrl);
  }, [videoUrl]);

  // Handle URL change: immediately clear duplicate error and auto-detect platform if unselected
  const handleUrlChange = (val: string) => {
    setVideoUrl(val);
    setDuplicateError(null);
    if (feedback?.type === "error") setFeedback(null);

    const norm = normalizeVideoUrl(val);
    if (norm.isValid && norm.data) {
      setPlatform(norm.data.platform);
    }
  };

  // Smart Submission Reminder Calculation
  const windowInfo = useMemo(() => {
    if (!postingDate) return null;

    const pDate = new Date(postingDate + "T00:00:00+07:00");
    if (isNaN(pDate.getTime())) return null;

    const now = new Date();
    const isFuture = pDate.getTime() > now.getTime();

    // 30 calendar days window. Day 1 is posting date.
    // Day 30 ends at postingDate + 29 days 23:59:59.999
    const deadline = new Date(pDate.getTime() + 29 * 24 * 60 * 60 * 1000);
    deadline.setHours(23, 59, 59, 999);

    const diffMs = deadline.getTime() - now.getTime();
    const daysRemaining = Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
    const isExpired = diffMs <= 0;

    let message = "";
    let statusVariant: "success" | "warning" | "error" = "success";

    if (isFuture) {
      message = "Tanggal postingnya belum lewat.";
      statusVariant = "error";
    } else if (isExpired) {
      message = "Batas 30 hari untuk mengirim video ini sudah lewat.";
      statusVariant = "error";
    } else if (daysRemaining >= 15) {
      message = "Masih banyak waktu buat kumpulin views!";
      statusVariant = "success";
    } else if (daysRemaining >= 4) {
      message = `Kontenmu masih punya ${daysRemaining} hari. Mau submit sekarang atau simpan dulu?`;
      statusVariant = "warning";
    } else {
      message = `Last Chance! Segera submit sebelum deadline (${daysRemaining} hari lagi).`;
      statusVariant = "error";
    }

    return {
      isValid: !isFuture && !isExpired,
      isFuture,
      isExpired,
      daysRemaining,
      deadlineWib: deadline,
      message,
      statusVariant,
    };
  }, [postingDate]);

  // Instant Points Estimation
  const numViews = typeof currentViews === "number" ? currentViews : 0;
  const estimatedPoints = calculatePointsFromViews(numViews);

  // File Handling
  const handleFile = (file: File) => {
    const alasan = cekFoto(file);
    if (alasan) {
      setFeedback({ type: "error", message: alasan });
      return;
    }
    if (evidencePreview) URL.revokeObjectURL(evidencePreview);
    setEvidenceFile(file);
    setEvidencePreview(URL.createObjectURL(file));
    setFeedback(null);
  };

  const handleRemoveFile = () => {
    setEvidenceFile(null);
    if (evidencePreview) {
      URL.revokeObjectURL(evidencePreview);
      setEvidencePreview(null);
    }
  };

  // Back Navigation Click Handler
  const handleBackNavigation = () => {
    if (hasUnsavedChanges) {
      setShowLeaveConfirm(true);
    } else {
      router.push("/creator/my-contents");
    }
  };

  // Action: Save Draft Directly from button
  const handleSaveDraft = async () => {
    if (!user?.uid) {
      setFeedback({ type: "error", message: "Kamu sudah keluar. Masuk lagi, ya." });
      return;
    }

    let targetPlatform = platform;
    if (!targetPlatform && urlValidation?.data?.platform) {
      targetPlatform = urlValidation.data.platform;
      setPlatform(targetPlatform);
    }

    if (!targetPlatform) {
      setFeedback({ type: "error", message: "Tempel link TikTok atau Instagram Reels dulu." });
      return;
    }

    if (!videoUrl.trim()) {
      setFeedback({ type: "error", message: "Tempel link video dulu." });
      return;
    }
    if (!postingDate) {
      setFeedback({ type: "error", message: "Isi tanggal posting dulu." });
      return;
    }

    setSavingDraft(true);
    setFeedback(null);
    setDuplicateError(null);

    try {
      await saveSubmissionDraft(user.uid, {
        id: activeDraftId || undefined,
        platform: targetPlatform,
        videoUrl,
        postingDate,
        currentViews: typeof currentViews === "number" ? currentViews : undefined,
      });

      // Clear state and redirect to Drafts tab
      resetForm();
      router.push("/creator/my-contents?tab=drafts&saved=true");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan draft.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSavingDraft(false);
    }
  };

  // Action: Trigger Submit (Validates and opens Decision Confirmation Modal)
  const handleTriggerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.uid) {
      setFeedback({ type: "error", message: "Kamu sudah keluar. Masuk lagi, ya." });
      return;
    }

    if (!platform) {
      setFeedback({ type: "error", message: "Tempel link video dulu." });
      return;
    }

    if (!videoUrl.trim()) {
      setFeedback({ type: "error", message: "Tempel link video dulu." });
      return;
    }

    if (!urlValidation?.isValid) {
      setFeedback({
        type: "error",
        message: urlValidation?.error || "Link videonya belum benar.",
      });
      return;
    }

    if (!postingDate) {
      setFeedback({ type: "error", message: "Isi tanggal posting dulu." });
      return;
    }

    if (!windowInfo || !windowInfo.isValid) {
      if (windowInfo?.isExpired) {
        setFeedback({
          type: "error",
          message: "Batas 30 hari untuk mengirim video ini sudah lewat.",
        });
        return;
      }
      setFeedback({
        type: "error",
        message: windowInfo?.message || "Video ini sudah tidak bisa dikirim.",
      });
      return;
    }

    if (numViews <= 0) {
      setFeedback({ type: "error", message: "Isi jumlah views dulu." });
      return;
    }

    if (!evidenceFile) {
      setFeedback({
        type: "error",
        message: "Pilih screenshot insight dulu.",
      });
      return;
    }

    if (!confirmedTerms) {
      setFeedback({
        type: "error",
        message: "Centang dulu kalau video ini karyamu.",
      });
      return;
    }

    // Pre-check duplicate video before opening confirmation modal
    try {
      const elig = await checkVideoEligibility(videoUrl, postingDate, user.uid);
      if (!elig.eligible) {
        if (elig.reason === "duplicate") {
          setDuplicateError({
            isOwnSubmission: elig.isOwnSubmission,
            message: elig.message,
            normalizedIdentifier: elig.normalizedIdentifier,
          });
          setFeedback(null);
        } else {
          setFeedback({ type: "error", message: elig.message });
        }
        return;
      }
    } catch {
      // Proceed to modal if pre-check encounters network glitch; final submit will re-verify authoritatively
    }

    // All validation passed: open decision modal
    setDuplicateError(null);
    setFeedback(null);
    setShowDecisionModal(true);
  };

  // Action: Execute Final Submission from Modal (Primary Action)
  const handleExecuteFinalSubmission = async () => {
    if (!user?.uid || !evidenceFile || !platform) return;

    setSubmitting(true);
    setFeedback(null);
    setDuplicateError(null);

    try {
      // Authoritative server pre-check right before execution
      const elig = await checkVideoEligibility(videoUrl, postingDate, user.uid);
      if (!elig.eligible) {
        setShowDecisionModal(false);
        if (elig.reason === "duplicate") {
          setDuplicateError({
            isOwnSubmission: elig.isOwnSubmission,
            message: elig.message,
            normalizedIdentifier: elig.normalizedIdentifier,
          });
        } else {
          setFeedback({ type: "error", message: elig.message });
        }
        setSubmitting(false);
        return;
      }

      await submitFinalVideo(user.uid, {
        platform,
        videoUrl,
        postingDate,
        claimedViews: numViews,
        evidenceFile,
        draftId: activeDraftId || undefined,
        agreementAccepted: confirmedTerms,
        agreementVersion: "v1.0",
      });

      setShowDecisionModal(false);
      resetForm();
      router.push("/creator/my-contents?tab=submitted&submitted=true");
    } catch (err: unknown) {
      setShowDecisionModal(false);
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim pengajuan.";
      if (msg.includes("sudah pernah diajukan") || msg.includes("sudah terdaftar")) {
        setDuplicateError({
          message: msg,
          isOwnSubmission: true,
        });
      } else {
        setFeedback({ type: "error", message: msg });
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Action: Execute Save Draft from Modal (Secondary Action)
  const handleExecuteSaveDraft = async () => {
    if (!user?.uid || !platform) return;

    setSavingDraft(true);
    setFeedback(null);

    try {
      await saveSubmissionDraft(user.uid, {
        id: activeDraftId || undefined,
        platform,
        videoUrl,
        postingDate,
        currentViews: typeof currentViews === "number" ? currentViews : undefined,
      });

      setShowDecisionModal(false);
      resetForm();
      router.push("/creator/my-contents?tab=drafts&saved=true");
    } catch (err: unknown) {
      setShowDecisionModal(false);
      const msg = err instanceof Error ? err.message : "Gagal menyimpan draft.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSavingDraft(false);
    }
  };

  const batasKirim = windowInfo?.isValid
    ? windowInfo.deadlineWib.toLocaleDateString("id-ID", { day: "numeric", month: "long", timeZone: "Asia/Jakarta" })
    : null;
  const sibuk = submitting || savingDraft;

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleBackNavigation}
          aria-label="Kembali"
          className="tekan w-11 h-11 rounded-full bg-card-surface border border-border-subtle grid place-items-center shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <PageTitle>{activeDraftId ? "Lanjutkan draft" : "Kirim video"}</PageTitle>
      </div>

      <form onSubmit={handleTriggerSubmit} className="flex flex-col gap-4" noValidate>
        <Card className="overflow-visible p-4 sm:p-6 flex flex-col gap-4.5">
          <Input
            ref={urlInputRef}
            label="Link video"
            value={videoUrl}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="Link TikTok atau Instagram Reels"
            inputMode="url"
            error={urlValidation && !urlValidation.isValid ? urlValidation.error : undefined}
          />

          <div className="grid grid-cols-2 gap-2.5 items-start">
            <Tanggal
              label="Tanggal posting"
              max={todayStr}
              value={postingDate}
              onChange={(v) => {
                setPostingDate(v);
                setDuplicateError(null);
              }}
            />
            <Input
              label="Views sekarang"
              inputMode="numeric"
              value={currentViews === "" ? "" : formatPoints(currentViews)}
              onChange={(e) => {
                const angka = e.target.value.replace(/\D/g, "").slice(0, 10);
                setCurrentViews(angka === "" ? "" : Number(angka));
              }}
              placeholder="0"
            />
          </div>

          <PilihFoto
            label="Screenshot insight"
            preview={evidencePreview}
            fileName={evidenceFile?.name}
            onPick={handleFile}
            onRemove={handleRemoveFile}
          />

          <label className="flex items-start gap-3 min-h-11 text-sm font-medium cursor-pointer">
            <input type="checkbox" checked={confirmedTerms} onChange={(e) => setConfirmedTerms(e.target.checked)} className="w-6 h-6 shrink-0" />
            Video ini karya saya dan jumlah views sesuai screenshot.
          </label>
        </Card>

        <div className="rounded-[22px] bg-hero px-4.5 py-5 flex items-center justify-between gap-3">
          <b className="text-lg leading-tight">
            Kalau disetujui,
            <br />
            kamu dapat
          </b>
          <span className="emas !gap-2 !px-4.5 !py-2 text-2xl tabular-nums">
            <I3 name="coin" size={30} />
            {formatPoints(estimatedPoints)} poin
          </span>
        </div>

        <div className="flex items-center gap-3 px-1">
          <I3 name="hourglass_not_done" size={34} />
          <p className="text-sm font-medium">
            {windowInfo && !windowInfo.isValid
              ? windowInfo.message
              : `Satu video hanya bisa dikirim sekali. ${batasKirim ? `Batas kirim video ini ${batasKirim}.` : "Batasnya 30 hari setelah posting."}`}
          </p>
        </div>

        {duplicateError && (
          <Notice type="error" onClose={() => setDuplicateError(null)}>
            {duplicateError.isOwnSubmission ? "Video ini sudah pernah kamu kirim." : "Video ini sudah terdaftar. Pakai link video karyamu yang lain."}
          </Notice>
        )}
        {feedback && (
          <Notice type={feedback.type} onClose={() => setFeedback(null)}>
            {feedback.message}
          </Notice>
        )}

        <div className="flex flex-col sm:flex-row-reverse gap-2.5">
          <Button type="submit" size="lg" className="sm:flex-1 rounded-full" disabled={sibuk}>
            Kirim ke admin
          </Button>
          <Button type="button" size="lg" variant="outline" className="rounded-full" onClick={handleSaveDraft} isLoading={savingDraft} disabled={sibuk}>
            Simpan draft
          </Button>
        </div>
      </form>

      <Dialog
        isOpen={showDecisionModal}
        onClose={() => {
          if (!sibuk) setShowDecisionModal(false);
        }}
        title="Kirim sekarang?"
        className="max-w-md"
      >
        <div className="flex flex-col gap-4">
          <p>
            {formatPoints(numViews)} views jadi <b>{formatPoints(estimatedPoints)} poin</b> dan tidak bisa diubah lagi.
            {windowInfo && windowInfo.daysRemaining > 1 && ` Kamu masih punya ${windowInfo.daysRemaining} hari untuk menambah views.`}
          </p>
          <div className="flex flex-col gap-2.5">
            <Button size="lg" onClick={handleExecuteFinalSubmission} isLoading={submitting} disabled={sibuk}>
              Ya, kirim sekarang
            </Button>
            <Button size="lg" variant="outline" onClick={handleExecuteSaveDraft} isLoading={savingDraft} disabled={sibuk}>
              Simpan draft, kirim nanti
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog isOpen={showLeaveConfirm} onClose={() => setShowLeaveConfirm(false)} title="Keluar tanpa menyimpan?" className="max-w-md">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <Button size="lg" className="flex-1" onClick={() => setShowLeaveConfirm(false)}>
            Lanjut mengisi
          </Button>
          <Button
            size="lg"
            variant="danger"
            className="flex-1"
            onClick={() => {
              setShowLeaveConfirm(false);
              resetForm();
              router.push("/creator/my-contents");
            }}
          >
            Keluar
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function SubmitContentPageWrapper() {
  const searchParams = useSearchParams();
  const draftKey = searchParams.get("draft") || searchParams.get("draftId") || "new";
  return <SubmitContentForm key={draftKey} />;
}

export default function SubmitContentPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-xl mx-auto flex flex-col gap-4">
          <div className="sk h-11 w-48" />
          <div className="sk h-96" />
        </div>
      }
    >
      <SubmitContentPageWrapper />
    </Suspense>
  );
}

"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { useAuth } from "@/lib/context/auth-context";
import {
  fetchCreatorSubmissions,
  fetchCreatorDrafts,
  deleteSubmissionDraft,
  uploadAdditionalEvidence,
} from "@/lib/supabase/submissions";
import { STATUS_VIDEO } from "@/lib/submission-status";
import { Submission, SubmissionDraft } from "@/lib/types/submission";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { I3 } from "@/components/ui/i3";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { PilihFoto, cekFoto } from "@/components/ui/pilih-foto";
import { Tabs } from "@/components/ui/tabs";
import { TombolHapus } from "@/components/ui/tombol-hapus";
import { formatDayMonthWIB, formatPoints } from "@/lib/utils";

function MyContentsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const isSaved = searchParams.get("saved") === "true";
  const isSubmitted = searchParams.get("submitted") === "true";

  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [drafts, setDrafts] = useState<SubmissionDraft[]>([]);

  // Single source of truth derived from URL query param
  const activeTab: "submissions" | "drafts" =
    tabParam === "drafts" ? "drafts" : "submissions";

  const [notification, setNotification] = useState<string | null>(
    isSaved ? "Draft tersimpan." : isSubmitted ? "Video terkirim. Admin akan mengeceknya." : null
  );
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Upload Additional Evidence Modal State
  const [revisionSubmission, setRevisionSubmission] = useState<Submission | null>(null);
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<string | null>(null);
  const [uploadingEvidence, setUploadingEvidence] = useState(false);
  const [evidenceError, setEvidenceError] = useState<string | null>(null);

  const handleSelectTab = (newTab: "submissions" | "drafts") => {
    const tabValue = newTab === "drafts" ? "drafts" : "submitted";
    router.replace(`/creator/my-contents?tab=${tabValue}`);
  };

  useEffect(() => {
    let active = true;
    const userId = user?.uid;
    if (!userId) return;

    Promise.all([
      fetchCreatorSubmissions(userId),
      fetchCreatorDrafts(userId),
    ])
      .then(([subsData, draftsData]) => {
        if (!active) return;
        setSubmissions(subsData);
        setDrafts(draftsData);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error loading contents:", err);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.uid, refreshTrigger]);

  const handleDeleteDraft = async (draftId: string) => {
    if (!user?.uid) return;
    await deleteSubmissionDraft(draftId, user.uid);
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleEvidenceFile = (file: File) => {
    const alasan = cekFoto(file);
    if (alasan) {
      setEvidenceError(alasan);
      return;
    }
    setEvidenceFile(file);
    setEvidencePreview(URL.createObjectURL(file));
    setEvidenceError(null);
  };

  const handleRemoveEvidenceFile = () => {
    setEvidenceFile(null);
    if (evidencePreview) {
      URL.revokeObjectURL(evidencePreview);
      setEvidencePreview(null);
    }
  };

  const handleUploadAdditionalEvidence = async () => {
    if (!revisionSubmission || !user?.uid || !evidenceFile) {
      setEvidenceError("Pilih screenshotnya dulu.");
      return;
    }

    setUploadingEvidence(true);
    setEvidenceError(null);

    try {
      await uploadAdditionalEvidence(revisionSubmission.id, user.uid, evidenceFile);
      setRevisionSubmission(null);
      handleRemoveEvidenceFile();
      setNotification("Bukti terkirim. Admin akan cek lagi.");
      setRefreshTrigger((prev) => prev + 1);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Buktinya belum terkirim. Coba lagi.";
      setEvidenceError(msg);
    } finally {
      setUploadingEvidence(false);
    }
  };

  return (
    <div className="stag flex flex-col gap-4 lg:gap-5">
      <PageTitle
        action={
          <Link href="/creator/submit">
            <Button>Kirim video</Button>
          </Link>
        }
      >
        Videoku
      </PageTitle>

      {notification && (
        <Notice type="success" onClose={() => setNotification(null)}>
          {notification}
        </Notice>
      )}

      <Tabs
        label="Jenis video"
        value={activeTab}
        onChange={handleSelectTab}
        items={[
          { value: "submissions", label: "Dikirim", count: submissions.length },
          { value: "drafts", label: "Draft", count: drafts.length },
        ]}
      />

      {loading ? (
        <div className="sk h-80" />
      ) : activeTab === "submissions" ? (
        submissions.length === 0 ? (
          <EmptyState icon="clapper_board" title="Belum ada video" actionLabel="Kirim video pertama" onAction={() => router.push("/creator/submit")} />
        ) : (
          <Card className="px-4 sm:px-5 py-1.5">
            {submissions.map((sub) => (
              <article key={sub.id} className="py-4 border-t border-border-subtle first:border-0 flex flex-col gap-3">
                <div className="flex items-center gap-3.5">
                  <span className="grid place-items-center w-13 h-13 rounded-[15px] bg-card-elevated shrink-0">
                    <I3 name="clapper_board" size={30} />
                  </span>
                  <a href={sub.videoUrl} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-0">
                    <b className="flex items-center gap-1.5">
                      <span className="truncate">
                        {sub.platform === "tiktok" ? "TikTok" : "Reels"}, {formatDayMonthWIB(sub.postingDate)}
                      </span>
                      <ExternalLink className="w-4 h-4 shrink-0 text-text-secondary" />
                    </b>
                    <span className="text-sm text-text-secondary">{formatPoints(sub.claimedViews)} views</span>
                  </a>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant={STATUS_VIDEO[sub.status].variant}>{STATUS_VIDEO[sub.status].label}</Badge>
                    <span className="text-sm font-bold tabular-nums">
                      {sub.status === "approved" ? `+${formatPoints(sub.approvedPoints ?? 0)} poin` : sub.status !== "rejected" && `${formatPoints(sub.estimatedPoints ?? 0)} poin`}
                    </span>
                  </div>
                </div>
                {sub.status === "requires_revision" ? (
                  <div className="rounded-2xl bg-status-warning/10 p-3.5 flex flex-wrap items-center gap-3">
                    <p className="flex-[1_1_220px] text-sm">{sub.adminNotes || "Admin butuh screenshot insight yang lebih jelas."}</p>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setRevisionSubmission(sub);
                        handleRemoveEvidenceFile();
                      }}
                    >
                      Kirim bukti
                    </Button>
                  </div>
                ) : (
                  sub.adminNotes && <p className="rounded-2xl bg-card-elevated p-3.5 text-sm">{sub.adminNotes}</p>
                )}
              </article>
            ))}
          </Card>
        )
      ) : drafts.length === 0 ? (
        <EmptyState icon="page_facing_up" title="Belum ada draft" actionLabel="Kirim video" onAction={() => router.push("/creator/submit")} />
      ) : (
        <Card className="px-4 sm:px-5 py-1.5">
          {drafts.map((draft) => (
            <div key={draft.id} className="py-4 border-t border-border-subtle first:border-0 flex items-center gap-2">
              <span className="flex-1 min-w-0">
                <b className="block truncate">
                  {draft.platform === "tiktok" ? "TikTok" : "Reels"}, {formatDayMonthWIB(draft.postingDate)}
                </b>
                <span className="text-sm text-text-secondary">{draft.currentViews ? `${formatPoints(draft.currentViews)} views` : "Views belum diisi"}</span>
              </span>
              <TombolHapus label="Hapus draft" onDelete={() => handleDeleteDraft(draft.id)} />
              <Link href={`/creator/submit?draft=${draft.id}`}>
                <Button variant="secondary">Lanjutkan</Button>
              </Link>
            </div>
          ))}
        </Card>
      )}

      <Dialog isOpen={!!revisionSubmission} onClose={() => !uploadingEvidence && setRevisionSubmission(null)} title="Kirim bukti" className="max-w-md">
        <div className="flex flex-col gap-4">
          {revisionSubmission?.adminNotes && <p>{revisionSubmission.adminNotes}</p>}
          <PilihFoto label="Screenshot insight" preview={evidencePreview} fileName={evidenceFile?.name} onPick={handleEvidenceFile} onRemove={handleRemoveEvidenceFile} />
          {evidenceError && <Notice type="error">{evidenceError}</Notice>}
          <Button size="lg" onClick={handleUploadAdditionalEvidence} isLoading={uploadingEvidence} disabled={!evidenceFile}>
            Kirim
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

export default function MyContentsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-4">
          <div className="sk h-11 w-40" />
          <div className="sk h-80" />
        </div>
      }
    >
      <MyContentsContent />
    </Suspense>
  );
}

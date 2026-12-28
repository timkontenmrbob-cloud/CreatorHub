"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/notice";
import { PilihFoto } from "@/components/ui/pilih-foto";
import { refreshLanding } from "@/lib/actions/landing";

interface ThumbnailModalProps {
  isOpen: boolean;
  onClose: () => void;
  submissionId: string;
  videoUrl: string;
  platform: string;
  creatorName: string;
  currentThumbnailUrl?: string | null;
  onSuccess: (newUrl: string | null) => void;
}

/** Admin mengganti gambar sampul video yang tampil di galeri landing dan peringkat. */
export function ThumbnailModal({ isOpen, onClose, submissionId, creatorName, currentThumbnailUrl, onSuccess }: ThumbnailModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(currentThumbnailUrl || null);
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);

  const pilih = (f: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setGagal("Pilih gambar JPG, PNG, atau WEBP.");
    if (f.size > 2 * 1024 * 1024) return setGagal("Gambarnya terlalu besar. Maksimal 2 MB.");
    setGagal(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const kirim = async (permintaan: () => Promise<Response>) => {
    setSibuk(true);
    setGagal(null);
    try {
      const res = await permintaan();
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error();
      onSuccess(json.thumbnailUrl ?? null);
      await refreshLanding().catch(() => {});
      onClose();
    } catch {
      setGagal("Belum tersimpan. Coba lagi.");
      setSibuk(false);
    }
  };

  const simpan = () => {
    if (!file) return;
    const isi = new FormData();
    isi.append("submissionId", submissionId);
    isi.append("file", file);
    void kirim(() => fetch("/api/admin/thumbnails", { method: "POST", body: isi }));
  };

  return (
    <Dialog isOpen={isOpen} onClose={() => !sibuk && onClose()} title="Ganti gambar" description={creatorName} className="max-w-sm">
      <div className="flex flex-col gap-4">
        <PilihFoto
          label="Gambar tegak, 9:16"
          preview={preview}
          fileName={file?.name ?? (preview ? "Gambar sekarang" : undefined)}
          onPick={pilih}
          onRemove={() => {
            if (file || !currentThumbnailUrl) {
              setFile(null);
              setPreview(currentThumbnailUrl || null);
            } else {
              void kirim(() => fetch(`/api/admin/thumbnails?submissionId=${submissionId}`, { method: "DELETE" }));
            }
          }}
        />
        {gagal && <Notice type="error">{gagal}</Notice>}
        <Button size="lg" onClick={simpan} disabled={!file} isLoading={sibuk}>
          Simpan
        </Button>
      </div>
    </Dialog>
  );
}

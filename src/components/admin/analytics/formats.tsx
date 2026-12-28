"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/notice";
import { Pilih } from "@/components/ui/pilih";
import { CONTENT_CATEGORIES, type ContentCategory, type ContentFormatBreakdownItem } from "@/lib/types/analytics";
import type { LeaderboardVideo } from "@/lib/types/leaderboard";
import { formatPoints } from "@/lib/utils";
import { Batang } from "./batang";
import { kirimAnalitik } from "./kirim";

export function Formats({ jenis, videos, onChange }: { jenis: ContentFormatBreakdownItem[]; videos: LeaderboardVideo[]; onChange: () => Promise<void> }) {
  const [buka, setBuka] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);

  const tandai = async (submissionId: string, category: ContentCategory) => {
    setGagal(null);
    try {
      await kirimAnalitik({ action: "assign_category", submissionId, category });
      await onChange();
    } catch (e) {
      setGagal((e as Error).message);
    }
  };

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Jenis video</h2>
        {videos.length > 0 && (
          <Button variant="secondary" onClick={() => setBuka(true)}>
            Tandai jenis
          </Button>
        )}
      </div>
      {jenis.length === 0 && <p className="py-6 text-center text-text-secondary">Belum ada video disetujui</p>}
      <Batang isi={jenis.map((j) => ({ label: j.category, nilai: j.totalVerifiedViews, teks: `${formatPoints(j.totalVerifiedViews)} views` }))} />

      <Dialog isOpen={buka} onClose={() => setBuka(false)} title="Tandai jenis video" className="max-w-lg max-h-[90dvh] overflow-y-auto">
        <div className="flex flex-col gap-1 min-h-96">
          {gagal && <Notice type="error">{gagal}</Notice>}
          {videos.map((v) => (
            <div key={v.id} className="flex items-center gap-3 py-2.5 border-t border-border-subtle first:border-0">
              <span className="flex-1 min-w-0">
                <b className="block truncate">{v.creatorName}</b>
                <span className="text-sm text-text-secondary">{formatPoints(v.views)} views</span>
              </span>
              <Pilih<string>
                className="w-44"
                value={v.category ?? ""}
                placeholder="Pilih jenis"
                onChange={(k) => void tandai(v.id, k as ContentCategory)}
                options={CONTENT_CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
            </div>
          ))}
        </div>
      </Dialog>
    </Card>
  );
}

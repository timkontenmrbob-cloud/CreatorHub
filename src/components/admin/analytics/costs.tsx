"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Pilih } from "@/components/ui/pilih";
import { Tanggal } from "@/components/ui/tanggal";
import { TombolHapus } from "@/components/ui/tombol-hapus";
import { CAMPAIGN_COST_CATEGORY_LABELS, type CampaignCostCategory, type CostAnalysisSummary, type QuarterName } from "@/lib/types/analytics";
import { formatPoints, formatShortDateWIB } from "@/lib/utils";
import { kirimAnalitik } from "./kirim";

interface CostsProps {
  biaya: CostAnalysisSummary;
  year: number;
  quarter: QuarterName;
  onChange: () => Promise<void>;
}

const rupiah = (n: number) => `Rp${formatPoints(n)}`;

export function Costs({ biaya, year, quarter, onChange }: CostsProps) {
  const [buka, setBuka] = useState(false);
  const [jenis, setJenis] = useState<CampaignCostCategory>("merchandise");
  const [untuk, setUntuk] = useState("");
  const [nominal, setNominal] = useState(0);
  const [tanggal, setTanggal] = useState(() => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }));
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);

  const simpan = async () => {
    if (!untuk.trim()) return setGagal("Tulis untuk apa dulu.");
    if (!nominal) return setGagal("Isi nominalnya dulu.");
    setSibuk(true);
    setGagal(null);
    try {
      await kirimAnalitik({ action: "add_cost", year, quarter, category: jenis, description: untuk.trim(), amountIdr: nominal, expenseDate: tanggal });
      await onChange();
      setBuka(false);
      setUntuk("");
      setNominal(0);
    } catch (e) {
      setGagal((e as Error).message);
    } finally {
      setSibuk(false);
    }
  };

  const hapus = async (costId: string) => {
    setGagal(null);
    try {
      await kirimAnalitik({ action: "delete_cost", costId });
      await onChange();
    } catch (e) {
      setGagal((e as Error).message);
    }
  };

  return (
    <Card className="p-4 sm:p-6 flex flex-col gap-4">
      <h2 className="text-lg font-bold">Biaya</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-card-elevated p-4">
          <b className="block text-xl sm:text-2xl">{rupiah(biaya.totalAttributableCostIdr)}</b>
          <span className="text-sm text-text-secondary">Total biaya</span>
        </div>
        <div className="rounded-2xl bg-card-elevated p-4">
          <b className="block text-xl sm:text-2xl">{biaya.costPerThousandViewsIdr === null ? "Belum ada" : rupiah(biaya.costPerThousandViewsIdr)}</b>
          <span className="text-sm text-text-secondary">Biaya per 1.000 views</span>
        </div>
      </div>
      {gagal && !buka && <Notice type="error">{gagal}</Notice>}
      <div>
        {biaya.costs.map((c) => (
          <div key={c.id} className="flex items-center gap-2 py-3 border-t border-border-subtle first:border-0">
            <span className="flex-1 min-w-0">
              <b className="block">{c.description}</b>
              <span className="text-sm text-text-secondary">
                {CAMPAIGN_COST_CATEGORY_LABELS[c.category] || c.category}, {formatShortDateWIB(c.expenseDate)}
              </span>
            </span>
            <b className="whitespace-nowrap">{rupiah(c.amountIdr)}</b>
            <TombolHapus label="Hapus biaya" onDelete={() => void hapus(c.id)} />
          </div>
        ))}
      </div>
      <Button variant="secondary" onClick={() => setBuka(true)}>
        <Plus className="w-4.5 h-4.5" />
        Catat biaya
      </Button>

      <Dialog isOpen={buka} onClose={() => !sibuk && setBuka(false)} title={`Catat biaya ${quarter} ${year}`} className="max-w-md">
        <div className="flex flex-col gap-4">
          <Pilih<CampaignCostCategory>
            label="Jenis"
            value={jenis}
            onChange={setJenis}
            options={(Object.keys(CAMPAIGN_COST_CATEGORY_LABELS) as CampaignCostCategory[]).map((k) => ({ value: k, label: CAMPAIGN_COST_CATEGORY_LABELS[k] }))}
          />
          <Input label="Untuk apa" placeholder="Cetak 150 kaos" value={untuk} onChange={(e) => setUntuk(e.target.value)} />
          <div className="grid grid-cols-2 gap-2.5">
            <Input label="Nominal" inputMode="numeric" placeholder="Rp0" value={nominal ? rupiah(nominal) : ""} onChange={(e) => setNominal(Number(e.target.value.replace(/\D/g, "").slice(0, 12)))} />
            <Tanggal label="Tanggal" value={tanggal} onChange={setTanggal} />
          </div>
          {gagal && <Notice type="error">{gagal}</Notice>}
          <Button size="lg" onClick={simpan} isLoading={sibuk}>
            Simpan
          </Button>
        </div>
      </Dialog>
    </Card>
  );
}

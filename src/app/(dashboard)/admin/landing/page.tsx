"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ExternalLink, Plus } from "lucide-react";
import { DaftarUrut, pindah } from "@/components/editor/daftar-urut";
import { StatusSimpan } from "@/components/editor/status-simpan";
import { AreaTeks } from "@/components/ui/area-teks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { I3 } from "@/components/ui/i3";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { Popover } from "@/components/ui/popover";
import { TombolHapus } from "@/components/ui/tombol-hapus";
import { DEFAULT_CONTENT, IKON_PILIHAN, linkWA, nomorWA, type SiteContent } from "@/lib/content";
import { useAuth } from "@/lib/context/auth-context";
import { useAutosave } from "@/lib/hooks/use-autosave";
import { fetchSiteContent, saveSiteContent } from "@/lib/supabase/editor";

/** Baris daftar perlu tanda tetap supaya isian tidak tertukar saat urutannya digeser. */
let nomor = 0;
const tandai = <T extends object>(isi: T[]) => isi.map((x) => ({ ...x, _k: `b${nomor++}` }));
const lepas = <T extends { _k: string }>(isi: T[]) =>
  isi.map((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== "_k")) as Omit<T, "_k">);

type Isi = Omit<SiteContent, "keunggulan" | "faq"> & {
  keunggulan: (SiteContent["keunggulan"][number] & { _k: string })[];
  faq: (SiteContent["faq"][number] & { _k: string })[];
};

const buka = (c: SiteContent): Isi => ({ ...c, keunggulan: tandai(c.keunggulan), faq: tandai(c.faq) });
/** Baris yang masih kosong belum ikut tampil. */
const tutup = (i: Isi): SiteContent => ({
  ...i,
  keunggulan: lepas(i.keunggulan).filter((k) => k.teks.trim()),
  faq: lepas(i.faq).filter((f) => f.tanya.trim()),
});

function Bagian({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <Card className="overflow-visible p-4 sm:p-6 flex flex-col gap-4">
      <h2 className="text-lg font-bold">{judul}</h2>
      {children}
    </Card>
  );
}

const urlBenar = (u: string) => !u.trim() || /^https?:\/\/\S+\.\S+/i.test(u.trim());

export default function AdminLandingPage() {
  const { user } = useAuth();
  const [isi, setIsi] = useState<Isi | null>(null);
  const [gagalBuka, setGagalBuka] = useState<string | null>(null);
  const { status, error, simpan, ulangi } = useAutosave();
  const uid = user?.uid;

  useEffect(() => {
    fetchSiteContent()
      .then((c) => setIsi(buka(c)))
      .catch((e: Error) => {
        setGagalBuka(e.message);
        setIsi(buka(DEFAULT_CONTENT));
      });
  }, []);

  const ubah = (bagian: Partial<Isi>) => {
    if (!isi || !uid) return;
    const baru = { ...isi, ...bagian };
    setIsi(baru);
    simpan("landing", () => saveSiteContent(tutup(baru), uid));
  };

  const judul = (
    <PageTitle
      action={
        <div className="flex items-center gap-4">
          {isi && !gagalBuka && <StatusSimpan status={status} onRetry={ulangi} />}
          <a href="/" target="_blank">
            <Button variant="outline" aria-label="Lihat landing" className="max-sm:w-11 max-sm:px-0">
              <span className="hidden sm:inline">Lihat landing</span>
              <ExternalLink className="w-4 h-4" />
            </Button>
          </a>
        </div>
      }
    >
      Isi landing
    </PageTitle>
  );

  if (!isi) {
    return (
      <div className="flex flex-col gap-4">
        {judul}
        <div className="sk h-72" />
        <div className="sk h-72" />
      </div>
    );
  }

  const { hero, keunggulan, langkah, faq, ajakan, kontak } = isi;
  const ubahKontak = (k: Partial<Isi["kontak"]>) => ubah({ kontak: { ...kontak, ...k } });
  const nomorBenar = /^\d{10,15}$/.test(nomorWA(kontak.whatsapp));

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      {judul}
      {(gagalBuka || error) && <Notice type={gagalBuka ? "warning" : "error"}>{gagalBuka || error}</Notice>}

      <fieldset disabled={!!gagalBuka} className="min-w-0 grid gap-4 lg:gap-5 xl:grid-cols-2 items-start disabled:opacity-60">
        <div className="min-w-0 flex flex-col gap-4 lg:gap-5">
          <Bagian judul="Judul utama">
            <div className="grid grid-cols-2 gap-2.5">
              <Input label="Bagian awal" value={hero.judul} onChange={(e) => ubah({ hero: { ...hero, judul: e.target.value } })} />
              <Input label="Bagian merah" value={hero.judulWarna} onChange={(e) => ubah({ hero: { ...hero, judulWarna: e.target.value } })} />
            </div>
            <AreaTeks label="Kalimat di bawahnya" value={hero.isi} onChange={(e) => ubah({ hero: { ...hero, isi: e.target.value } })} />
          </Bagian>

          <Bagian judul="Keunggulan">
            <DaftarUrut
              items={keunggulan}
              getKey={(k) => k._k}
              onMove={(a, b) => ubah({ keunggulan: pindah(keunggulan, a, b) })}
              render={(k, i) => {
                const ganti = (x: Partial<typeof k>) => ubah({ keunggulan: keunggulan.map((y, j) => (j === i ? { ...y, ...x } : y)) });
                return (
                  <div className="flex items-center gap-1.5 [&>div:nth-child(2)]:flex-1">
                    <Popover
                      className="w-12 sm:w-20 shrink-0 [&>button]:px-2.5"
                      panelClassName="w-60"
                      value={
                        <>
                          <I3 name={k.ikon} size={28} />
                          <ChevronDown className="hidden sm:block w-4 h-4 text-text-secondary" />
                        </>
                      }
                    >
                      {(tutupPanel) => (
                        <div className="grid grid-cols-4 gap-1">
                          {IKON_PILIHAN.map((ikon) => (
                            <button
                              key={ikon}
                              type="button"
                              aria-label={ikon.replaceAll("_", " ")}
                              aria-pressed={ikon === k.ikon}
                              onClick={() => {
                                ganti({ ikon });
                                tutupPanel();
                              }}
                              className={`tekan h-13 rounded-xl grid place-items-center hover:bg-card-elevated ${ikon === k.ikon ? "bg-tint" : ""}`}
                            >
                              <I3 name={ikon} size={32} />
                            </button>
                          ))}
                        </div>
                      )}
                    </Popover>
                    <AreaTeks rows={1} aria-label={`Keunggulan ${i + 1}`} value={k.teks} onChange={(e) => ganti({ teks: e.target.value })} />
                    <TombolHapus label="Hapus keunggulan" onDelete={() => ubah({ keunggulan: keunggulan.filter((_, j) => j !== i) })} />
                  </div>
                );
              }}
            />
            <Button variant="secondary" onClick={() => setIsi({ ...isi, keunggulan: [...keunggulan, ...tandai([{ ikon: IKON_PILIHAN[0], teks: "" }])] })}>
              <Plus className="w-4.5 h-4.5" />
              Tambah keunggulan
            </Button>
          </Bagian>

          <Bagian judul="Cara ikut">
            {langkah.map((l, i) => {
              const ganti = (x: Partial<typeof l>) => ubah({ langkah: langkah.map((y, j) => (j === i ? { ...y, ...x } : y)) });
              return (
                <div key={i} className="flex gap-3">
                  <span className="pita mt-0.5">{i + 1}</span>
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <Input aria-label={`Judul langkah ${i + 1}`} value={l.judul} onChange={(e) => ganti({ judul: e.target.value })} />
                    <AreaTeks aria-label={`Isi langkah ${i + 1}`} value={l.isi} onChange={(e) => ganti({ isi: e.target.value })} />
                  </div>
                </div>
              );
            })}
          </Bagian>
        </div>

        <div className="min-w-0 flex flex-col gap-4 lg:gap-5">
          <Bagian judul="Kontak">
            <Input
              label="Nomor WhatsApp admin"
              type="tel"
              value={kontak.whatsapp}
              error={nomorBenar ? undefined : "Nomornya belum lengkap."}
              onChange={(e) => ubahKontak({ whatsapp: e.target.value })}
            />
            <AreaTeks label="Pesan yang sudah terisi" value={kontak.pesanWhatsapp} onChange={(e) => ubahKontak({ pesanWhatsapp: e.target.value })} />
            {nomorBenar && (
              <a href={linkWA(kontak)} target="_blank" rel="noopener noreferrer" className="self-start min-h-11 flex items-center gap-2 text-sm font-bold text-brand-ink">
                Coba buka WhatsApp
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <AreaTeks label="Alamat" value={kontak.alamat} onChange={(e) => ubahKontak({ alamat: e.target.value })} />
            {(["tiktok", "instagram", "website"] as const).map((k) => (
              <Input
                key={k}
                label={{ tiktok: "Link TikTok", instagram: "Link Instagram", website: "Link website" }[k]}
                inputMode="url"
                value={kontak[k]}
                error={urlBenar(kontak[k]) ? undefined : "Awali dengan https://"}
                onChange={(e) => ubahKontak({ [k]: e.target.value })}
              />
            ))}
          </Bagian>

          <Bagian judul="Pertanyaan">
            <DaftarUrut
              items={faq}
              getKey={(f) => f._k}
              onMove={(a, b) => ubah({ faq: pindah(faq, a, b) })}
              render={(f, i) => {
                const ganti = (x: Partial<typeof f>) => ubah({ faq: faq.map((y, j) => (j === i ? { ...y, ...x } : y)) });
                return (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Input aria-label={`Pertanyaan ${i + 1}`} placeholder="Pertanyaan" className="font-bold" value={f.tanya} onChange={(e) => ganti({ tanya: e.target.value })} />
                      <TombolHapus label="Hapus pertanyaan" onDelete={() => ubah({ faq: faq.filter((_, j) => j !== i) })} />
                    </div>
                    <AreaTeks aria-label={`Jawaban ${i + 1}`} placeholder="Jawaban" value={f.jawab} onChange={(e) => ganti({ jawab: e.target.value })} />
                  </div>
                );
              }}
            />
            <Button variant="secondary" onClick={() => setIsi({ ...isi, faq: [...faq, ...tandai([{ tanya: "", jawab: "" }])] })}>
              <Plus className="w-4.5 h-4.5" />
              Tambah pertanyaan
            </Button>
          </Bagian>

          <Bagian judul="Ajakan di bawah">
            <Input label="Judul" value={ajakan.judul} onChange={(e) => ubah({ ajakan: { ...ajakan, judul: e.target.value } })} />
            <Input label="Tulisan kecil" value={ajakan.catatan} onChange={(e) => ubah({ ajakan: { ...ajakan, catatan: e.target.value } })} />
          </Bagian>
        </div>
      </fieldset>
    </div>
  );
}

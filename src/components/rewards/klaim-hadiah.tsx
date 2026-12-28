"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { DaftarProgram } from "@/components/rewards/daftar-program";
import { PilihProgram } from "@/components/rewards/pilih-program";
import { PilihWilayah } from "@/components/rewards/pilih-wilayah";
import { ProductPhoto } from "@/components/rewards/product-photo";
import { AreaTeks } from "@/components/ui/area-teks";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { I3 } from "@/components/ui/i3";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { DEFAULT_CONTENT } from "@/lib/content";
import { useAuth } from "@/lib/context/auth-context";
import { LABEL_CARA, UKURAN_KAOS, nomorWASah, pakaiUkuran, programSelesai, tulisAlamat, tulisPengiriman, type CaraTerima, type Wilayah } from "@/lib/klaim";
import { kelasSatuan, tulisProgram } from "@/lib/program";
import { fetchProgramTutup, fetchSiteContent } from "@/lib/supabase/editor";
import { fetchCreatorRedemptions, redeemReward, type RedeemRewardResult } from "@/lib/supabase/rewards";
import type { Reward } from "@/lib/types/reward";
import { formatPoints } from "@/lib/utils";

type Langkah = "rincian" | "program" | "data" | "wilayah" | "yakin";
type Salah = Partial<Record<"ukuran" | "program" | "cara" | "nama" | "wa" | "wilayah" | "kodePos" | "jalan", string>>;

const CARA: { id: CaraTerima; ikon: string }[] = [
  { id: "ambil", ikon: "house" },
  { id: "kirim", ikon: "package" },
];

const Kurang = ({ children }: { children?: string }) =>
  children ? (
    <p role="alert" className="text-xs text-status-error">
      {children}
    </p>
  ) : null;

interface Props {
  reward: Reward | null;
  poin: number;
  onClose: () => void;
  onBerhasil: (hasil: RedeemRewardResult) => void;
}

export function KlaimHadiah({ reward, poin, onClose, onBerhasil }: Props) {
  const { user } = useAuth();
  const [langkah, setLangkah] = useState<Langkah>("rincian");
  const [ukuran, setUkuran] = useState("");
  const [program, setProgram] = useState("");
  const [selesai, setSelesai] = useState<string[]>([]);
  const [programTutup, setProgramTutup] = useState<string[]>([]);
  const [cara, setCara] = useState<CaraTerima | null>(null);
  // null = belum disentuh, jadi mengikuti profil.
  const [namaIsi, setNama] = useState<string | null>(null);
  const [waIsi, setWa] = useState<string | null>(null);
  const [wilayah, setWilayah] = useState<Wilayah | null>(null);
  const [kodePos, setKodePos] = useState("");
  const [jalan, setJalan] = useState("");
  const [patokan, setPatokan] = useState("");
  const [kantor, setKantor] = useState(DEFAULT_CONTENT.kontak.alamat);
  const [salah, setSalah] = useState<Salah>({});
  const [gagal, setGagal] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const isi = useRef<HTMLDivElement>(null);

  const nama = namaIsi ?? user?.displayName ?? "";
  const wa = waIsi ?? user?.phoneNumber ?? "";
  const barang = reward?.rewardType === "merchandise";
  const berukuran = !!reward && pakaiUkuran(reward);
  const satuan = reward?.rewardType === "class_program" && kelasSatuan(reward.name);
  const alamat = wilayah ? tulisAlamat({ ...wilayah, jalan, patokan, kodePos }) : "";

  const uid = user?.uid;
  useEffect(() => {
    if (!uid) return;
    fetchCreatorRedemptions(uid)
      .then((d) => setSelesai(programSelesai(d)))
      .catch(() => {});
  }, [uid]);

  useEffect(() => {
    fetchProgramTutup().then(setProgramTutup).catch(() => {});
    fetchSiteContent()
      .then((c) => c.kontak.alamat && setKantor(c.kontak.alamat))
      .catch(() => {});
  }, []);

  useEffect(() => {
    isi.current?.closest("[role=dialog]")?.scrollTo(0, 0);
  }, [langkah]);

  const benar = (k: keyof Salah) => setSalah((s) => ({ ...s, [k]: undefined }));

  const tutup = () => {
    setLangkah("rincian");
    setUkuran("");
    setProgram("");
    setSalah({});
    setGagal("");
    onClose();
  };

  const mundur = () => {
    if (sibuk) return;
    if (langkah === "wilayah") setLangkah("data");
    else if (langkah === "program") setLangkah("rincian");
    else if (langkah === "yakin") setLangkah(barang ? "data" : "rincian");
    else tutup();
  };

  const cek = (s: Salah, lanjut: Langkah) => {
    setSalah(s);
    if (Object.values(s).some(Boolean)) {
      requestAnimationFrame(() => isi.current?.querySelector("[role=alert], .text-status-error")?.scrollIntoView({ block: "center" }));
      return;
    }
    setGagal("");
    setLangkah(lanjut);
  };

  const dariRincian = () =>
    barang
      ? cek({ ukuran: berukuran && !ukuran ? "Pilih ukurannya." : undefined, cara: cara ? undefined : "Pilih salah satu." }, "data")
      : cek({ program: satuan && !program ? "Pilih programnya." : undefined }, "yakin");

  const dariData = () =>
    cek(
      {
        nama: nama.trim() ? undefined : "Isi namanya.",
        wa: nomorWASah(wa) ? undefined : "Isi nomor yang lengkap.",
        ...(cara === "kirim" && {
          wilayah: wilayah ? undefined : "Pilih wilayahnya.",
          kodePos: /^\d{5}$/.test(kodePos) ? undefined : "Isi 5 angka.",
          jalan: jalan.trim().length >= 5 ? undefined : "Isi nama jalan dan nomor rumah.",
        }),
      },
      "yakin"
    );

  const tukar = async () => {
    if (!reward || !user?.uid) return;
    setSibuk(true);
    setGagal("");
    try {
      const hasil = await redeemReward({
        creatorId: user.uid,
        rewardId: reward.id,
        recipientName: nama.trim() || undefined,
        shippingAddress: barang && cara ? tulisPengiriman(cara, berukuran ? ukuran : "", alamat) : satuan ? tulisProgram(program) : undefined,
        contactWhatsapp: wa.trim() || undefined,
        idempotencyKey: `redeem_${user.uid}_${reward.id}_${Date.now()}`,
      });
      tutup();
      onBerhasil(hasil);
    } catch (e) {
      setGagal(e instanceof Error && e.message ? e.message : "Belum berhasil. Coba lagi sebentar.");
    } finally {
      setSibuk(false);
    }
  };

  const judul: Record<Langkah, string> = {
    rincian: " ",
    program: "Keterangan program",
    data: cara === "ambil" ? LABEL_CARA.ambil : "Kirim ke mana?",
    wilayah: "Pilih wilayah",
    yakin: "Tukar sekarang?",
  };

  return (
    <Dialog isOpen={!!reward} onClose={mundur} title={judul[langkah]} className="max-w-md max-h-[90dvh] overflow-y-auto">
      {reward && (
        <div ref={isi} className="flex flex-col gap-4">
          {langkah === "rincian" && (
            <>
              <div className="flex flex-col items-center text-center gap-3 -mt-8">
                <ProductPhoto reward={reward} className={barang ? "max-w-[168px] rounded-[24px]" : satuan ? "max-w-[140px] rounded-[24px]" : "max-w-[240px] rounded-[24px]"} />
                <h2 className="text-2xl leading-tight font-extrabold tracking-tight">{reward.name}</h2>
                <span className="text-2xl font-extrabold text-harga">{formatPoints(reward.requiredPoin)} poin</span>
              </div>
              <p>{reward.description}</p>
              {reward.redemptionTerms && <p className="text-sm text-text-secondary">{reward.redemptionTerms}</p>}

              {reward.stock === 0 ? (
                <Notice type="warning">Stoknya sedang habis.</Notice>
              ) : poin < reward.requiredPoin ? (
                <Notice type="warning">Kurang {formatPoints(reward.requiredPoin - poin)} poin lagi.</Notice>
              ) : (
                <>
                  {berukuran && (
                    <div role="group" aria-label="Ukuran" className="flex flex-col gap-1.5">
                      <b className="text-sm">Ukuran</b>
                      <div className="grid grid-cols-5 gap-2">
                        {UKURAN_KAOS.map((u) => (
                          <button
                            key={u}
                            type="button"
                            aria-pressed={ukuran === u}
                            onClick={() => {
                              setUkuran(u);
                              benar("ukuran");
                            }}
                            className={`tekan min-h-12 rounded-[13px] border-[1.5px] font-bold ${
                              ukuran === u ? "border-aksen bg-tint text-brand-ink" : "border-border-subtle"
                            }`}
                          >
                            {u}
                          </button>
                        ))}
                      </div>
                      <Kurang>{salah.ukuran}</Kurang>
                    </div>
                  )}
                  {barang && (
                    <div role="group" aria-label="Cara terima" className="flex flex-col gap-1.5">
                      <b className="text-sm">Cara terima</b>
                      <div className="grid grid-cols-2 gap-2">
                        {CARA.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            aria-pressed={cara === c.id}
                            onClick={() => {
                              setCara(c.id);
                              benar("cara");
                            }}
                            className={`tekan flex flex-col items-center gap-2 rounded-[18px] border-[1.5px] px-2 py-4 font-bold ${
                              cara === c.id ? "border-aksen bg-tint text-brand-ink" : "border-border-subtle"
                            }`}
                          >
                            <I3 name={c.ikon} size={44} />
                            {LABEL_CARA[c.id]}
                          </button>
                        ))}
                      </div>
                      <Kurang>{salah.cara}</Kurang>
                      {cara === "kirim" && <p className="text-sm text-text-secondary">Ongkir ditanggung penerima.</p>}
                    </div>
                  )}
                  {satuan && (
                    <div>
                      <PilihProgram
                        value={program}
                        tutup={programTutup}
                        selesai={selesai}
                        onChange={(p) => {
                          setProgram(p);
                          benar("program");
                        }}
                        onLihat={() => setLangkah("program")}
                      />
                      <Kurang>{salah.program}</Kurang>
                    </div>
                  )}
                  <Button size="lg" onClick={dariRincian}>
                    {barang ? "Lanjut" : "Tukar hadiah"}
                  </Button>
                </>
              )}
            </>
          )}

          {langkah === "data" && (
            <>
              {cara === "ambil" && <p className="rounded-[20px] bg-hero px-4.5 py-4 font-semibold select-text">{kantor}</p>}
              <section className="flex flex-col gap-3">
                <h3 className="font-extrabold">{cara === "ambil" ? "Yang mengambil" : "Penerima"}</h3>
                <Input
                  label="Nama"
                  value={nama}
                  error={salah.nama}
                  autoComplete="name"
                  onChange={(e) => {
                    setNama(e.target.value);
                    benar("nama");
                  }}
                />
                <Input
                  label="Nomor WhatsApp"
                  type="tel"
                  placeholder="0812xxxxxxx"
                  value={wa}
                  error={salah.wa}
                  autoComplete="tel"
                  onChange={(e) => {
                    setWa(e.target.value);
                    benar("wa");
                  }}
                />
              </section>
              {cara === "kirim" && (
                <section className="flex flex-col gap-3 border-t border-border-subtle pt-4">
                  <h3 className="font-extrabold">Alamat</h3>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-bold">Provinsi, kota, kecamatan</span>
                    <button
                      type="button"
                      aria-label={wilayah ? "Ganti provinsi, kota, kecamatan" : "Pilih provinsi, kota, kecamatan"}
                      onClick={() => setLangkah("wilayah")}
                      className={`flex items-center gap-2 w-full min-h-12 rounded-[13px] bg-card-surface border-[1.5px] px-4 py-2.5 text-base font-medium leading-snug text-left ${
                        salah.wilayah ? "border-status-error" : "border-border-subtle"
                      }`}
                    >
                      {wilayah ? (
                        <span className="flex-1">
                          {wilayah.provinsi}
                          <br />
                          {wilayah.kota}
                          <br />
                          Kec. {wilayah.kecamatan}
                        </span>
                      ) : (
                        <span className="flex-1 text-text-secondary">Pilih</span>
                      )}
                      <ChevronRight className="w-4.5 h-4.5 shrink-0 text-text-secondary" />
                    </button>
                    <Kurang>{salah.wilayah}</Kurang>
                  </div>
                  {wilayah && (
                    <Input
                      label="Kode pos"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      value={kodePos}
                      error={salah.kodePos}
                      onChange={(e) => {
                        setKodePos(e.target.value.replace(/\D/g, "").slice(0, 5));
                        benar("kodePos");
                      }}
                    />
                  )}
                  <div className="flex flex-col gap-1.5">
                    <AreaTeks
                      label="Jalan dan nomor rumah"
                      placeholder="Jl. Melati No. 5, RT 2 RW 1, Desa Sukamaju"
                      value={jalan}
                      autoComplete="street-address"
                      className={salah.jalan && "border-status-error"}
                      onChange={(e) => {
                        setJalan(e.target.value);
                        benar("jalan");
                      }}
                    />
                    <Kurang>{salah.jalan}</Kurang>
                  </div>
                  <Input label="Patokan (boleh kosong)" placeholder="Pagar hijau, sebelah masjid" value={patokan} onChange={(e) => setPatokan(e.target.value)} />
                </section>
              )}
              <div className="flex flex-col sm:flex-row-reverse gap-2.5">
                <Button size="lg" className="flex-1" onClick={dariData}>
                  Lanjut
                </Button>
                <Button size="lg" variant="outline" className="flex-1" onClick={() => setLangkah("rincian")}>
                  Kembali
                </Button>
              </div>
            </>
          )}

          {langkah === "program" && (
            <DaftarProgram
              tutup={programTutup}
              selesai={selesai}
              onPilih={(p) => {
                setProgram(p);
                benar("program");
                setLangkah("rincian");
              }}
            />
          )}

          {langkah === "wilayah" && (
            <PilihWilayah
              onPilih={(w, kode) => {
                setWilayah(w);
                setKodePos(kode);
                setSalah((s) => ({ ...s, wilayah: undefined, kodePos: undefined }));
                setLangkah("data");
              }}
            />
          )}

          {langkah === "yakin" && (
            <>
              <dl className="rounded-[20px] bg-hero px-4.5 py-2">
                {[
                  [reward.name, `${formatPoints(reward.requiredPoin)} poin`],
                  ["Sisa poin", formatPoints(poin - reward.requiredPoin)],
                  ...(berukuran ? [["Ukuran", ukuran]] : []),
                  ...(satuan ? [["Program", program]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt>{k}</dt>
                    <dd className="font-bold whitespace-nowrap">{v}</dd>
                  </div>
                ))}
              </dl>
              {barang && cara && (
                <div className="rounded-[20px] border border-border-subtle px-4.5 py-4">
                  <b className="block mb-1.5">{LABEL_CARA[cara]}</b>
                  <p>{nama.trim()}</p>
                  <p>{wa.trim()}</p>
                  <p className="whitespace-pre-line break-words">{cara === "kirim" ? alamat : kantor}</p>
                  {cara === "kirim" && <p className="mt-1.5 text-sm text-text-secondary">Ongkir ditanggung penerima.</p>}
                </div>
              )}
              {!barang && <p className="text-sm text-text-secondary">{reward.rewardType === "voucher" ? "Vouchernya" : "Tiketnya"} tidak bisa dipindahkan ke orang lain.</p>}
              {gagal && <Notice type="error">{gagal}</Notice>}
              <div className="flex flex-col sm:flex-row-reverse gap-2.5">
                <Button size="lg" className="flex-1" onClick={tukar} isLoading={sibuk}>
                  Ya, tukar
                </Button>
                <Button size="lg" variant="outline" className="flex-1" onClick={mundur} disabled={sibuk}>
                  Kembali
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </Dialog>
  );
}

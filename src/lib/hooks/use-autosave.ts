"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { refreshLanding } from "@/lib/actions/landing";

export type SaveStatus = "tersimpan" | "menyimpan" | "gagal";

/**
 * Menyimpan otomatis sesaat setelah admin berhenti mengetik.
 * Simpanan dengan kunci yang sama digabung dan dijalankan berurutan, supaya isi lama tidak menimpa yang baru.
 */
export function useAutosave() {
  const [status, setStatus] = useState<SaveStatus>("tersimpan");
  const [error, setError] = useState<string | null>(null);
  const antre = useRef(new Map<string, { timer: ReturnType<typeof setTimeout>; kerja: () => Promise<void> }>());
  const gagal = useRef(new Map<string, () => Promise<void>>());
  const ekor = useRef<Promise<void>>(Promise.resolve());
  const berjalan = useRef(0);

  const jalankan = useCallback((kunci: string) => {
    const tugas = antre.current.get(kunci);
    if (!tugas) return;
    clearTimeout(tugas.timer);
    antre.current.delete(kunci);
    berjalan.current++;
    ekor.current = ekor.current.then(async () => {
      try {
        await tugas.kerja();
        gagal.current.delete(kunci);
        await refreshLanding().catch(() => {});
      } catch (e) {
        gagal.current.set(kunci, tugas.kerja);
        setError(e instanceof Error ? e.message : "Belum tersimpan. Coba lagi.");
      }
      berjalan.current--;
      if (gagal.current.size) setStatus("gagal");
      else if (!berjalan.current && !antre.current.size) {
        setStatus("tersimpan");
        setError(null);
      }
    });
  }, []);

  const simpan = useCallback(
    (kunci: string, kerja: () => Promise<void>, tunda = 700) => {
      const lama = antre.current.get(kunci);
      if (lama) clearTimeout(lama.timer);
      setStatus("menyimpan");
      antre.current.set(kunci, { kerja, timer: setTimeout(() => jalankan(kunci), tunda) });
    },
    [jalankan]
  );

  const batal = useCallback((awalan: string) => {
    for (const [k, t] of antre.current) {
      if (!k.startsWith(awalan)) continue;
      clearTimeout(t.timer);
      antre.current.delete(k);
    }
    for (const k of gagal.current.keys()) if (k.startsWith(awalan)) gagal.current.delete(k);
  }, []);

  const ulangi = useCallback(() => {
    setError(null);
    const lagi = [...gagal.current];
    gagal.current.clear();
    for (const [k, kerja] of lagi) simpan(k, kerja, 0);
  }, [simpan]);

  useEffect(() => {
    const semua = antre.current;
    const tahan = (e: BeforeUnloadEvent) => {
      if (semua.size || berjalan.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", tahan);
    return () => {
      window.removeEventListener("beforeunload", tahan);
      // Pindah halaman sebelum jeda habis: langsung simpan sekarang.
      for (const k of [...semua.keys()]) jalankan(k);
    };
  }, [jalankan]);

  return { status, error, simpan, batal, ulangi };
}

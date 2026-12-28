"use client";

import { useEffect, useRef, useState } from "react";
import { signInWithGoogleToken } from "@/lib/supabase/auth";

/** Bukan rahasia, memang tampil di browser. Sama dengan Client ID di Supabase bagian Google. */
const CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "184648952401-rk5oom8eg3k360qvgeq03kdtgot9o979.apps.googleusercontent.com";
const SKRIP = "https://accounts.google.com/gsi/client";

interface GoogleId {
  initialize: (opsi: { client_id: string; nonce: string; ux_mode: "popup"; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, opsi: Record<string, string | number>) => void;
}

const google = () => (window as { google?: { accounts?: { id?: GoogleId } } }).google?.accounts?.id;

function muatSkrip(): Promise<void> {
  if (google()) return Promise.resolve();
  return new Promise((selesai, gagal) => {
    let el = document.querySelector<HTMLScriptElement>(`script[src="${SKRIP}"]`);
    if (!el) {
      el = document.createElement("script");
      el.src = SKRIP;
      el.async = true;
      document.head.append(el);
    }
    el.addEventListener("load", () => selesai());
    el.addEventListener("error", () => {
      el.remove();
      gagal(new Error("Tombol Google tidak bisa dimuat."));
    });
  });
}

async function buatNonce(): Promise<{ asli: string; sidik: string }> {
  const asli = crypto.randomUUID() + crypto.randomUUID();
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(asli));
  return { asli, sidik: [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("") };
}

export function GoogleButton({ onError }: { onError: (pesan: string | null) => void }) {
  const wadah = useRef<HTMLDivElement>(null);
  const [keadaan, setKeadaan] = useState<"memuat" | "siap" | "masuk" | "gagal">("memuat");

  useEffect(() => {
    let aktif = true;
    Promise.all([muatSkrip(), buatNonce()])
      .then(([, nonce]) => {
        const id = google();
        const el = wadah.current;
        if (!aktif || !id || !el) return;
        id.initialize({
          client_id: CLIENT_ID,
          nonce: nonce.sidik,
          ux_mode: "popup",
          callback: ({ credential }) => {
            onError(null);
            setKeadaan("masuk");
            signInWithGoogleToken(credential, nonce.asli).catch((e: Error) => {
              onError(e.message);
              setKeadaan("siap");
            });
          },
        });
        id.renderButton(el, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          logo_alignment: "center",
          locale: "id",
          width: Math.min(400, Math.floor(el.clientWidth)),
        });
        setKeadaan("siap");
      })
      .catch(() => aktif && setKeadaan("gagal"));
    return () => {
      aktif = false;
    };
  }, [onError]);

  if (keadaan === "gagal") {
    return <p className="text-center text-sm text-text-secondary">Tombol Google tidak bisa dimuat. Pakai email di bawah, atau muat ulang halaman.</p>;
  }

  return (
    <div className="relative min-h-11">
      {keadaan === "memuat" && <div className="sk absolute inset-0 !rounded-full" />}
      {/* Tombol Google selalu terang, jadi warnanya dikunci supaya tidak berkotak putih di tema gelap. */}
      <div ref={wadah} className={`grid place-items-center min-h-11 [color-scheme:light] ${keadaan === "masuk" ? "invisible" : ""}`} />
      {keadaan === "masuk" && (
        <p role="status" className="absolute inset-0 grid place-items-center font-bold">
          Sedang masuk
        </p>
      )}
    </div>
  );
}

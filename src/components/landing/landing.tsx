import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { I3 } from "@/components/ui/i3";
import { Logo } from "@/components/ui/logo";
import { linkAman, linkWA, type SiteContent } from "@/lib/content";
import type { Reward } from "@/lib/types/reward";
import { Calculator } from "./calculator";
import { Chat } from "./chat";
import { HeaderActions } from "./header-actions";
import { LandingLeaderboard } from "./leaderboard";
import { LandingRewards } from "./rewards";
import "./landing.css";

const MENU = [
  ["Cara Kerja", "#cara"],
  ["Hitung Poin", "#hitung"],
  ["Hadiah", "#hadiah"],
  ["Leaderboard", "#peringkat"],
  ["FAQ", "#faq"],
];

/** Contoh satu video yang diikuti dari awal sampai ditukar hadiah. */
const CONTOH = [
  <div key="1" className="contoh">
    <div className="flex items-center justify-center gap-6">
      <I3 name="clapper_board" size={92} />
      <div className="flex flex-col gap-2 text-xl font-bold">
        <span>TikTok</span>
        <span>Instagram Reels</span>
      </div>
    </div>
  </div>,
  <div key="2" className="contoh">
    <div className="r"><span>Link</span><b>tiktok.com/@kamu</b></div>
    <div className="r"><span>Diposting</span><b>20 Desember 2026</b></div>
    <div className="r"><span>Views</span><b>8.000</b></div>
  </div>,
  <div key="3" className="contoh">
    <div className="r"><span>Views disetujui</span><b>8.000</b></div>
    <div className="r"><span>Poin masuk</span><span className="emas"><I3 name="coin" size={20} />+80 Poin</span></div>
  </div>,
  <div key="4" className="contoh">
    <div className="r min-h-17"><span className="flex items-center gap-3.5 !text-text-primary font-bold"><I3 name="tshirt" size={42} />T-Shirt Mr.BOB</span><b className="whitespace-nowrap">75 Poin</b></div>
    <div className="r"><span>Sisa poin</span><b>5</b></div>
  </div>,
];

const akunSosial = (url: string) => {
  const cocok = url.match(/@?([\w.]+)\/?$/);
  return cocok ? `@${cocok[1]}` : "";
};

export function Landing({ content, rewards }: { content: SiteContent; rewards: Reward[] }) {
  const { hero, keunggulan, langkah, faq, ajakan, kontak } = content;
  return (
    <div className="ld">
      <header>
        <div className="w">
          <Link href="/" aria-label="Mr.BOB Creator Hub">
            <Logo height={62} />
          </Link>
          <nav className="menu" aria-label="Utama">
            {MENU.map(([teks, href]) => (
              <a key={href} href={href}>{teks}</a>
            ))}
          </nav>
          <HeaderActions />
        </div>
      </header>

      <main>
        <section className="w hero">
          <div className="kiri">
            <h1>
              {hero.judul} <span>{hero.judulWarna}</span>
            </h1>
            <p>{hero.isi}</p>
            <ul className="unggul">
              {keunggulan.map((k, i) => (
                <li key={i}>
                  <I3 name={k.ikon} size={38} />
                  {k.teks}
                </li>
              ))}
            </ul>
          </div>
          {faq.length > 0 && <Chat faq={faq} />}
        </section>

        <section id="cara" className="abu">
          <div className="w sec">
            <h2>4 Langkah Mudah</h2>
            <div className="langkah">
              {langkah.map((l, i) => (
                <article key={i} className="kartu">
                  <h3><i>{i + 1}</i>{l.judul}</h3>
                  <p>{l.isi}</p>
                  {CONTOH[i]}
                </article>
              ))}
            </div>
          </div>
        </section>

        <Calculator rewards={rewards} />
        <LandingRewards rewards={rewards} />
        <LandingLeaderboard />

        {faq.length > 0 && (
          <section id="faq" className="abu">
            <div className="w sec sempit">
              <h2>Pertanyaan Umum</h2>
              <div className="kartu !py-1.5">
                {faq.map((f, i) => (
                  <details key={i}>
                    <summary>
                      {f.tanya}
                      <Plus size={24} strokeWidth={2.6} aria-hidden="true" />
                    </summary>
                    <p>{f.jawab}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        <section>
          <div className="w sec items-center !gap-7">
            <h2>{ajakan.judul}</h2>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/register" className="btn utama besar">Gabung Gratis</Link>
              <a href="#hadiah" className="btn kedua besar">Lihat Hadiah</a>
            </div>
            {ajakan.catatan && <p className="text-[17px] font-semibold text-text-secondary">{ajakan.catatan}</p>}
          </div>
        </section>
      </main>

      <footer>
        <div className="w">
          <div className="kol">
            <div className="flex flex-col gap-3.5 text-[#D9C9C6]">
              <Logo putih height={116} />
              <p className="text-white font-semibold">Program reward kreator resmi Mr.BOB Kampung Inggris.</p>
              <p>{kontak.alamat}</p>
              <p>WhatsApp / Telp: {kontak.whatsapp}</p>
            </div>
            <nav aria-label="Navigasi">
              <h2>Navigasi</h2>
              {MENU.map(([teks, href]) => (
                <a key={href} href={href}>{teks}</a>
              ))}
            </nav>
            <nav aria-label="Portal Akun">
              <h2>Portal Akun</h2>
              <Link href="/login">Masuk Akun</Link>
              <Link href="/register">Daftar Creator Baru</Link>
              <Link href="/creator/dashboard">Creator Dashboard</Link>
            </nav>
            <nav aria-label="Media Sosial">
              <h2>Media Sosial</h2>
              <a href={linkAman(kontak.tiktok)} target="_blank" rel="noopener noreferrer">TikTok {akunSosial(kontak.tiktok)}</a>
              <a href={linkAman(kontak.instagram)} target="_blank" rel="noopener noreferrer">Instagram {akunSosial(kontak.instagram)}</a>
              <a href={linkAman(kontak.website)} target="_blank" rel="noopener noreferrer">Website Resmi Mr.BOB</a>
            </nav>
          </div>
          <p className="mt-9 text-[#C7B6B3]">© 2026 Mr.BOB Creator Hub. All rights reserved. Mr.BOB Kampung Inggris.</p>
        </div>
      </footer>

      <a className="wa" href={linkWA(kontak)} target="_blank" rel="noopener noreferrer" aria-label="Tanya lewat WhatsApp">
        <Image src="/icons/whatsapp.svg" alt="" width={34} height={34} unoptimized />
      </a>
    </div>
  );
}

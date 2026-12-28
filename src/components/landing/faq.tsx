"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface FAQItem {
  q: string;
  leadLines?: string[];
  list?: string[];
  followUpLines?: string[];
}

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      q: "Siapa saja yang boleh ikut?",
      leadLines: ["Siapa saja, tanpa minimal followers. Alumni, member, calon member, atau kreator umum."],
    },
    {
      q: "Berapa lama batas submit?",
      leadLines: ["30 hari sejak video diposting (hari posting = hari ke-1), sampai pukul 23:59 WIB di hari ke-30."],
    },
    {
      q: "Platform apa yang didukung?",
      leadLines: ["TikTok dan Instagram Reels. Akun dan video harus publik."],
    },
    {
      q: "Berapa poin yang saya dapat?",
      leadLines: ["Setiap 1.000 views = 10 Poin (dibulatkan ke bawah). Contoh: 25.000 views = 250 Poin."],
    },
    {
      q: "Berapa lama poin berlaku?",
      leadLines: ["6 bulan sejak disetujui. Saat tukar hadiah, poin yang paling dekat kedaluwarsa dipakai duluan."],
    },
    {
      q: "Bisa submit ulang kalau views naik?",
      leadLines: ["Tidak. Tiap video hanya bisa disubmit sekali, jadi submit saat views sudah tinggi."],
    },
    {
      q: "Apa yang perlu disiapkan saat submit?",
      list: ["Link video", "Tanggal posting", "Jumlah views", "Screenshot insight views"],
    },
  ];

  return (
    <section id="faq" className="py-20 sm:py-24 bg-bg-secondary/40 border-t border-border-subtle/60">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center mb-14 space-y-3">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary">
            Pertanyaan Umum
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <Card
                key={idx}
                className={cn(
                  "border border-border-subtle transition-all duration-200 overflow-hidden",
                  isOpen ? "bg-card-surface border-border-subtle/90" : "bg-card-surface/60 hover:bg-card-surface"
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-bold text-text-primary">
                    {faq.q}
                  </span>
                  <div
                    className={cn(
                      "w-7 h-7 rounded-lg bg-card-elevated border border-border-subtle flex items-center justify-center text-text-secondary shrink-0 transition-transform duration-200",
                      isOpen && "rotate-180 text-brand-blue"
                    )}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 text-xs sm:text-sm text-text-secondary leading-relaxed border-t border-border-subtle/40 mt-1 space-y-2.5">
                    {faq.leadLines &&
                      faq.leadLines.map((line, lIdx) => (
                        <p key={lIdx} className="leading-relaxed">
                          {line}
                        </p>
                      ))}

                    {faq.list && faq.list.length > 0 && (
                      <ol className="space-y-1.5 list-decimal list-inside pl-1 text-text-primary/90 font-medium py-1">
                        {faq.list.map((pt, pIdx) => (
                          <li key={pIdx} className="leading-relaxed">
                            <span className="text-text-secondary font-normal">{pt}</span>
                          </li>
                        ))}
                      </ol>
                    )}

                    {faq.followUpLines &&
                      faq.followUpLines.map((line, fIdx) => (
                        <p key={fIdx} className="leading-relaxed">
                          {line}
                        </p>
                      ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

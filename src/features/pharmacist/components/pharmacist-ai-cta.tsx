"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Pharmacist AI CTA Pill — Figma Node 1257:7547
 * Positioned right under the header (end-aligned, overlapping the top-right
 * of the 1177:6265 hero on /pharmacist and sub-header space on other pages).
 * Hidden automatically when already on /pharmacist/ai.
 */
export function PharmacistAiCta() {
  const pathname = usePathname();
  const { language, dir } = useLanguage();
  const isAr = language === "ar";

  if (pathname?.startsWith("/pharmacist/ai")) {
    return null;
  }

  return (
    <div
      dir={dir}
      className="relative z-[55] w-full h-0 overflow-visible pointer-events-none"
    >
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 pt-3 flex justify-end">
        <Link
          href="/pharmacist/ai"
          data-node-id="1257:7547"
          aria-label={
            isAr
              ? "افتح ماسح الوصفات بالذكاء الاصطناعي وبوابة فحص الحساسية"
              : "Open AI OCR Rx Scanner & RAG Safety Gate"
          }
          className="pointer-events-auto group inline-flex items-center gap-3 rounded-full bg-[#02307d]/95 hover:bg-[#012562] backdrop-blur-md border border-[#0de1f1]/85 shadow-[0_8px_24px_rgba(2,48,125,0.28)] px-3.5 py-2 text-white transition-all hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#0de1f1]"
        >
          <span className="inline-flex items-center gap-1 rounded-full bg-[#078bde] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shrink-0">
            <Sparkles className="size-3 shrink-0" />
            <span>AI</span>
          </span>

          <span className="flex flex-col leading-tight text-start">
            <span className="text-[12px] sm:text-[13px] font-bold whitespace-nowrap">
              {isAr ? "ماسح الوصفات والأمان الدوائي" : "OCR Rx Scanner & RAG Safety"}
            </span>
            <span className="hidden sm:block text-[10.5px] text-[#bae6fd] whitespace-nowrap">
              {isAr ? "٢٠٬٨٣٨ دواءً مصرياً · بوابة الحساسية" : "20,838 Egyptian Drugs · Allergy Gate"}
            </span>
          </span>

          <span className="inline-flex items-center justify-center size-7 rounded-full bg-white/10 group-hover:bg-white/20 transition-colors shrink-0">
            <ArrowRight className="size-3.5 text-[#0de1f1] rtl:rotate-180" />
          </span>
        </Link>
      </div>
    </div>
  );
}

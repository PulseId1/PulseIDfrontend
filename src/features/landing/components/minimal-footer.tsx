"use client";

import React from "react";
import Link from "next/link";
import { APP_NAME, LAUNCH_DISPLAY_DATE } from "@/lib/constants";
import { useLanguage } from "@/lib/i18n/language-context";
import { interpolate } from "@/lib/i18n/formatters";
import { LanguageToggle } from "@/components/ui/language-toggle";

export function MinimalFooter() {
  const { language, dict } = useLanguage();
  const launchDate = language === "ar" ? "20 نوفمبر 2026" : LAUNCH_DISPLAY_DATE;

  return (
    <footer
      aria-label={dict.common.brand.name}
      className="border-t border-[#1C344D]/50 bg-[#07111F] py-8 px-4 text-center text-xs text-[#9BAFC3]/70"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <p>{interpolate(dict.common.footer.minimalCopyright, { appName: APP_NAME })}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0E1F36] border border-[#1C344D] text-[#35D6E8] hover:border-[#2589FF]/60 hover:text-white transition-all font-medium text-[11px]"
          >
            <span>{dict.common.footer.applicationPortal}</span>
            <span className="inline-block rtl:rotate-180">→</span>
          </Link>
          <p className="font-mono text-[11px] text-[#9BAFC3]/50">
            {interpolate(dict.common.footer.targetLaunchLine, { date: launchDate })}
          </p>
          <LanguageToggle variant="navy" compact />
        </div>
      </div>
    </footer>
  );
}


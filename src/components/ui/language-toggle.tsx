"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils";

export interface LanguageToggleProps {
  variant?: "navy" | "surface" | "pill" | "text";
  compact?: boolean;
  className?: string;
}

export function LanguageToggle({
  variant = "navy",
  compact = false,
  className,
}: LanguageToggleProps) {
  const { language, toggleLanguage, dict, mounted } = useLanguage();

  const targetLabel =
    language === "en"
      ? dict.common.language.toggleButtonEn
      : compact
        ? "EN"
        : dict.common.language.toggleButtonFullAr;

  const ariaLabel =
    language === "en"
      ? dict.common.language.switchToArabic
      : dict.common.language.switchToEnglish;

  const variantClasses: Record<NonNullable<LanguageToggleProps["variant"]>, string> = {
    navy: "text-[#FBFEFF] hover:text-[#38bdf8] hover:bg-[#FBFEFF]/10 px-2.5 py-1.5 rounded-[10px]",
    surface:
      "bg-slate-100 hover:bg-slate-200 dark:bg-[#0B1739] dark:hover:bg-[#112352] text-[#050C25] dark:text-[#FBFEFF] border border-slate-200 dark:border-[#1E2E5C] px-3 py-1.5 rounded-[10px]",
    pill: "bg-[#FBFEFF]/10 hover:bg-[#FBFEFF]/20 text-[#FBFEFF] border border-white/15 px-3 py-1.5 rounded-full backdrop-blur-sm",
    text: "text-inherit hover:opacity-80 px-2 py-1 rounded-md",
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={ariaLabel}
      title={ariaLabel}
      data-language-toggle="true"
      data-current-language={language}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 text-[14px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078BDE] cursor-pointer select-none",
        variantClasses[variant],
        !mounted && "opacity-90",
        className,
      )}
    >
      <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span dir={language === "en" ? "rtl" : "ltr"}>{targetLabel}</span>
    </button>
  );
}

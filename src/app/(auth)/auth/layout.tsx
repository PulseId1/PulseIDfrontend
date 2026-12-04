import React, { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { PulseLogo } from "@/components/ui/logo";
import { authAr, authEn } from "@/lib/i18n/dictionaries/auth";

export const metadata: Metadata = {
  title: `${authEn.metadata.layout.title} | ${authAr.metadata.layout.title}`,
  description: `${authEn.metadata.layout.description} ${authAr.metadata.layout.description}`,
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] flex items-center justify-center text-slate-500 dark:text-[#bacfd7]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#078BDE]" />
        </div>
      }
    >
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8F9FE] dark:bg-[#01091e] py-6 px-4 sm:px-6 lg:px-8 font-sans selection:bg-[#078BDE]/20 selection:text-[#078BDE] overflow-x-hidden transition-colors duration-200">
        <div className="w-full max-w-[1100px] flex items-center justify-between mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#02307D] dark:text-[#fbfeff] hover:text-[#078BDE] transition-colors"
          >
            <PulseLogo size="sm" theme="dark" />
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle variant="surface" />
            <ThemeToggle variant="surface" showLabel />
          </div>
        </div>
        {children}
      </div>
    </Suspense>
  );
}

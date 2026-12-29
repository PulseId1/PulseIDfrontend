"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/language-context";

export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { dict, language } = useLanguage();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center bg-[#FBFEFF] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0]">
      <p className="font-mono text-sm font-bold text-[#dc2626]">500</p>
      <h1 className="text-2xl sm:text-3xl font-semibold">
        {dict.common.errors.unexpectedError}
      </h1>
      <p className="max-w-md text-sm text-slate-600 dark:text-[#bacfd7]">
        {language === "ar"
          ? "حدث خطأ غير متوقع أثناء عرض هذه الصفحة. يمكنك إعادة المحاولة أو العودة للرئيسية."
          : "An unexpected error occurred while rendering this page. You can retry or return home."}
      </p>
      <div className="flex items-center gap-3 mt-1">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg bg-[#078BDE] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0677BF] cursor-pointer"
        >
          {language === "ar" ? "إعادة المحاولة" : "Try Again"}
        </button>
        <Link
          href="/"
          className="rounded-lg border border-slate-300 dark:border-[#334155] px-5 py-2.5 text-sm font-medium hover:bg-slate-50 dark:hover:bg-[#0d1b33]"
        >
          {dict.common.actions.backToHome}
        </Link>
      </div>
    </main>
  );
}

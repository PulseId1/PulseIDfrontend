"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/language-context";

export default function NotFound() {
  const { dict } = useLanguage();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <p className="font-mono text-sm text-[#078BDE]">404</p>
      <h1 className="text-3xl font-semibold">
        {dict.common.errors.unexpectedError}
      </h1>
      <p className="max-w-md text-slate-600 dark:text-[#bacfd7]">
        {dict.common.errors.notAvailable}
      </p>
      <Link
        href="/"
        className="rounded-lg bg-[#078BDE] px-5 py-2.5 font-medium text-white hover:bg-[#0677BF]"
      >
        {dict.common.actions.backToHome}
      </Link>
    </main>
  );
}

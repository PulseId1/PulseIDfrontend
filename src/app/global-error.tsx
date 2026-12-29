"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#FBFEFF] text-[#0f172a] p-6">
        <main className="max-w-md w-full text-center flex flex-col items-center gap-4">
          <p className="font-mono text-sm font-bold text-[#dc2626]">500</p>
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-slate-600">
            An unexpected application error occurred. Please try reloading.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-[#078BDE] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0677BF] cursor-pointer"
          >
            Reload Application
          </button>
        </main>
      </body>
    </html>
  );
}

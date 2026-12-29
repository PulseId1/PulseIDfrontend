"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { AdminAiConsole } from "@/features/ai/components/admin-ai-console";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";

const isDemoModeAllowed =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE === "true";

export default function AdminAiPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, isDemo } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBFEFF] dark:bg-[#01091e]">
        <div className="w-8 h-8 rounded-full border-3 border-[#078BDE] border-t-transparent animate-spin" />
      </div>
    );
  }

  // Live backend does not yet issue an Admin role (UserType=4 is pending BE-07 / PD-06).
  // Block non-admin authenticated roles in live mode instead of exposing Admin telemetry.
  if (!isDemo || !isDemoModeAllowed) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0]">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="max-w-lg w-full rounded-[16px] border border-[#fca5a5] dark:border-[#7f1d1d] bg-white dark:bg-[#0d1b33] p-6 text-center flex flex-col items-center gap-3 shadow-sm">
            <div className="size-12 rounded-full bg-[#fef2f2] dark:bg-[#2a1215] flex items-center justify-center text-[#dc2626]">
              <ShieldAlert className="size-6" />
            </div>
            <h1 className="text-xl font-bold text-[#02307d] dark:text-white">
              Administrator Access Required
            </h1>
            <p className="text-sm text-[#475569] dark:text-[#94a3b8]">
              This AI governance console is restricted to authorized system administrators. Your current session role does not carry Admin privileges.
            </p>
            <Link
              href="/"
              className="mt-2 rounded-[8px] bg-[#078BDE] hover:bg-[#0677BF] px-4 py-2 text-sm font-semibold text-white transition-colors"
            >
              Return Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return <AdminAiConsole />;
}

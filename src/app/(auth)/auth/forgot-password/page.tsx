import React from "react";
import type { Metadata } from "next";
import { ForgotPasswordFlow } from "@/features/auth";

export const metadata: Metadata = {
  title: "Forgot Password | استعادة كلمة المرور — PulseID",
  description: "Recover your PulseID healthcare identity password securely via email verification.",
};

export default function ForgotPasswordPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FBFEFF] dark:bg-[#01091e] text-[#02307D] dark:text-[#7cc1f3] text-sm font-medium">
          Loading password recovery...
        </div>
      }
    >
      <ForgotPasswordFlow />
    </React.Suspense>
  );
}

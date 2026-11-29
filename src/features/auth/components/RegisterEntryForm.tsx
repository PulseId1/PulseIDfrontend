"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCardShell } from "./AuthCardShell";
import { DemoService } from "@/lib/demo/demo-service";
import { isEgyptianMobile } from "../schemas/authValidation";

export function RegisterEntryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get("role") || "patient";

  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.trim();

    if (!cleanPhone) {
      setError("Please enter your mobile phone number.");
      return;
    }

    if (!isEgyptianMobile(cleanPhone)) {
      setError("Please enter a valid 11-digit Egyptian mobile number (010, 011, 012, or 015).");
      return;
    }

    // In live mode we allow registration entry to proceed cleanly; DemoService phone check is strictly for explicit demo checks
    const explicitDemoTarget = searchParams.get("target") === "demo";
    if (explicitDemoTarget && DemoService.isPhoneRegistered(cleanPhone)) {
      setError("This phone number is already registered in demo storage. Please sign in or use another number.");
      return;
    }

    setIsLoading(true);
    if (typeof window !== "undefined") {
      localStorage.setItem("pulseid_register_phone", cleanPhone);
      localStorage.setItem("pulseid_register_role", role);
    }

    const targetQs = explicitDemoTarget ? "&target=demo" : "";
    router.push(`/auth/verify?mode=register&phone=${encodeURIComponent(cleanPhone)}&role=${role}${targetQs}`);
  };

  const roleLabel =
    role === "doctor"
      ? "Doctor / Clinician"
      : role === "pharmacist"
      ? "Pharmacist"
      : "Patient";

  return (
    <AuthCardShell heroImage="/assets/auth/auth-phone-hero.png">
      <div className="w-full flex flex-col items-start min-w-0" data-node-id="116:907">
        {/* Role Pill Indicator */}
        <div className="flex items-center justify-between w-full mb-3">
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3] border border-blue-200 dark:border-[#078bde]/30">
            {roleLabel} Registration
          </span>
          <Link href="/auth/role" className="text-xs text-[#078BDE] dark:text-[#7cc1f3] hover:underline font-medium">
            Change Account Type
          </Link>
        </div>

        {/* Heading Block matching Figma node 116:908 */}
        <div className="pb-8 w-full">
          <h1 className="text-[28px] sm:text-[30px] font-bold leading-tight font-heading">
            <span className="text-[#02307D] dark:text-[#fbfeff]">Welcome to </span>
            <span className="text-[#078BDE] dark:text-[#34d8e1]">Pulse ID</span>
          </h1>
          <p className="mt-2 text-[15px] sm:text-[16px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-normal">
            Enter your mobile number to begin {role} registration.
          </p>
        </div>

        {/* Form matching Figma node 116:915 */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full">
          {/* Phone Field Block */}
          <div className="flex flex-col gap-2 w-full">
            <label
              htmlFor="register-phone"
              className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block"
            >
              Phone Number
            </label>

            <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[56px] relative flex items-center overflow-hidden focus-within:border-[#078BDE] dark:focus-within:border-[#34d8e1] transition-colors w-full">
              {/* Left Phone Icon */}
              <div className="pl-4 pr-3 flex items-center justify-center shrink-0">
                <div className="w-6 h-6 relative">
                  <Image
                    src="/assets/auth/icon-phone.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="w-full h-full object-contain dark:invert"
                  />
                </div>
              </div>

              {/* Number Input */}
              <input
                id="register-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="01000000100000"
                className="flex-1 bg-transparent border-none outline-none text-[16px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8B8B8B] font-normal min-w-0"
              />

              {/* Right Flag & +20 Prefix Block */}
              <div className="border-l border-[#D0DEFF] dark:border-[#292b2f] h-full px-3.5 flex items-center justify-center gap-1.5 shrink-0 bg-transparent">
                <div className="w-6 h-6 relative shrink-0">
                  <Image
                    src="/assets/auth/flag-egypt.svg"
                    alt="Egypt flag"
                    width={24}
                    height={24}
                    unoptimized
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-[12px] font-medium text-[#040A17] dark:text-[#fbfeff] font-sans">
                  +20
                </span>
              </div>
            </div>

            {error && (
              <p className="text-xs text-rose-500 dark:text-rose-400 font-medium">{error}</p>
            )}
          </div>

          {/* Security Notice Card matching Figma node 116:938 */}
          <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[16px] p-4 flex items-start gap-3.5 w-full">
            <div className="w-[30px] h-[30px] rounded-[8px] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] flex items-center justify-center shrink-0 shadow-sm mt-0.5">
              <div className="w-5 h-5 relative">
                <Image
                  src="/assets/auth/icon-lock.svg"
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                  className="w-full h-full object-contain dark:invert"
                />
              </div>
            </div>
            <p className="text-[13px] sm:text-[14px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-snug">
              We’ll send you a one-time verification code (OTP) to verify your
              identity and secure your account.
            </p>
          </div>

          {/* Next Button matching Figma node 116:945 */}
          <button
            type="submit"
            disabled={isLoading}
            className="h-[56px] rounded-[12px] bg-[#078BDE] hover:bg-[#0070B8] active:scale-[0.99] text-white font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all w-full shadow-sm disabled:opacity-70"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
            ) : (
              <>
                <span>Next</span>
                <div className="w-[18px] h-[18px] relative rotate-90">
                  <Image
                    src="/assets/auth/icon-arrow-next.svg"
                    alt=""
                    width={18}
                    height={18}
                    unoptimized
                    className="w-full h-full object-contain"
                  />
                </div>
              </>
            )}
          </button>
        </form>

        {/* Bottom Link matching Figma node 116:949 */}
        <div className="pt-8 w-full">
          <p className="text-[14px] text-[#41474F] dark:text-[#bacfd7] text-center">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-bold text-[#078BDE] dark:text-[#7cc1f3] hover:text-[#0060A8] dark:hover:text-[#34d8e1] transition-colors ml-1"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </AuthCardShell>
  );
}

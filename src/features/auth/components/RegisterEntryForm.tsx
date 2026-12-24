"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCardShell } from "./AuthCardShell";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterEntryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict } = useLanguage();
  const { isDemo } = useAuth();
  const t = dict.auth;
  const role = searchParams.get("role") || "patient";
  const targetParam = searchParams.get("target");
  const isDemoTarget = targetParam === "demo" || isDemo;

  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError(t.registerEntry.requiredEmail);
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError(t.registerEntry.invalidEmail);
      return;
    }

    if (isDemoTarget && DemoService.isEmailRegistered(cleanEmail)) {
      setError(t.registerEntry.registeredEmail);
      return;
    }

    setIsLoading(true);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("pulseid_register_email", cleanEmail);
        localStorage.setItem("pulseid_register_role", role);
      } catch {}
    }

    const nextParams = new URLSearchParams();
    nextParams.set("email", cleanEmail);
    nextParams.set("role", role);
    if (targetParam === "demo") {
      nextParams.set("target", "demo");
    }

    router.push(`/auth/register/info?${nextParams.toString()}`);
  };

  const roleLabel =
    t.registerEntry.roleTitle[
      role === "doctor" || role === "pharmacist" ? role : "patient"
    ];

  return (
    <AuthCardShell heroImage="/assets/figma/updates/auth-email-hero.png">
      <div className="w-full flex flex-col items-start min-w-0" data-node-id="116:907">
        {/* Role Pill Indicator */}
        <div className="flex items-center justify-between w-full mb-3">
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3] border border-blue-200 dark:border-[#078bde]/30">
            {roleLabel}
          </span>
          <Link href="/auth/role" className="text-xs text-[#078BDE] dark:text-[#7cc1f3] hover:underline font-medium">
            {t.info.changeRole}
          </Link>
        </div>

        {/* Heading Block matching Figma node 116:908 */}
        <div className="pb-10 w-full">
          <h1 className="text-[28px] sm:text-[30px] font-bold leading-normal font-heading">
            <span className="text-[#02307D] dark:text-[#fbfeff]">{t.registerEntry.welcomePrefix} </span>
            <span className="text-[#078BDE] dark:text-[#34d8e1]">Pulse ID</span>
          </h1>
          <p className="mt-2 text-[15px] sm:text-[16px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-normal">
            {t.registerEntry.subtitle}
          </p>
        </div>

        {/* Form matching Figma node 116:915 */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full" noValidate>
          {/* Email Address Field Block matching Figma node 983:6538 */}
          <div className="flex flex-col gap-2 w-full">
            <label
              htmlFor="register-email"
              className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] block"
            >
              {t.registerEntry.emailLabel}
            </label>

            <div
              className={`bg-[#c0cae31a] dark:bg-[#2b2b2b] border-[0.5px] ${
                error
                  ? "border-rose-500 dark:border-rose-400"
                  : "border-[#dde7ff] dark:border-[#292b2f]"
              } rounded-[8px] h-[56px] relative flex items-center px-[15.5px] gap-3 overflow-hidden focus-within:border-[#078BDE] dark:focus-within:border-[#34d8e1] transition-colors w-full`}
              data-node-id="983:6538"
            >
              <input
                id="register-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                aria-invalid={Boolean(error)}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.registerEntry.emailPlaceholder}
                className="flex-1 bg-transparent border-none outline-none text-[16px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8B8B8B] font-normal min-w-0 text-start"
              />

              <div className="size-[24px] relative shrink-0 flex items-center justify-center">
                <Image
                  src="/assets/figma/updates/icon-email-outline.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="size-[24px] object-contain"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs text-rose-500 dark:text-rose-400 font-medium">{error}</p>
            )}
          </div>

          {/* Informational Security Notice Card matching Figma node 116:938 */}
          <div
            className="bg-[#c0cae31a] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-[17px] flex items-start gap-[14px] w-full"
            data-node-id="116:938"
          >
            <div className="size-[30px] rounded-[8px] bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] flex items-center justify-center shrink-0">
              <div className="size-[24px] relative flex items-center justify-center">
                <Image
                  src="/assets/auth/icon-lock.svg"
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                  className="size-[20px] object-contain dark:invert"
                />
              </div>
            </div>
            <p className="text-[14px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-normal">
              {t.registerEntry.emailNotice}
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
                <span>{t.registerEntry.submit}</span>
                <div className="w-[18px] h-[18px] relative rotate-90 rtl:-rotate-90">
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
        <div className="pt-10 w-full">
          <p className="text-[14px] text-[#41474F] dark:text-[#bacfd7] text-center">
            {t.registerEntry.alreadyHaveAccount}{" "}
            <Link
              href={`/auth/login?role=${role}${targetParam === "demo" ? "&target=demo" : ""}`}
              className="font-bold text-[#078BDE] dark:text-[#7cc1f3] hover:text-[#0060A8] dark:hover:text-[#34d8e1] transition-colors ms-1"
            >
              {t.registerEntry.signIn}
            </Link>
          </p>
        </div>
      </div>
    </AuthCardShell>
  );
}

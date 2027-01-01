"use client";

import React, { useState, useRef, useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCardShell } from "./AuthCardShell";
import { AuthService } from "@/lib/api/auth-service";
import { DemoService } from "@/lib/demo/demo-service";
import {
  TokenStorage,
  RefreshTokenStorage,
  AUTH_ROLE_KEY,
  AUTH_USER_ID_KEY,
  AUTH_USER_NAME_KEY,
  setStoredAppMode,
  purgeAllDemoSessionData,
  purgeUserSpecificCaches,
} from "@/lib/api/client";
import { useAuth, UserRole, getDashboardPathForRole } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { presentAuthError } from "../utils/present-auth-error";

const OTP_LENGTH = 5;
const INITIAL_COUNTDOWN = 50;
const AUTH_USER_NAME_AR_KEY = "pulseid_auth_user_name_ar";
const emptySubscribe = () => () => {};

export function OtpVerification() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, language } = useLanguage();
  const { isDemo, isAuthenticated } = useAuth();
  const t = dict.auth.verify;

  const emailQuery = searchParams.get("email") || "";
  const phoneParam = searchParams.get("phone") || "";
  const userIdParam = searchParams.get("userId") || "";
  const roleParam = searchParams.get("role") || "patient";
  const role: UserRole =
    roleParam === "doctor" || roleParam === "pharmacist" ? roleParam : "patient";
  const mode = searchParams.get("mode") || "register";
  const isDemoFlow =
    searchParams.get("demo") === "1" || searchParams.get("target") === "demo";

  const storedEmail = useSyncExternalStore(
    emptySubscribe,
    () => localStorage.getItem("pulseid_register_email") || "",
    () => ""
  );
  const email = emailQuery || storedEmail;
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [countdown, setCountdown] = useState(INITIAL_COUNTDOWN);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // 50s Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Autofocus first box
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Registration no longer requires post-register OTP: redirect manual mode=register visits to Login.
  useEffect(() => {
    if (mode !== "register") return;
    const loginQs = new URLSearchParams({
      registered: "true",
      role,
    });
    if (email) loginQs.set("email", email);
    router.replace(`/auth/login?${loginQs.toString()}`);
  }, [mode, role, email, router]);

  // Prevent already-authenticated live sessions from getting stranded on /auth/verify
  // (e.g. if a dev reload or browser back happens right after OTP verification sets the token).
  useEffect(() => {
    if (isDemo || isDemoFlow || isVerifying || typeof window === "undefined") return;
    const token = TokenStorage.get();
    if (!token) return;
    try {
      const storedRole = sessionStorage.getItem(AUTH_ROLE_KEY);
      if (storedRole === "patient" || storedRole === "doctor" || storedRole === "pharmacist") {
        window.location.replace(getDashboardPathForRole(storedRole));
      }
    } catch {
      // Ignore storage access errors
    }
  }, [isDemo, isDemoFlow, isAuthenticated, isVerifying]);

  const displayRecipient = email || (phoneParam ? `+20 ${phoneParam}` : "");
  const editHref = `/auth/register?role=${role}${
    email ? `&email=${encodeURIComponent(email)}` : ""
  }${isDemoFlow ? "&target=demo" : ""}`;

  const handleChange = (index: number, value: string) => {
    if (error) setError(null);
    if (statusMessage) setStatusMessage(null);
    const char = value.slice(-1);
    if (char && !/^\d$/.test(char)) return;

    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);

    if (char && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        const newDigits = [...digits];
        newDigits[index - 1] = "";
        setDigits(newDigits);
        inputRefs.current[index - 1]?.focus();
      } else {
        const newDigits = [...digits];
        newDigits[index] = "";
        setDigits(newDigits);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;

    if (error) setError(null);
    const newDigits = [...digits];
    for (let i = 0; i < pasted.length; i++) {
      newDigits[i] = pasted[i];
    }
    setDigits(newDigits);

    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleResend = async () => {
    if (countdown > 0 || isResending) return;
    setError(null);
    setStatusMessage(null);

    if (isDemoFlow) {
      setDigits(Array(OTP_LENGTH).fill(""));
      setCountdown(INITIAL_COUNTDOWN);
      setStatusMessage({ type: "success", text: t.resendSuccess });
      inputRefs.current[0]?.focus();
      return;
    }

    if (!userIdParam.trim()) {
      setError(t.missingSessionError);
      return;
    }

    setIsResending(true);
    const res = await AuthService.resendOtp(userIdParam);
    setIsResending(false);

    if (res.success) {
      setDigits(Array(OTP_LENGTH).fill(""));
      setCountdown(INITIAL_COUNTDOWN);
      setStatusMessage({ type: "success", text: t.resendSuccess });
      inputRefs.current[0]?.focus();
    } else {
      setStatusMessage({
        type: "error",
        text: res.error
          ? presentAuthError(res.error, language, dict.auth.errorHandling)
          : t.resendFailed,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const code = digits.join("");
    if (code.length < OTP_LENGTH) {
      setError(t.errorRequired);
      return;
    }

    if (!/^\d{5}$/.test(code.trim())) {
      setError(t.errorInvalid);
      return;
    }

    if (isDemoFlow) {
      if (!DemoService.verifySimulatedOtp(code)) {
        setError(t.errorInvalid);
        return;
      }

      setStatusMessage({ type: "success", text: t.verifiedSuccess });
      if (isAuthenticated && isDemo) {
        router.push(getDashboardPathForRole(role));
      } else {
        const nextQs = new URLSearchParams({
          registered: "true",
          verified: "true",
          target: "demo",
          role,
        });
        if (email) nextQs.set("email", email);
        router.push(`/auth/login?${nextQs.toString()}`);
      }
      return;
    }

    // Live Mode: real backend verification via POST /api/v1/Users/SignIn
    if (!userIdParam.trim()) {
      setError(t.missingSessionError);
      return;
    }

    setIsVerifying(true);
    try {
      const res = await AuthService.verifyOtp({
        userId: userIdParam.trim(),
        otp: code.trim(),
      });

      if (!res.success) {
        setIsVerifying(false);
        setError(
          res.error
            ? presentAuthError(res.error, language, dict.auth.errorHandling)
            : t.errorInvalid
        );
        return;
      }

      setStatusMessage({ type: "success", text: t.verifiedSuccess });

      if (res.token) {
        const confirmedRole = res.role || role;
        const confirmedUserId = res.userId || userIdParam.trim();
        const resolvedName =
          res.user?.nameEn || res.user?.nameAr || res.user?.userName || null;
        const resolvedNameAr = res.user?.nameAr || null;

        TokenStorage.set(res.token);
        RefreshTokenStorage.set(res.refreshToken ?? null);
        setStoredAppMode("backend");
        purgeAllDemoSessionData();
        purgeUserSpecificCaches();

        try {
          sessionStorage.setItem(AUTH_ROLE_KEY, confirmedRole);
          if (confirmedUserId) sessionStorage.setItem(AUTH_USER_ID_KEY, confirmedUserId);
          if (resolvedName) sessionStorage.setItem(AUTH_USER_NAME_KEY, resolvedName);
          if (resolvedNameAr) {
            sessionStorage.setItem(AUTH_USER_NAME_AR_KEY, resolvedNameAr);
          } else {
            sessionStorage.removeItem(AUTH_USER_NAME_AR_KEY);
          }
          localStorage.removeItem(AUTH_ROLE_KEY);
          localStorage.removeItem(AUTH_USER_ID_KEY);
          localStorage.removeItem(AUTH_USER_NAME_KEY);
          localStorage.removeItem(AUTH_USER_NAME_AR_KEY);
        } catch {}

        if (typeof window !== "undefined") {
          window.location.assign(getDashboardPathForRole(confirmedRole));
        } else {
          router.push(getDashboardPathForRole(confirmedRole));
        }
        return;
      }

      setIsVerifying(false);
      const loginQs = new URLSearchParams({
        registered: mode === "login" ? "false" : "true",
        verified: "true",
        role: res.role || role,
      });
      if (email) loginQs.set("email", email);
      router.push(`/auth/login?${loginQs.toString()}`);
    } catch (err) {
      setIsVerifying(false);
      setError(presentAuthError(err, language, dict.auth.errorHandling));
    }
  };

  return (
    <AuthCardShell heroImage="/assets/figma/updates/auth-otp-hero.png">
      <div className="w-full flex flex-col items-start min-w-0" data-node-id="116:1131">
        {/* Heading Block matching Figma node 116:1133 */}
        <div className="pb-8 w-full">
          <h1 className="text-[28px] sm:text-[30px] font-bold leading-normal text-[#02307D] dark:text-[#fbfeff] font-heading">
            {t.title}
          </h1>
          <div className="mt-2 text-[15px] sm:text-[16px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-normal">
            <p>{t.prompt}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-2">
              {displayRecipient && (
                <span dir="ltr" className="font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {displayRecipient}
                </span>
              )}
              <Link
                href={editHref}
                className="font-bold text-[#078BDE] dark:text-[#7cc1f3] hover:text-[#0060A8] transition-colors"
              >
                {t.edit}
              </Link>
            </p>
          </div>
        </div>

        {/* Email verification or missing session notice */}
        {!isDemoFlow && !userIdParam.trim() ? (
          <div className="w-full mb-6 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs flex flex-col gap-2">
            <p className="font-medium leading-relaxed">{t.missingSessionError}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/auth/register?role=${role}${email ? `&email=${encodeURIComponent(email)}` : ""}`}
                className="font-bold text-[#078BDE] dark:text-[#7cc1f3] hover:underline"
              >
                {dict.auth.login.createAccount}
              </Link>
              <Link
                href={`/auth/login?role=${role}${email ? `&email=${encodeURIComponent(email)}` : ""}`}
                className="font-bold text-[#02307D] dark:text-[#fbfeff] hover:underline"
              >
                {dict.auth.registerEntry.signIn}
              </Link>
            </div>
          </div>
        ) : (
          <div className="w-full mb-6 p-3 rounded-lg bg-[#F0F7FF] dark:bg-[#078bde]/15 border border-[#D0DEFF] dark:border-[#078bde]/30 text-[#02307D] dark:text-[#bacfd7] text-xs flex items-start gap-2">
            <span className="font-bold text-[#078BDE] dark:text-[#34d8e1] mt-0.5">ℹ</span>
            <span>
              {isDemoFlow ? (
                <>
                  <strong className="dark:text-[#fbfeff]">{t.demoTitle}</strong>{" "}
                  {t.demoMessage.split("12345")[0]}
                  <strong className="font-mono dark:text-[#fbfeff]">12345</strong>
                  {t.demoMessage.split("12345").slice(1).join("12345")}
                </>
              ) : (
                <>
                  <strong className="dark:text-[#fbfeff]">{t.emailTitle}</strong>{" "}
                  {t.emailMessage}
                </>
              )}
            </span>
          </div>
        )}

        {/* OTP Input Form matching Figma node 116:1139 */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-8 w-full">
          {/* 4-Digit Boxes matching Figma node 116:1140 */}
          <div dir="ltr" className="flex items-center justify-between gap-3 sm:gap-[17px] w-full">
            {digits.map((digit, index) => {
              const isFilled = digit !== "";
              const isFocused = focusedIndex === index;
              return (
                <div
                  key={index}
                  className={`w-[68px] sm:w-[92px] h-[80px] sm:h-[100px] rounded-[10px] bg-[#f0f2f6] dark:bg-[#2b2b2b] flex items-center justify-center transition-all ${
                    isFilled || isFocused
                      ? "border border-[#078BDE] dark:border-[#34d8e1]"
                      : "border border-transparent dark:border-[#292b2f] hover:border-slate-300 dark:hover:border-[#078bde]/50"
                  }`}
                >
                  <input
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    aria-label={t.inputLabel.replace("{digit}", String(index + 1))}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    placeholder="0"
                    value={digit}
                    onFocus={() => setFocusedIndex(index)}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-full h-full bg-transparent text-center font-normal text-[28px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#bacfd7] dark:placeholder:text-[#8b8b8b] outline-none caret-[#078BDE] dark:caret-[#34d8e1]"
                  />
                </div>
              );
            })}
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-500 dark:text-rose-400 font-medium text-center -mt-4">
              {error}
            </p>
          )}

          {statusMessage && (
            <p
              role="status"
              className={`text-xs font-medium text-center -mt-4 ${
                statusMessage.type === "success"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-500 dark:text-rose-400"
              }`}
            >
              {statusMessage.text}
            </p>
          )}

          {/* Resend Code Info matching Figma node 116:1149 */}
          <div className="flex flex-col items-center gap-[16px] w-full">
            <p className="text-[14px] text-[#01091E] dark:text-[#fbfeff] font-normal">
              {t.resendPrompt}
            </p>

            <div className="flex items-center gap-[12px]">
              <div className="size-[18px] relative shrink-0">
                <Image
                  src="/assets/auth/icon-reset.svg"
                  alt=""
                  width={18}
                  height={18}
                  unoptimized
                  className="w-full h-full object-contain dark:brightness-125"
                />
              </div>

              <button
                type="button"
                onClick={handleResend}
                disabled={countdown > 0 || isResending}
                className="text-[14px] font-normal text-[#078BDE] dark:text-[#7cc1f3] hover:text-[#0060A8] dark:hover:text-[#34d8e1] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isResending ? t.resending : t.resend}
              </button>

              <span className="text-[14px] text-[#01091E] dark:text-[#fbfeff] font-normal">
                ( {t.seconds.replace("{seconds}", String(countdown))} )
              </span>
            </div>
          </div>

          {/* Next Button matching Figma node 116:1157 */}
          <button
            type="submit"
            disabled={isVerifying}
            className="h-[56px] rounded-[12px] bg-[#078BDE] hover:bg-[#0070B8] active:scale-[0.99] text-white font-medium text-[14px] flex items-center justify-center gap-[8px] cursor-pointer transition-all w-full shadow-sm disabled:opacity-70"
          >
            {isVerifying ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                <span>{t.verifying}</span>
              </>
            ) : (
              <>
                <span>{t.next}</span>
                <div className="size-[18px] relative rotate-90 rtl:-rotate-90">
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
      </div>
    </AuthCardShell>
  );
}

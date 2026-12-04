"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCardShell } from "./AuthCardShell";
import { useLanguage } from "@/lib/i18n/language-context";

const OTP_LENGTH = 4;
const INITIAL_COUNTDOWN = 50;

export function OtpVerification() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict } = useLanguage();
  const t = dict.auth.verify;

  const phoneParam = searchParams.get("phone") || "";
  const role = searchParams.get("role") || "patient";
  const mode = searchParams.get("mode") || "register";
  const isDemoFlow = searchParams.get("target") === "demo";

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [countdown, setCountdown] = useState(INITIAL_COUNTDOWN);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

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

  const handleChange = (index: number, value: string) => {
    if (error) setError(null);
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
        inputRefs.current[index - 1]?.focus();
      } else {
        const newDigits = [...digits];
        newDigits[index] = "";
        setDigits(newDigits);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;

    const newDigits = [...digits];
    for (let i = 0; i < pasted.length; i++) {
      newDigits[i] = pasted[i];
    }
    setDigits(newDigits);

    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleResend = () => {
    if (countdown > 0) return;
    setDigits(Array(OTP_LENGTH).fill(""));
    setCountdown(INITIAL_COUNTDOWN);
    setError(null);
    inputRefs.current[0]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < OTP_LENGTH) {
      setError(t.errorRequired);
      return;
    }

    if (!/^\d{4}$/.test(code.trim())) {
      setError(t.errorInvalid);
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);

      if (mode === "login") {
        router.push(`/auth/login?phone=${encodeURIComponent(phoneParam)}&role=${role}`);
      } else {
        router.push(
          `/auth/register/info?phone=${encodeURIComponent(phoneParam)}&role=${role}`
        );
      }
    }, 300);
  };

  return (
    <AuthCardShell heroImage="/assets/auth/auth-otp-hero.png">
      <div className="w-full flex flex-col items-start min-w-0" data-node-id="116:1131">
        {/* Heading Block matching Figma node 116:1133 */}
        <div className="pb-8 w-full">
          <h1 className="text-[28px] sm:text-[30px] font-bold leading-tight text-[#02307D] dark:text-[#fbfeff] font-heading">
            {t.title}
          </h1>
          <div className="mt-2 text-[15px] sm:text-[16px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-normal">
            <p>{t.prompt}</p>
            <p className="mt-0.5">
              <span className="font-semibold text-[#01091E] dark:text-[#fbfeff]">+20 {phoneParam}</span>
              <span className="mx-2 text-slate-300 dark:text-[#4b5563]">|</span>
              <Link
                href={`/auth/register?role=${role}&phone=${encodeURIComponent(phoneParam)}`}
                className="font-bold text-[#078BDE] hover:text-[#0060A8] transition-colors"
              >
                {t.edit}
              </Link>
            </p>
          </div>
        </div>

        {/* SMS gateway verification notice */}
        <div className="w-full mb-6 p-3 rounded-lg bg-[#F0F7FF] dark:bg-[#078bde]/15 border border-[#D0DEFF] dark:border-[#078bde]/30 text-[#02307D] dark:text-[#bacfd7] text-xs flex items-start gap-2">
          <span className="font-bold text-[#078BDE] dark:text-[#34d8e1] mt-0.5">ℹ</span>
          <span>
            {isDemoFlow ? (
              <>
                <strong className="dark:text-[#fbfeff]">{t.demoTitle}</strong> {t.demoMessage.split("1234")[0]}<strong className="font-mono dark:text-[#fbfeff]">1234</strong>{t.demoMessage.split("1234").slice(1).join("1234")}
              </>
            ) : (
              <>
                <strong className="dark:text-[#fbfeff]">{t.phoneTitle}</strong> {t.phoneMessage}
              </>
            )}
          </span>
        </div>

        {/* OTP Input Form matching Figma node 116:1139 */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-8 w-full">
          {/* 4-Digit Boxes */}
          <div className="flex items-center justify-between gap-3 sm:gap-4 w-full">
            {digits.map((digit, index) => {
              const isFilled = digit !== "";
              return (
                <div
                  key={index}
                  className={`w-[72px] sm:w-[92px] h-[80px] sm:h-[100px] rounded-[10px] bg-[#F0F2F6] dark:bg-[#2b2b2b] flex items-center justify-center transition-all ${
                    isFilled
                      ? "border border-[#078BDE] dark:border-[#34d8e1] bg-white dark:bg-[#2b2b2b] shadow-sm"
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
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-full h-full bg-transparent text-center font-bold text-[28px] sm:text-[32px] text-[#01091E] dark:text-[#fbfeff] outline-none caret-[#078BDE] dark:caret-[#34d8e1]"
                  />
                </div>
              );
            })}
          </div>

          {error && (
            <p className="text-xs text-rose-500 dark:text-rose-400 font-medium text-center -mt-4">
              {error}
            </p>
          )}

          {/* Resend Code Info matching Figma node 116:1149 */}
          <div className="flex flex-col items-center gap-3 w-full">
            <p className="text-[14px] text-[#01091E] dark:text-[#fbfeff] font-normal">
              {t.resendPrompt}
            </p>

            <div className="flex items-center gap-3">
              <div className="w-[18px] h-[18px] relative shrink-0">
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
                disabled={countdown > 0}
                className="text-[14px] font-medium text-[#078BDE] dark:text-[#7cc1f3] hover:text-[#0060A8] dark:hover:text-[#34d8e1] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {t.resend}
              </button>

              <span className="text-[14px] text-[#01091E] dark:text-[#fbfeff] font-medium">
                ( {t.seconds.replace("{seconds}", String(countdown))} )
              </span>
            </div>
          </div>

          {/* Next Button matching Figma node 116:1157 */}
          <button
            type="submit"
            disabled={isVerifying}
            className="h-[56px] rounded-[12px] bg-[#078BDE] hover:bg-[#0070B8] active:scale-[0.99] text-white font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all w-full shadow-sm disabled:opacity-70"
          >
            {isVerifying ? (
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
            ) : (
              <>
                <span>{t.next}</span>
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
      </div>
    </AuthCardShell>
  );
}

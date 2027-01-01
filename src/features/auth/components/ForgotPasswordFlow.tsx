"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Lock,
  Pill,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  User,
} from "lucide-react";
import { AuthCardShell } from "./AuthCardShell";
import { AuthService, mapRoleToTypeId, type RoleType } from "@/lib/api/auth-service";
import { useLanguage } from "@/lib/i18n/language-context";

type RecoveryStep = "email" | "otp" | "new-password" | "success";

function normalizeRoleParam(raw?: string | null): RoleType {
  if (raw === "doctor" || raw === "pharmacist" || raw === "patient") {
    return raw;
  }
  return "patient";
}

export function ForgotPasswordFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, language } = useLanguage();
  const auth = dict.auth;
  const fp = auth.forgotPassword;
  const isAr = language === "ar";

  const initialRole = normalizeRoleParam(searchParams.get("role"));
  const [selectedRole, setSelectedRole] = useState<RoleType>(initialRole);
  const [step, setStep] = useState<RecoveryStep>("email");

  const [email, setEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [resendCooldown, setResendCooldown] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const trimmedEmail = email.trim();
  const otpCode = otpDigits.join("");

  const handleRequestCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setInfoNotice(null);

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(fp.invalidEmail);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await AuthService.forgotPassword({
        loginType: 2,
        userName: trimmedEmail,
        typeId: mapRoleToTypeId(selectedRole),
      });

      if (!res.success) {
        setError(res.error || fp.requestFailed);
        return;
      }

      setInfoNotice(fp.codeSentNeutral);
      setResendCooldown(60);
      setOtpDigits(["", "", "", "", "", ""]);
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : fp.requestFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isSubmitting) return;
    await handleRequestCode();
  };

  const handleOtpChange = (index: number, rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, "");
    if (!digitsOnly) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      setError(null);
      return;
    }

    if (digitsOnly.length > 1) {
      const pasted = digitsOnly.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      for (let i = 0; i < pasted.length; i++) {
        next[i] = pasted[i];
      }
      setOtpDigits(next);
      setError(null);
      const focusIdx = Math.min(5, pasted.length - 1);
      otpInputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = digitsOnly;
    setOtpDigits(next);
    setError(null);
    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtpStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (otpCode.length !== 6) {
      setError(fp.incompleteCode);
      return;
    }
    setStep("new-password");
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError(fp.weakPassword);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(fp.passwordMismatch);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await AuthService.resetPassword({
        loginType: 2,
        userName: trimmedEmail,
        typeId: mapRoleToTypeId(selectedRole),
        code: otpCode,
        newPassword,
      });

      if (!res.success) {
        setError(res.error || fp.resetFailed);
        return;
      }

      setStep("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : fp.resetFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCardShell>
      <div className="w-full max-w-[421px] mx-auto flex flex-col justify-center py-6">
        {/* Step 1: Email entry (Figma 1318:6753) */}
        {step === "email" && (
          <form onSubmit={handleRequestCode} className="flex flex-col gap-6 w-full" data-node-id="1318:6753">
            <div className="flex flex-col gap-2 text-start">
              <h1 className="font-heading font-bold text-[20px] sm:text-[22px] text-[#01091E] dark:text-[#fbfeff] leading-snug">
                {fp.emailTitlePrefix}{" "}
                <span className="text-[#078BDE]">{fp.emailTitleHighlight}</span>{" "}
                {fp.emailTitleSuffix}
              </h1>
              <p className="text-[14px] sm:text-[15px] text-[#41474F] dark:text-[#bacfd7] leading-normal">
                {fp.emailSubtitle}
              </p>
            </div>

            {/* Role Selector so backend TypeId is exact if email spans roles */}
            <div className="w-full">
              <span className="text-[11px] font-bold text-slate-600 dark:text-[#bacfd7] uppercase tracking-wider block mb-1.5">
                {auth.login.accountRole}
              </span>
              <div className="grid grid-cols-3 gap-1.5 bg-slate-50 dark:bg-[#2b2b2b] p-1 rounded-xl border border-slate-200 dark:border-[#292b2f] w-full">
                {(
                  [
                    { key: "patient", icon: User },
                    { key: "doctor", icon: Stethoscope },
                    { key: "pharmacist", icon: Pill },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedRole === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedRole(opt.key);
                        setError(null);
                      }}
                      className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? "bg-[#02307D] dark:bg-[#078BDE] text-white shadow-xs"
                          : "text-slate-600 dark:text-[#bacfd7] hover:bg-white dark:hover:bg-[#3f4042]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{auth.roles[opt.key]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full">
              <label
                htmlFor="fp-email"
                className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]"
              >
                {auth.login.emailLabel}
              </label>
              <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[56px] flex items-center px-4 focus-within:border-[#078BDE] transition-colors w-full">
                <input
                  id="fp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={auth.login.emailPlaceholder}
                  className="flex-1 bg-transparent border-none outline-none text-[15px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8B8B8B] min-w-0 pr-2"
                />
                <Image
                  src="/assets/auth/icon-email.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="w-6 h-6 shrink-0 opacity-70"
                />
              </div>
            </div>

            <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[16px] p-4 flex items-start gap-3.5">
              <div className="bg-[#FBFEFF] dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] size-[30px] flex items-center justify-center shrink-0">
                <Lock className="size-4 text-[#078BDE]" />
              </div>
              <p className="text-[13px] sm:text-[14px] text-[#41474F] dark:text-[#bacfd7] leading-snug">
                {fp.emailSecurityNotice}
              </p>
            </div>

            {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="h-[56px] rounded-[12px] bg-[#078BDE] hover:bg-[#0070B8] text-white font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all w-full shadow-sm disabled:opacity-70"
            >
              {isSubmitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>{fp.next}</span>
                  <Image
                    src="/assets/auth/icon-arrow-next.svg"
                    alt=""
                    width={18}
                    height={18}
                    unoptimized
                    className={`w-[18px] h-[18px] ${isAr ? "-rotate-90" : "rotate-90"}`}
                  />
                </>
              )}
            </button>

            <div className="text-center">
              <Link
                href={`/auth/login?role=${selectedRole}`}
                className="text-[13px] font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:underline"
              >
                {fp.backToLogin}
              </Link>
            </div>
          </form>
        )}

        {/* Step 2: 6-digit OTP verification (Figma 1318:6719) */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOtpStep} className="flex flex-col gap-6 w-full" data-node-id="1318:6719">
            <div className="flex flex-col gap-2 text-start">
              <h1 className="font-heading font-bold text-[28px] sm:text-[30px] text-[#02307D] dark:text-[#7cc1f3] leading-tight">
                {fp.verifyTitle}
              </h1>
              <p className="text-[14px] sm:text-[15px] text-[#41474F] dark:text-[#bacfd7] leading-normal">
                {fp.verifySubtitle}{" "}
                <span className="font-semibold text-[#01091E] dark:text-[#fbfeff]" dir="ltr">
                  {trimmedEmail}
                </span>{" "}
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setError(null);
                  }}
                  className="font-bold text-[#078BDE] hover:underline cursor-pointer ms-1"
                >
                  {fp.editEmail}
                </button>
              </p>
            </div>

            {infoNotice && (
              <div className="p-3 rounded-xl bg-sky-50 dark:bg-[#078bde]/15 border border-sky-200 dark:border-[#078bde]/30 text-xs text-[#02307D] dark:text-[#7cc1f3] font-medium">
                {infoNotice}
              </div>
            )}

            <div className="grid grid-cols-6 gap-2 sm:gap-2.5 w-full" dir="ltr">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpInputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  aria-label={`${fp.otpDigitLabel} ${idx + 1}`}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className={`h-[64px] sm:h-[76px] w-full rounded-[10px] bg-[#F0F2F6] dark:bg-[#2b2b2b] text-center text-[22px] sm:text-[26px] font-semibold text-[#01091E] dark:text-[#fbfeff] outline-none transition-colors ${
                    digit || idx === 0
                      ? "border border-[#078BDE]"
                      : "border border-transparent focus:border-[#078BDE]"
                  }`}
                  placeholder="0"
                />
              ))}
            </div>

            <div className="flex flex-col items-center gap-2 text-center">
              <p className="text-[13px] text-[#01091E] dark:text-[#fbfeff]">
                {fp.didNotReceive}
              </p>
              <div className="flex items-center gap-2 text-[13px]">
                <button
                  type="button"
                  disabled={resendCooldown > 0 || isSubmitting}
                  onClick={handleResend}
                  className="inline-flex items-center gap-1.5 text-[#078BDE] font-medium hover:underline disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <RotateCcw className="size-3.5" />
                  <span>{fp.resendCode}</span>
                </button>
                {resendCooldown > 0 && (
                  <span className="text-[#01091E] dark:text-[#bacfd7]" dir="ltr">
                    ( {resendCooldown}s )
                  </span>
                )}
              </div>
            </div>

            {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

            <button
              type="submit"
              className="h-[56px] rounded-[12px] bg-[#078BDE] hover:bg-[#0070B8] text-white font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all w-full shadow-sm"
            >
              <span>{fp.next}</span>
              <Image
                src="/assets/auth/icon-arrow-next.svg"
                alt=""
                width={18}
                height={18}
                unoptimized
                className={`w-[18px] h-[18px] ${isAr ? "-rotate-90" : "rotate-90"}`}
              />
            </button>
          </form>
        )}

        {/* Step 3: New Password (Figma 1318:6785) */}
        {step === "new-password" && (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-5 w-full" data-node-id="1318:6785">
            <div className="flex flex-col gap-2 text-start">
              <h1 className="font-heading font-bold text-[20px] sm:text-[22px] text-[#01091E] dark:text-[#fbfeff] leading-tight">
                {fp.newPasswordTitle}
              </h1>
              <p className="text-[14px] sm:text-[15px] text-[#41474F] dark:text-[#bacfd7] leading-normal">
                {fp.newPasswordSubtitle}
              </p>
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label
                htmlFor="fp-new-password"
                className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]"
              >
                {fp.passwordLabel}
              </label>
              <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[56px] flex items-center px-4 focus-within:border-[#078BDE] transition-colors w-full">
                <Image
                  src="/assets/auth/icon-lock.svg"
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                  className="w-5 h-5 shrink-0 opacity-70 me-3"
                />
                <input
                  id="fp-new-password"
                  type={showNewPassword ? "text" : "password"}
                  required
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  className="flex-1 bg-transparent border-none outline-none text-[15px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8B8B8B] min-w-0"
                />
                <button
                  type="button"
                  aria-label={showNewPassword ? auth.login.hidePassword : auth.login.showPassword}
                  onClick={() => setShowNewPassword((s) => !s)}
                  className="w-6 h-6 shrink-0 opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <Image
                    src="/assets/auth/icon-eye-closed.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="w-full h-full object-contain"
                  />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label
                htmlFor="fp-confirm-password"
                className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]"
              >
                {fp.confirmPasswordLabel}
              </label>
              <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[56px] flex items-center px-4 focus-within:border-[#078BDE] transition-colors w-full">
                <Image
                  src="/assets/auth/icon-lock.svg"
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                  className="w-5 h-5 shrink-0 opacity-70 me-3"
                />
                <input
                  id="fp-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  className="flex-1 bg-transparent border-none outline-none text-[15px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8B8B8B] min-w-0"
                />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? auth.login.hidePassword : auth.login.showPassword}
                  onClick={() => setShowConfirmPassword((s) => !s)}
                  className="w-6 h-6 shrink-0 opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <Image
                    src="/assets/auth/icon-eye-closed.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="w-full h-full object-contain"
                  />
                </button>
              </div>
            </div>

            <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[16px] p-4 flex items-start gap-3.5">
              <div className="bg-[#FBFEFF] dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] size-[30px] flex items-center justify-center shrink-0">
                <ShieldCheck className="size-4 text-[#078BDE]" />
              </div>
              <p className="text-[13px] sm:text-[14px] text-[#41474F] dark:text-[#bacfd7] leading-snug">
                {fp.newPasswordSecurityNotice}
              </p>
            </div>

            {error && (
              <div className="flex flex-col gap-1.5">
                <p className="text-xs text-rose-500 font-medium">{error}</p>
                <button
                  type="button"
                  onClick={() => {
                    setStep("otp");
                    setError(null);
                  }}
                  className="text-xs font-semibold text-[#078BDE] hover:underline self-start cursor-pointer"
                >
                  {fp.backToOtp}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="h-[56px] rounded-[12px] bg-[#078BDE] hover:bg-[#0070B8] text-white font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all w-full shadow-sm disabled:opacity-70"
            >
              {isSubmitting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>{fp.next}</span>
                  <Image
                    src="/assets/auth/icon-arrow-next.svg"
                    alt=""
                    width={18}
                    height={18}
                    unoptimized
                    className={`w-[18px] h-[18px] ${isAr ? "-rotate-90" : "rotate-90"}`}
                  />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 4: Success */}
        {step === "success" && (
          <div className="flex flex-col items-center text-center gap-5 py-6">
            <div className="size-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-8" />
            </div>
            <div className="flex flex-col gap-2">
              <h1 className="font-heading font-bold text-[22px] text-[#01091E] dark:text-[#fbfeff]">
                {fp.successTitle}
              </h1>
              <p className="text-[14px] text-[#41474F] dark:text-[#bacfd7]">
                {fp.successSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push(`/auth/login?role=${selectedRole}`)}
              className="h-[52px] px-8 rounded-[12px] bg-[#078BDE] hover:bg-[#0070B8] text-white font-semibold text-[14px] cursor-pointer transition-colors w-full"
            >
              {fp.backToLogin}
            </button>
          </div>
        )}
      </div>
    </AuthCardShell>
  );
}

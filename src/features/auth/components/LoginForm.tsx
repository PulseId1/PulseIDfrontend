"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCardShell } from "./AuthCardShell";
import { useAuth, UserRole, getDashboardPathForRole } from "@/lib/auth/auth-context";
import { AuthService } from "@/lib/api/auth-service";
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
import { User, Stethoscope, Sparkles, Pill } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { presentAuthError } from "../utils/present-auth-error";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, language } = useLanguage();
  const t = dict.auth.login;
  const auth = dict.auth;
  const initialRole = (searchParams.get("role") as UserRole) || "patient";
  const justRegistered = searchParams.get("registered") === "true";
  const isExpired = searchParams.get("expired") === "true";
  const { loginDemo, enterBackendMode } = useAuth();

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    initialRole === "doctor" || initialRole === "pharmacist" ? initialRole : "patient"
  );
  const emailParam = searchParams.get("email") || "";
  const [activeTab, setActiveTab] = useState<"phone" | "email">(
    emailParam || initialRole === "doctor" || initialRole === "pharmacist"
      ? "email"
      : "phone"
  );
  const [phone, setPhone] = useState(() => searchParams.get("phone") || "");
  const [email, setEmail] = useState(() => emailParam);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const identifier = activeTab === "phone" ? phone.trim() : email.trim();

    if (!identifier) {
      setError(
        activeTab === "phone"
          ? t.requiredPhone
          : t.requiredEmail
      );
      return;
    }

    if (!password.trim()) {
      setError(t.requiredPassword);
      return;
    }

    setIsLoading(true);
    setError(null);
    enterBackendMode();

    try {
      const result = await AuthService.login({
        userName: identifier,
        password,
        role: selectedRole,
        loginType: activeTab === "email" ? 2 : 1,
      });

      if (result.success && result.requiresOtp && result.userId) {
        setIsLoading(false);
        enterBackendMode();
        const verifyQs = new URLSearchParams({
          mode: "login",
          userId: result.userId,
          role: result.role || selectedRole,
        });
        const resolvedEmail =
          activeTab === "email" ? identifier : result.user?.email || "";
        if (resolvedEmail) verifyQs.set("email", resolvedEmail);
        router.push(`/auth/verify?${verifyQs.toString()}`);
        return;
      }

      if (result.success && result.token) {
        const confirmedRole = result.role || selectedRole;
        const resolvedName =
          result.user?.nameEn ||
          result.user?.nameAr ||
          result.user?.userName ||
          null;
        const resolvedNameAr = result.user?.nameAr || null;

        TokenStorage.set(result.token);
        RefreshTokenStorage.set(result.refreshToken ?? null);
        setStoredAppMode("backend");
        purgeAllDemoSessionData();
        purgeUserSpecificCaches();

        try {
          sessionStorage.setItem(AUTH_ROLE_KEY, confirmedRole);
          if (result.user?.id || result.userId) {
            sessionStorage.setItem(
              AUTH_USER_ID_KEY,
              (result.user?.id || result.userId) as string
            );
          }
          if (resolvedName) {
            sessionStorage.setItem(AUTH_USER_NAME_KEY, resolvedName);
          }
          if (resolvedNameAr) {
            sessionStorage.setItem("pulseid_auth_user_name_ar", resolvedNameAr);
          } else {
            sessionStorage.removeItem("pulseid_auth_user_name_ar");
          }
          localStorage.removeItem(AUTH_ROLE_KEY);
          localStorage.removeItem(AUTH_USER_ID_KEY);
          localStorage.removeItem(AUTH_USER_NAME_KEY);
          localStorage.removeItem("pulseid_auth_user_name_ar");
        } catch {}

        setIsLoading(false);
        const dashboardPath = getDashboardPathForRole(confirmedRole);
        if (typeof window !== "undefined") {
          window.location.assign(dashboardPath);
        } else {
          router.push(dashboardPath);
        }
        return;
      }

      setIsLoading(false);
      setError(
        result.error
          ? presentAuthError(result.error, language, auth.errorHandling)
          : t.invalidCredentials
      );
    } catch (err) {
      setIsLoading(false);
      setError(presentAuthError(err, language, auth.errorHandling));
    }
  };

  const showDemoMode =
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE === "true";

  return (
    <div className="w-full flex flex-col items-center gap-8">
      <AuthCardShell heroImage="/assets/auth/auth-login-hero.png">
        <div className="w-full flex flex-col items-start min-w-0" data-node-id="116:960">
        {/* Header Block matching Figma node 116:962 */}
        <div className="pb-4 w-full">
          <h1 className="text-[28px] sm:text-[30px] font-bold leading-tight text-[#02307D] dark:text-[#fbfeff] font-heading">
            {t.title}
          </h1>
          <p className="mt-2 text-[14px] sm:text-[15px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-normal">
            {t.subtitle}
          </p>
        </div>

        {/* Session expired notice */}
        {isExpired && (
          <div className="w-full mb-5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-center gap-2.5 animate-in fade-in">
            <span className="text-base text-amber-600 dark:text-amber-400 font-bold">!</span>
            <div>
              <span className="font-semibold">{t.expiredTitle}</span>{" "}
              {t.expiredText}
            </div>
          </div>
        )}

        {/* Just registered confirmation notification */}
        {justRegistered && (
          <div className="w-full mb-5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm flex items-center gap-2.5 animate-in fade-in">
            <span className="text-base text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
            <div>
              <span className="font-semibold">{t.registeredTitle}</span>{" "}
              {t.registeredText}
            </div>
          </div>
        )}

        {/* Explicit Role Selector (syncs loginType 1|2|3 & preferred identifier tab) */}
        <div className="w-full mb-4">
          <span className="text-[11px] font-bold text-slate-600 dark:text-[#bacfd7] uppercase tracking-wider block mb-1.5">
            {t.accountRole}
          </span>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-50 dark:bg-[#2b2b2b] p-1 rounded-xl border border-slate-200 dark:border-[#292b2f] w-full">
            {(
              [
                { key: "patient", icon: User, tab: "phone" },
                { key: "doctor", icon: Stethoscope, tab: "email" },
                { key: "pharmacist", icon: Pill, tab: "email" },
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
                    setActiveTab(opt.tab);
                    setError(null);
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? "bg-[#02307D] dark:bg-[#078BDE] text-white shadow-xs"
                      : "text-slate-600 dark:text-[#bacfd7] hover:bg-white dark:hover:bg-[#3f4042] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{auth.roles[opt.key]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Toggle: Phone Number / Email Address matching Figma node 116:968 */}
        <div className="border border-[#D0DEFF] dark:border-[#292b2f] rounded-[10px] p-[3px] flex items-center justify-between w-full mb-6 bg-white dark:bg-[#2b2b2b]">
          <button
            type="button"
            aria-pressed={activeTab === "phone"}
            onClick={() => {
              setActiveTab("phone");
              setError(null);
            }}
            className={`flex-1 h-[48px] rounded-[8px] flex items-center justify-center gap-2.5 transition-all cursor-pointer font-medium text-[14px] sm:text-[15px] ${
              activeTab === "phone"
                ? "bg-[rgba(142,191,222,0.2)] border border-[#078BDE] text-[#078BDE] dark:text-[#7cc1f3] shadow-sm font-semibold"
                : "text-[#727272] dark:text-[#bacfd7] hover:text-[#078BDE] border border-transparent"
            }`}
          >
            <div className="w-5 h-5 relative">
              <Image
                src="/assets/auth/icon-phone.svg"
                alt=""
                width={20}
                height={20}
                unoptimized
                className="w-full h-full object-contain"
              />
            </div>
            <span>{t.phoneTab}</span>
          </button>

          <button
            type="button"
            aria-pressed={activeTab === "email"}
            onClick={() => {
              setActiveTab("email");
              setError(null);
            }}
            className={`flex-1 h-[48px] rounded-[8px] flex items-center justify-center gap-2.5 transition-all cursor-pointer font-medium text-[14px] sm:text-[15px] ${
              activeTab === "email"
                ? "bg-[rgba(142,191,222,0.2)] border border-[#078BDE] text-[#078BDE] dark:text-[#7cc1f3] shadow-sm font-semibold"
                : "text-[#727272] dark:text-[#bacfd7] hover:text-[#078BDE] border border-transparent"
            }`}
          >
            <div className="w-5 h-5 relative">
              <Image
                src="/assets/auth/icon-email.svg"
                alt=""
                width={20}
                height={20}
                unoptimized
                className="w-full h-full object-contain"
              />
            </div>
            <span>{t.emailTab}</span>
          </button>
        </div>

        {/* Form matching Figma node 116:982 */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full">
          {/* Active Tab Input: Phone OR Email */}
          {activeTab === "phone" ? (
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">{t.phoneLabel}</label>
              <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[56px] relative flex items-center overflow-hidden focus-within:border-[#078BDE] transition-colors w-full">
                <div className="pl-4 pr-3 flex items-center justify-center shrink-0">
                  <div className="w-6 h-6 relative">
                    <Image
                      src="/assets/auth/icon-phone.svg"
                      alt=""
                      width={24}
                      height={24}
                      unoptimized
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                <input
                  type="tel"
                  aria-label={t.phoneLabel}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t.phonePlaceholder}
                  className="flex-1 bg-transparent border-none outline-none text-[15px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8B8B8B] font-normal min-w-0"
                />

                <div className="border-l border-[#D0DEFF] dark:border-[#292b2f] h-full px-3.5 flex items-center justify-center gap-1.5 shrink-0">
                  <div className="w-6 h-6 relative shrink-0">
                    <Image
                      src="/assets/auth/flag-egypt.svg"
                      alt={auth.fields.phone}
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
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">{t.emailLabel}</label>
              <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[56px] relative flex items-center px-4 focus-within:border-[#078BDE] transition-colors w-full">
                <input
                  type="email"
                  aria-label={t.emailLabel}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t.emailPlaceholder}
                  className="flex-1 bg-transparent border-none outline-none text-[15px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8B8B8B] font-normal min-w-0 pr-2"
                />
                <div className="w-6 h-6 relative shrink-0 opacity-70">
                  <Image
                    src="/assets/auth/icon-email.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Password Input matching Figma node 116:1005 & 1318:6646 */}
          <div className="flex flex-col gap-1.5 w-full">
            <label
              className={`text-[12px] font-medium ${
                error
                  ? "text-[#ef4444]"
                  : "text-[#41474F] dark:text-[#bacfd7]"
              }`}
            >
              {t.passwordLabel}
            </label>
            <div
              className={`bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border rounded-[8px] h-[56px] relative flex items-center px-4 transition-colors w-full ${
                error
                  ? "border-[#ef4444] focus-within:border-[#ef4444]"
                  : "border-[#DDE7FF] dark:border-[#292b2f] focus-within:border-[#078BDE]"
              }`}
            >
              <div className="pr-3 flex items-center justify-center shrink-0">
                <div className="w-5 h-5 relative opacity-70">
                  <Image
                    src="/assets/auth/icon-lock.svg"
                    alt=""
                    width={20}
                    height={20}
                    unoptimized
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              <input
                type={showPassword ? "text" : "password"}
                aria-label={t.passwordLabel}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.passwordPlaceholder}
                className="flex-1 bg-transparent border-none outline-none text-[15px] text-[#040A17] dark:text-[#fbfeff] placeholder:text-[#8B8B8B] font-normal min-w-0 pr-2"
              />

              <button
                type="button"
                aria-label={showPassword ? t.hidePassword : t.showPassword}
                aria-pressed={showPassword}
                onClick={() => setShowPassword(!showPassword)}
                className="w-6 h-6 relative shrink-0 opacity-70 hover:opacity-100 cursor-pointer"
              >
                <Image
                  src="/assets/auth/icon-eye-closed.svg"
                  alt={showPassword ? t.hidePassword : t.showPassword}
                  width={24}
                  height={24}
                  unoptimized
                  className="w-full h-full object-contain"
                />
              </button>
            </div>

            <div className="flex items-center justify-start pt-0.5">
              <Link
                href={`/auth/forgot-password?role=${selectedRole}`}
                className="text-[12px] font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:text-[#078BDE] dark:hover:text-[#34d8e1] hover:underline transition-colors"
              >
                {t.forgotPassword}
              </Link>
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-500 font-medium -mt-1">{error}</p>
          )}

          {/* Next / Sign In Button matching Figma node 116:1017 */}
          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 h-[56px] rounded-[12px] bg-[#078BDE] hover:bg-[#0070B8] active:scale-[0.99] text-white font-medium text-[14px] flex items-center justify-center gap-2 cursor-pointer transition-all w-full shadow-sm disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                <span className="sr-only">{t.loading}</span>
              </>
            ) : (
              <>
                <span>{t.submit}</span>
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

        {/* Bottom Link matching Figma node 116:1021 */}
        <div className="pt-8 w-full">
          <p className="text-[14px] text-[#41474F] dark:text-[#bacfd7] text-center">
            {t.noAccount}{" "}
            <Link
              href="/auth/role"
              className="font-bold text-[#078BDE] hover:text-[#0060A8] transition-colors ml-1"
            >
              {t.createAccount}
            </Link>
          </p>
        </div>
        </div>
      </AuthCardShell>

      {(process.env.NODE_ENV !== "production" ||
        process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE === "true") && (
      <section
        aria-label={t.exploreDemo}
        className="w-full max-w-[1100px] mx-auto px-6 sm:px-8 py-6 rounded-[24px] border border-[#DDE7FF] dark:border-[#292b2f] bg-white/95 dark:bg-[#232529] shadow-[0_8px_30px_rgba(2,48,125,0.06)] flex flex-col gap-6"
      >
       

        {/* Option B: Explore Demo Mode */}
        <div
          className={
            process.env.NODE_ENV === "development"
              ? "w-full pt-5 flex flex-col gap-3"
              : "w-full flex flex-col gap-3"
          }
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60 text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                {t.exploreDemo}
              </span>
            </div>
          </div>

          <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
            {t.demoDescription}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-1 w-full">
            {/* Option 1: Demo Patient Card */}
            <button
              type="button"
              data-demo-role="patient"
              onClick={() => {
                loginDemo("patient");
                router.push("/patient");
              }}
              className="p-3.5 rounded-xl border border-[#D0DEFF] dark:border-[#292b2f] bg-[#F8FAFF] dark:bg-[#2b2b2b] hover:bg-[#EFF5FF] dark:hover:bg-[#2b2b2b]/80 hover:border-[#078BDE] text-left rtl:text-right transition-all cursor-pointer group flex flex-col justify-between gap-3 shadow-2xs hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-100 dark:bg-[#078bde]/20 text-[#02307D] dark:text-[#7cc1f3]">
                    {t.patientPortal}
                  </span>
                  <User className="w-4 h-4 text-[#078BDE] group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-sm font-bold text-[#02307D] dark:text-[#fbfeff] font-heading">
                  Ahmed Hassan
                </h3>
                <p className="text-[11px] text-[#41474F] dark:text-[#bacfd7] mt-1 leading-snug">
                  {t.patientDemoDescription}
                </p>
              </div>
              <div className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1] flex items-center gap-1 mt-1 group-hover:translate-x-0.5 transition-transform">
                <span>{t.launchPatientDemo} →</span>
              </div>
            </button>

            {/* Option 2: Demo Doctor Card */}
            <button
              type="button"
              data-demo-role="doctor"
              onClick={() => {
                loginDemo("doctor");
                router.push("/doctor");
              }}
              className="p-3.5 rounded-xl border border-[#D0DEFF] dark:border-[#292b2f] bg-[#F8FAFF] dark:bg-[#2b2b2b] hover:bg-[#EFF5FF] dark:hover:bg-[#2b2b2b]/80 hover:border-[#078BDE] text-left rtl:text-right transition-all cursor-pointer group flex flex-col justify-between gap-3 shadow-2xs hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-[#078bde]/20 text-[#02307D] dark:text-[#7cc1f3]">
                    {t.doctorPortal}
                  </span>
                  <Stethoscope className="w-4 h-4 text-[#078BDE] group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-sm font-bold text-[#02307D] dark:text-[#fbfeff] font-heading">
                  Dr. Tarek Al-Husseini
                </h3>
                <p className="text-[11px] text-[#41474F] dark:text-[#bacfd7] mt-1 leading-snug">
                  {t.doctorDemoDescription}
                </p>
              </div>
              <div className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1] flex items-center gap-1 mt-1 group-hover:translate-x-0.5 transition-transform">
                <span>{t.launchDoctorDemo} →</span>
              </div>
            </button>

            {/* Option 3: Demo Pharmacist Card */}
            <button
              type="button"
              data-demo-role="pharmacist"
              onClick={() => {
                loginDemo("pharmacist");
                router.push("/pharmacist");
              }}
              className="p-3.5 rounded-xl border border-[#D0DEFF] dark:border-[#292b2f] bg-[#F8FAFF] dark:bg-[#2b2b2b] hover:bg-[#EFF5FF] dark:hover:bg-[#2b2b2b]/80 hover:border-[#078BDE] text-left rtl:text-right transition-all cursor-pointer group flex flex-col justify-between gap-3 shadow-2xs hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300">
                    {t.pharmacistHub}
                  </span>
                  <Pill className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-sm font-bold text-[#02307D] dark:text-[#fbfeff] font-heading">
                  Pharmacist Mohamed Ali
                </h3>
                <p className="text-[11px] text-[#41474F] dark:text-[#bacfd7] mt-1 leading-snug">
                  {t.pharmacistDemoDescription}
                </p>
              </div>
              <div className="text-[12px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1 group-hover:translate-x-0.5 transition-transform">
                <span>{t.launchPharmacistDemo} →</span>
              </div>
            </button>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}

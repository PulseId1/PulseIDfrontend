"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCardShell } from "./AuthCardShell";
import { useAuth, UserRole } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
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
  const explicitTarget = searchParams.get("target");
  const { login, loginDemo, enterDevPreview, enterBackendMode } = useAuth();

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    initialRole === "doctor" || initialRole === "pharmacist" ? initialRole : "patient"
  );
  const [authTarget, setAuthTarget] = useState<"demo" | "live">(() => {
    if (explicitTarget === "demo") return "demo";
    return "live";
  });
  const [activeTab, setActiveTab] = useState<"phone" | "email">(
    initialRole === "doctor" || initialRole === "pharmacist" ? "email" : "phone"
  );
  const [phone, setPhone] = useState(() => searchParams.get("phone") || "");
  const [email, setEmail] = useState(() => searchParams.get("email") || "");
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

    if (authTarget === "demo") {
      // Offline Demo Sandbox credentials verification
      setTimeout(() => {
        setIsLoading(false);
        const result = DemoService.authenticateDemo(identifier, password);
        if (result.success && result.account) {
          loginDemo(result.account.role as "patient" | "doctor" | "pharmacist", result.account);
          if (result.account.role === "doctor") {
            router.push("/doctor");
          } else if (result.account.role === "pharmacist") {
            router.push("/pharmacist");
          } else {
            router.push("/patient");
          }
        } else {
          setError(result.error || t.demoFailure);
        }
      }, 300);
      return;
    }

    // Live Cloud Run API
    try {
      const result = await login({
        userName: identifier,
        password,
        role: selectedRole,
      });

      setIsLoading(false);

      if (result.success) {
        if (result.role === "doctor") {
          router.push("/doctor");
        } else if (result.role === "pharmacist") {
          router.push("/pharmacist");
        } else {
          router.push("/patient");
        }
      } else {
        setError(
          result.error
            ? presentAuthError(result.error, language, auth.errorHandling)
            : t.invalidCredentials
        );
      }
    } catch (err) {
      setIsLoading(false);
      setError(presentAuthError(err, language, auth.errorHandling));
    }
  };

  return (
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

        {/* Environment Target Toggle */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] w-full mb-5">
          <span className="text-[11px] font-bold text-slate-600 dark:text-[#bacfd7] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            {t.environment}
          </span>
          <div className="flex items-center gap-1 bg-white dark:bg-[#3f4042] p-0.5 rounded-lg border border-slate-200 dark:border-[#292b2f]">
            <button
              type="button"
              aria-pressed={authTarget === "demo"}
              onClick={() => {
                setAuthTarget("demo");
                setError(null);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                authTarget === "demo"
                  ? "bg-[#078BDE] text-white shadow-xs"
                  : "text-slate-600 dark:text-[#bacfd7] hover:text-slate-900 dark:hover:text-[#fbfeff]"
              }`}
            >
              {t.demo}
            </button>
            <button
              type="button"
              aria-pressed={authTarget === "live"}
              onClick={() => {
                setAuthTarget("live");
                enterBackendMode();
                setError(null);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                authTarget === "live"
                  ? "bg-[#02307D] text-white shadow-xs"
                  : "text-slate-600 dark:text-[#bacfd7] hover:text-slate-900 dark:hover:text-[#fbfeff]"
              }`}
            >
              {t.live}
            </button>
          </div>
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

          {/* Password Input matching Figma node 116:1005 */}
          <div className="flex flex-col gap-1.5 w-full">
            <label className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">{t.passwordLabel}</label>
            <div className="bg-[#C0CAE3]/10 dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[56px] relative flex items-center px-4 focus-within:border-[#078BDE] transition-colors w-full">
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
                aria-label={showPassword ? t.hidePassword : t.showPassword}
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

        {/* TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX */}
        {process.env.NODE_ENV === "development" && (
          <div className="w-full mt-8 p-4 rounded-2xl border border-indigo-200 dark:border-[#292b2f] bg-indigo-50/70 dark:bg-[#2b2b2b] flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-indigo-950 dark:text-[#fbfeff] uppercase tracking-wider">
                {t.developmentPreview}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60">
                {t.devOnly}
              </span>
            </div>
            <p className="text-[12px] text-slate-700 dark:text-[#bacfd7] leading-relaxed">
              {t.devDescription}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { role: "patient", name: "Ahmed Hassan" },
                  { role: "doctor", name: "Dr. Tarek Al-Husseini" },
                  { role: "pharmacist", name: "Pharmacist Mohamed Ali" },
                ] as const
              ).map((item) => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => {
                    enterDevPreview(item.role);
                    router.push(`/${item.role}`);
                  }}
                  className="px-3 py-2.5 rounded-xl bg-white dark:bg-[#3f4042] hover:bg-indigo-100/70 dark:hover:bg-[#3f4042]/80 border border-indigo-200 dark:border-[#292b2f] text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-bold text-[#02307D] dark:text-[#fbfeff]">
                    {t.previewRole.replace("{role}", auth.roles[item.role])}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-[#bacfd7] truncate mt-0.5">
                    {item.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Option B: Explore Demo Mode */}
        <div className="w-full mt-8 pt-6 border-t border-[#DDE7FF] dark:border-[#292b2f] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800/60 text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                {t.exploreDemo}
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-[#bacfd7] font-medium">{t.noBackend}</span>
          </div>

          <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
            {t.demoDescription}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-1 w-full">
            {/* Option 1: Demo Patient Card */}
            <button
              type="button"
              onClick={() => {
                loginDemo("patient");
                router.push("/patient");
              }}
              className="p-3.5 rounded-xl border border-[#D0DEFF] dark:border-[#292b2f] bg-[#F8FAFF] dark:bg-[#2b2b2b] hover:bg-[#EFF5FF] dark:hover:bg-[#2b2b2b]/80 hover:border-[#078BDE] text-left transition-all cursor-pointer group flex flex-col justify-between gap-3 shadow-2xs hover:shadow-sm"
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
              onClick={() => {
                loginDemo("doctor");
                router.push("/doctor");
              }}
              className="p-3.5 rounded-xl border border-[#D0DEFF] dark:border-[#292b2f] bg-[#F8FAFF] dark:bg-[#2b2b2b] hover:bg-[#EFF5FF] dark:hover:bg-[#2b2b2b]/80 hover:border-[#078BDE] text-left transition-all cursor-pointer group flex flex-col justify-between gap-3 shadow-2xs hover:shadow-sm"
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
              onClick={() => {
                loginDemo("pharmacist");
                router.push("/pharmacist");
              }}
              className="p-3.5 rounded-xl border border-[#D0DEFF] dark:border-[#292b2f] bg-[#F8FAFF] dark:bg-[#2b2b2b] hover:bg-[#EFF5FF] dark:hover:bg-[#2b2b2b]/80 hover:border-[#078BDE] text-left transition-all cursor-pointer group flex flex-col justify-between gap-3 shadow-2xs hover:shadow-sm"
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
      </div>
    </AuthCardShell>
  );
}

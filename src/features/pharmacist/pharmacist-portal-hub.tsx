"use client";

import React from "react";
import Link from "next/link";
import { Home, ChevronRight, Search, ShieldCheck, Users } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

export type PharmacistPortalTab = "find" | "requests" | "patients";

export interface PharmacistPortalHubProps {
  readonly active: PharmacistPortalTab;
  readonly title: string;
  readonly subtitle: string;
  readonly breadcrumbLabel: string;
  readonly requestCount?: number;
  readonly patientCount?: number;
}

/**
 * Shared 3-card portal navigation header implementing Figma 1177:6735, 1177:7259, and 1177:7615.
 */
export function PharmacistPortalHub({
  active,
  title,
  subtitle,
  breadcrumbLabel,
  requestCount,
  patientCount,
}: PharmacistPortalHubProps) {
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";

  const cards: Array<{
    key: PharmacistPortalTab;
    href: string;
    label: string;
    desc: string;
    Icon: typeof Search;
  }> = [
    {
      key: "find",
      href: "/pharmacist/patient",
      label: isAr ? "البحث عن مريض" : "Find Patient",
      desc: isAr ? "بحث آمن عن المريض" : "Secure patient lookup",
      Icon: Search,
    },
    {
      key: "requests",
      href: "/pharmacist/access-requests",
      label: isAr ? "طلبات الوصول" : "Access Requests",
      desc:
        typeof requestCount === "number"
          ? isAr
            ? `تتبع الطلبات (${requestCount})`
            : `Track ${requestCount} requests`
          : isAr
          ? "تتبع الطلبات المرسلة"
          : "Track requests you sent",
      Icon: ShieldCheck,
    },
    {
      key: "patients",
      href: "/pharmacist/patient?tab=my-patients",
      label: isAr ? "مرضاي" : "My Patients",
      desc:
        typeof patientCount === "number"
          ? isAr
            ? `${patientCount} مرضى مصرح لهم`
            : `${patientCount} approved patients`
          : isAr
          ? "المرضى ذوو الوصول المعتمد"
          : "Patients with approved access",
      Icon: Users,
    },
  ];

  return (
    <div className="bg-[#f3f9fe] dark:bg-[#1a2234] w-full border-b border-[#dde7ff]/60 dark:border-[#292b2f]">
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-7 flex flex-col gap-5">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-[13px]">
          <Link
            href="/pharmacist"
            className="inline-flex items-center gap-1.5 text-[#078bde] hover:underline font-medium"
          >
            <Home className="size-3.5" />
            <span>{isAr ? "الرئيسية" : "Home"}</span>
          </Link>
          <ChevronRight className={`size-3.5 text-slate-400 ${isRtl ? "rotate-180" : ""}`} />
          <span className="text-slate-600 dark:text-[#bacfd7] font-medium">
            {breadcrumbLabel}
          </span>
        </div>

        {/* Heading */}
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-[#64748b] dark:text-[#94a3b8]">
            {isAr ? "بوابة الصيدلي" : "Pharmacist Portal"}
          </p>
          <h1 className="text-3xl sm:text-[36px] font-bold text-[#01091e] dark:text-[#fbfeff] tracking-tight leading-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-[15px] text-[#41474f] dark:text-[#bacfd7]">
            {subtitle}
          </p>
        </div>

        {/* 3 Switcher Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
          {cards.map(({ key, href, label, desc, Icon }) => {
            const isActive = key === active;
            return (
              <Link
                key={key}
                href={href}
                className={`rounded-[12px] p-4 flex flex-col gap-1.5 transition-all ${
                  isActive
                    ? "bg-white dark:bg-[#2b3446] border-[1.5px] border-[#078bde] shadow-sm"
                    : "bg-[#f8fbff] dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-white dark:hover:bg-[#2b3446]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={`size-[18px] shrink-0 ${
                      isActive ? "text-[#078bde]" : "text-[#02307d] dark:text-[#7cc1f3]"
                    }`}
                  />
                  <span
                    className={`font-semibold text-[15px] ${
                      isActive ? "text-[#078bde]" : "text-[#02307d] dark:text-[#fbfeff]"
                    }`}
                  >
                    {label}
                  </span>
                </div>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">{desc}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthCardShell } from "./AuthCardShell";
import { PatientRegisterForm } from "./PatientRegisterForm";
import { DoctorRegisterForm } from "./DoctorRegisterForm";
import { PharmacistRegisterForm } from "./PharmacistRegisterForm";
import { useLanguage } from "@/lib/i18n/language-context";

export function PersonalInfoForm() {
  const searchParams = useSearchParams();
  const { dict } = useLanguage();
  const t = dict.auth;

  const phoneParam = searchParams.get("phone") || "";
  const emailParam = searchParams.get("email") || "";
  const role = (searchParams.get("role") || "patient").toLowerCase();

  const roleKey =
    role === "doctor" || role === "pharmacist" ? role : "patient";

  const isClinicianWizard = role === "doctor" || role === "pharmacist";

  return (
    <AuthCardShell isTall={!isClinicianWizard} heroImage="/assets/auth/auth-info-hero.png">
      {isClinicianWizard ? (
        role === "doctor" ? (
          <DoctorRegisterForm initialPhone={phoneParam} initialEmail={emailParam} />
        ) : (
          <PharmacistRegisterForm initialPhone={phoneParam} initialEmail={emailParam} />
        )
      ) : (
        <div className="w-full flex flex-col items-start min-w-0" data-node-id="116:1032">
          {/* Header Block matching Figma node 116:1034 */}
          <div className="pb-6 w-full">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3] border border-blue-200 dark:border-[#078bde]/30 capitalize">
                {t.roles[roleKey]} {t.info.account}
              </span>
              <Link
                href="/auth/role"
                className="text-xs text-[#078BDE] dark:text-[#7cc1f3] hover:underline font-medium"
              >
                {t.info.changeRole}
              </Link>
            </div>

            <h1 className="text-[26px] sm:text-[28px] font-bold leading-tight text-[#02307D] dark:text-[#fbfeff] font-heading">
              {t.info.title[roleKey]}
            </h1>
            <p className="mt-1 text-[13px] sm:text-[14px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-normal">
              {t.info.subtitle[roleKey]}
            </p>
          </div>

          <PatientRegisterForm initialPhone={phoneParam} initialEmail={emailParam} />

          {/* Footer sign in link */}
          <div className="pt-6 w-full text-center border-t border-slate-100 dark:border-[#292b2f] mt-6">
            <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7]">
              {t.info.alreadyHaveAccount}{" "}
              <Link
                href={`/auth/login?role=${role}`}
                className="text-[#078BDE] dark:text-[#7cc1f3] font-semibold hover:underline"
              >
                {t.info.signIn}
              </Link>
            </p>
          </div>
        </div>
      )}
    </AuthCardShell>
  );
}

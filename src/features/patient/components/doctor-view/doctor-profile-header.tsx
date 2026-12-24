"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock3, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatNumber } from "@/lib/i18n/formatters";

export interface DoctorProfileData {
  id: string;
  name: string;
  specialty: string;
  department: string;
  hospital: string;
  avatarUrl: string;
  licenseNumber: string;
  clinicAddress: string;
  clinicPhone: string;
  firstVisitDate: string;
  lastVisitDate: string;
  totalVisits: number;
  totalPrescriptions?: number;
  totalDiagnoses?: number;
  activePermissionsCount: number;
  isCurrentlyAssociated?: boolean;
}

export const DEFAULT_DOCTOR_DATA: DoctorProfileData = {
  id: "dr-laila-mostafa",
  name: "Dr. Laila Mostafa",
  specialty: "Consultant Endocrinologist",
  department: "Endocrinology & Diabetes",
  hospital: "Dar Al Fouad Hospital",
  avatarUrl: "/assets/doctor/dr-laila-mostafa.png",
  licenseNumber: "EMS-284761 • Verified clinician",
  clinicAddress: "26 July Corridor, 6th of October, Giza",
  clinicPhone: "+20 2 3824 7200",
  firstVisitDate: "8 Apr 2026",
  lastVisitDate: "28 Oct 2026",
  totalVisits: 3,
  totalPrescriptions: 2,
  totalDiagnoses: 2,
  activePermissionsCount: 3,
  isCurrentlyAssociated: true,
};

interface DoctorProfileHeaderProps {
  doctor?: DoctorProfileData;
  backHref?: string;
}

export function DoctorProfileHeader({
  doctor = DEFAULT_DOCTOR_DATA,
  backHref = "/patient/doctors",
}: DoctorProfileHeaderProps) {
  const { language, dict } = useLanguage();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const localizedStaticText = (text: string) =>
    dict.patient.messages[text as keyof typeof dict.patient.messages] || text;

  const showImage = Boolean(doctor.avatarUrl) && failedUrl !== doctor.avatarUrl;
  const initials =
    doctor.name
      .replace(/^Dr\.\s*/i, "")
      .split(/\s+/)
      .map((n) => n[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "DR";

  const hasValidAddress =
    Boolean(doctor.clinicAddress) &&
    doctor.clinicAddress !== "Not listed" &&
    doctor.clinicAddress !== dict.patient.messages["Not listed"] &&
    doctor.clinicAddress !== "—";

  const hasValidPhone =
    Boolean(doctor.clinicPhone) &&
    doctor.clinicPhone !== "Not listed" &&
    doctor.clinicPhone !== dict.patient.messages["Not listed"] &&
    doctor.clinicPhone !== "—";

  const formatOptionalDate = (val?: string) => {
    if (!val || val === "—") return "—";
    return formatDate(val, language);
  };

  const isAssociated = doctor.isCurrentlyAssociated !== false;

  return (
    <div className="flex flex-col gap-[32px] items-start text-start w-full" data-node-id="999:14074">
      {/* Back button */}
      <Link
        href={backHref}
        className="inline-flex items-center gap-[8px] text-[#02307D] dark:text-[#7cc1f3] text-[14px] font-semibold hover:opacity-80 transition-opacity"
        data-node-id="999:14075"
      >
        <ArrowLeft className="size-[18px] rtl:rotate-180" />
        <span>{dict.patient.messages["Back to my doctors"]}</span>
      </Link>

      {/* Page introduction */}
      <div className="flex flex-col gap-[8px] text-start w-full" data-node-id="999:14079">
        <h1 className="text-[32px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight" data-node-id="999:14080">
          {dict.patient.messages["Doctor Profile"]}
        </h1>
        <p className="text-[15px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]" data-node-id="999:14081">
          {dict.patient.messages["View your doctor's information, previous visits, and medical recommendations."]}
        </p>
      </div>

      {/* Doctor profile card matching Figma Node 999:14082 */}
      <div
        className="w-full rounded-[16px] p-6 lg:p-[32px] text-white shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] relative overflow-hidden border border-[rgba(0,121,195,0.4)] flex flex-col gap-[24px]"
        style={{
          backgroundImage: "linear-gradient(123deg, #02307d 0.34%, #0a7dc5 93.11%)",
          fontFamily: "var(--font-inter, Inter), sans-serif",
        }}
        data-node-id="999:14082"
      >
        {/* Soft background ambient blur */}
        <div className="absolute end-0 top-0 bottom-0 w-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />

        {/* Identity Row */}
        <div className="flex flex-wrap items-center justify-between gap-[20px] z-10 w-full" data-node-id="999:14083">
          <div className="flex items-center gap-[20px]">
            <div
              className="size-[80px] rounded-[100px] overflow-hidden relative bg-[#EBF5FF] border-2 border-white/60 shrink-0 shadow-sm flex items-center justify-center"
              data-node-id="999:14084"
            >
              {showImage ? (
                <Image
                  src={doctor.avatarUrl}
                  alt={doctor.name}
                  fill
                  unoptimized
                  className="object-cover"
                  onError={() => setFailedUrl(doctor.avatarUrl)}
                />
              ) : (
                <span className="text-xl font-bold text-[#02307D] select-none">
                  {initials}
                </span>
              )}
            </div>
            <div className="flex flex-col gap-[3px] text-start" data-node-id="999:14085">
              <h2 className="text-[24px] font-bold text-white leading-normal" data-node-id="999:14086">
                {doctor.name}
              </h2>
              <p className="text-[16px] font-semibold text-white/95 leading-normal" data-node-id="999:14087">
                {localizedStaticText(doctor.specialty)}
              </p>
              <p className="text-[14px] font-normal text-white/85 leading-normal" data-node-id="999:14088">
                {localizedStaticText(doctor.department)} • {doctor.hospital}
              </p>
            </div>
          </div>

          <div
            className={`px-[10px] py-[5px] rounded-[100px] shrink-0 ${
              isAssociated
                ? "bg-[#EAF7EF] dark:bg-emerald-950/80 dark:border dark:border-emerald-800/60"
                : "bg-white/15 border border-white/25"
            }`}
            data-node-id="999:14089"
          >
            <span
              className={`text-[12px] font-semibold whitespace-nowrap ${
                isAssociated
                  ? "text-[#16734E] dark:text-emerald-300"
                  : "text-white"
              }`}
              data-node-id="999:14090"
            >
              {isAssociated
                ? dict.patient.messages["Currently associated"]
                : dict.patient.messages.Recorded}
            </span>
          </div>
        </div>

        {/* 4 Information Columns matching Figma Node 999:14091 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[20px] pt-[8px] z-10 border-t border-white/15" data-node-id="999:14091">
          <div className="flex flex-col gap-[4px] text-start" data-node-id="999:14092">
            <span className="text-[11px] font-semibold text-white/70 tracking-wider uppercase font-sans" data-node-id="999:14093">
              {dict.patient.messages["VERIFIED MEDICAL LICENSE"]}
            </span>
            <span className="text-[13px] font-normal text-white" data-node-id="999:14094">
              {localizedStaticText(doctor.licenseNumber)}
            </span>
          </div>

          <div className="flex flex-col gap-[4px] text-start" data-node-id="999:14095">
            <span className="text-[11px] font-semibold text-white/70 tracking-wider uppercase font-sans" data-node-id="999:14096">
              {dict.patient.messages["CLINIC ADDRESS"]}
            </span>
            {hasValidAddress ? (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(doctor.clinicAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] font-normal text-white underline-offset-2 hover:underline"
                data-node-id="999:14097"
              >
                {doctor.clinicAddress}
              </a>
            ) : (
              <span className="text-[13px] font-normal text-white/80" data-node-id="999:14097">
                {doctor.clinicAddress || dict.patient.messages["Not listed"]}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-[4px] text-start" data-node-id="999:14098">
            <span className="text-[11px] font-semibold text-white/70 tracking-wider uppercase font-sans" data-node-id="999:14099">
              {dict.patient.messages["CLINIC CONTACT"]}
            </span>
            {hasValidPhone ? (
              <a
                href={`tel:${doctor.clinicPhone.replace(/[^\d+]/g, "")}`}
                dir="ltr"
                className="text-[13px] font-normal text-white font-mono underline-offset-2 hover:underline w-fit"
                data-node-id="999:14100"
              >
                {doctor.clinicPhone}
              </a>
            ) : (
              <span className="text-[13px] font-normal text-white/80" data-node-id="999:14100">
                {doctor.clinicPhone || dict.patient.messages["Not listed"]}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-[4px] text-start" data-node-id="999:14101">
            <span className="text-[11px] font-semibold text-white/70 tracking-wider uppercase font-sans" data-node-id="999:14102">
              {dict.patient.messages["FIRST RECORDED VISIT"]}
            </span>
            <span className="text-[13px] font-normal text-white" data-node-id="999:14103">
              {formatOptionalDate(doctor.firstVisitDate)}
            </span>
          </div>
        </div>
      </div>

      {/* 5 Statistics Cards matching Figma Node 999:14104 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-[16px] w-full" data-node-id="999:14104">
        <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-[20px] flex flex-col gap-[8px] text-start shadow-xs" data-node-id="999:14105">
          <div className="flex items-center gap-[8px] text-[#02307D] dark:text-[#7cc1f3]" data-node-id="999:14106">
            <Clock3 className="size-[18px] text-[#B45309] dark:text-amber-400" />
            <span className="text-[14px] font-medium" data-node-id="999:14109">{dict.patient.messages["Total Visits"]}</span>
          </div>
          <span className="text-[28px] font-bold text-[#02307D] dark:text-[#fbfeff] font-mono leading-[1.5]" data-node-id="999:14110">
            {formatNumber(doctor.totalVisits, language, { minimumIntegerDigits: 2 })}
          </span>
          <span className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7]" data-node-id="999:14111">
            {dict.patient.messages["Recorded consultations"]}
          </span>
        </div>

        <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-[20px] flex flex-col gap-[8px] text-start shadow-xs" data-node-id="999:14112">
          <div className="flex items-center gap-[8px] text-[#02307D] dark:text-[#7cc1f3]" data-node-id="999:14113">
            <Clock3 className="size-[18px] text-[#B45309] dark:text-amber-400" />
            <span className="text-[14px] font-medium" data-node-id="999:14116">{dict.patient.messages["First Visit"]}</span>
          </div>
          <span className="text-[20px] font-bold text-[#02307D] dark:text-[#fbfeff] leading-[1.5] pt-1" data-node-id="999:14117">
            {formatOptionalDate(doctor.firstVisitDate)}
          </span>
          <span className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7]" data-node-id="999:14118">
            {dict.patient.messages["Care journey began"]}
          </span>
        </div>

        <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-[20px] flex flex-col gap-[8px] text-start shadow-xs" data-node-id="999:14119">
          <div className="flex items-center gap-[8px] text-[#02307D] dark:text-[#7cc1f3]" data-node-id="999:14120">
            <Clock3 className="size-[18px] text-[#B45309] dark:text-amber-400" />
            <span className="text-[14px] font-medium">{dict.patient.messages["Last Visit"]}</span>
          </div>
          <span className="text-[20px] font-bold text-[#02307D] dark:text-[#fbfeff] leading-[1.5] pt-1">
            {formatOptionalDate(doctor.lastVisitDate)}
          </span>
          <span className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7]">
            {dict.patient.messages["Most recent consultation"]}
          </span>
        </div>

        <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-[20px] flex flex-col gap-[8px] text-start shadow-xs" data-node-id="999:14126">
          <div className="flex items-center gap-[8px] text-[#02307D] dark:text-[#7cc1f3]">
            <ShieldCheck className="size-[18px] text-[#16734E] dark:text-emerald-400" />
            <span className="text-[14px] font-medium">{dict.patient.messages["Total Prescriptions"]}</span>
          </div>
          <span className="text-[28px] font-bold text-[#02307D] dark:text-[#fbfeff] font-mono leading-[1.5]">
            {formatNumber(doctor.totalPrescriptions ?? 0, language, { minimumIntegerDigits: 2 })}
          </span>
          <span className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7]">
            {dict.patient.messages["Across all visits"]}
          </span>
        </div>

        <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-[20px] flex flex-col gap-[8px] text-start shadow-xs" data-node-id="999:14133">
          <div className="flex items-center gap-[8px] text-[#02307D] dark:text-[#7cc1f3]">
            <ShieldCheck className="size-[18px] text-[#16734E] dark:text-emerald-400" />
            <span className="text-[14px] font-medium">{dict.patient.messages["Total Diagnoses"]}</span>
          </div>
          <span className="text-[28px] font-bold text-[#02307D] dark:text-[#fbfeff] font-mono leading-[1.5]">
            {formatNumber(doctor.totalDiagnoses ?? 0, language, { minimumIntegerDigits: 2 })}
          </span>
          <span className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7]">
            {dict.patient.messages["Unique diagnoses"]}
          </span>
        </div>
      </div>
    </div>
  );
}

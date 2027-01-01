"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import type { PatientLookupResult } from "../hooks/use-patient-lookup";

interface PatientSearchResultCardProps {
  readonly patient: PatientLookupResult;
  readonly profileHref?: string;
  readonly selectLabel: string;
  readonly isRtl?: boolean;
  readonly onSelect: (patient: PatientLookupResult) => void;
}

/**
 * Shared Patient Search Result Card — Figma Node 1177:6838
 * 3-row layout: Overview (Avatar, Name, ID, Status) -> Demographics (Age, Sex, Location) -> Footer (Verified badge + Select Patient CTA).
 */
export function PatientSearchResultCard({
  patient,
  profileHref,
  selectLabel,
  isRtl = false,
  onSelect,
}: PatientSearchResultCardProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";

  const initials = patient.name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      data-node-id="1177:6838"
      data-name="Patient result"
      className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] hover:border-[#078bde]/60 rounded-[16px] p-[24px] shadow-[0px_2px_4px_0px_#02307d08] flex flex-col gap-[20px] items-start w-full transition-colors text-start"
    >
      {/* Row 1: Patient overview (1177:6839) */}
      <div
        data-node-id="1177:6839"
        className="flex items-center gap-[16px] w-full min-w-0"
      >
        {patient.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={patient.avatarUrl}
            alt={patient.name}
            data-node-id="1177:6840"
            className="size-[48px] rounded-[12px] object-cover shrink-0 border border-[#dde7ff] dark:border-[#3f4042]"
          />
        ) : (
          <div
            data-node-id="1177:6840"
            className="size-[48px] rounded-[12px] bg-[#dbeafe] dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#7cc1f3] font-bold text-[17px] flex items-center justify-center shrink-0"
          >
            {initials || "PT"}
          </div>
        )}

        <div
          data-node-id="1177:6842"
          className="flex-1 min-w-0 flex flex-col gap-[4px] items-start"
        >
          {profileHref ? (
            <Link
              href={profileHref}
              data-node-id="1177:6843"
              className="font-bold text-[18px] leading-[1.25] tracking-[-0.4px] text-[#02307d] dark:text-[#fbfeff] hover:text-[#078bde] hover:underline transition-colors truncate max-w-full"
            >
              {patient.name}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(patient)}
              data-node-id="1177:6843"
              className="font-bold text-[18px] leading-[1.25] tracking-[-0.4px] text-[#02307d] dark:text-[#fbfeff] hover:text-[#078bde] hover:underline text-start cursor-pointer truncate max-w-full"
            >
              {patient.name}
            </button>
          )}
          <p
            data-node-id="1177:6844"
            className="text-[12px] leading-[1.5] text-[#64748b] dark:text-[#94a3b8] truncate max-w-full"
          >
            {isAr ? "معرّف المريض:" : "Patient ID:"}{" "}
            <span dir="ltr" className="font-mono">
              {patient.id}
            </span>
          </p>
        </div>

        <div
          data-node-id="1177:6845"
          className="bg-[#ecfdf5] dark:bg-emerald-950/60 px-[10px] py-[5px] rounded-[100px] shrink-0"
        >
          <span
            data-node-id="1177:6846"
            className="font-semibold text-[11px] leading-[1.3] text-[#047857] dark:text-emerald-300 whitespace-nowrap"
          >
            {patient.statusLabel}
          </span>
        </div>
      </div>

      {/* Row 2: Patient details (1177:6847) */}
      <div
        data-node-id="1177:6847"
        className="flex flex-wrap items-start gap-x-10 sm:gap-x-[64px] gap-y-3 w-full"
      >
        <div data-node-id="1177:6848" className="flex flex-col gap-[4px] items-start">
          <span className="text-[12px] leading-[1.5] text-[#64748b] dark:text-[#94a3b8]">
            {isAr ? "العمر" : "Age"}
          </span>
          <span className="font-semibold text-[14px] leading-[1.5] text-[#02307d] dark:text-[#fbfeff]">
            {patient.ageText}
          </span>
        </div>

        <div data-node-id="1177:6851" className="flex flex-col gap-[4px] items-start">
          <span className="text-[12px] leading-[1.5] text-[#64748b] dark:text-[#94a3b8]">
            {isAr ? "النوع" : "Sex"}
          </span>
          <span className="font-semibold text-[14px] leading-[1.5] text-[#02307d] dark:text-[#fbfeff]">
            {patient.sexText}
          </span>
        </div>

        <div data-node-id="1177:6854" className="flex flex-col gap-[4px] items-start">
          <span className="text-[12px] leading-[1.5] text-[#64748b] dark:text-[#94a3b8]">
            {isAr ? "الموقع" : "Location"}
          </span>
          <span className="font-semibold text-[14px] leading-[1.5] text-[#02307d] dark:text-[#fbfeff]">
            {patient.location}
          </span>
        </div>
      </div>

      {/* Row 3: Profile access (1177:6857) */}
      <div
        data-node-id="1177:6857"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full"
      >
        <div data-node-id="1177:6858" className="flex items-center gap-[8px]">
          <BadgeCheck className="size-[16px] text-[#059669] dark:text-emerald-400 shrink-0" />
          <span
            data-node-id="1177:6861"
            className="text-[13px] text-[#64748b] dark:text-[#94a3b8]"
          >
            {isAr ? "هوية المريض موثقة" : "Patient identity verified"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(patient)}
          data-node-id="1177:6862"
          className="inline-flex items-center justify-center gap-[8px] min-h-[44px] px-[16px] py-[10px] rounded-[8px] bg-[#078bde] hover:bg-[#0677bf] border border-[#078bde] text-white text-[14px] font-semibold cursor-pointer shrink-0 transition-colors"
        >
          <ArrowRight className={`size-[16px] shrink-0 ${isRtl ? "rotate-180" : ""}`} />
          <span data-node-id="1177:6865">{selectLabel}</span>
        </button>
      </div>
    </div>
  );
}

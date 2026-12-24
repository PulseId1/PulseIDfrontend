"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate } from "@/lib/i18n/formatters";
import type { DoctorVisitItem, DoctorVisitMedication } from "./visit-details-modal";

interface VisitMedicationModalProps {
  readonly visit: DoctorVisitItem | null;
  readonly medication: DoctorVisitMedication | null;
  readonly medicationIndex?: number;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

const MONTH_ABBRS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function stripMedicationStatusSuffix(rawName: string): string {
  const cleaned = rawName
    .split(/\s*[·•]\s*(?:continued|prescribed|active|completed|مستمر|موصوف)\s*$/i)[0]
    ?.trim();
  return cleaned || rawName.trim();
}

function extractVisitDatePart(dateTime: string): string {
  if (!dateTime) return "";
  return dateTime.split("•")[0]?.trim() || dateTime.trim();
}

function deriveFallbackRxCode(visitCode: string, index: number): string {
  const cleanCode = visitCode.replace(/^VIS-/i, "").trim() || "0001";
  const seq = String(index + 1).padStart(2, "0");
  return `RX-${cleanCode}-${seq}`;
}

/**
 * Medication Read-Only Clinical Record Modal
 * Exact pixel-perfect implementation of Figma Node 583:6370
 * Layered above VisitDetailsModal (z-[130] > z-[120]) with isolated Escape & backdrop handling.
 */
export function VisitMedicationModal({
  visit,
  medication,
  medicationIndex = 0,
  isOpen,
  onClose,
}: VisitMedicationModalProps) {
  const { isDemo, userName, userId } = useAuth();
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen || !visit || !medication) return null;

  const formatEmbeddedDates = (text: string): string =>
    text.replace(
      /\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\b/g,
      (match, day, month, year) => {
        const monthIndex = MONTH_ABBRS.indexOf(month);
        return monthIndex < 0
          ? match
          : formatDate(new Date(Number(year), monthIndex, Number(day), 12), language);
      }
    );

  const baseName = stripMedicationStatusSuffix(medication.name);
  const lowerBase = baseName.toLowerCase();

  let resolvedDosageForm = medication.dosageForm?.trim() || "";
  if (!resolvedDosageForm) {
    if (lowerBase === "metformin" && medication.dosage?.toLowerCase() === "500 mg") {
      resolvedDosageForm = messages.vh_500mg_tablet;
    } else if (
      lowerBase.includes("cholecalciferol") &&
      medication.dosage?.toLowerCase() === "50,000 iu"
    ) {
      resolvedDosageForm = messages.vh_50000iu_capsule;
    } else if (
      lowerBase.includes("ventolin") &&
      medication.dosage?.toLowerCase() === "100 mcg"
    ) {
      resolvedDosageForm = messages.vh_100mcg_inhaler;
    } else if (
      medication.dosage &&
      !lowerBase.includes(medication.dosage.trim().toLowerCase())
    ) {
      resolvedDosageForm = medication.dosage.trim();
    }
  }

  const headlineTitle = resolvedDosageForm
    ? `${baseName} • ${resolvedDosageForm}`
    : baseName;

  const resolvedRxCode =
    medication.rxCode?.trim() || deriveFallbackRxCode(visit.visitCode, medicationIndex);

  const rawStatus = (medication.status || "").trim().toLowerCase();
  const isPending = rawStatus === "pending";
  const isCompleted = rawStatus === "completed" || rawStatus === "resolved";
  const statusLabel = isPending
    ? messages.Pending
    : isCompleted
      ? messages.Completed
      : messages.Active;

  const dosageAndFrequency =
    [medication.dosage, medication.frequency].filter(Boolean).join(" • ") || "—";

  const visitDateOnly = extractVisitDatePart(visit.dateTime);
  const rawPrescribedDate = medication.prescribedDate?.trim() || visitDateOnly;
  const resolvedPrescribedDate = rawPrescribedDate
    ? formatEmbeddedDates(rawPrescribedDate)
    : "—";

  const formatDurationText = (rawDuration?: string): string => {
    if (!rawDuration) return "—";
    const ongoingReviewed = rawDuration.match(/^Ongoing\s*•\s*Reviewed\s+(.+)$/i);
    if (ongoingReviewed) {
      return `${messages.Ongoing} • ${messages.Reviewed} ${formatEmbeddedDates(ongoingReviewed[1])}`;
    }
    if (/^ongoing$/i.test(rawDuration.trim())) {
      return visitDateOnly
        ? `${messages.Ongoing} • ${messages.Reviewed} ${formatEmbeddedDates(visitDateOnly)}`
        : messages.Ongoing;
    }
    const weeksThrough = rawDuration.match(/^(.+?),\s*through\s+(.+)$/i);
    if (weeksThrough) {
      return `${weeksThrough[1]} • ${messages.Through} ${formatEmbeddedDates(weeksThrough[2])}`;
    }
    return formatEmbeddedDates(rawDuration);
  };

  const resolvedDuration = formatDurationText(medication.duration);

  const rawRelatedVisit =
    medication.relatedVisit?.trim() ||
    [visitDateOnly, visit.visitCode].filter(Boolean).join(" • ");
  const resolvedRelatedVisit = rawRelatedVisit
    ? formatEmbeddedDates(rawRelatedVisit)
    : "—";

  let resolvedInstructions = medication.instructions?.trim() || "";
  if (!resolvedInstructions) {
    if (isDemo && lowerBase === "metformin") {
      resolvedInstructions = messages.vh_metformin_instructions;
    } else if (isDemo && lowerBase.includes("cholecalciferol")) {
      resolvedInstructions = messages.vh_cholecalciferol_instructions;
    } else if (isDemo && lowerBase.includes("ventolin")) {
      resolvedInstructions = messages.vh_ventolin_instructions;
    } else {
      resolvedInstructions =
        [visit.treatmentPlan, visit.followUpRecommendations]
          .map((s) => s?.trim())
          .filter(Boolean)
          .join(" ") ||
        visit.clinicalNotes?.trim() ||
        messages["Follow clinical directions."];
    }
  }

  const resolvedPatientName = isDemo
    ? language === "ar"
      ? "أحمد حسن"
      : "Ahmed Hassan"
    : userName || messages["Authenticated Patient"];
  const resolvedPatientId = isDemo ? "PID-8924-EGY" : userId || "—";

  return (
    <div
      className="fixed inset-0 z-[130] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex justify-center items-start sm:items-center p-4 sm:p-6 overflow-y-auto custom-scrollbar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visit-medication-modal-title"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="relative my-auto w-full max-w-[560px] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[16px] p-[20px] sm:p-[24px] shadow-[0px_16px_48px_0px_rgba(1,9,30,0.23)] flex flex-col gap-[20px] items-start overflow-hidden text-start animate-in fade-in zoom-in-95 duration-200"
        data-node-id="583:6370"
        data-name={`Read-only record • ${resolvedRxCode}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Eyebrow (Figma Node 583:6371) */}
        <p
          className="text-[12px] font-semibold leading-[1.5] text-[#02307D] dark:text-[#7cc1f3] w-full"
          data-node-id="583:6371"
        >
          {messages["CLINICAL RECORD • READ ONLY"]}
        </p>

        {/* Medication Headline (Figma Node 583:6372) */}
        <h2
          id="visit-medication-modal-title"
          className="text-[22px] sm:text-[24px] font-bold leading-[1.5] text-[#01091E] dark:text-[#fbfeff] w-full break-words"
          data-node-id="583:6372"
        >
          {headlineTitle}
        </h2>

        {/* Record Identifier & Status (Figma Node 583:6373) */}
        <div
          className="flex flex-wrap items-center gap-[20px]"
          data-node-id="583:6373"
          data-name="Record identifier and status"
        >
          <p
            dir="ltr"
            className="text-[13px] font-medium leading-[1.5] text-[#02307D] dark:text-[#7cc1f3] shrink-0"
            data-node-id="583:6374"
          >
            {resolvedRxCode}
          </p>
          <div
            className={`px-[10px] py-[5px] rounded-[100px] shrink-0 flex items-center ${
              isPending
                ? "bg-[#FFF6DE] dark:bg-amber-950/60 text-[#966000] dark:text-amber-300"
                : "bg-[#EAF7EF] dark:bg-emerald-950/60 text-[#16734E] dark:text-emerald-300"
            }`}
            data-node-id="583:6375"
            data-name={statusLabel}
          >
            <span
              className="text-[12px] font-semibold leading-[1.5] whitespace-nowrap"
              data-node-id="583:6376"
            >
              {statusLabel}
            </span>
          </div>
        </div>

        {/* 2x2 Record Metadata (Figma Node 583:6377) */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-x-[20px] gap-y-[16px] leading-[1.5] w-full"
          data-node-id="583:6377"
          data-name="Record metadata"
        >
          <div
            className="flex flex-col gap-[4px] items-start min-w-0"
            data-node-id="583:6378"
            data-name="DOSAGE & FREQUENCY"
          >
            <p
              className="text-[11px] font-semibold text-[#41474F] dark:text-[#8b8b8b] uppercase w-full"
              data-node-id="583:6379"
            >
              {messages["DOSAGE & FREQUENCY"]}
            </p>
            <p
              className="text-[13px] font-medium text-[#01091E] dark:text-[#fbfeff] w-full break-words"
              data-node-id="583:6380"
            >
              {dosageAndFrequency}
            </p>
          </div>

          <div
            className="flex flex-col gap-[4px] items-start min-w-0"
            data-node-id="583:6381"
            data-name="PRESCRIPTION DATE"
          >
            <p
              className="text-[11px] font-semibold text-[#41474F] dark:text-[#8b8b8b] uppercase w-full"
              data-node-id="583:6382"
            >
              {messages.vh_prescription_date}
            </p>
            <p
              className="text-[13px] font-medium text-[#01091E] dark:text-[#fbfeff] w-full break-words"
              data-node-id="583:6383"
            >
              {resolvedPrescribedDate}
            </p>
          </div>

          <div
            className="flex flex-col gap-[4px] items-start min-w-0"
            data-node-id="583:6384"
            data-name="DURATION"
          >
            <p
              className="text-[11px] font-semibold text-[#41474F] dark:text-[#8b8b8b] uppercase w-full"
              data-node-id="583:6385"
            >
              {messages.DURATION}
            </p>
            <p
              className="text-[13px] font-medium text-[#01091E] dark:text-[#fbfeff] w-full break-words"
              data-node-id="583:6386"
            >
              {resolvedDuration}
            </p>
          </div>

          <div
            className="flex flex-col gap-[4px] items-start min-w-0"
            data-node-id="583:6387"
            data-name="RELATED VISIT"
          >
            <p
              className="text-[11px] font-semibold text-[#41474F] dark:text-[#8b8b8b] uppercase w-full"
              data-node-id="583:6388"
            >
              {messages["RELATED VISIT"]}
            </p>
            <p
              className="text-[13px] font-medium text-[#01091E] dark:text-[#fbfeff] w-full break-words"
              data-node-id="583:6389"
            >
              {resolvedRelatedVisit}
            </p>
          </div>
        </div>

        {/* Clinical Instructions Box (Figma Node 583:6390) */}
        <div
          className="bg-[#EFF8FE] dark:bg-[#2b2b2b] dark:border dark:border-[#292b2f] flex flex-col gap-[6px] items-start leading-[1.5] p-[16px] rounded-[8px] w-full"
          data-node-id="583:6390"
          data-name="Clinical instructions"
        >
          <p
            className="text-[14px] font-semibold text-[#02307D] dark:text-[#7cc1f3] w-full"
            data-node-id="583:6391"
          >
            {messages["Doctor's instructions"]}
          </p>
          <p
            className="text-[14px] font-normal text-[#41474F] dark:text-[#bacfd7] w-full break-words"
            data-node-id="583:6392"
          >
            {resolvedInstructions}
          </p>
        </div>

        {/* Provenance Lines (Figma Node 583:6393) */}
        <div
          className="flex flex-col text-[12px] font-normal leading-[1.5] text-[#41474F] dark:text-[#bacfd7] w-full"
          data-node-id="583:6393"
        >
          <p>
            {interpolate(messages.vh_recorded_by_doctor, {
              doctor: visit.doctorName || messages["Attending Doctor"],
            })}
          </p>
          <p>
            {`${visit.hospital || messages["Authorized Clinical Network"]} • ${messages["Authorized clinical system"]}`}
          </p>
          <p>
            {`${messages["Patient:"]} ${resolvedPatientName} • `}
            <span dir="ltr">{resolvedPatientId}</span>
          </p>
        </div>

        {/* Read-Only Notice (Figma Node 583:6394) */}
        <p
          className="text-[12px] font-normal leading-[1.5] text-[#41474F] dark:text-[#8b8b8b] w-full"
          data-node-id="583:6394"
        >
          {
            messages[
              "This record cannot be edited or deleted in the Patient App. Contact your care team if information appears incorrect."
            ]
          }
        </p>

        {/* Close Record Button (Figma Node 583:6395) */}
        <button
          type="button"
          onClick={onClose}
          className="bg-[#078BDE] hover:bg-[#0677BE] flex gap-[8px] items-center min-h-[40px] px-[16px] py-[10px] rounded-[8px] cursor-pointer transition-colors shrink-0"
          data-node-id="583:6395"
          data-name="Close record"
        >
          <Image
            src="/assets/figma/updates/visit-medication-eye.svg"
            alt=""
            width={18}
            height={18}
            unoptimized
            className="size-[18px] shrink-0"
            data-node-id="583:6396"
          />
          <span
            className="text-[12px] font-semibold leading-[1.5] text-white whitespace-nowrap"
            data-node-id="583:6398"
          >
            {messages["Close record"]}
          </span>
        </button>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  MedicalRecordItem,
  PrescriptionMedicationItem,
  PrescriptionMeta,
} from "@/lib/api/patient-types";
import { useLanguage } from "@/lib/i18n/language-context";
import { useLockBodyScroll } from "@/components/ui/modal-shell";

export interface PrescriptionDetailsModalProps {
  readonly isOpen: boolean;
  readonly record: MedicalRecordItem | null;
  readonly onClose: () => void;
}

function slugifyName(name?: string): string | undefined {
  if (!name) return undefined;
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || undefined;
}

function parseMedicationLine(
  line: string,
  fallbackInstructions?: string
): PrescriptionMedicationItem {
  const parts = line
    .split(/\s*·\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length >= 4) {
    return {
      name: parts[0],
      quantity: parts[1] || "—",
      dosage: parts[2] || "—",
      frequency: parts[3] || "—",
      duration: parts[4] || "—",
      instructions: parts[5] || fallbackInstructions,
    };
  }

  return {
    name: parts[0] || line.trim(),
    quantity: parts[1] || "—",
    dosage: parts[2] || "—",
    frequency: "—",
    duration: "—",
    instructions: fallbackInstructions,
  };
}

export function derivePrescriptionMeta(record: MedicalRecordItem): PrescriptionMeta {
  if (record.prescriptionMeta) {
    return {
      ...record.prescriptionMeta,
      pharmacistId:
        record.prescriptionMeta.pharmacistId ||
        slugifyName(record.prescriptionMeta.pharmacistName),
    };
  }

  const badgeLower = record.statusBadge?.label?.toLowerCase() || "";
  const isDispensed =
    record.statusId === 2 ||
    Boolean(record.dispensedDate) ||
    badgeLower.includes("dispensed");
  const isPatientAdded =
    badgeLower.includes("patient added") ||
    badgeLower.includes("added by patient") ||
    record.facility === "Patient Added" ||
    (!record.doctorId && !record.doctor && record.category === "prescriptions");

  const status: PrescriptionMeta["status"] = isDispensed
    ? "dispensed"
    : isPatientAdded
      ? "patient_added"
      : "pending";

  const origin: PrescriptionMeta["origin"] = isPatientAdded ? "patient" : "doctor";

  const codeMatch =
    record.subtitle?.match(/\b(?:RX|OTC)-[A-Z0-9-]+\b/i) ||
    record.id.match(/\b(?:rx|otc)-[a-z0-9-]+\b/i);
  const rxCode = codeMatch
    ? codeMatch[0].toUpperCase()
    : `RX-${record.id.replace(/^rx-/i, "").toUpperCase()}`;

  const instructions = record.instructions || record.findings || undefined;

  let medications: PrescriptionMedicationItem[] = [];
  if (record.description && record.description.trim()) {
    const rawLines = record.description
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (rawLines.length > 1 || rawLines.some((l) => l.includes("·"))) {
      medications = rawLines.map((line) => parseMedicationLine(line, instructions));
    } else if (rawLines[0].includes("•")) {
      medications = rawLines[0]
        .split(/\s*•\s*/)
        .map((n) => n.trim())
        .filter(Boolean)
        .map((name) => ({
          name,
          quantity: "—",
          dosage: record.subtitle && !record.subtitle.includes("•") ? record.subtitle : "—",
          frequency: "—",
          duration: "—",
          instructions,
        }));
    }
  }

  if (medications.length === 0) {
    medications = [
      {
        name: record.title,
        quantity: "—",
        dosage:
          record.subtitle &&
          !record.subtitle.includes("•") &&
          !record.subtitle.startsWith("RX-") &&
          !record.subtitle.startsWith("OTC-")
            ? record.subtitle
            : record.description || "—",
        frequency: "—",
        duration: "—",
        instructions,
      },
    ];
  }

  const isNeutralFacility =
    !record.facility ||
    record.facility === "Patient Added" ||
    record.facility === "PulseID Certified Clinic";

  let doctorName: string | undefined;
  let doctorSpecialty: string | undefined;
  if (record.doctor && record.doctor.trim()) {
    const docParts = record.doctor.split("·").map((s) => s.trim());
    doctorName = docParts[0];
    doctorSpecialty = docParts[1];
  }

  let pharmacistName: string | undefined = record.pharmacistName;
  let pharmacyName: string | undefined = record.pharmacyName;
  let pharmacyLocation: string | undefined;
  if (!isNeutralFacility && origin !== "patient") {
    if (record.category === "otc") {
      pharmacistName = pharmacistName || doctorName;
      doctorName = undefined;
      doctorSpecialty = undefined;
      const facParts = record.facility.split("·").map((s) => s.trim());
      pharmacyName = pharmacyName || facParts[0];
      pharmacyLocation = facParts[1];
    } else if (!pharmacistName && !pharmacyName) {
      const facParts = record.facility.split("·").map((s) => s.trim());
      if (facParts.length >= 2) {
        pharmacistName = facParts[0];
        const pharmacyParts = facParts[1].split(",").map((s) => s.trim());
        pharmacyName = pharmacyParts[0];
        pharmacyLocation = pharmacyParts.slice(1).join(", ") || undefined;
      } else if (isDispensed || Boolean(record.pharmacistId)) {
        pharmacyName = record.facility;
      }
    }
  }

  return {
    rxCode,
    addedDate: record.date,
    dispensedDate: record.dispensedDate || (isDispensed ? record.date : undefined),
    origin,
    status,
    doctorId: record.doctorId,
    doctorName,
    doctorSpecialty,
    pharmacistId: record.pharmacistId || slugifyName(pharmacistName),
    pharmacistName,
    pharmacyName,
    pharmacyLocation,
    instructions,
    medications,
  };
}

export function PrescriptionDetailsModal({
  isOpen,
  record,
  onClose,
}: PrescriptionDetailsModalProps) {
  useLockBodyScroll(isOpen);
  const { dict, dir, language } = useLanguage();
  const messages = dict.patient.messages;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !record) return null;

  const meta = derivePrescriptionMeta(record);

  const badgeLabel =
    meta.status === "dispensed"
      ? messages.DISPENSED
      : meta.status === "patient_added"
        ? messages["ADDED BY PATIENT"]
        : language === "ar"
          ? messages.Pending
          : messages.Pending.toUpperCase();

  const hasDoctor = Boolean(meta.doctorName);
  const hasPharmacist = Boolean(meta.pharmacistName || meta.pharmacyName);
  const showProfessionals = meta.origin !== "patient" && (hasDoctor || hasPharmacist);
  const pharmacistSlug = meta.pharmacistId || slugifyName(meta.pharmacistName);

  const pharmacistDisplay = [
    meta.pharmacistName,
    [meta.pharmacyName, meta.pharmacyLocation].filter(Boolean).join(", "),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-900/50 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden"
      onClick={onClose}
      role="presentation"
    >
      <div
        dir={dir}
        role="dialog"
        aria-modal="true"
        aria-labelledby="prescription-details-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#3f4042] border border-[#e9effd] dark:border-[#292b2f] rounded-[16px] px-[24px] py-[22px] shadow-[0px_8px_28px_0px_#02307d2e] w-full max-w-[680px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto custom-scrollbar flex flex-col gap-[16px] text-start animate-in fade-in zoom-in-95 duration-150"
        data-node-id={meta.origin === "patient" ? "1006:9557" : "1006:9485"}
      >
        {/* Dialog header */}
        <div className="flex items-center justify-between gap-[20px] w-full">
          <div className="flex flex-col gap-[5px] min-w-0 flex-1">
            <h2
              id="prescription-details-title"
              className="text-[22px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-normal"
            >
              {messages["Prescription details"]}
            </h2>
            <p className="text-[14px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
              {record.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#d0deff] dark:border-[#4b5563] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] rounded-[8px] px-[17px] py-[9px] shadow-[0px_1px_2px_0px_#0000000d] text-[13px] font-bold text-[#01091e] dark:text-[#fbfeff] cursor-pointer transition-colors shrink-0"
          >
            {messages.Close}
          </button>
        </div>

        <div className="h-px bg-[#e9effd] dark:bg-[#292b2f] w-full shrink-0" />

        {/* Prescription information */}
        <div className="flex flex-col gap-[10px] w-full">
          <div className="flex items-center justify-between gap-3 w-full">
            <h3 className="text-[16px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-normal">
              {messages["Prescription information"]}
            </h3>
            <span className="bg-[#e5efff] dark:bg-[#078bde]/20 rounded-[30px] px-[10px] py-[5px] text-[10px] font-bold text-[#234f97] dark:text-[#7cc1f3] uppercase leading-normal whitespace-nowrap shrink-0">
              {badgeLabel}
            </span>
          </div>

          <div
            className={`grid gap-[12px] w-full ${
              meta.dispensedDate ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2"
            }`}
          >
            <div className="flex flex-col gap-[4px] min-w-0">
              <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                {messages["Prescription ID"]}
              </span>
              <span className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-normal break-words">
                {meta.rxCode}
              </span>
            </div>
            <div className="flex flex-col gap-[4px] min-w-0">
              <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                {messages["Added date"]}
              </span>
              <span className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                {meta.addedDate || "—"}
              </span>
            </div>
            {meta.dispensedDate && (
              <div className="flex flex-col gap-[4px] min-w-0">
                <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                  {messages["Dispensed date"]}
                </span>
                <span className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                  {meta.dispensedDate}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="h-px bg-[#e9effd] dark:bg-[#292b2f] w-full shrink-0" />

        {/* Medication details */}
        <div className="flex flex-col gap-[10px] w-full">
          <h3 className="text-[16px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-normal">
            {messages["Medication details"]}
          </h3>

          {meta.medications.map((med, idx) => (
            <div
              key={`${med.name}-${idx}`}
              className="bg-[#f0f4ff] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[12px] flex flex-col gap-[8px] w-full"
            >
              <p className="text-[14px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                {med.name}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-[10px] w-full">
                <div className="flex flex-col gap-[4px] min-w-0">
                  <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                    {messages.Quantity}
                  </span>
                  <span className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                    {med.quantity || "—"}
                  </span>
                </div>
                <div className="flex flex-col gap-[4px] min-w-0">
                  <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                    {messages.Dosage}
                  </span>
                  <span className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                    {med.dosage || "—"}
                  </span>
                </div>
                <div className="flex flex-col gap-[4px] min-w-0">
                  <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                    {messages.Frequency}
                  </span>
                  <span className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                    {med.frequency || "—"}
                  </span>
                </div>
                <div className="flex flex-col gap-[4px] min-w-0">
                  <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                    {messages.Duration}
                  </span>
                  <span className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                    {med.duration || "—"}
                  </span>
                </div>
              </div>

              {(med.instructions || meta.instructions) && (
                <div className="flex gap-[7px] items-start text-[12px] text-[#41474f] dark:text-[#bacfd7] leading-normal w-full">
                  <span className="font-semibold shrink-0">
                    {messages.Instructions}:
                  </span>
                  <span className="font-normal flex-1 min-w-0">
                    {med.instructions || meta.instructions}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Medical professionals (omitted for patient-added matching 1006:9557) */}
        {showProfessionals && (
          <>
            <div className="h-px bg-[#e9effd] dark:bg-[#292b2f] w-full shrink-0" />
            <div className="flex flex-col gap-[10px] w-full">
              <h3 className="text-[16px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                {messages["Medical professionals"]}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] w-full">
                {hasDoctor && (
                  <div className="flex flex-col gap-[4px] min-w-0">
                    <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                      {messages["Prescribing doctor"]}
                    </span>
                    {meta.doctorId ? (
                      <Link
                        href={`/patient/doctors/${encodeURIComponent(meta.doctorId)}`}
                        onClick={onClose}
                        className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:text-[#078bde] dark:hover:text-[#7cc1f3] hover:underline transition-colors leading-normal"
                      >
                        {meta.doctorName}
                        {meta.doctorSpecialty ? ` · ${meta.doctorSpecialty}` : ""}
                      </Link>
                    ) : (
                      <p className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                        {meta.doctorName}
                        {meta.doctorSpecialty ? ` · ${meta.doctorSpecialty}` : ""}
                      </p>
                    )}
                  </div>
                )}

                {hasPharmacist && (
                  <div className="flex flex-col gap-[4px] min-w-0 pb-[4px]">
                    <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                      {messages["Dispensing pharmacist and pharmacy"]}
                    </span>
                    {pharmacistSlug ? (
                      <Link
                        href={`/patient/pharmacists/${encodeURIComponent(pharmacistSlug)}`}
                        onClick={onClose}
                        className="text-[14px] font-semibold text-[#234f97] dark:text-[#7cc1f3] underline [text-underline-position:from-font] hover:text-[#078bde] transition-colors leading-normal"
                      >
                        {pharmacistDisplay}
                      </Link>
                    ) : (
                      <p className="text-[14px] font-semibold text-[#234f97] dark:text-[#7cc1f3] leading-normal">
                        {pharmacistDisplay}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

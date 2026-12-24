"use client";

import React, { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { useLanguage } from "@/lib/i18n/language-context";
import { VisitMedicationModal } from "./visit-medication-modal";

export interface DoctorVisitMedication {
  name: string;
  dosage?: string;
  frequency?: string;
  duration?: string;
  status?: string;
  rxCode?: string;
  dosageForm?: string;
  prescribedDate?: string;
  relatedVisit?: string;
  instructions?: string;
}

export interface DoctorVisitItem {
  id: string;
  visitCode: string;
  doctorId: string;
  doctorName: string;
  doctorTitle: string;
  specialty: string;
  hospital: string;
  dateTime: string;
  visitType: string;
  symptoms: string;
  diagnosis: string;
  clinicalNotes: string;
  treatmentPlan: string;
  followUpRecommendations: string;
  nextAppointment: string;
  requestedActionsSummary: string;
  medications: DoctorVisitMedication[];
}

interface VisitDetailsModalProps {
  readonly visit: DoctorVisitItem | null;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

/**
 * Visit Details Modal
 * Exact pixel-perfect implementation of Figma Node 999:14365 (944px outer, 656px selected visit column)
 */
export function VisitDetailsModal({
  visit,
  isOpen,
  onClose,
}: VisitDetailsModalProps) {
  const { dict } = useLanguage();
  const messages = dict.patient.messages;
  useLockBodyScroll(isOpen);

  const [selectedMedicationState, setSelectedMedicationState] = useState<{
    visitId: string;
    medication: DoctorVisitMedication;
    index: number;
  } | null>(null);

  const activeSelectedMedication =
    isOpen && visit && selectedMedicationState?.visitId === visit.id
      ? selectedMedicationState
      : null;

  useEffect(() => {
    if (!isOpen || activeSelectedMedication !== null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, activeSelectedMedication]);

  if (!isOpen || !visit) return null;

  const visitTypeLabel =
    messages[visit.visitType as keyof typeof messages] || visit.visitType;

  const localizedDoctorTitle =
    (visit.doctorTitle &&
      messages[visit.doctorTitle as keyof typeof messages]) ||
    visit.doctorTitle;

  const formatMedicationDisplayName = (med: DoctorVisitMedication): string => {
    const rawName = med.name.trim();
    if (/\s*[·•]\s*/.test(rawName)) {
      return rawName.replace(/\s*·\s*(continued|prescribed)\s*$/i, (_, statusKey: string) => {
        const lower = statusKey.toLowerCase();
        if (lower === "continued") return ` · ${messages.vh_continued}`;
        if (lower === "prescribed") return ` · ${messages.vh_prescribed}`;
        return ` · ${statusKey}`;
      });
    }
    if (med.status) {
      const lowerStatus = med.status.trim().toLowerCase();
      const localizedStatus =
        lowerStatus === "continued"
          ? messages.vh_continued
          : lowerStatus === "prescribed"
            ? messages.vh_prescribed
            : med.status;
      return `${rawName} · ${localizedStatus}`;
    }
    return rawName;
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[120] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex justify-center items-center p-4 sm:p-6 overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visit-details-title"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-[944px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] shadow-[0px_16px_48px_0px_rgba(1,9,30,0.23)] text-start flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          data-node-id="999:14365"
          data-name="Visit Details"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header (Figma Node 999:14366) */}
          <div
            className="flex items-center justify-between gap-[20px] p-[20px] sm:p-[24px] w-full shrink-0"
            data-node-id="999:14366"
            data-name="Modal header"
          >
            <div
              className="flex flex-1 flex-col gap-[4px] items-start min-w-0"
              data-node-id="999:14367"
              data-name="Modal title and clinician"
            >
              <h2
                id="visit-details-title"
                className="text-[22px] sm:text-[24px] font-bold leading-[1.25] text-[#01091E] dark:text-[#fbfeff]"
                data-node-id="999:14368"
              >
                {messages["Visit Details"]}
              </h2>
              <p
                className="text-[13px] font-normal leading-[1.5] text-[#41474F] dark:text-[#bacfd7] break-words"
                data-node-id="999:14369"
              >
                {visit.doctorName}
                {localizedDoctorTitle ? ` • ${localizedDoctorTitle}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="bg-white dark:bg-[#2b2b2b] border border-[#E9EFFD] dark:border-[#292b2f] flex h-[40px] min-w-[84px] px-[16px] items-center justify-center rounded-[4px] text-[12px] font-semibold leading-[1.5] text-[#01091E] dark:text-[#fbfeff] hover:bg-[#F5F8FC] dark:hover:bg-[#4a4b4e] transition-colors cursor-pointer shrink-0"
              data-node-id="999:14370"
              data-name="Close visit details"
            >
              <span data-node-id="999:14371">{messages.Close}</span>
            </button>
          </div>

          {/* Header Divider (Figma Node 999:14372) */}
          <div
            className="h-px w-full bg-[#DDE7FF] dark:bg-[#292b2f] shrink-0"
            data-node-id="999:14372"
            data-name="Divider"
          />

          {/* Body (Figma Node 999:14373) */}
          <div
            className="flex-1 min-h-0 overflow-y-auto custom-scrollbar flex items-start p-[20px] sm:p-[24px] w-full"
            data-node-id="999:14373"
            data-name="Visit timeline and selected record"
          >
            {/* Selected Visit Column — 656px exact Figma width (Figma Node 999:14374) */}
            <div
              className="flex flex-col gap-[12px] items-start w-full max-w-[656px]"
              data-node-id="999:14374"
              data-name="Selected visit"
            >
              {/* Selected Visit Heading (Figma Node 999:14375) */}
              <div
                className="flex flex-col gap-[2px] items-start leading-[1.5] w-full"
                data-node-id="999:14375"
                data-name="Selected visit heading"
              >
                <h3
                  className="text-[18px] font-bold leading-[1.5] text-[#01091E] dark:text-[#fbfeff] w-full"
                  data-node-id="999:14376"
                >
                  {visit.dateTime}
                </h3>
                <p
                  className="text-[13px] font-normal leading-[1.5] text-[#41474F] dark:text-[#bacfd7] w-full sm:whitespace-pre-wrap"
                  data-node-id="999:14377"
                >
                  {`${visitTypeLabel}  •  ${visit.visitCode}`}
                </p>
              </div>

              {/* Divider (Figma Node 999:14378) */}
              <div
                className="h-px w-full bg-[#DDE7FF] dark:bg-[#292b2f]"
                data-node-id="999:14378"
                data-name="Divider"
              />

              {/* Diagnosis & Recorded Symptoms (Figma Node 999:14379) */}
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] sm:gap-[20px] items-start leading-[1.5] w-full"
                data-node-id="999:14379"
                data-name="Diagnosis and symptoms"
              >
                <div
                  className="flex flex-col gap-[3px] items-start min-w-0"
                  data-node-id="999:14380"
                  data-name="DIAGNOSIS"
                >
                  <span
                    className="text-[11px] font-semibold leading-[1.5] text-[#41474F] dark:text-[#8b8b8b] uppercase"
                    data-node-id="999:14381"
                  >
                    {messages.DIAGNOSIS}
                  </span>
                  <p
                    className="text-[13px] font-normal leading-[1.5] text-[#41474F] dark:text-[#fbfeff] break-words w-full"
                    data-node-id="999:14382"
                  >
                    {visit.diagnosis || "—"}
                  </p>
                </div>

                <div
                  className="flex flex-col gap-[3px] items-start min-w-0"
                  data-node-id="999:14383"
                  data-name="RECORDED SYMPTOMS"
                >
                  <span
                    className="text-[11px] font-semibold leading-[1.5] text-[#41474F] dark:text-[#8b8b8b] uppercase"
                    data-node-id="999:14384"
                  >
                    {messages["RECORDED SYMPTOMS"]}
                  </span>
                  <p
                    className="text-[13px] font-normal leading-[1.5] text-[#41474F] dark:text-[#fbfeff] break-words w-full"
                    data-node-id="999:14385"
                  >
                    {visit.symptoms || "—"}
                  </p>
                </div>
              </div>

              {/* Prescribed Medications (Figma Node 999:14386) */}
              <div
                className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[4px] p-[12px] flex flex-col gap-[7px] items-start leading-[1.5] w-full"
                data-node-id="999:14386"
                data-name="Prescribed medications"
              >
                <span
                  className="text-[11px] font-semibold leading-[1.5] text-[#41474F] dark:text-[#8b8b8b] uppercase"
                  data-node-id="999:14387"
                >
                  {messages["PRESCRIBED MEDICATIONS"]}
                </span>
                {visit.medications.length === 0 ? (
                  <p className="text-[13px] leading-[1.5] text-[#41474F] dark:text-[#bacfd7]">
                    —
                  </p>
                ) : (
                  <div className="flex flex-col gap-[7px] w-full">
                    {visit.medications.map((med, idx) => (
                      <button
                        key={`${med.name}-${idx}`}
                        type="button"
                        onClick={() =>
                          setSelectedMedicationState({
                            visitId: visit.id,
                            medication: med,
                            index: idx,
                          })
                        }
                        aria-label={`${formatMedicationDisplayName(med)} — ${messages.vh_view_medication_details}`}
                        className="group flex items-center justify-between gap-[12px] w-[calc(100%+12px)] -mx-[6px] px-[6px] py-[4px] -my-[2px] rounded-[4px] text-start hover:bg-[#E7F1FD] dark:hover:bg-[#383a3e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#078BDE] transition-colors cursor-pointer"
                        data-node-id={idx === 0 ? "999:14388" : "999:14391"}
                        data-name={med.name}
                      >
                        <span className="flex flex-col gap-px items-start min-w-0 flex-1">
                          <span
                            className="text-[14px] font-bold leading-[1.5] text-[#01091E] dark:text-[#fbfeff] group-hover:text-[#02307D] dark:group-hover:text-[#7cc1f3] transition-colors break-words w-full"
                            data-node-id={idx === 0 ? "999:14389" : "999:14392"}
                          >
                            {formatMedicationDisplayName(med)}
                          </span>
                          <span
                            className="text-[13px] font-normal leading-[1.5] text-[#41474F] dark:text-[#bacfd7] sm:whitespace-pre-wrap break-words w-full"
                            data-node-id={idx === 0 ? "999:14390" : "999:14393"}
                          >
                            {[med.dosage, med.frequency, med.duration]
                              .filter(Boolean)
                              .join("  •  ") || "—"}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-[4px] text-[11px] font-semibold text-[#02307D] dark:text-[#7cc1f3] opacity-70 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shrink-0">
                          <span className="hidden sm:inline">
                            {messages.vh_view_medication_details}
                          </span>
                          <ChevronRight className="size-[14px] rtl:rotate-180" />
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Doctor's Notes (Figma Node 999:14394) */}
              <div
                className="flex flex-col gap-[3px] items-start leading-[1.5] w-full"
                data-node-id="999:14394"
                data-name="DOCTOR’S NOTES"
              >
                <span
                  className="text-[11px] font-semibold leading-[1.5] text-[#41474F] dark:text-[#8b8b8b] uppercase"
                  data-node-id="999:14395"
                >
                  {messages["DOCTOR'S NOTES"]}
                </span>
                <p
                  className="text-[13px] font-normal leading-[1.5] text-[#41474F] dark:text-[#bacfd7] break-words w-full"
                  data-node-id="999:14396"
                >
                  {visit.clinicalNotes || "—"}
                </p>
              </div>

              {/* Treatment Plan & Recommendations (Figma Node 999:14397) */}
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] sm:gap-[20px] items-start leading-[1.5] w-full"
                data-node-id="999:14397"
                data-name="Treatment plan and recommendations"
              >
                <div
                  className="flex flex-col gap-[3px] items-start min-w-0"
                  data-node-id="999:14398"
                  data-name="TREATMENT PLAN"
                >
                  <span
                    className="text-[11px] font-semibold leading-[1.5] text-[#41474F] dark:text-[#8b8b8b] uppercase"
                    data-node-id="999:14399"
                  >
                    {messages["TREATMENT PLAN"]}
                  </span>
                  <p
                    className="text-[13px] font-normal leading-[1.5] text-[#41474F] dark:text-[#bacfd7] break-words w-full"
                    data-node-id="999:14400"
                  >
                    {visit.treatmentPlan || "—"}
                  </p>
                </div>

                <div
                  className="flex flex-col gap-[3px] items-start min-w-0"
                  data-node-id="999:14401"
                  data-name="RECOMMENDATIONS"
                >
                  <span
                    className="text-[11px] font-semibold leading-[1.5] text-[#41474F] dark:text-[#8b8b8b] uppercase"
                    data-node-id="999:14402"
                  >
                    {messages.RECOMMENDATIONS}
                  </span>
                  <p
                    className="text-[13px] font-normal leading-[1.5] text-[#41474F] dark:text-[#bacfd7] break-words w-full"
                    data-node-id="999:14403"
                  >
                    {visit.followUpRecommendations || "—"}
                  </p>
                </div>
              </div>

              {/* Divider (Figma Node 999:14404) */}
              <div
                className="h-px w-full bg-[#DDE7FF] dark:bg-[#292b2f]"
                data-node-id="999:14404"
                data-name="Divider"
              />

              {/* Next Appointment (Figma Node 999:14405) */}
              <div
                className="flex flex-wrap items-center gap-[12px] leading-[1.5] w-full"
                data-node-id="999:14405"
                data-name="Next appointment"
              >
                <span
                  className="text-[11px] font-semibold leading-[1.5] text-[#41474F] dark:text-[#8b8b8b] uppercase whitespace-nowrap"
                  data-node-id="999:14406"
                >
                  {messages["NEXT APPOINTMENT"]}
                </span>
                <span
                  className="text-[14px] font-medium leading-[1.5] text-[#01091E] dark:text-[#fbfeff]"
                  data-node-id="999:14407"
                >
                  {visit.nextAppointment || "—"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Medication Read-Only Details Modal (Figma Node 583:6370, z-[130]) */}
      <VisitMedicationModal
        visit={visit}
        medication={activeSelectedMedication?.medication ?? null}
        medicationIndex={activeSelectedMedication?.index ?? 0}
        isOpen={activeSelectedMedication !== null}
        onClose={() => setSelectedMedicationState(null)}
      />
    </>
  );
}

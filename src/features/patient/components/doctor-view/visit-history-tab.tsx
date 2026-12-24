"use client";

import React, { useState } from "react";
import Image from "next/image";
import { History, Eye } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatNumber } from "@/lib/i18n/formatters";
import { DoctorVisitItem, VisitDetailsModal } from "./visit-details-modal";

interface VisitHistoryTabProps {
  readonly isDemo?: boolean;
  readonly visits?: DoctorVisitItem[];
  readonly isLoading?: boolean;
}

export function VisitHistoryTab({
  isDemo = false,
  visits = [],
  isLoading = false,
}: VisitHistoryTabProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const [selectedVisit, setSelectedVisit] = useState<DoctorVisitItem | null>(null);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 w-full">
        {[1, 2].map((s) => (
          <div
            key={s}
            className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] p-6 h-[240px] animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!isDemo && visits.length === 0) {
    return (
      <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-8 text-center flex flex-col items-center gap-2">
        <History className="size-6 text-[#078BDE] dark:text-[#34d8e1]" />
        <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">
          {messages["Visit History Unavailable"]}
        </h3>
        <p className="text-xs text-[#667085] dark:text-[#bacfd7] max-w-md">
          {messages.vh_no_consultations_yet}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[20px] text-start w-full" data-node-id="999:14155">
      {/* Section heading matching Figma Node 999:14156 */}
      <div className="flex items-start justify-between gap-[12px] min-h-[56px]" data-node-id="999:14156">
        <div className="flex items-start gap-[12px]">
          <div className="size-[23px] shrink-0 mt-1" data-node-id="999:14157">
            <Image
              src="/assets/figma/updates/history-navy.svg"
              alt=""
              width={23}
              height={23}
              unoptimized
              className="size-full object-contain"
            />
          </div>
          <div className="flex flex-col gap-[6px] text-start" data-node-id="999:14159">
            <h2
              className="text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]"
              data-node-id="999:14160"
            >
              {messages["Visit History"]}
            </h2>
            <p
              className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]"
              data-node-id="999:14161"
            >
              {messages["Your complete consultation timeline. Newest visits first."]}
            </p>
          </div>
        </div>
        <div
          className="bg-[#EFF8FE] dark:bg-[#078bde]/15 px-[12px] py-[5px] rounded-[100px] shrink-0"
          data-node-id="999:14162"
        >
          <span
            className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3] leading-normal"
            data-node-id="999:14163"
          >
            {formatNumber(visits.length, language)}
          </span>
        </div>
      </div>

      {/* Chronological Visit Timeline with Left Vertical Rail (Figma Node 999:14164) */}
      <div className="flex flex-col w-full" data-node-id="999:14164">
        {visits.map((v, idx) => {
          const isLast = idx === visits.length - 1;
          const visitTypeLabel =
            messages[v.visitType as keyof typeof messages] || v.visitType;
          const metaLine = [v.visitCode, v.doctorName, v.doctorTitle, v.hospital]
            .filter(Boolean)
            .join(" • ");

          return (
            <div key={v.id} className="relative flex items-stretch gap-[16px] w-full">
              {/* Timeline Rail (Figma Node 999:14166) */}
              <div className="hidden sm:flex flex-col items-center w-[24px] shrink-0 pt-2">
                <div className="size-[12px] relative shrink-0 z-10">
                  <Image
                    src="/assets/figma/updates/visit-marker.svg"
                    alt=""
                    width={12}
                    height={12}
                    unoptimized
                    className="size-full object-contain"
                  />
                </div>
                {!isLast && (
                  <span className="w-[2px] flex-1 bg-[#D0DEFF] dark:bg-[#078bde]/30 mt-1" />
                )}
              </div>

              {/* Visit Card Spacing & Card */}
              <div className={`flex-1 min-w-0 ${isLast ? "" : "pb-[24px]"}`}>
                <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] p-5 sm:p-[24px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col gap-[16px] text-start w-full">
                  {/* Date & Visit Type */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.5]">
                      {v.dateTime}
                    </h3>
                    <span className="bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3] text-[12px] font-semibold px-[10px] py-[5px] rounded-[4px] whitespace-nowrap">
                      {visitTypeLabel}
                    </span>
                  </div>

                  {/* Meta line */}
                  <p className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-[1.5]">
                    {metaLine}
                  </p>

                  {/* Symptoms & Diagnosis */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px_24px]">
                    <div className="flex flex-col gap-[4px]">
                      <span className="text-[11px] font-semibold text-[#41474F] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                        {messages["RECORDED SYMPTOMS"]}
                      </span>
                      <p className="text-[14px] text-[#01091E] dark:text-[#fbfeff] font-medium leading-[1.5]">
                        {v.symptoms || "—"}
                      </p>
                    </div>

                    <div className="flex flex-col gap-[4px]">
                      <span className="text-[11px] font-semibold text-[#41474F] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                        {messages.DIAGNOSIS}
                      </span>
                      <p className="text-[14px] text-[#01091E] dark:text-[#fbfeff] font-medium leading-[1.5]">
                        {v.diagnosis || "—"}
                      </p>
                    </div>
                  </div>

                  {/* Clinical Notes */}
                  <div className="flex flex-col gap-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] p-[12px] rounded-[4px]">
                    <span className="text-[11px] font-semibold text-[#41474F] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                      {messages["CLINICAL NOTES"]}
                    </span>
                    <p className="text-[14px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-[1.5]">
                      {v.clinicalNotes || "—"}
                    </p>
                  </div>

                  {/* Recommendations & Next Appointment */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[12px_24px]">
                    <div className="flex flex-col gap-[4px]">
                      <span className="text-[11px] font-semibold text-[#41474F] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                        {messages["FOLLOW-UP RECOMMENDATIONS"]}
                      </span>
                      <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-[1.5]">
                        {v.followUpRecommendations || "—"}
                      </p>
                    </div>

                    <div className="flex flex-col gap-[4px]">
                      <span className="text-[11px] font-semibold text-[#41474F] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                        {messages["NEXT APPOINTMENT"]}
                      </span>
                      <span className="text-[13px] font-semibold text-[#02307D] dark:text-[#7cc1f3] leading-[1.5]">
                        {v.nextAppointment || "—"}
                      </span>
                    </div>
                  </div>

                  {/* Summary & View Details Button (Figma Node 999:14193) */}
                  <div className="flex flex-wrap items-center justify-between gap-[16px] pt-1">
                    <p className="flex-1 min-w-[200px] text-[12px] font-normal text-[#41474F] dark:text-[#8b8b8b] leading-[1.5]">
                      {v.requestedActionsSummary}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedVisit(v)}
                      className="bg-[#078BDE] hover:bg-[#0677BE] h-[40px] px-4 min-w-[130px] rounded-[8px] text-[12px] font-semibold text-white transition-colors flex items-center justify-center gap-[8px] cursor-pointer shrink-0 shadow-xs"
                      data-node-id="999:14195"
                    >
                      <Eye className="size-[16px]" />
                      <span>{messages["View Details"]}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <VisitDetailsModal
        visit={selectedVisit}
        isOpen={Boolean(selectedVisit)}
        onClose={() => setSelectedVisit(null)}
      />
    </div>
  );
}

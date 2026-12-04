"use client";

import React from "react";
import { CheckCircle2, Calendar, FileText, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDateTime, formatDate } from "@/lib/i18n/formatters";

export function ClinicalFollowupTab({ isDemo = false }: { readonly isDemo?: boolean }) {
  const { language, dict } = useLanguage();
  if (!isDemo) {
    return (
      <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-8 text-center flex flex-col items-center gap-2">
        <Calendar className="size-6 text-[#078BDE] dark:text-[#34d8e1]" />
        <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">{dict.patient.messages["Clinical Follow-up Unavailable"]}</h3>
        <p className="text-xs text-[#667085] dark:text-[#bacfd7] max-w-md">
          {dict.patient.messages["Structured follow-up scheduling endpoints are not yet exposed in the backend API."]}
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-[28px] text-start w-full" data-node-id="583:6260">
      {/* Section heading (Figma Node 583:6261) */}
      <div className="flex items-start justify-between gap-[12px] min-h-[56px]" data-node-id="583:6261">
        <div className="flex items-start gap-[12px]">
          <div className="size-[23px] text-[#078BDE] dark:text-[#34d8e1] shrink-0 mt-1" data-node-id="583:6262">
            <CheckCircle2 className="size-[23px]" />
          </div>
          <div className="flex flex-col gap-[6px] text-start" data-node-id="583:6264">
            <h2 className="text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]">
              {dict.patient.messages["Clinical Follow-up"]}
            </h2>
            <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]">
              {dict.patient.messages["Review upcoming steps, lifestyle recommendations, and historical care guidance."]}
            </p>
          </div>
        </div>
        <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 px-[12px] py-[5px] rounded-[100px] shrink-0" data-node-id="583:6267">
          <span className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3] leading-normal">
            4
          </span>
        </div>
      </div>

      {/* Plan Cards 2-Columns (Figma Node 583:6269) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px] w-full" data-node-id="583:6269">
        {/* Card Column 1: Recommended Next Steps (Figma Node 583:6270) */}
        <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[8px] p-6 lg:p-[24px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col gap-[16px] text-start" data-node-id="583:6270">
          <div className="flex items-center gap-[10px] pb-3 border-b border-[#D8DFEB] dark:border-[#292b2f]">
            <Calendar className="size-[18px] text-[#078BDE] dark:text-[#34d8e1]" />
            <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading">
              {dict.patient.messages["Recommended Next Steps"]}
            </h3>
          </div>

          <div className="flex flex-col gap-[12px]">
            {/* Step 1 */}
            <div className="p-[14px] rounded-[6px] bg-[#F5F8FC] dark:bg-[#2b2b2b] border border-[#D8DFEB]/60 dark:border-[#292b2f] flex flex-col gap-[4px]" data-node-id="583:6272">
              <span className="text-[11px] font-bold text-[#02307D] dark:text-[#7cc1f3] uppercase tracking-wider">
                {dict.patient.messages["NEXT CLINIC CONSULTATION"]}
              </span>
              <p className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {formatDateTime("2027-01-28T10:30:00", language)}
              </p>
              <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                Endocrinology Outpatient Clinic, Dar Al Fouad Hospital. Bring current glucose log.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-[14px] rounded-[6px] bg-[#F5F8FC] dark:bg-[#2b2b2b] border border-[#D8DFEB]/60 dark:border-[#292b2f] flex flex-col gap-[4px]" data-node-id="583:6276">
              <span className="text-[11px] font-bold text-[#966000] dark:text-amber-300 uppercase tracking-wider">
                {dict.patient.messages["PENDING LABORATORY TEST"]}
              </span>
              <p className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                Complete HbA1c Blood Panel
              </p>
              <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                Fasting venous draw ordered on 28 Oct 2026. Must be completed at least 3 days before next visit.
              </p>
            </div>
          </div>
        </div>

        {/* Card Column 2: Previous Follow-up Instructions (Figma Node 583:6280) */}
        <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[8px] p-6 lg:p-[24px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col gap-[16px] text-start" data-node-id="583:6280">
          <div className="flex items-center gap-[10px] pb-3 border-b border-[#D8DFEB] dark:border-[#292b2f]">
            <FileText className="size-[18px] text-[#078BDE] dark:text-[#34d8e1]" />
            <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading">
              {dict.patient.messages["Previous Follow-up Instructions"]}
            </h3>
          </div>

          <div className="flex flex-col gap-[12px]">
            {/* Instruction 1 */}
            <div className="p-[14px] rounded-[6px] bg-[#F5F8FC] dark:bg-[#2b2b2b] border border-[#D8DFEB]/60 dark:border-[#292b2f] flex flex-col gap-[4px]" data-node-id="583:6282">
              <span className="text-[11px] font-bold text-[#02307D] dark:text-[#7cc1f3] uppercase tracking-wider">
                {dict.patient.messages["DAILY GLUCOSE MONITORING"]}
              </span>
              <p className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {dict.patient.messages["Log fasting glucose 3 mornings per week"]}
              </p>
              <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                Target fasting range: 90–130 mg/dL. Contact clinic if consecutive readings exceed 180 mg/dL.
              </p>
            </div>

            {/* Instruction 2 */}
            <div className="p-[14px] rounded-[6px] bg-[#F5F8FC] dark:bg-[#2b2b2b] border border-[#D8DFEB]/60 dark:border-[#292b2f] flex flex-col gap-[4px]" data-node-id="583:6286">
              <span className="text-[11px] font-bold text-[#16734E] dark:text-emerald-400 uppercase tracking-wider">
                {dict.patient.messages["ANNUAL THYROID OBSERVATION"]}
              </span>
              <p className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {dict.patient.messages["Ultrasound surveillance in Jul 2027"]}
              </p>
              <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                Nodule remains stable and asymptomatic. Continue annual observation with TSH and ultrasound.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Clinical Record Provenance Notice (Figma Node 583:6290) */}
      <div
        className="p-[16px] rounded-[8px] bg-[#EFF8FE] dark:bg-[#078bde]/15 border border-[#BAE6FD] dark:border-[#078bde]/30 flex items-start gap-[12px] text-start"
        data-node-id="583:6290"
      >
        <div className="size-[20px] text-[#02307D] dark:text-[#34d8e1] shrink-0 mt-0.5" data-node-id="583:6291">
          <Lock className="size-[20px]" />
        </div>
        <div className="flex flex-col gap-[3px] text-start" data-node-id="583:6293">
          <span className="text-[13px] font-semibold text-[#02307D] dark:text-[#fbfeff]">
            {dict.patient.messages["Source and correction guidance"]}
          </span>
          <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-[1.5]">
            These clinical records are anchored cryptographically to PulseID and authored by Dr. Laila Mostafa. To request a correction or update to clinical notes, contact the clinic directly at +20 2 3824 7200.
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { Clock3, Calendar, FileText, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatNumber } from "@/lib/i18n/formatters";
import type { DoctorVisitItem } from "./visit-details-modal";

interface ClinicalFollowupTabProps {
  readonly isDemo?: boolean;
  readonly visits?: DoctorVisitItem[];
  readonly doctorName?: string;
  readonly hospital?: string;
  readonly clinicPhone?: string;
}

export function ClinicalFollowupTab({
  isDemo = false,
  visits = [],
  doctorName,
  hospital,
  clinicPhone,
}: ClinicalFollowupTabProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  const latestVisit = visits[0];

  const nextSteps: Array<{ title: string; meta: string; body: string }> = [];
  if (latestVisit?.nextAppointment && latestVisit.nextAppointment !== "—") {
    nextSteps.push({
      title: messages["Next doctor visit"],
      meta: latestVisit.nextAppointment,
      body:
        latestVisit.followUpRecommendations ||
        latestVisit.clinicalNotes ||
        latestVisit.treatmentPlan ||
        "—",
    });
  }
  if (latestVisit?.treatmentPlan || latestVisit?.requestedActionsSummary) {
    nextSteps.push({
      title: messages["Pending medical requests"],
      meta: latestVisit.dateTime,
      body: latestVisit.treatmentPlan || latestVisit.requestedActionsSummary,
    });
  }

  const previousInstructions = visits
    .filter((v) => v.followUpRecommendations || v.clinicalNotes)
    .map((v) => ({
      id: v.id,
      title: v.diagnosis || v.visitCode,
      meta: v.dateTime,
      body: v.followUpRecommendations || v.clinicalNotes,
    }));

  const totalItems = nextSteps.length + previousInstructions.length;

  if (!isDemo && totalItems === 0) {
    return (
      <div className="flex flex-col gap-[20px] w-full">
        <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-8 text-center flex flex-col items-center gap-2">
          <Calendar className="size-6 text-[#078BDE] dark:text-[#34d8e1]" />
          <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">
            {messages["Clinical Follow-up"]}
          </h3>
          <p className="text-xs text-[#667085] dark:text-[#bacfd7] max-w-md">
            {messages["No follow-up instructions recorded yet."]}
          </p>
        </div>

        <div
          className="p-[16px] rounded-[8px] bg-[#EFF8FE] dark:bg-[#078bde]/15 border border-[#BAE6FD] dark:border-[#078bde]/30 flex items-start gap-[12px] text-start"
          data-node-id="583:6290"
        >
          <div className="size-[20px] text-[#02307D] dark:text-[#34d8e1] shrink-0 mt-0.5" data-node-id="583:6291">
            <Lock className="size-[20px]" />
          </div>
          <div className="flex flex-col gap-[4px] text-start" data-node-id="583:6293">
            <span className="text-[14px] font-semibold text-[#02307D] dark:text-[#fbfeff]" data-node-id="583:6294">
              {messages["Read-only information from your authorized clinical system"]}
            </span>
            <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-[1.5]" data-node-id="583:6295">
              {messages["This record cannot be edited or deleted in the Patient App. Contact your care team if information appears incorrect."]}
              {hospital ? ` (${hospital}${clinicPhone ? ` • ${clinicPhone}` : ""})` : ""}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[20px] text-start w-full" data-node-id="583:6260">
      {/* Section heading (Figma Node 583:6261) */}
      <div className="flex items-start justify-between gap-[12px] min-h-[56px]" data-node-id="583:6261">
        <div className="flex items-start gap-[12px]">
          <div className="size-[23px] text-[#078BDE] dark:text-[#34d8e1] shrink-0 mt-1" data-node-id="583:6262">
            <Clock3 className="size-[23px]" />
          </div>
          <div className="flex flex-col gap-[6px] text-start" data-node-id="583:6264">
            <h2 className="text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]" data-node-id="583:6265">
              {messages["Clinical Follow-up"]}
            </h2>
            <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]" data-node-id="583:6266">
              {messages["Your doctor's previous instructions and recommended next steps."]}
            </p>
          </div>
        </div>
        <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 px-[12px] py-[5px] rounded-[100px] shrink-0" data-node-id="583:6267">
          <span className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3] leading-normal" data-node-id="583:6268">
            {formatNumber(totalItems, language)}
          </span>
        </div>
      </div>

      {/* Plan Cards 2-Columns (Figma Node 583:6269) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px] w-full" data-node-id="583:6269">
        {/* Card Column 1: Recommended next steps (Figma Node 583:6270) */}
        <div
          className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] p-6 lg:p-[24px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col gap-[16px] text-start"
          data-node-id="583:6270"
        >
          <div className="flex items-center gap-[10px]">
            <Calendar className="size-[18px] text-[#078BDE] dark:text-[#34d8e1]" />
            <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading" data-node-id="583:6271">
              {messages["Recommended next steps"]}
            </h3>
          </div>

          {nextSteps.length === 0 ? (
            <p className="text-[13px] text-[#667085] dark:text-[#bacfd7]">
              {messages["No follow-up instructions recorded yet."]}
            </p>
          ) : (
            <div className="flex flex-col gap-[16px]">
              {nextSteps.map((step, idx) => (
                <div
                  key={`${step.title}-${idx}`}
                  className="p-[12px] rounded-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] flex flex-col gap-[6px]"
                >
                  <p className="text-[14px] font-semibold text-[#02307D] dark:text-[#7cc1f3]">
                    {step.title}
                  </p>
                  <p className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
                    {step.meta}
                  </p>
                  <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-[1.5]">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Card Column 2: Previous follow-up instructions (Figma Node 583:6280) */}
        <div
          className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] p-6 lg:p-[24px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col gap-[16px] text-start"
          data-node-id="583:6280"
        >
          <div className="flex items-center gap-[10px]">
            <FileText className="size-[18px] text-[#078BDE] dark:text-[#34d8e1]" />
            <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading" data-node-id="583:6281">
              {messages["Previous follow-up instructions"]}
            </h3>
          </div>

          {previousInstructions.length === 0 ? (
            <p className="text-[13px] text-[#667085] dark:text-[#bacfd7]">
              {messages["No follow-up instructions recorded yet."]}
            </p>
          ) : (
            <div className="flex flex-col gap-[16px]">
              {previousInstructions.map((item) => (
                <div
                  key={item.id}
                  className="p-[12px] rounded-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] flex flex-col gap-[6px]"
                >
                  <p className="text-[14px] font-semibold text-[#02307D] dark:text-[#7cc1f3]">
                    {item.title}
                  </p>
                  <p className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7]">
                    {item.meta}
                  </p>
                  <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-[1.5]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          )}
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
        <div className="flex flex-col gap-[4px] text-start" data-node-id="583:6293">
          <span className="text-[14px] font-semibold text-[#02307D] dark:text-[#fbfeff]" data-node-id="583:6294">
            {messages["Read-only information from your authorized clinical system"]}
          </span>
          <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-[1.5]" data-node-id="583:6295">
            {messages["This record cannot be edited or deleted in the Patient App. Contact your care team if information appears incorrect."]}
            {doctorName || hospital
              ? ` (${[doctorName, hospital, clinicPhone].filter(Boolean).join(" • ")})`
              : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

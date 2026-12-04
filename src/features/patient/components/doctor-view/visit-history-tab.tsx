"use client";

import React from "react";
import { History, Calendar } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDateTime } from "@/lib/i18n/formatters";

export function VisitHistoryTab({ isDemo = false }: { readonly isDemo?: boolean }) {
  const { language, dict } = useLanguage();
  if (!isDemo) {
    return (
      <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-8 text-center flex flex-col items-center gap-2">
        <History className="size-6 text-[#078BDE] dark:text-[#34d8e1]" />
        <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">{dict.patient.messages["Visit History Unavailable"]}</h3>
        <p className="text-xs text-[#667085] dark:text-[#bacfd7] max-w-md">
          {dict.patient.messages["No consultation visit timeline endpoint is exposed in Swagger v1 yet. Check Prescriptions & Tests for live clinical records."]}
        </p>
      </div>
    );
  }
  const visits = [
    {
      id: "VIS-1028",
      date: "2026-10-28T10:30:00",
      meta: "VIS-1028 • Dr. Laila Mostafa • Dar Al Fouad Hospital",
      type: "In-person follow-up",
      symptoms: "Occasional fatigue; no increased thirst or frequent urination.",
      diagnosis: "Type 2 diabetes mellitus • Vitamin D deficiency",
      clinicalNotes:
        "Glucose control has improved. HbA1c 6.8%; BP 124/78 mmHg. Continue the current diabetes plan and begin vitamin D replacement.",
      recommendations: "Continue daily glucose tracking. Repeat HbA1c and attend nutrition counseling.",
      nextAppointment: "2027-01-28T10:30:00",
      footerNote: "Metformin continued • Cholecalciferol prescribed • HbA1c & nutrition referral requested",
    },
    {
      id: "VIS-0715",
      date: "2026-07-15T11:00:00",
      meta: "VIS-0715 • Dr. Laila Mostafa • Dar Al Fouad Hospital",
      type: "In-person follow-up",
      symptoms: "Fatigue improving; mild neck fullness reported.",
      diagnosis: "Type 2 diabetes mellitus",
      clinicalNotes:
        "Home glucose readings are improving. Metformin is well tolerated. Thyroid ultrasound requested for reported neck fullness; no palpable nodule.",
      recommendations: "Continue metformin and balanced meals. Complete the thyroid ultrasound before the next review.",
      nextAppointment: "2026-10-28T10:30:00",
      footerNote: "Thyroid ultrasound requested • Completed 22 Jul 2026; no abnormality reported",
    },
    {
      id: "VIS-0408",
      date: "2026-04-08T09:00:00",
      meta: "VIS-0408 • Dr. Laila Mostafa • Dar Al Fouad Hospital",
      type: "Initial consultation",
      symptoms: "Increased thirst, frequent urination, and persistent fatigue.",
      diagnosis: "Type 2 diabetes mellitus — first diagnosis",
      clinicalNotes:
        "HbA1c 7.4% and fasting glucose 148 mg/dL reviewed. Discussed diagnosis, medication use, nutrition, and home glucose monitoring.",
      recommendations: "Start metformin with meals. Record fasting glucose daily and return in three months.",
      nextAppointment: "2026-07-15T11:00:00",
      footerNote: "Metformin prescribed • Home glucose monitoring explained",
    },
  ];

  return (
    <div className="flex flex-col gap-[20px] text-start w-full" data-node-id="583:5639">
      {/* Section heading matching Figma Node 583:5640 */}
      <div className="flex items-start justify-between gap-[12px] min-h-[56px]" data-node-id="583:5640">
        <div className="flex items-start gap-[12px]">
          <div className="size-[23px] text-[#078BDE] dark:text-[#34d8e1] shrink-0 mt-1" data-node-id="583:5641">
            <History className="size-[23px]" />
          </div>
          <div className="flex flex-col gap-[6px] text-start" data-node-id="583:5643">
            <h2 className="text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]">
              {dict.patient.messages["Visit History"]}
            </h2>
            <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]">
              {dict.patient.messages["Your complete consultation timeline with Dr. Laila Mostafa. Newest visits first."]}
            </p>
          </div>
        </div>
        <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 px-[12px] py-[5px] rounded-[100px] shrink-0" data-node-id="583:5646">
          <span className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3] leading-normal">
            {visits.length}
          </span>
        </div>
      </div>

      {/* Chronological Visit Timeline with Left Vertical Rail (Figma Node 583:5648) */}
      <div className="flex flex-col gap-[20px] w-full" data-node-id="583:5648">
        {visits.map((v, idx) => (
          <div key={v.id} className="relative flex items-stretch gap-5" data-node-id={`583:${5649 + idx * 29}`}>
            {/* Left Blue Timeline Rail */}
            <div className="hidden sm:flex flex-col items-center pt-5 shrink-0" data-node-id="583:5650">
              <span className="size-[11px] rounded-full bg-[#078BDE] ring-4 ring-[#EFF8FE] dark:ring-[#078bde]/20 shrink-0 z-10" />
              {idx < visits.length - 1 && (
                <span className="w-[2px] flex-1 bg-[#B8DDFB] dark:bg-[#078bde]/30 mt-2 -mb-9" />
              )}
            </div>

            <div className="flex-1 bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-6 lg:p-[24px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col gap-[16px] text-start w-full">
              {/* Header: Date + Meta + Type Pill */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-[17px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading">
                    {formatDateTime(v.date, language)}
                  </span>
                  <span className="text-[11px] text-[#667085] dark:text-[#8b8b8b] font-medium">
                    {v.meta}
                  </span>
                </div>
                <span className="bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3] text-[12px] font-semibold px-[12px] py-[4px] rounded-[100px]">
                  {dict.patient.messages[v.type as keyof typeof dict.patient.messages]}
                </span>
              </div>

              {/* Symptoms & Diagnosis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px]">
                <div className="flex flex-col gap-[4px]">
                  <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                    {dict.patient.messages["RECORDED SYMPTOMS"]}
                  </span>
                  <p className="text-[13px] text-[#01091E] dark:text-[#fbfeff] font-semibold leading-[1.5]">
                    {v.symptoms}
                  </p>
                </div>

                <div className="flex flex-col gap-[4px]">
                  <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                    {dict.patient.messages.DIAGNOSIS}
                  </span>
                  <p className="text-[13px] text-[#01091E] dark:text-[#fbfeff] font-semibold leading-[1.5]">
                    {v.diagnosis}
                  </p>
                </div>
              </div>

              {/* Clinical Notes */}
              <div className="flex flex-col gap-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] p-[14px] rounded-[8px]">
                <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                  {dict.patient.messages["CLINICAL NOTES"]}
                </span>
                <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-[1.6]">
                  {v.clinicalNotes}
                </p>
              </div>

              {/* Recommendations & Next Appointment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-[16px] pt-1">
                <div className="flex flex-col gap-[4px]">
                  <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                    {dict.patient.messages["FOLLOW-UP RECOMMENDATIONS"]}
                  </span>
                  <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] font-normal leading-[1.5]">
                    {v.recommendations}
                  </p>
                </div>

                <div className="flex flex-col gap-[4px]">
                  <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider font-sans">
                    {dict.patient.messages["NEXT APPOINTMENT"]}
                  </span>
                  <div className="flex items-center gap-[6px] text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3]">
                    <Calendar className="size-[14px] text-[#078BDE] dark:text-[#34d8e1] sm:hidden" />
                    <span>{formatDateTime(v.nextAppointment, language)}</span>
                  </div>
                </div>
              </div>

              {/* Summary Footer Line */}
              <div className="pt-3 border-t border-[#E6ECF5] dark:border-[#292b2f] text-[12px] text-[#667085] dark:text-[#8b8b8b]">
                {v.footerNote}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

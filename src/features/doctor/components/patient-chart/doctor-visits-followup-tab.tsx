"use client";

import React, { useState } from "react";
import { CalendarCheck2, History, Plus } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { getDoctorCopy } from "@/lib/i18n/dictionaries/doctor";
import { VisitHistoryTab } from "@/features/patient/components/doctor-view/visit-history-tab";
import { ClinicalFollowupTab } from "@/features/patient/components/doctor-view/clinical-followup-tab";
import type { DoctorVisitItem } from "@/features/patient/components/doctor-view/visit-details-modal";

interface DoctorVisitsFollowupTabProps {
  readonly isDemo: boolean;
  readonly visits: DoctorVisitItem[];
  readonly isLoadingVisits: boolean;
  readonly canEditMedicalInfo: boolean;
  readonly onNewConsultation: () => void;
}

/**
 * Organized Visits & Follow-up tab for the Doctor Patient Profile.
 * Brings consultation timeline (1051:6508 VisitDetailsModal), active follow-up plan (583:6260),
 * and the + New Consultation action together cleanly without crowding Medical Information.
 */
export function DoctorVisitsFollowupTab({
  isDemo,
  visits,
  isLoadingVisits,
  canEditMedicalInfo,
  onNewConsultation,
}: DoctorVisitsFollowupTabProps) {
  const { dict } = useLanguage();
  const [subTab, setSubTab] = useState<"consultations" | "followup">("consultations");

  return (
    <div className="flex flex-col gap-6 w-full text-start">
      <div className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab("consultations")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] text-[13px] font-bold transition-colors cursor-pointer ${
              subTab === "consultations"
                ? "bg-[#078BDE] text-white"
                : "bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#4a4b4e] text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50"
            }`}
          >
            <History className="size-3.5" />
            <span>
              {getDoctorCopy(dict.doctor, "Consultations")} ({visits.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab("followup")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] text-[13px] font-bold transition-colors cursor-pointer ${
              subTab === "followup"
                ? "bg-[#078BDE] text-white"
                : "bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#4a4b4e] text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50"
            }`}
          >
            <CalendarCheck2 className="size-3.5" />
            <span>{getDoctorCopy(dict.doctor, "Follow-up Plan")}</span>
          </button>
        </div>

        {canEditMedicalInfo && (
          <button
            type="button"
            onClick={onNewConsultation}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold transition-colors cursor-pointer"
          >
            <Plus className="size-3.5" />
            <span>{getDoctorCopy(dict.doctor, "New Consultation")}</span>
          </button>
        )}
      </div>

      {subTab === "consultations" ? (
        <VisitHistoryTab isDemo={isDemo} visits={visits} isLoading={isLoadingVisits} />
      ) : (
        <ClinicalFollowupTab isDemo={isDemo} visits={visits} />
      )}
    </div>
  );
}

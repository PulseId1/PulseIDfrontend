"use client";

import React from "react";
import { UIChronicDiseaseItem } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatNumber, interpolate } from "@/lib/i18n/formatters";
import { parseChronicConditionRecord } from "../../utils/medical-info-mappers";

interface ChronicConditionsPanelProps {
  readonly conditions: UIChronicDiseaseItem[];
  readonly isDemo?: boolean;
  readonly onAddClick: () => void;
  readonly onEditClick: (item: UIChronicDiseaseItem) => void;
}

export function ChronicConditionsPanel({
  conditions,
  isDemo = false,
  onAddClick,
  onEditClick,
}: ChronicConditionsPanelProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const isAr = language === "ar";

  const getFallbackMeta = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("hypertension")) {
      return {
        subtitle: isAr
          ? "آخر قياس للضغط: 128/82 ملم زئبق (تحت السيطرة) • Omron Evolv BP7000 • اليوم 08:30 ص"
          : "Last BP: 128/82 mmHg (controlled) • Omron Evolv BP7000 • Today at 08:30 AM",
        diagnosisDate: isAr ? "يناير 2025" : "January 2025",
        status: messages.mi_status_active_followup,
        therapy: isAr
          ? "ليسينوبريل 10 ملغ · قرص واحد يوميًا (صباحًا)"
          : "Lisinopril 10mg · 1 tablet daily (morning)",
        severity: isAr ? "خفيف" : "Mild",
        doctor: isAr ? "د. شريف منصور" : "Dr. Sherif Mansour",
      };
    }
    if (lower.includes("asthma")) {
      return {
        subtitle: isAr
          ? "تم التأكيد بفحص وظائف الرئة في مركز البرج التشخيصي • آخر استشارة: نوفمبر 2024"
          : "Verified by spirometry at Al-Borg Diagnostic Center • Last consultation: Nov 2024",
        diagnosisDate: isAr ? "نوفمبر 2024" : "November 2024",
        status: messages.mi_status_stable,
        therapy: isAr
          ? "فنتولين 100 ميكروغرام · بختان عند الحاجة أو قبل المجهود الشديد"
          : "Ventolin 100mcg · 2 puffs as needed or before heavy exercise",
        severity: isAr ? "خفيف متقطع" : "Mild intermittent",
        doctor: messages["Not recorded"],
      };
    }
    return null;
  };

  return (
    <div
      className="flex flex-col gap-[20px] w-full text-start"
      data-node-id="999:11877"
      data-name="Chronic Conditions"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
        <div className="flex flex-col gap-[6px]">
          <div className="flex flex-wrap items-center gap-[10px]">
            <h2 className="text-[22px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight">
              {messages["Chronic Conditions"]}
            </h2>
            <span className="px-[10px] py-[3px] rounded-full bg-[#E1F3FF] dark:bg-[#078bde]/20 text-[#078BDE] dark:text-[#7cc1f3] text-[12px] font-bold whitespace-nowrap">
              {interpolate(messages.mi_active_conditions_badge, {
                count: formatNumber(conditions.length, language),
              })}
            </span>
          </div>
          <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-normal">
            {messages.mi_chronic_subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddClick}
          className="h-[38px] px-[16px] rounded-[8px] border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer shrink-0 self-start sm:self-auto whitespace-nowrap"
        >
          <span>+</span>
          <span>{messages.mi_add_condition_btn}</span>
        </button>
      </div>

      {/* Condition Cards */}
      {conditions.length === 0 ? (
        <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[10px] p-8 text-center text-sm text-[#41474F] dark:text-[#bacfd7]">
          {messages.mi_no_chronic_empty}
        </div>
      ) : (
        <div className="flex flex-col gap-[16px] w-full">
          {conditions.map((item, idx) => {
            const demoMeta = isDemo ? getFallbackMeta(item.name || "") : null;
            const parsed = parseChronicConditionRecord(item);
            const subtitle =
              parsed.freeformNotes ||
              (item.latestReading
                ? `${item.latestReading}${item.connectedDevice ? ` • ${item.connectedDevice}` : ""}`
                : demoMeta?.subtitle || "");
            const diagnosisDate = parsed.diagnosisDate
              ? formatDate(parsed.diagnosisDate, language)
              : demoMeta?.diagnosisDate || messages["Not recorded"];
            const diseaseStatus =
              parsed.diseaseStatus || demoMeta?.status || messages["Not recorded"];
            const currentMeds =
              parsed.currentMeds || demoMeta?.therapy || messages["Not recorded"];
            const severity = parsed.severity || demoMeta?.severity || messages["Not recorded"];
            const treatingDoctor =
              parsed.treatingDoctor || demoMeta?.doctor || messages["Not recorded"];

            return (
              <article
                key={item.id ?? `${item.name}-${idx}`}
                className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[10px] overflow-hidden shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04)] flex flex-col w-full"
              >
                <div className="h-[4px] w-full bg-[#078BDE]" />

                <div className="p-[20px] sm:p-[24px] flex flex-col gap-[16px] w-full">
                  <div className="flex items-start justify-between gap-4 w-full">
                    <div className="flex flex-col gap-[4px] min-w-0 flex-1">
                      <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] leading-snug break-words">
                        {item.name}
                      </h3>
                      {subtitle && (
                        <p className="text-[12.5px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-normal">
                          {subtitle}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onEditClick(item)}
                      className="h-[32px] px-[14px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] hover:bg-slate-50 dark:hover:bg-[#33363b] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] transition-colors cursor-pointer shrink-0"
                    >
                      {messages.Edit}
                    </button>
                  </div>

                  {/* 2-Column Info Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full">
                    <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.mi_diagnosis_date}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {diagnosisDate}
                      </span>
                    </div>

                    <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.mi_disease_status}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {diseaseStatus}
                      </span>
                    </div>

                    <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages["Current Medications"]}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {currentMeds}
                      </span>
                    </div>

                    <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.Severity}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {severity}
                      </span>
                    </div>

                    <div className="sm:col-span-2 bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.mi_treating_doctor}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {treatingDoctor}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

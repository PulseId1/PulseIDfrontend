"use client";

import React from "react";
import { UIPreviousSurgicalProcedureItem } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatNumber, interpolate } from "@/lib/i18n/formatters";
import { parseSurgeryRecord } from "../../utils/medical-info-mappers";

interface SurgeriesPanelProps {
  readonly surgeries: UIPreviousSurgicalProcedureItem[];
  readonly isDemo?: boolean;
  readonly onAddClick: () => void;
  readonly onEditClick: (item: UIPreviousSurgicalProcedureItem) => void;
}

export function SurgeriesPanel({
  surgeries,
  isDemo = false,
  onAddClick,
  onEditClick,
}: SurgeriesPanelProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const isAr = language === "ar";

  const getFallbackMeta = (name: string) => {
    if (name.toLowerCase().includes("append")) {
      return {
        subtitle: isAr
          ? "جراحة بالمنظار • اكتملت المتابعة بعد العملية"
          : "Laparoscopic surgery • Post-operative review completed",
        hospital: isAr ? "مستشفيات جامعة القاهرة" : "Cairo University Hospitals",
        surgeon: isAr ? "د. محمد عادل" : "Dr. Mohamed Adel",
        reason: isAr ? "التهاب الزائدة الدودية الحاد" : "Acute appendicitis",
        complications: isAr
          ? "لا توجد. تم التعافي الكامل والعودة للنشاط الطبيعي والتئام الجروح دون الحاجة لعلاج إضافي."
          : "None. Fully recovered and returned to normal activity. Wounds healed; no ongoing treatment or additional follow-up was required.",
      };
    }
    return null;
  };

  return (
    <div
      className="flex flex-col gap-[20px] w-full text-start"
      data-node-id="999:13165"
      data-name="Previous Surgeries"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
        <div className="flex flex-col gap-[6px]">
          <div className="flex flex-wrap items-center gap-[10px]">
            <h2 className="text-[22px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight">
              {messages["Previous Surgeries"]}
            </h2>
            <span className="px-[10px] py-[3px] rounded-full bg-[#E1F3FF] dark:bg-[#078bde]/20 text-[#078BDE] dark:text-[#7cc1f3] text-[12px] font-bold whitespace-nowrap">
              {interpolate(messages.mi_surgeries_recorded_badge, {
                count: formatNumber(surgeries.length, language),
              })}
            </span>
          </div>
          <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-normal">
            {messages.mi_surgeries_subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddClick}
          className="h-[38px] px-[16px] rounded-[8px] border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer shrink-0 self-start sm:self-auto whitespace-nowrap"
        >
          <span>+</span>
          <span>{messages.mi_add_surgery_btn}</span>
        </button>
      </div>

      {/* Surgery Cards */}
      {surgeries.length === 0 ? (
        <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[10px] p-8 text-center text-sm text-[#41474F] dark:text-[#bacfd7]">
          {messages.mi_no_surgeries_empty}
        </div>
      ) : (
        <div className="flex flex-col gap-[16px] w-full">
          {surgeries.map((item, idx) => {
            const demoMeta = isDemo ? getFallbackMeta(item.name || "") : null;
            const parsed = parseSurgeryRecord(item);
            const subtitle = item.subtitle || demoMeta?.subtitle || "";
            const surgeryDate = parsed.surgeryDate
              ? formatDate(parsed.surgeryDate, language)
              : messages["Not recorded"];
            const hospitalName =
              parsed.hospital || demoMeta?.hospital || messages["Not recorded"];
            const surgeonName =
              parsed.surgeon || demoMeta?.surgeon || messages["Not recorded"];
            const reason = parsed.reason || demoMeta?.reason || messages["Not recorded"];
            const complications =
              parsed.complications ||
              demoMeta?.complications ||
              messages["Not recorded"];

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
                        {messages.mi_surgery_date}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {surgeryDate}
                      </span>
                    </div>

                    <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.mi_hospital_name}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {hospitalName}
                      </span>
                    </div>

                    <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.mi_surgeon_name}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {surgeonName}
                      </span>
                    </div>

                    <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.mi_reason_for_surgery}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {reason}
                      </span>
                    </div>

                    <div className="sm:col-span-2 bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.mi_complications}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff] leading-relaxed">
                        {complications}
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

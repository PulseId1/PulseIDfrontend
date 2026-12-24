"use client";

import React from "react";
import { UIAllergyItem } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatNumber, interpolate } from "@/lib/i18n/formatters";

interface AllergiesPanelProps {
  readonly allergies: UIAllergyItem[];
  readonly isDemo?: boolean;
  readonly onAddClick: () => void;
  readonly onEditClick: (item: UIAllergyItem) => void;
}

export function AllergiesPanel({
  allergies,
  isDemo = false,
  onAddClick,
  onEditClick,
}: AllergiesPanelProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const isAr = language === "ar";

  const translateSeverity = (raw?: string): string => {
    if (!raw) return messages["Not recorded"];
    if (raw === "Life-threatening") return messages.mi_severity_life_threatening;
    if (raw === "Mild") return isAr ? "خفيف" : "Mild";
    if (raw === "Moderate") return isAr ? "متوسط" : "Moderate";
    if (raw === "Severe") return isAr ? "شديد" : "Severe";
    return raw;
  };

  const getFallbackMeta = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("penicillin")) {
      return {
        subtitle: isAr
          ? "حساسية دوائية • مؤكدة في السجل الطبي • نشطة"
          : "Drug allergy • Confirmed in clinical record • Active",
        reaction: isAr ? "صدمة تحسسية (Anaphylaxis)" : "Anaphylaxis",
        severity: messages.mi_severity_life_threatening,
        notes: isAr
          ? "صعوبة في التنفس وتورم وطفح جلدي. يُمنع إعطاء البنسلين أو المضادات الحيوية من فئة البنسلين. أبلغ كل طبيب معالج فورًا."
          : "Breathing difficulty, swelling and hives. Do not administer penicillin or penicillin-class antibiotics. Inform every treating clinician. Seek emergency care for breathing difficulty or throat swelling.",
      };
    }
    if (lower.includes("dust")) {
      return {
        subtitle: isAr
          ? "حساسية بيئية • مرتبطة بالربو المتقطع • نشطة"
          : "Environmental allergy • Associated with intermittent asthma • Active",
        reaction: isAr ? "عطس وتهيّج تنفسي" : "Sneezing & respiratory irritation",
        severity: isAr ? "خفيف" : "Mild",
        notes: isAr
          ? "قد يثير الغبار نوبات أزيز. استخدم أغطية مضادة للحساسية واتبع خطة علاج الربو."
          : "Dust may trigger wheezing. Use allergen-proof bedding and follow the asthma relief plan. Seek urgent care if severe wheezing or breathing difficulty is not relieved by the prescribed inhaler.",
      };
    }
    return null;
  };

  return (
    <div
      className="flex flex-col gap-[20px] w-full text-start"
      data-node-id="1004:5970"
      data-name="Allergies"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
        <div className="flex flex-col gap-[6px]">
          <div className="flex flex-wrap items-center gap-[10px]">
            <h2 className="text-[22px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight">
              {messages.Allergies}
            </h2>
            <span className="px-[10px] py-[3px] rounded-full bg-[#E1F3FF] dark:bg-[#078bde]/20 text-[#078BDE] dark:text-[#7cc1f3] text-[12px] font-bold whitespace-nowrap">
              {interpolate(messages.mi_allergies_logged_badge, {
                count: formatNumber(allergies.length, language),
              })}
            </span>
          </div>
          <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-normal">
            {messages.mi_allergies_subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddClick}
          className="h-[38px] px-[16px] rounded-[8px] border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer shrink-0 self-start sm:self-auto whitespace-nowrap"
        >
          <span>+</span>
          <span>{messages.mi_add_allergy_btn}</span>
        </button>
      </div>

      {/* Allergy Cards */}
      {allergies.length === 0 ? (
        <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[10px] p-8 text-center text-sm text-[#41474F] dark:text-[#bacfd7]">
          {messages.mi_no_allergies_empty}
        </div>
      ) : (
        <div className="flex flex-col gap-[16px] w-full">
          {allergies.map((item, idx) => {
            const demoMeta = isDemo ? getFallbackMeta(item.name || "") : null;
            const subtitle =
              item.category ||
              demoMeta?.subtitle ||
              (item.date ? formatDate(item.date, language) : "");
            const reaction =
              item.reactionType || demoMeta?.reaction || messages["Not recorded"];
            const severity =
              item.severity ? translateSeverity(item.severity) : demoMeta?.severity || messages["Not recorded"];
            const firstOccurrence = item.firstOccurrenceDate
              ? formatDate(item.firstOccurrenceDate, language)
              : item.date
                ? formatDate(item.date, language)
                : messages["Not recorded"];
            const lastOccurrence = item.lastOccurrenceDate
              ? formatDate(item.lastOccurrenceDate, language)
              : messages["Not recorded"];
            const notes =
              item.precautions ||
              item.emergencyWarning ||
              demoMeta?.notes ||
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
                        {messages.mi_reaction_type}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {reaction}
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

                    <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.mi_first_occurrence_date}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {firstOccurrence}
                      </span>
                    </div>

                    <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages.mi_last_occurrence_date}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {lastOccurrence}
                      </span>
                    </div>

                    <div className="sm:col-span-2 bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[11px] flex flex-col gap-[3px]">
                      <span className="text-[11px] font-normal text-[#59616C] dark:text-[#8b8b8b]">
                        {messages["Additional Notes"]}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff] leading-relaxed">
                        {notes}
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

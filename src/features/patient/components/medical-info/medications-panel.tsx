"use client";

import React from "react";
import Image from "next/image";
import { UICurrentMedicationItem } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatNumber, interpolate } from "@/lib/i18n/formatters";
import { parseMedicationRecord } from "../../utils/medical-info-mappers";

interface MedicationsPanelProps {
  readonly medications: UICurrentMedicationItem[];
  readonly isDemo?: boolean;
  readonly onAddClick: () => void;
  readonly onEditClick: (item: UICurrentMedicationItem) => void;
}

export function MedicationsPanel({
  medications,
  isDemo = false,
  onAddClick,
  onEditClick,
}: MedicationsPanelProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const isAr = language === "ar";

  const getFallbackMeta = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("lisinopril")) {
      return {
        statusPill: isAr
          ? "وصفة نشطة • علاج طويل الأمد"
          : "Active prescription • Long-Term Maintenance",
        isPrn: false,
        subtitle: isAr
          ? "ارتفاع ضغط الدم الخفيف • دواء فموي"
          : "Mild hypertension • Oral medication",
        dosage: isAr ? "قرص 10 ملغ" : "10 mg tablet",
        dosageDetail: isAr ? "قرص واحد لكل جرعة" : "1 tablet per dose",
        frequency: isAr ? "مرة يوميًا • صباحًا" : "Once daily • Morning",
        frequencyDetail: isAr ? "علاج وقائي يومي" : "Daily maintenance therapy",
        instructions: isAr ? "تناول قرصًا واحدًا يوميًا مع وجبة." : "Take 1 tablet daily with a meal.",
        instructionsDetail: isAr
          ? "استمر في متابعة ضغط الدم في المنزل كما هو مسجّل في خطة الرعاية."
          : "Continue home blood pressure monitoring as recorded in the care plan.",
        assigned: isAr ? "د. شريف منصور" : "Dr. Sherif Mansour",
        dispensed: isAr ? "صيدلية العزبي (متزامن)" : "El-Ezaby Pharmacy (Synced)",
        rxFooter: isAr
          ? "الوصفة: مستمرة • تجديد تلقائي"
          : "Prescription: Ongoing • Auto-Renewing",
      };
    }
    if (lower.includes("ventolin")) {
      return {
        statusPill: isAr ? "نشط • عند الحاجة (PRN)" : "Active • PRN (As Needed)",
        isPrn: true,
        subtitle: isAr
          ? "ربو خفيف متقطع • سالبوتامول للاستنشاق"
          : "Mild intermittent asthma • Inhaled salbutamol",
        dosage: isAr ? "100 ميكروغرام لكل بخة" : "100 mcg per puff",
        dosageDetail: isAr ? "بختان لكل جرعة" : "2 puffs per dose",
        frequency: isAr ? "PRN • عند الحاجة" : "PRN • As needed",
        frequencyDetail: isAr
          ? "بخاخ إسعافي؛ غير مجدول يوميًا"
          : "Relief inhaler; not scheduled daily",
        instructions: isAr
          ? "بختان عند الحاجة للأزيز أو قبل المجهود الشديد."
          : "2 puffs as needed for wheezing or prior to heavy exercise.",
        instructionsDetail: isAr
          ? "اتبع خطة الربو واطلب الرعاية العاجلة إذا استمرت صعوبة التنفس."
          : "Follow the asthma action plan. Seek urgent care if breathing difficulty persists.",
        assigned: "",
        verifiedLabel: isAr
          ? "موثّق عبر سجل الرعاية التنفسية"
          : "Verified through respiratory care record",
        dispensed: isAr ? "شبكة صيدليات البرج" : "Al-Borg Pharmacy Network",
        rxFooter: isAr
          ? "الوصفة: مستمرة (نشطة حتى ديسمبر 2026)"
          : "Prescription: Ongoing (Active through Dec2026)",
      };
    }
    return null;
  };

  return (
    <div
      className="flex flex-col gap-[20px] w-full text-start"
      data-node-id="567:2348"
      data-name="Current Medications"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
        <div className="flex flex-col gap-[6px]">
          <div className="flex flex-wrap items-center gap-[10px]">
            <h2 className="text-[22px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight">
              {messages["Current Medications"]}
            </h2>
            <span className="px-[10px] py-[3px] rounded-full bg-[#E1F3FF] dark:bg-[#078bde]/20 text-[#078BDE] dark:text-[#7cc1f3] text-[12px] font-bold whitespace-nowrap">
              {interpolate(messages.mi_medications_active_badge, {
                count: formatNumber(medications.length, language),
              })}
            </span>
          </div>
          <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-normal">
            {messages.mi_medications_subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddClick}
          className="h-[38px] px-[16px] rounded-[8px] border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer shrink-0 self-start sm:self-auto whitespace-nowrap"
        >
          <span>+</span>
          <span>{messages["Add Medication"]}</span>
        </button>
      </div>

      {/* Medication Cards */}
      {medications.length === 0 ? (
        <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] p-8 text-center text-sm text-[#41474F] dark:text-[#bacfd7]">
          {messages.mi_no_medications_empty}
        </div>
      ) : (
        <div className="flex flex-col gap-[16px] w-full">
          {medications.map((item, idx) => {
            const demoMeta = isDemo ? getFallbackMeta(item.name || "") : null;
            const parsed = parseMedicationRecord(item);
            const rawStatusText = parsed.clinicalStatus || demoMeta?.statusPill || "";
            const statusText = rawStatusText || messages["Not recorded"];
            const isPrn =
              demoMeta?.isPrn || rawStatusText.toLowerCase().includes("prn");
            const subtitle =
              item.subtitle ||
              demoMeta?.subtitle ||
              (item.date ? formatDate(item.date, language) : "");
            const dosage =
              parsed.dosage || demoMeta?.dosage || messages["Not recorded"];
            const dosageDetail = item.dosageDetail || demoMeta?.dosageDetail || "";
            const frequency =
              parsed.frequency || demoMeta?.frequency || messages["Not recorded"];
            const frequencyDetail =
              item.frequencyDetail || demoMeta?.frequencyDetail || "";
            const instructions =
              parsed.instructions || demoMeta?.instructions || messages["Not recorded"];
            const instructionsDetail = demoMeta?.instructionsDetail || "";
            const assignedBy = item.assignedBy || demoMeta?.assigned || "";
            const dispensed = item.pharmacy || demoMeta?.dispensed || "";
            const rxFooter =
              item.prescriptionStatus ||
              demoMeta?.rxFooter ||
              (item.date ? formatDate(item.date, language) : "");

            return (
              <article
                key={item.id ?? `${item.name}-${idx}`}
                className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] p-[20px] sm:p-[24px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04)] flex flex-col gap-[16px] w-full"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3 w-full">
                  <div className="flex items-start gap-[14px] min-w-0 flex-1">
                    <div className="size-[40px] rounded-[8px] bg-[#E1F3FF] dark:bg-[#078bde]/20 flex items-center justify-center shrink-0">
                      <Image
                        src="/assets/figma/updates/medinfo-medication-card-icon.svg"
                        alt=""
                        width={20}
                        height={20}
                        unoptimized
                        className="size-[20px] object-contain dark:invert dark:brightness-150"
                      />
                    </div>

                    <div className="flex flex-col gap-[4px] min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-[10px]">
                        <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] leading-snug">
                          {item.name}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1.5 px-[10px] py-[2px] rounded-full text-[11px] font-bold whitespace-nowrap ${
                            isPrn
                              ? "bg-[#EAF7EF] dark:bg-emerald-950/60 text-[#047857] dark:text-emerald-300"
                              : "bg-[#EFF8FE] dark:bg-[#078bde]/20 text-[#078BDE] dark:text-[#7cc1f3]"
                          }`}
                        >
                          <span
                            className={`size-[6px] rounded-full ${
                              isPrn ? "bg-[#047857] dark:bg-emerald-400" : "bg-[#078BDE] dark:bg-[#7cc1f3]"
                            }`}
                          />
                          <span>{statusText}</span>
                        </span>
                      </div>
                      {subtitle && (
                        <p className="text-[12.5px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-normal">
                          {subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEditClick(item)}
                    aria-label={`${messages.Edit} ${item.name}`}
                    className="p-2 rounded-[6px] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer shrink-0"
                  >
                    <Image
                      src="/assets/figma/updates/medinfo-edit-pencil.svg"
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                      className="size-[16px] dark:invert dark:brightness-150"
                    />
                  </button>
                </div>

                {/* Dosage & Frequency */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full">
                  <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[12px] flex flex-col gap-[3px]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#8b8b8b]">
                      {messages.mi_prescribed_dosage_upper}
                    </span>
                    <span className="text-[14px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                      {dosage}
                    </span>
                    {dosageDetail && (
                      <span className="text-[11.5px] text-[#41474F] dark:text-[#bacfd7]">
                        {dosageDetail}
                      </span>
                    )}
                  </div>

                  <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[12px] flex flex-col gap-[3px]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#8b8b8b]">
                      {messages.mi_frequency_upper}
                    </span>
                    <span className="text-[14px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                      {frequency}
                    </span>
                    {frequencyDetail && (
                      <span className="text-[11.5px] text-[#41474F] dark:text-[#bacfd7]">
                        {frequencyDetail}
                      </span>
                    )}
                  </div>

                  <div className="sm:col-span-2 bg-[#F5F8FC] dark:bg-[#2b2b2b] rounded-[8px] px-[14px] py-[12px] flex flex-col gap-[3px]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#8b8b8b]">
                      {messages.mi_admin_instructions_upper}
                    </span>
                    <span className="text-[13.5px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                      {instructions}
                    </span>
                    {instructionsDetail && (
                      <span className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                        {instructionsDetail}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer telemetry */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[12px]">
                  <div className="flex flex-wrap items-center gap-2 text-[#41474F] dark:text-[#bacfd7]">
                    <Image
                      src="/assets/figma/updates/medinfo-shield-check.svg"
                      alt=""
                      width={15}
                      height={15}
                      unoptimized
                      className="size-[15px] shrink-0 dark:invert dark:brightness-150"
                    />
                    {assignedBy ? (
                      <span>
                        {messages.mi_assigned_therapy_prefix}{" "}
                        <strong className="text-[#01091E] dark:text-[#fbfeff]">
                          {assignedBy}
                        </strong>
                      </span>
                    ) : demoMeta?.verifiedLabel ? (
                      <span>{demoMeta.verifiedLabel}</span>
                    ) : null}

                    {dispensed && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span>
                          {messages.mi_dispensed_prefix} {dispensed}
                        </span>
                      </>
                    )}
                  </div>

                  {rxFooter && (
                    <span className="text-[12px] font-bold text-[#078BDE] dark:text-[#7cc1f3] whitespace-nowrap">
                      {rxFooter}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import React from "react";
import { Eye, X } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";

export interface ReadonlyRecordItem {
  id: string;
  title: string;
  dosageForm?: string;
  status: "Active" | "Pending" | "Completed";
  type: "prescription" | "test";
  dosage?: string;
  prescribedDate?: string;
  duration?: string;
  relatedVisit?: string;
  requestType?: string;
  followUpDate?: string;
  instructions: string;
  authorText: string;
}

interface ReadonlyRecordModalProps {
  item: ReadonlyRecordItem | null;
  isOpen: boolean;
  onClose: () => void;
  patientName?: string;
  patientId?: string;
}

export function ReadonlyRecordModal({
  item,
  isOpen,
  onClose,
  patientName,
  patientId,
}: ReadonlyRecordModalProps) {
  const { isDemo, userName, userId } = useAuth();
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  if (!isOpen || !item) return null;

  const formatEmbeddedDates = (text: string) =>
    text.replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\b/g, (match, day, month, year) => {
      const monthIndex = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(month);
      return monthIndex < 0
        ? match
        : formatDate(new Date(Number(year), monthIndex, Number(day), 12), language);
    });
  const formatDuration = (value?: string) => {
    if (!value) return messages.Ongoing;
    const ongoing = value.match(/^Ongoing • Reviewed (.+)$/);
    if (ongoing) {
      return `${messages.Ongoing} • ${messages.Reviewed} ${formatEmbeddedDates(ongoing[1])}`;
    }
    const throughDate = value.match(/^(\d+ weeks) • Through (.+)$/);
    if (throughDate) {
      return `${throughDate[1]} • ${messages.Through} ${formatEmbeddedDates(throughDate[2])}`;
    }
    return formatEmbeddedDates(value);
  };
  const formatFollowUpDate = (value?: string) => {
    if (!value) return "—";
    const prefixedDate = value.match(/^(By|Completed)\s+(.+)$/);
    if (!prefixedDate) return formatEmbeddedDates(value);
    return `${messages[prefixedDate[1] as "By" | "Completed"]} ${formatEmbeddedDates(prefixedDate[2])}`;
  };
  const isPrescription = item.type === "prescription";
  const resolvedPatientName =
    patientName || (isDemo ? "Ahmed Hassan" : userName || messages["Authenticated Patient"]);
  const resolvedPatientId = patientId || (isDemo ? "PID-8924-EGY" : userId || "—");
  const facilityLine = isDemo
    ? `Dar Al Fouad Hospital • ${messages["Authorized clinical system"]}`
    : `PulseID ${messages["Authorized Clinical Network"]}`;

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-900/50 dark:bg-black/75 backdrop-blur-xs flex justify-center items-center p-4 sm:p-6 pt-16 sm:pt-20 overflow-y-auto custom-scrollbar"
      style={{ fontFamily: "var(--font-inter, Inter), sans-serif" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[540px] bg-white dark:bg-[#3f4042] rounded-[16px] p-6 sm:p-[28px] shadow-2xl border border-[#D8DFEB] dark:border-[#292b2f] animate-in fade-in zoom-in-95 duration-200 text-start flex flex-col gap-[18px]"
        data-node-id="583:6486"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header matching Figma Node 583:6486 */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-[#02307D] dark:text-[#7cc1f3] tracking-wider uppercase">
            {messages["CLINICAL RECORD • READ ONLY"]}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={messages["Close modal"]}
            className="size-[28px] rounded-full hover:bg-slate-100 dark:hover:bg-[#2b2b2b] flex items-center justify-center text-slate-400 dark:text-[#8b8b8b] hover:text-slate-700 dark:hover:text-[#fbfeff] transition-colors cursor-pointer"
          >
            <X className="size-[16px]" />
          </button>
        </div>

        {/* Title & Status Row */}
        <div className="flex flex-col gap-[8px]">
          <h2 className="text-[22px] sm:text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-snug">
            {item.title}
          </h2>

          <div className="flex items-center gap-[12px]">
            <span className="text-[13px] font-mono font-semibold text-[#02307D] dark:text-[#7cc1f3]">
              {item.id}
            </span>
            <span
              className={`px-[10px] py-[2px] rounded-[100px] text-[12px] font-semibold ${
                item.status === "Active" || item.status === "Completed"
                  ? "bg-[#EAF7EF] dark:bg-emerald-950/60 text-[#16734E] dark:text-emerald-300"
                  : "bg-[#FFF6DE] dark:bg-amber-950/60 text-[#966000] dark:text-amber-300"
              }`}
            >
              {messages[item.status]}
            </span>
          </div>
        </div>

        {/* Clean Borderless 2x2 Metadata Grid (Figma Node 583:6377 / 583:6486) */}
        <div className="grid grid-cols-2 gap-x-[24px] gap-y-[16px] pt-1">
          {isPrescription ? (
            <>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                  {messages["DOSAGE & FREQUENCY"]}
                </span>
                <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {item.dosage || "—"}
                </span>
              </div>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                  {messages["PRESCRIBED DATE"]}
                </span>
                <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {item.prescribedDate ? formatEmbeddedDates(item.prescribedDate) : "—"}
                </span>
              </div>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                  {messages.DURATION}
                </span>
                <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {item.duration ? formatDuration(item.duration) : "—"}
                </span>
              </div>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                  {messages["RELATED VISIT"]}
                </span>
                <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {item.relatedVisit ? formatEmbeddedDates(item.relatedVisit) : "—"}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                  {messages["REQUEST TYPE"]}
                </span>
                <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {item.requestType || "—"}
                </span>
              </div>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                  {messages["REQUEST DATE"]}
                </span>
                <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {item.prescribedDate ? formatEmbeddedDates(item.prescribedDate) : "—"}
                </span>
              </div>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                  {messages["RELATED VISIT"]}
                </span>
                <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {item.relatedVisit ? formatEmbeddedDates(item.relatedVisit) : "—"}
                </span>
              </div>
              <div className="flex flex-col gap-[3px]">
                <span className="text-[10px] font-bold text-[#667085] dark:text-[#8b8b8b] uppercase tracking-wider">
                  {messages["FOLLOW-UP DATE"]}
                </span>
                <span className="text-[13px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {item.followUpDate ? formatFollowUpDate(item.followUpDate) : "—"}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Doctor's instructions soft-blue box matching Figma 583:6486 */}
        <div className="bg-[#EFF8FE] dark:bg-[#2b2b2b] rounded-[10px] p-[16px] flex flex-col gap-[6px] border border-transparent dark:border-[#292b2f]">
          <span className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3]">
            {messages["Doctor's instructions"]}
          </span>
          <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-[1.6]">
            {item.instructions}
          </p>
        </div>

        {/* 3-Line Author Provenance */}
        <div className="flex flex-col gap-[3px] text-[12px] text-[#41474F] dark:text-[#bacfd7]">
          <p>{item.authorText}</p>
          <p>{facilityLine}</p>
          <p>{messages["Patient:"]} {resolvedPatientName} • {resolvedPatientId}</p>
        </div>

        <p className="text-[12px] text-[#667085] dark:text-[#8b8b8b] leading-[1.5]">
          {messages["This record cannot be edited or deleted in the Patient App. Contact your care team if information appears incorrect."]}
        </p>

        {/* Bottom-left primary Close record button matching Figma */}
        <div className="pt-1 flex justify-start">
          <button
            type="button"
            onClick={onClose}
            aria-label={messages["Close record"]}
            className="h-[40px] px-[20px] rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold transition-colors flex items-center justify-center gap-[8px] cursor-pointer shadow-xs"
          >
            <Eye className="size-[16px]" />
            {messages["Close record"]}
          </button>
        </div>
      </div>
    </div>
  );
}

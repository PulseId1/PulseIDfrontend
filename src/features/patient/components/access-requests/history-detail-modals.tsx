"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Eye, FileText, Pencil, ShieldCheck, X } from "lucide-react";
import { AccessRequestItem } from "@/lib/api/patient-types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatNumber, interpolate } from "@/lib/i18n/formatters";

interface PermissionDetailsModalProps {
  readonly request: AccessRequestItem | null;
  readonly doctorHref: string | null;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

interface ReasonForVisitModalProps {
  readonly request: AccessRequestItem | null;
  readonly doctorHref: string | null;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

function useModalEscape(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);
}

function formatDateSafe(value: string | undefined, language: "en" | "ar", fallback: string): string {
  if (!value || value === "—") return fallback;
  const formatted = formatDate(value, language);
  return formatted || value;
}

export function PermissionDetailsModal({
  request,
  doctorHref,
  isOpen,
  onClose,
}: PermissionDetailsModalProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  useModalEscape(isOpen, onClose);

  if (!isOpen || !request) return null;

  const isEdit = request.permissionLevel?.toLowerCase().includes("edit") ?? false;
  const isApproved = request.status === "approved";

  const translateCategory = (category: string) => {
    const map: Record<string, string> = {
      "Medical History": messages["Medical History"],
      "Lab Tests": messages["Lab Tests"],
      Prescriptions: messages.Prescriptions,
      Allergies: messages.Allergies,
      "Diagnoses & Conditions": messages["Diagnoses & Conditions"],
      "Medical Records": messages["Medical Records"],
      "Current Medications": messages["Current Medications"],
      Radiology: messages.Radiology,
      "Chronic Conditions": messages["Chronic Conditions"],
    };
    return map[category] || category;
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="permission-details-modal-title"
    >
      <div
        className="w-full max-w-[560px] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] overflow-hidden shadow-2xl my-auto text-start"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[4px] w-full bg-[#078BDE]" />

        <div className="p-[24px] flex flex-col gap-[18px]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <h2
                id="permission-details-modal-title"
                className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight"
              >
                {messages.vh_permission_details_title}
              </h2>
              <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7]">
                {messages.vh_permission_details_subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={messages.Close}
              className="size-[32px] rounded-[6px] bg-[#F1F3FF] dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#4b5563] text-[#01091E] dark:text-[#fbfeff] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="h-px bg-[#DDE7FF] dark:bg-[#292b2f] w-full" />

          {/* Doctor + Request ID */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F5F8FC] dark:bg-[#2b2b2b] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[8px] p-[14px]">
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[15px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                {request.doctorName}
              </span>
              <span className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                {request.doctorSpecialty} • {request.hospitalClinic}
              </span>
            </div>
            <span
              dir="ltr"
              className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#4b5563] text-[#02307D] dark:text-[#7cc1f3] shrink-0"
            >
              {request.requestId}
            </span>
          </div>

          {/* Permission Level */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#8b8b8b]">
              {messages.vh_permission_level_label}
            </span>
            <div
              className={`rounded-[8px] p-[12px] border flex items-start gap-2.5 ${
                isEdit
                  ? "bg-[#F3EEFA] dark:bg-purple-950/50 border-[#DDD6FE] dark:border-purple-800/60 text-[#7350A2] dark:text-purple-200"
                  : "bg-[#EFF8FE] dark:bg-[#078bde]/15 border-[#BFDFFF] dark:border-[#078bde]/30 text-[#02307D] dark:text-[#7cc1f3]"
              }`}
            >
              {isEdit ? (
                <Pencil className="size-4 shrink-0 mt-0.5" />
              ) : (
                <Eye className="size-4 shrink-0 mt-0.5" />
              )}
              <div className="flex flex-col gap-0.5">
                <span className="text-[13px] font-bold">
                  {isEdit ? messages["Edit permission"] : messages["View permission"]}
                </span>
                <span className="text-[12px] opacity-90">
                  {isEdit ? messages.vh_edit_capability : messages.vh_view_only_capability}
                </span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#8b8b8b]">
              {isApproved
                ? messages.vh_included_categories_approved
                : messages.vh_included_categories_requested}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {request.permissions.map((perm) => (
                <div
                  key={perm.category}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] bg-[#F8FAFD] dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f]"
                >
                  <span className="text-[13px] font-medium text-[#01091E] dark:text-[#fbfeff] flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-[#078BDE] dark:text-[#34d8e1] shrink-0" />
                    <span>{translateCategory(perm.category)}</span>
                  </span>
                  {typeof perm.recordsCount === "number" && (
                    <span className="text-[11px] font-semibold text-[#667085] dark:text-[#bacfd7] shrink-0">
                      {interpolate(
                        perm.recordsCount === 1
                          ? messages.vh_record_count_single
                          : messages.vh_records_count_unit,
                        { count: formatNumber(perm.recordsCount, language) }
                      )}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-3 gap-3 bg-[#F8FAFD] dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] p-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase text-[#667085] dark:text-[#8b8b8b]">
                {messages.vh_requested_date_label}
              </span>
              <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {formatDateSafe(request.requestedDate, language, messages.Recent)}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase text-[#667085] dark:text-[#8b8b8b]">
                {messages.vh_decision_date_label}
              </span>
              <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {formatDateSafe(
                  request.decidedAt || request.approvedDate || request.revokedAt,
                  language,
                  "—"
                )}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase text-[#667085] dark:text-[#8b8b8b]">
                {messages.vh_expiry_date_label}
              </span>
              <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {request.status === "rejected"
                  ? messages["Not granted"]
                  : formatDateSafe(request.accessExpires, language, "—")}
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DDE7FF] dark:border-[#292b2f]">
            {doctorHref ? (
              <Link
                href={doctorHref}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#078BDE] dark:text-[#7cc1f3] hover:underline"
              >
                <span>{messages.vh_view_visit_history}</span>
                <ArrowRight className="size-3.5 rtl:rotate-180" />
              </Link>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[8px] bg-[#02307D] hover:bg-[#01225c] text-white text-[13px] font-semibold cursor-pointer transition-colors"
            >
              {messages.Close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReasonForVisitModal({
  request,
  doctorHref,
  isOpen,
  onClose,
}: ReasonForVisitModalProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  useModalEscape(isOpen, onClose);

  if (!isOpen || !request) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reason-for-visit-modal-title"
    >
      <div
        className="w-full max-w-[520px] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] overflow-hidden shadow-2xl my-auto text-start"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[4px] w-full bg-[#078BDE]" />

        <div className="p-[24px] flex flex-col gap-[18px]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <h2
                id="reason-for-visit-modal-title"
                className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight"
              >
                {messages.vh_reason_for_visit_title}
              </h2>
              <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7]">
                {interpolate(messages.vh_reason_for_visit_subtitle, {
                  doctor: request.doctorName,
                })}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={messages.Close}
              className="size-[32px] rounded-[6px] bg-[#F1F3FF] dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#4b5563] text-[#01091E] dark:text-[#fbfeff] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="h-px bg-[#DDE7FF] dark:bg-[#292b2f] w-full" />

          <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[8px] p-[14px] flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#02307D] dark:text-[#7cc1f3]">
              <FileText className="size-3.5" />
              <span>{messages.vh_doctors_request_note}</span>
            </div>
            <p className="text-[14px] text-[#01091E] dark:text-[#fbfeff] leading-[1.6]">
              {request.reasonForAccess || "—"}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#41474F] dark:text-[#bacfd7]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 text-[#078BDE] dark:text-[#34d8e1]" />
              <span>
                {messages.Requested}:{" "}
                <strong className="text-[#01091E] dark:text-[#fbfeff]">
                  {formatDateSafe(request.requestedDate, language, messages.Recent)}
                </strong>
              </span>
            </span>
            <span dir="ltr" className="font-mono text-[11px] text-[#667085] dark:text-[#8b8b8b]">
              {request.requestId}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DDE7FF] dark:border-[#292b2f]">
            {doctorHref ? (
              <Link
                href={doctorHref}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#078BDE] dark:text-[#7cc1f3] hover:underline"
              >
                <span>{messages.vh_view_visit_history}</span>
                <ArrowRight className="size-3.5 rtl:rotate-180" />
              </Link>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[8px] bg-[#02307D] hover:bg-[#01225c] text-white text-[13px] font-semibold cursor-pointer transition-colors"
            >
              {messages.Close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Trash2, X } from "lucide-react";
import { UIPreviousSurgicalProcedureItem } from "@/lib/api/types";
import { MedicalService } from "@/lib/api/medical-service";
import { formatAclError } from "@/lib/api/format-acl-error";
import { showAppToast } from "@/components/ui/app-toast";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { DatePicker } from "@/components/ui/date-picker";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { parseSurgeryRecord } from "../../utils/medical-info-mappers";

export interface AddSurgeryModalProps {
  readonly isOpen: boolean;
  readonly targetPatientId?: string | null;
  readonly initialItem?: UIPreviousSurgicalProcedureItem | null;
  readonly onClose: () => void;
  readonly onSaved: (notice?: string) => void;
}

export function AddSurgeryModal({
  isOpen,
  targetPatientId = null,
  initialItem = null,
  onClose,
  onSaved,
}: AddSurgeryModalProps) {
  const { isDemo, userId } = useAuth();
  const effectivePatientId = targetPatientId || userId;
  useLockBodyScroll(isOpen);
  const { dict, language } = useLanguage();
  const isAr = language === "ar";
  const messages = dict.patient.messages;
  const isEdit = Boolean(initialItem);

  const [surgeryName, setSurgeryName] = useState("");
  const [surgeryDate, setSurgeryDate] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [surgeonName, setSurgeonName] = useState("");
  const [reason, setReason] = useState("");
  const [complications, setComplications] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const openKey = `${isOpen}:${initialItem?.id ?? "new"}`;
  const [prevOpenKey, setPrevOpenKey] = useState(openKey);
  if (prevOpenKey !== openKey) {
    setPrevOpenKey(openKey);
    if (isOpen) {
      setError(null);
      const parsed = initialItem ? parseSurgeryRecord(initialItem) : null;
      setSurgeryName(initialItem?.name || "");
      setSurgeryDate(parsed?.surgeryDate ? parsed.surgeryDate.slice(0, 10) : "");
      setHospitalName(parsed?.hospital || "");
      setSurgeonName(parsed?.surgeon || "");
      setReason(parsed?.reason || "");
      setComplications(parsed?.complications || "");
    }
  }

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    onClose();
  }, [isSubmitting, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = surgeryName.trim();
    const trimmedHospital = hospitalName.trim();
    const trimmedSurgeon = surgeonName.trim();
    const trimmedReason = reason.trim();
    if (!trimmedName || !surgeryDate || !trimmedHospital || !trimmedSurgeon || !trimmedReason) {
      setError(dict.common.errors.requiredField);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isDemo) {
        if (isEdit && initialItem?.id !== undefined) {
          DemoService.updateMedicalInfoItem(
            "surgeries",
            Number(initialItem.id),
            trimmedName,
            trimmedReason,
            {
              date: surgeryDate,
              hospital: trimmedHospital,
              surgeon: trimmedSurgeon,
              complications: complications.trim() || undefined,
            }
          );
        } else {
          DemoService.addSurgery(
            trimmedName,
            trimmedReason,
            trimmedHospital,
            trimmedSurgeon,
            {
              date: surgeryDate,
              complications: complications.trim() || undefined,
            }
          );
        }
        showAppToast(isAr ? "تم حفظ العملية الجراحية بنجاح." : "Surgical procedure saved successfully.");
        onSaved();
        onClose();
        return;
      }

      if (!effectivePatientId) {
        setError(messages["Authenticated patient ID is required to add medical records."]);
        return;
      }

      const isoDate = new Date(surgeryDate).toISOString();
      const noteParts = [
        trimmedReason ? `Reason: ${trimmedReason}` : "",
        complications.trim() ? `Complications: ${complications.trim()}` : "",
      ].filter(Boolean);
      const combinedNotes = noteParts.length > 0 ? noteParts.join(" | ") : undefined;

      if (isEdit && initialItem?.id !== undefined) {
        await MedicalService.updatePreviousSurgicalProcedure({
          id: initialItem.id,
          name: trimmedName,
          patientId: effectivePatientId,
          date: isoDate,
          facilityName: trimmedHospital || undefined,
          surgeon: trimmedSurgeon || undefined,
          notes: combinedNotes,
        });
      } else {
        await MedicalService.createPreviousSurgicalProcedure({
          name: trimmedName,
          patientId: effectivePatientId,
          date: isoDate,
          facilityName: trimmedHospital || undefined,
          surgeon: trimmedSurgeon || undefined,
          notes: combinedNotes,
        });
      }
      showAppToast(isAr ? "تم حفظ العملية الجراحية بنجاح." : "Surgical procedure saved successfully.");
      onSaved();
      onClose();
    } catch (err) {
      setError(
        formatAclError(err, language, messages["Failed to save medical item to backend."])
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-hidden animate-in fade-in duration-150"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="surgery-modal-title"
    >
      <div
        className="w-full max-w-[540px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] overflow-y-auto custom-scrollbar shadow-2xl text-start"
        data-node-id="999:13353"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-[24px] flex flex-col gap-[16px]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2
                id="surgery-modal-title"
                className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight"
              >
                {isEdit ? messages.mi_edit_surgery_title : messages.mi_add_surgery_title}
              </h2>
              <p className="text-[12.5px] text-[#41474F] dark:text-[#bacfd7]">
                {messages.mi_fields_required_hint}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              aria-label={messages.Close}
              className="size-[32px] rounded-[6px] bg-[#F1F3FF] dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#4b5563] text-[#01091E] dark:text-[#fbfeff] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="h-px bg-[#DDE7FF] dark:bg-[#292b2f] w-full" />

          <form onSubmit={handleSubmit} className="flex flex-col gap-[14px]">
            {error && (
              <div className="p-2.5 rounded-[6px] bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-medium break-words [overflow-wrap:anywhere] whitespace-normal">
                {error}
              </div>
            )}

            {/* Surgery Name * */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="surgery-name"
                className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
              >
                {messages.mi_surgery_name} <span className="text-rose-600">*</span>
              </label>
              <input
                id="surgery-name"
                type="text"
                required
                value={surgeryName}
                onChange={(e) => setSurgeryName(e.target.value)}
                placeholder={messages.mi_enter_surgery_name}
                className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
              />
            </div>

            {/* Surgery Date * & Hospital Name * */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="surgery-date"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.mi_surgery_date} <span className="text-rose-600">*</span>
                </label>
                <DatePicker
                  id="surgery-date"
                  required
                  value={surgeryDate}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(val) => setSurgeryDate(val)}
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="surgery-hospital"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.mi_hospital_name} <span className="text-rose-600">*</span>
                </label>
                <input
                  id="surgery-hospital"
                  type="text"
                  required
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  placeholder={messages.mi_enter_hospital_name}
                  className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
                />
              </div>
            </div>

            {/* Surgeon Name * & Reason for Surgery * */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="surgery-surgeon"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.mi_surgeon_name} <span className="text-rose-600">*</span>
                </label>
                <input
                  id="surgery-surgeon"
                  type="text"
                  required
                  value={surgeonName}
                  onChange={(e) => setSurgeonName(e.target.value)}
                  placeholder={messages.mi_enter_surgeon_name}
                  className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="surgery-reason"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.mi_reason_for_surgery} <span className="text-rose-600">*</span>
                </label>
                <input
                  id="surgery-reason"
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={messages.mi_enter_reason_for_surgery}
                  className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
                />
              </div>
            </div>

            {/* Complications */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="surgery-complications"
                className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
              >
                {messages.mi_complications}
              </label>
              <textarea
                id="surgery-complications"
                value={complications}
                onChange={(e) => setComplications(e.target.value)}
                placeholder={messages.mi_enter_complications}
                className="h-[68px] p-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE] resize-none"
              />
            </div>

            <div className="h-px bg-[#DDE7FF] dark:bg-[#292b2f] w-full mt-1" />

            <div className="flex flex-wrap items-center justify-between gap-[12px]">
              {isEdit && initialItem?.id !== undefined ? (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setDeleteError(null);
                    setDeleteDialogOpen(true);
                  }}
                  className="h-[38px] px-[14px] rounded-[6px] border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-[13px] font-bold text-rose-700 dark:text-rose-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                >
                  <Trash2 className="size-3.5" />
                  <span>{isAr ? "حذف" : "Delete"}</span>
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-[12px]">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="h-[38px] px-[18px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] hover:bg-slate-50 dark:hover:bg-[#33363b] text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer transition-colors"
                >
                  {messages.Cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-[38px] px-[18px] rounded-[6px] bg-[#02307D] hover:bg-[#01225c] disabled:opacity-60 text-[13px] font-bold text-white cursor-pointer transition-colors"
                >
                  {isSubmitting ? messages["Saving..."] : messages.mi_save_surgery}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDeleteDialog
        isOpen={deleteDialogOpen}
        itemLabel={initialItem?.name || surgeryName}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => setDeleteDialogOpen(false)}
        onConfirm={async () => {
          if (initialItem?.id === undefined) return;
          setIsDeleting(true);
          setDeleteError(null);
          try {
            if (isDemo) {
              DemoService.deleteMedicalInfoItem("surgeries", Number(initialItem.id));
            } else {
              await MedicalService.deletePreviousSurgicalProcedure(Number(initialItem.id));
            }
            setDeleteDialogOpen(false);
            onSaved(isAr ? "تم حذف سجل العملية الجراحية." : "Surgery record deleted.");
            onClose();
          } catch (err) {
            setDeleteError(formatAclError(err, language));
          } finally {
            setIsDeleting(false);
          }
        }}
      />
    </div>
  );
}

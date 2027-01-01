"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronDown, Trash2, X } from "lucide-react";
import { UICurrentMedicationItem } from "@/lib/api/types";
import { MedicalService } from "@/lib/api/medical-service";
import { formatAclError } from "@/lib/api/format-acl-error";
import { showAppToast } from "@/components/ui/app-toast";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { DatePicker } from "@/components/ui/date-picker";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { MEDICATION_CLINICAL_STATUSES } from "@/lib/api/enums";
import { parseMedicationRecord } from "../../utils/medical-info-mappers";

export interface AddMedicationModalProps {
  readonly isOpen: boolean;
  readonly targetPatientId?: string | null;
  readonly initialItem?: UICurrentMedicationItem | null;
  readonly onClose: () => void;
  readonly onSaved: (notice?: string) => void;
}

export function AddMedicationModal({
  isOpen,
  targetPatientId = null,
  initialItem = null,
  onClose,
  onSaved,
}: AddMedicationModalProps) {
  const { isDemo, userId } = useAuth();
  const effectivePatientId = targetPatientId || userId;
  useLockBodyScroll(isOpen);
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const isAr = language === "ar";
  const isEdit = Boolean(initialItem);

  const [name, setName] = useState("");
  const [clinicalStatus, setClinicalStatus] = useState("Active");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [startDate, setStartDate] = useState("");
  const [notes, setNotes] = useState("");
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
      if (initialItem) {
        const parsed = parseMedicationRecord(initialItem);
        const normalizedStatus =
          parsed.clinicalStatus === "Stopped" ? "Stopped" : "Active";
        setName(initialItem.name || "");
        setClinicalStatus(normalizedStatus);
        setDosage(parsed.dosage);
        setFrequency(parsed.frequency);
        setStartDate(initialItem.date ? String(initialItem.date).slice(0, 10) : "");
        setNotes(parsed.instructions);
      } else {
        setName("");
        setClinicalStatus("Active");
        setDosage("");
        setFrequency("");
        setStartDate(new Date().toISOString().slice(0, 10));
        setNotes("");
      }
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

  const statusLabels: Record<(typeof MEDICATION_CLINICAL_STATUSES)[number], string> = {
    Active: isAr ? "نشط" : "Active",
    Stopped: isAr ? "متوقف" : "Stopped",
  };
  const statusOptions = MEDICATION_CLINICAL_STATUSES.map((value) => ({
    value,
    label: statusLabels[value],
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedDosage = dosage.trim();
    const trimmedFrequency = frequency.trim();
    const trimmedNotes = notes.trim();
    if (!trimmedName || !trimmedDosage) {
      setError(dict.common.errors.requiredField);
      return;
    }

    setIsSubmitting(true);
    try {
      const detailSummary = [trimmedDosage, trimmedFrequency].filter(Boolean).join(" • ");
      if (isDemo) {
        if (isEdit && initialItem?.id !== undefined) {
          DemoService.updateMedicalInfoItem(
            "medications",
            Number(initialItem.id),
            trimmedName,
            detailSummary,
            {
              dosage: trimmedDosage,
              frequency: trimmedFrequency || undefined,
              status: clinicalStatus,
              instructions: trimmedNotes || undefined,
              date: startDate || undefined,
            },
          );
        } else {
          DemoService.addMedication(trimmedName, trimmedDosage);
        }
        showAppToast(isAr ? "تم حفظ الدواء بنجاح." : "Medication saved successfully.");
        onSaved();
        onClose();
        return;
      }

      if (!effectivePatientId) {
        setError(messages["Authenticated patient ID is required to add medical records."]);
        return;
      }

      const isoDate = startDate
        ? new Date(startDate).toISOString()
        : new Date().toISOString();

      if (isEdit && initialItem?.id !== undefined) {
        await MedicalService.updateCurrentMedication({
          id: initialItem.id,
          patientId: effectivePatientId,
          name: trimmedName,
          date: isoDate,
          clinicalStatus: clinicalStatus || undefined,
          dosage: trimmedDosage,
          frequency: trimmedFrequency || undefined,
          notes: trimmedNotes || undefined,
        });
      } else {
        await MedicalService.createCurrentMedication({
          patientId: effectivePatientId,
          name: trimmedName,
          date: isoDate,
          clinicalStatus: clinicalStatus || undefined,
          dosage: trimmedDosage,
          frequency: trimmedFrequency || undefined,
          notes: trimmedNotes || undefined,
        });
      }
      showAppToast(isAr ? "تم حفظ الدواء بنجاح." : "Medication saved successfully.");
      onSaved();
      onClose();
    } catch (err) {
      setError(
        formatAclError(err, language, messages["Failed to save medical item to backend."]),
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
      aria-labelledby="medication-modal-title"
    >
      <div
        className="w-full max-w-[540px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] overflow-y-auto custom-scrollbar shadow-2xl text-start"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-[24px] flex flex-col gap-[16px]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2
                id="medication-modal-title"
                className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight"
              >
                {isEdit
                  ? isAr
                    ? "تعديل الدواء الحالي"
                    : "Edit Current Medication"
                  : messages["Add Medication"]}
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

            {/* Medication Name * */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="med-name"
                className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
              >
                {isAr ? "اسم الدواء" : "Medication Name"} <span className="text-rose-600">*</span>
              </label>
              <input
                id="med-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isAr ? "مثال: ليسينوبريل 10 ملغ" : "e.g. Lisinopril 10 mg"}
                className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
              />
            </div>

            {/* Prescribed Dosage * & Frequency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="med-dosage"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {isAr ? "الجرعة المقررة" : "Prescribed Dosage"}{" "}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="med-dosage"
                  type="text"
                  required
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder={isAr ? "مثال: 10 ملغ قرص" : "e.g. 10 mg tablet"}
                  className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="med-frequency"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {isAr ? "التكرار" : "Frequency"}
                </label>
                <input
                  id="med-frequency"
                  type="text"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  placeholder={isAr ? "مثال: مرة يوميًا صباحًا" : "e.g. Once daily • Morning"}
                  className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
                />
              </div>
            </div>

            {/* Status & Start Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="med-status"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {isAr ? "الحالة" : "Status"}
                </label>
                <div className="relative flex items-center">
                  <select
                    id="med-status"
                    value={clinicalStatus}
                    onChange={(e) => setClinicalStatus(e.target.value)}
                    className="h-[40px] w-full ps-[12px] pe-[34px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] appearance-none focus:outline-none focus:border-[#078BDE]"
                  >
                    {statusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="size-4 text-[#41474F] dark:text-[#bacfd7] absolute end-3 pointer-events-none" />
                </div>
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="med-date"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {isAr ? "تاريخ البدء" : "Start Date"}
                </label>
                <DatePicker
                  id="med-date"
                  value={startDate}
                  onChange={(val) => setStartDate(val)}
                />
              </div>
            </div>

            {/* Administration Instructions */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="med-notes"
                className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
              >
                {isAr ? "تعليمات الاستخدام" : "Administration Instructions"}
              </label>
              <textarea
                id="med-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isAr
                    ? "أدخل تعليمات تناول الدواء أو الملاحظات..."
                    : "e.g. Take 1 tablet daily with a meal."
                }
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
                  {isSubmitting
                    ? messages["Saving..."]
                    : isAr
                      ? "حفظ الدواء"
                      : "Save Medication"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDeleteDialog
        isOpen={deleteDialogOpen}
        itemLabel={initialItem?.name || name}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => setDeleteDialogOpen(false)}
        onConfirm={async () => {
          if (initialItem?.id === undefined) return;
          setIsDeleting(true);
          setDeleteError(null);
          try {
            if (isDemo) {
              DemoService.deleteMedicalInfoItem("medications", Number(initialItem.id));
            } else {
              await MedicalService.deleteCurrentMedication(Number(initialItem.id));
            }
            setDeleteDialogOpen(false);
            onSaved(isAr ? "تم حذف سجل الدواء." : "Medication record deleted.");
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

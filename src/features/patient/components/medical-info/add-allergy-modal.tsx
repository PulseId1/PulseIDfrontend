"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronDown, Trash2, X } from "lucide-react";
import { UIAllergyItem } from "@/lib/api/types";
import { MedicalService } from "@/lib/api/medical-service";
import { formatAclError } from "@/lib/api/format-acl-error";
import { showAppToast } from "@/components/ui/app-toast";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { DatePicker } from "@/components/ui/date-picker";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { CLINICAL_SEVERITIES, type ClinicalSeverity } from "@/lib/api/enums";
import { formatAllergyNotes, parseAllergyRecord } from "../../utils/medical-info-mappers";

export interface AddAllergyModalProps {
  readonly isOpen: boolean;
  readonly targetPatientId?: string | null;
  readonly initialItem?: UIAllergyItem | null;
  readonly onClose: () => void;
  readonly onSaved: (notice?: string) => void;
}

export function AddAllergyModal({
  isOpen,
  targetPatientId = null,
  initialItem = null,
  onClose,
  onSaved,
}: AddAllergyModalProps) {
  const { isDemo, userId } = useAuth();
  const effectivePatientId = targetPatientId || userId;
  useLockBodyScroll(isOpen);
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const isAr = language === "ar";
  const isEdit = Boolean(initialItem);

  const [allergenName, setAllergenName] = useState("");
  const [reactionType, setReactionType] = useState("");
  const [severity, setSeverity] = useState("");
  const [firstDate, setFirstDate] = useState("");
  const [lastDate, setLastDate] = useState("");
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
      const parsed = initialItem ? parseAllergyRecord(initialItem) : null;
      setAllergenName(initialItem?.name || "");
      setReactionType(parsed?.reaction || "");
      setSeverity(parsed?.severity || "");
      setFirstDate(parsed?.firstOccurrenceDate ? parsed.firstOccurrenceDate.slice(0, 10) : "");
      setLastDate(parsed?.lastOccurrenceDate ? parsed.lastOccurrenceDate.slice(0, 10) : "");
      setNotes(parsed?.notes || "");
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

  const severityLabels: Record<(typeof CLINICAL_SEVERITIES)[number], string> = {
    Mild: isAr ? "خفيف" : "Mild",
    Moderate: isAr ? "متوسط" : "Moderate",
    Severe: isAr ? "شديد" : "Severe",
  };
  const severityOptions = CLINICAL_SEVERITIES.map((value) => ({
    value,
    label: severityLabels[value],
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = allergenName.trim();
    const trimmedReaction = reactionType.trim();
    if (!trimmedName || !trimmedReaction || !severity || !firstDate) {
      setError(dict.common.errors.requiredField);
      return;
    }

    setIsSubmitting(true);
    try {
      const typedSeverity = severity as ClinicalSeverity;

      if (isDemo) {
        if (isEdit && initialItem?.id !== undefined) {
          DemoService.updateMedicalInfoItem(
            "allergies",
            Number(initialItem.id),
            trimmedName,
            trimmedReaction,
            {
              severity: typedSeverity,
              firstOccurrenceDate: firstDate,
              lastOccurrenceDate: lastDate || undefined,
              precautions: notes.trim() || undefined,
            }
          );
        } else {
          DemoService.addAllergy(trimmedName, typedSeverity, trimmedReaction, {
            firstOccurrenceDate: firstDate,
            lastOccurrenceDate: lastDate || undefined,
            precautions: notes.trim() || undefined,
          });
        }
        showAppToast(isAr ? "تمت إضافة الحساسية بنجاح." : "Allergy saved successfully.");
        onSaved();
        onClose();
        return;
      }

      if (!effectivePatientId) {
        setError(messages["Authenticated patient ID is required to add medical records."]);
        return;
      }

      const isoDate = new Date(firstDate).toISOString();
      const combinedNotes = formatAllergyNotes(notes, lastDate);
      if (isEdit && initialItem?.id !== undefined) {
        await MedicalService.updateAllergy({
          id: initialItem.id,
          name: trimmedName,
          patientId: effectivePatientId,
          date: isoDate,
          reaction: trimmedReaction || undefined,
          severity: typedSeverity || undefined,
          notes: combinedNotes,
        });
      } else {
        await MedicalService.createAllergy({
          name: trimmedName,
          patientId: effectivePatientId,
          date: isoDate,
          reaction: trimmedReaction || undefined,
          severity: typedSeverity || undefined,
          notes: combinedNotes,
        });
      }
      showAppToast(isAr ? "تمت إضافة الحساسية بنجاح." : "Allergy saved successfully.");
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
      aria-labelledby="allergy-modal-title"
    >
      <div
        className="w-full max-w-[540px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] overflow-y-auto custom-scrollbar shadow-2xl text-start"
        data-node-id="1004:6244"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-[24px] flex flex-col gap-[16px]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2
                id="allergy-modal-title"
                className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight"
              >
                {isEdit ? messages.mi_edit_allergy_title : messages.mi_add_allergy_title}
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

            {/* Allergen Name * */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="allergy-name"
                className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
              >
                {messages.mi_allergen_name} <span className="text-rose-600">*</span>
              </label>
              <input
                id="allergy-name"
                type="text"
                required
                value={allergenName}
                onChange={(e) => setAllergenName(e.target.value)}
                placeholder={messages.mi_enter_allergen_name}
                className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
              />
            </div>

            {/* Reaction Type * & Severity * */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="allergy-reaction"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.mi_reaction_type} <span className="text-rose-600">*</span>
                </label>
                <input
                  id="allergy-reaction"
                  type="text"
                  required
                  value={reactionType}
                  onChange={(e) => setReactionType(e.target.value)}
                  placeholder={messages.mi_enter_reaction_type}
                  className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="allergy-severity"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.Severity} <span className="text-rose-600">*</span>
                </label>
                <div className="relative flex items-center">
                  <select
                    id="allergy-severity"
                    required
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="h-[40px] w-full ps-[12px] pe-[34px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] appearance-none focus:outline-none focus:border-[#078BDE]"
                  >
                    <option value="">{messages["Select severity"]}</option>
                    {severityOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="size-4 text-[#41474F] dark:text-[#bacfd7] absolute end-3 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* First & Last Occurrence Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="allergy-first-date"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.mi_first_occurrence_date} <span className="text-rose-600">*</span>
                </label>
                <DatePicker
                  id="allergy-first-date"
                  required
                  value={firstDate}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(val) => setFirstDate(val)}
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="allergy-last-date"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.mi_last_occurrence_date}
                </label>
                <DatePicker
                  id="allergy-last-date"
                  value={lastDate}
                  min={firstDate || undefined}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(val) => setLastDate(val)}
                />
              </div>
            </div>

            {/* Additional Notes */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="allergy-notes"
                className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
              >
                {messages["Additional Notes"]}
              </label>
              <textarea
                id="allergy-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={messages["Enter additional notes"]}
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
                  {isSubmitting ? messages["Saving..."] : messages.mi_save_allergy}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDeleteDialog
        isOpen={deleteDialogOpen}
        itemLabel={initialItem?.name || allergenName}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => setDeleteDialogOpen(false)}
        onConfirm={async () => {
          if (initialItem?.id === undefined) return;
          setIsDeleting(true);
          setDeleteError(null);
          try {
            if (isDemo) {
              DemoService.deleteMedicalInfoItem("allergies", Number(initialItem.id));
            } else {
              await MedicalService.deleteAllergy(Number(initialItem.id));
            }
            setDeleteDialogOpen(false);
            onSaved(isAr ? "تم حذف سجل الحساسية." : "Allergy record deleted.");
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

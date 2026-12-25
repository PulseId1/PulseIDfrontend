"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { UIChronicDiseaseItem } from "@/lib/api/types";
import { MedicalService } from "@/lib/api/medical-service";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { useLockBodyScroll } from "@/components/ui/modal-shell";

export interface AddChronicConditionModalProps {
  readonly isOpen: boolean;
  readonly targetPatientId?: string | null;
  readonly initialItem?: UIChronicDiseaseItem | null;
  readonly onClose: () => void;
  readonly onSaved: (notice?: string) => void;
}

export function AddChronicConditionModal({
  isOpen,
  targetPatientId = null,
  initialItem = null,
  onClose,
  onSaved,
}: AddChronicConditionModalProps) {
  const { isDemo, userId } = useAuth();
  const effectivePatientId = targetPatientId || userId;
  useLockBodyScroll(isOpen);
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const isAr = language === "ar";
  const isEdit = Boolean(initialItem);

  const [conditionName, setConditionName] = useState("");
  const [diagnosisDate, setDiagnosisDate] = useState("");
  const [diseaseStatus, setDiseaseStatus] = useState("");
  const [currentMeds, setCurrentMeds] = useState("");
  const [severity, setSeverity] = useState("");
  const [treatingDoctor, setTreatingDoctor] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openKey = `${isOpen}:${initialItem?.id ?? "new"}`;
  const [prevOpenKey, setPrevOpenKey] = useState(openKey);
  if (prevOpenKey !== openKey) {
    setPrevOpenKey(openKey);
    if (isOpen) {
      setError(null);
      setConditionName(initialItem?.name || "");
      setDiagnosisDate(initialItem?.date ? String(initialItem.date).slice(0, 10) : "");
      setDiseaseStatus(initialItem?.status || "");
      setCurrentMeds(initialItem?.assignedTherapy || "");
      setSeverity(initialItem?.severity || "");
      setTreatingDoctor(initialItem?.physician || "");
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

  const statusOptions = [
    { value: "Active follow-up", label: messages.mi_status_active_followup },
    { value: "Stable", label: messages.mi_status_stable },
    { value: "Controlled", label: messages.mi_status_controlled },
    { value: "In remission", label: messages.mi_status_remission },
  ];

  const severityOptions = [
    { value: "Mild", label: isAr ? "خفيف" : "Mild" },
    { value: "Moderate", label: isAr ? "متوسط" : "Moderate" },
    { value: "Severe", label: isAr ? "شديد" : "Severe" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = conditionName.trim();
    if (!trimmedName || !diagnosisDate || !diseaseStatus || !severity) {
      setError(dict.common.errors.requiredField);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isDemo) {
        if (isEdit && initialItem?.id !== undefined) {
          DemoService.updateMedicalInfoItem(
            "chronic",
            Number(initialItem.id),
            trimmedName,
            initialItem.notes || "",
            {
              date: diagnosisDate,
              status: diseaseStatus,
              assignedTherapy: currentMeds.trim(),
              severity,
              physician: treatingDoctor.trim(),
            }
          );
        } else {
          DemoService.addChronicCondition(trimmedName, undefined, {
            date: diagnosisDate,
            status: diseaseStatus,
            assignedTherapy: currentMeds.trim() || undefined,
            severity,
            physician: treatingDoctor.trim() || undefined,
          });
        }
        onSaved();
        onClose();
        return;
      }

      if (!effectivePatientId) {
        setError(messages["Authenticated patient ID is required to add medical records."]);
        return;
      }

      const isoDate = new Date(diagnosisDate).toISOString();
      const mapClinicalStatus = (val: string): "Active" | "Controlled" | "Resolved" => {
        const lower = val.trim().toLowerCase();
        if (lower.includes("remission") || lower.includes("resolved")) return "Resolved";
        if (lower.includes("stable") || lower.includes("controlled")) return "Controlled";
        return "Active";
      };
      const apiClinicalStatus = mapClinicalStatus(diseaseStatus);
      const noteParts = [
        diseaseStatus && diseaseStatus !== apiClinicalStatus ? `Status: ${diseaseStatus}` : "",
        currentMeds.trim() ? `Therapy: ${currentMeds.trim()}` : "",
        treatingDoctor.trim() ? `Physician: ${treatingDoctor.trim()}` : "",
      ].filter(Boolean);
      const combinedNotes = noteParts.length > 0 ? noteParts.join(" | ") : undefined;

      if (isEdit && initialItem?.id !== undefined) {
        await MedicalService.updateChronicDisease({
          id: initialItem.id,
          name: trimmedName,
          patientId: effectivePatientId,
          date: isoDate,
          clinicalStatus: apiClinicalStatus,
          severity: severity || undefined,
          notes: combinedNotes,
        });
      } else {
        await MedicalService.createChronicDisease({
          name: trimmedName,
          patientId: effectivePatientId,
          date: isoDate,
          clinicalStatus: apiClinicalStatus,
          severity: severity || undefined,
          notes: combinedNotes,
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : messages["Failed to save medical item to backend."]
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
      aria-labelledby="chronic-modal-title"
    >
      <div
        className="w-full max-w-[540px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] overflow-y-auto custom-scrollbar shadow-2xl text-start"
        data-node-id="999:12085"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-[24px] flex flex-col gap-[16px]">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2
                id="chronic-modal-title"
                className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight"
              >
                {isEdit ? messages.mi_edit_chronic_title : messages.mi_add_chronic_title}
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
              <div className="p-2.5 rounded-[6px] bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-medium">
                {error}
              </div>
            )}

            {/* Condition Name * */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="chronic-name"
                className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
              >
                {messages.mi_condition_name} <span className="text-rose-600">*</span>
              </label>
              <input
                id="chronic-name"
                type="text"
                required
                value={conditionName}
                onChange={(e) => setConditionName(e.target.value)}
                placeholder={messages.mi_enter_condition_name}
                className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
              />
            </div>

            {/* Row 1: Diagnosis Date * & Disease Status * */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="chronic-date"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.mi_diagnosis_date} <span className="text-rose-600">*</span>
                </label>
                <input
                  id="chronic-date"
                  type="date"
                  required
                  value={diagnosisDate}
                  onChange={(e) => setDiagnosisDate(e.target.value)}
                  className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="chronic-status"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.mi_disease_status} <span className="text-rose-600">*</span>
                </label>
                <div className="relative flex items-center">
                  <select
                    id="chronic-status"
                    required
                    value={diseaseStatus}
                    onChange={(e) => setDiseaseStatus(e.target.value)}
                    className="h-[40px] w-full ps-[12px] pe-[34px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] appearance-none focus:outline-none focus:border-[#078BDE]"
                  >
                    <option value="">{messages.mi_select_status}</option>
                    {statusOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="size-4 text-[#41474F] dark:text-[#bacfd7] absolute end-3 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Row 2: Current Medications & Severity * */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px]">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="chronic-meds"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages["Current Medications"]}
                </label>
                <input
                  id="chronic-meds"
                  type="text"
                  value={currentMeds}
                  onChange={(e) => setCurrentMeds(e.target.value)}
                  placeholder={messages.mi_enter_current_meds}
                  className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="chronic-severity"
                  className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
                >
                  {messages.Severity} <span className="text-rose-600">*</span>
                </label>
                <div className="relative flex items-center">
                  <select
                    id="chronic-severity"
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

            {/* Treating Doctor */}
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="chronic-doctor"
                className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
              >
                {messages.mi_treating_doctor}
              </label>
              <input
                id="chronic-doctor"
                type="text"
                value={treatingDoctor}
                onChange={(e) => setTreatingDoctor(e.target.value)}
                placeholder={messages.mi_enter_treating_doctor}
                className="h-[40px] px-[12px] rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] focus:outline-none focus:border-[#078BDE]"
              />
            </div>

            <div className="h-px bg-[#DDE7FF] dark:bg-[#292b2f] w-full mt-1" />

            <div className="flex items-center justify-end gap-[12px]">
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
                {isSubmitting ? messages["Saving..."] : messages.mi_save_condition}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

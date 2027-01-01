"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { MedicalService } from "@/lib/api/medical-service";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { DatePicker } from "@/components/ui/date-picker";
import { formatAclError } from "@/lib/api/format-acl-error";
import { showAppToast } from "@/components/ui/app-toast";
import { formatDate } from "@/lib/i18n/formatters";

interface AddPastHistoryModalProps {
  readonly isOpen: boolean;
  readonly targetPatientId?: string | null;
  readonly onClose: () => void;
  readonly onSaved: (notice?: string) => void;
}

export function AddPastHistoryModal({
  isOpen,
  targetPatientId = null,
  onClose,
  onSaved,
}: AddPastHistoryModalProps) {
  const { isDemo, userId } = useAuth();
  const { dict, language } = useLanguage();
  const isAr = language === "ar";
  const messages = dict.patient.messages;
  const effectivePatientId = targetPatientId || userId;
  useLockBodyScroll(isOpen);

  const [name, setName] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [clinicalStatus, setClinicalStatus] = useState("Resolved");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setName("");
    setDate(new Date().toISOString().slice(0, 10));
    setClinicalStatus("Resolved");
    setNotes("");
    setError(null);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedName = name.trim();
    if (!trimmedName || !date) {
      setError(dict.common.errors.requiredField);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isDemo) {
        DemoService.addMedicalRecord({
          category: "history",
          title: trimmedName,
          subtitle: clinicalStatus,
          date: formatDate(date, language),
          facility: "Patient Medical History",
          findings: notes.trim() || undefined,
          statusBadge: { label: clinicalStatus, variant: "resolved" },
          isBackendSupported: false,
        });
        resetForm();
        showAppToast(isAr ? "تمت إضافة السجل في الوضع التجريبي." : "History record added in Demo Mode.");
        onSaved(isAr ? "تمت إضافة السجل في الوضع التجريبي." : "History record added in Demo Mode.");
        onClose();
        return;
      }

      if (!effectivePatientId) {
        setError(messages["Authenticated patient ID is required to add medical records."]);
        return;
      }

      await MedicalService.createPastMedicalHistory({
        patientId: effectivePatientId,
        name: trimmedName,
        date: new Date(date).toISOString(),
        clinicalStatus: clinicalStatus || "Resolved",
        notes: notes.trim() || undefined,
      });

      resetForm();
      showAppToast(
        isAr ? "تم حفظ التاريخ المرضي السابق بنجاح." : "Past medical history entry saved successfully."
      );
      onSaved(
        isAr
          ? "تم حفظ التاريخ المرضي السابق بنجاح."
          : "Past medical history entry saved successfully.",
      );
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
      className="fixed inset-0 z-[120] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-[520px] bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] overflow-hidden shadow-2xl text-start"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#078bde] h-[4px] w-full" />
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                {isAr ? "إضافة سجل تاريخ مرضي سابق" : "Add Past Medical History"}
              </h2>
              <p className="text-xs text-[#41474F] dark:text-[#bacfd7] mt-0.5">
                {isAr
                  ? "سجّل الحالات المرضية السابقة أو فترات التعافي."
                  : "Document previous illnesses, recovery status, and notes."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label={messages.Close}
              className="size-8 rounded-md bg-[#F1F3FF] dark:bg-[#2b2b2b] flex items-center justify-center text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            {error && (
              <div
                role="alert"
                className="p-2.5 rounded-md bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-medium break-words [overflow-wrap:anywhere] whitespace-normal max-w-full"
              >
                {error}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pmh-name" className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                {isAr ? "اسم الحالة" : "Condition / Event"} <span className="text-rose-600">*</span>
              </label>
              <input
                id="pmh-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isAr ? "مثال: التهاب رئوي مكتسب" : "e.g. Community-acquired pneumonia"}
                className="h-[40px] px-3 rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pmh-date" className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                  {isAr ? "التاريخ" : "Date"} <span className="text-rose-600">*</span>
                </label>
                <DatePicker
                  id="pmh-date"
                  required
                  value={date}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(val) => setDate(val)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pmh-status" className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                  {isAr ? "الحالة" : "Clinical Status"}
                </label>
                <select
                  id="pmh-status"
                  value={clinicalStatus}
                  onChange={(e) => setClinicalStatus(e.target.value)}
                  className="h-[40px] px-3 rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE]"
                >
                  <option value="Resolved">{isAr ? "تم الشفاء" : "Resolved"}</option>
                  <option value="Controlled">{isAr ? "تحت السيطرة" : "Controlled"}</option>
                  <option value="Active">{isAr ? "نشط" : "Active"}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pmh-notes" className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                {messages["Additional Notes"]}
              </label>
              <textarea
                id="pmh-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={isAr ? "تفاصيل العلاج والتعافي..." : "Treatment summary and recovery notes..."}
                className="p-3 rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#078BDE] resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#DDE7FF] dark:border-[#292b2f]">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="h-[38px] px-4 rounded-[6px] border border-[#D0DEFF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
              >
                {messages.Cancel}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-[38px] px-5 rounded-[6px] bg-[#02307D] hover:bg-[#01225c] disabled:opacity-60 text-[13px] font-bold text-white cursor-pointer"
              >
                {isSubmitting ? messages["Saving..."] : messages["Save Record"]}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

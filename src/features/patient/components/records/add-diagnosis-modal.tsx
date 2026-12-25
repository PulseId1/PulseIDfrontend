"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { AttachmentsService, DiagnosesService } from "@/lib/api";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import { useLockBodyScroll } from "@/components/ui/modal-shell";

interface AddDiagnosisModalProps {
  readonly isOpen: boolean;
  readonly targetPatientId?: string | null;
  readonly onClose: () => void;
  readonly onSaved: (notice?: string) => void;
}

function readFileAsDataUrl(file: File): Promise<string | undefined> {
  if (file.size > 1_500_000) {
    return Promise.resolve(undefined);
  }
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === "string" ? reader.result : undefined);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function AddDiagnosisModal({
  isOpen,
  targetPatientId = null,
  onClose,
  onSaved,
}: AddDiagnosisModalProps) {
  const { isDemo, userId } = useAuth();
  const effectivePatientId = targetPatientId || userId;
  useLockBodyScroll(isOpen);
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  const [diagnosisName, setDiagnosisName] = useState("");
  const [diagnosingDoctor, setDiagnosingDoctor] = useState("");
  const [diagnosisDate, setDiagnosisDate] = useState("");
  const [severity, setSeverity] = useState("");
  const [description, setDescription] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const diagDateRef = useRef<HTMLInputElement | null>(null);
  const followUpDateRef = useRef<HTMLInputElement | null>(null);

  const resetForm = useCallback(() => {
    setDiagnosisName("");
    setDiagnosingDoctor("");
    setDiagnosisDate("");
    setSeverity("");
    setDescription("");
    setFollowUpDate("");
    setNotes("");
    setSelectedFile(null);
    setError(null);
    setIsDragging(false);
  }, []);

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  }, [isSubmitting, onClose, resetForm]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const isAr = language === "ar";
  const severityOptions = [
    { value: "Mild", label: isAr ? "خفيف" : "Mild" },
    { value: "Moderate", label: isAr ? "متوسط" : "Moderate" },
    { value: "Severe", label: isAr ? "شديد" : "Severe" },
    { value: "Critical", label: dict.common.status.critical },
  ];

  const handleFilePick = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setSelectedFile(files[0]);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = diagnosisName.trim();
    if (!trimmedName) {
      setError(dict.common.errors.requiredField);
      return;
    }
    if (!diagnosisDate) {
      setError(dict.common.errors.requiredField);
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedDiagDate = formatDate(diagnosisDate, language);
      const formattedFollowUp = followUpDate
        ? formatDate(followUpDate, language)
        : undefined;
      const severityText = severity || "Moderate";

      if (isDemo) {
        const fileUrl = selectedFile
          ? await readFileAsDataUrl(selectedFile)
          : undefined;
        const docName = diagnosingDoctor.trim() || "Attending Physician";

        DemoService.addMedicalRecord({
          category: "diagnoses",
          title: trimmedName,
          subtitle: `${formattedDiagDate} • ${docName}`,
          date: formattedDiagDate,
          facility: "PulseID Clinical Network",
          doctor: docName,
          severity: severityText,
          description: description.trim() || undefined,
          followUp: formattedFollowUp,
          instructions: notes.trim() || undefined,
          fileUrl,
          fileName: selectedFile?.name,
          studySizeLabel: selectedFile
            ? formatFileSize(selectedFile.size)
            : undefined,
          pdfAvailable: Boolean(selectedFile),
          statusBadge: {
            label: severityText,
            variant: severityText === "Critical" || severityText === "Severe" ? "active" : "monitored",
          },
          isBackendSupported: false,
        });

        resetForm();
        onSaved();
        onClose();
        return;
      }

      if (!effectivePatientId) {
        setError(messages["Authenticated patient ID is required to add medical records."]);
        return;
      }

      const combinedNote = [
        severity ? `${messages.Severity}: ${severity}` : "",
        formattedFollowUp ? `${messages["Follow-up"]}: ${formattedFollowUp}` : "",
        notes.trim(),
      ]
        .filter(Boolean)
        .join(" • ");

      const res = await DiagnosesService.create({
        patientId: effectivePatientId,
        name: trimmedName,
        description: description.trim() || undefined,
        severity: severity || undefined,
        clinicName: diagnosingDoctor.trim() || undefined,
        followUpDate: formattedFollowUp
          ? new Date(followUpDate).toISOString()
          : undefined,
        note: combinedNote || undefined,
        date: new Date(diagnosisDate).toISOString(),
        statusId: 1,
      });

      if (!res.success) {
        setError(res.error || messages["Failed to save medical item to backend."]);
        return;
      }

      let fileNotice: string | undefined;
      if (selectedFile) {
        if (res.data?.id) {
          const uploadRes = await AttachmentsService.upload(
            "MedicalDiagnoses",
            res.data.id,
            selectedFile,
            selectedFile.name
          );
          if (!uploadRes.success) {
            fileNotice =
              language === "ar"
                ? `تم حفظ التشخيص، لكن فشل رفع المرفق (${selectedFile.name}): ${uploadRes.error || "خطأ في الخادم"}`
                : `Diagnosis saved, but attachment upload failed (${selectedFile.name}): ${uploadRes.error || "server error"}`;
          }
        } else {
          fileNotice =
            language === "ar"
              ? `تم حفظ التشخيص، لكن لم يرجع الخادم معرف السجل لرفع المرفق (${selectedFile.name}).`
              : `Diagnosis saved, but backend did not return record ID to upload attachment (${selectedFile.name}).`;
        }
      }

      resetForm();
      onSaved(fileNotice);
      onClose();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : messages["Failed to save medical item to backend."],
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
      aria-labelledby="add-diagnosis-title"
    >
      <div
        className="w-full max-w-[600px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] bg-white dark:bg-[#3f4042] border border-[#bfc7d3b3] dark:border-[#292b2f] border-solid rounded-[12px] overflow-y-auto custom-scrollbar shadow-2xl text-start flex flex-col"
        data-node-id="1005:8810"
        data-name="Add Medical Diagnosis"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 4px Accent Bar */}
        <div className="bg-[#078bde] h-[4px] w-full shrink-0" data-node-id="1005:8811" />

        {/* Header */}
        <div className="pt-[14px] px-[24px] flex flex-col gap-[10px] shrink-0">
          <div className="flex gap-[12px] items-start justify-between w-full">
            <div className="flex flex-col gap-[4px] min-w-0 flex-1">
              <h2
                id="add-diagnosis-title"
                className="font-bold text-[22px] leading-[28px] text-[#01091e] dark:text-[#fbfeff]"
                data-node-id="1005:8815"
              >
                {messages["Add Medical Diagnosis"]}
              </h2>
              <p
                className="text-[12px] leading-[16px] text-[#41474f] dark:text-[#bacfd7]"
                data-node-id="1005:8816"
              >
                {messages["Document a diagnosis, treatment recommendations, and follow-up."]}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label={messages["Close modal"]}
              className="bg-[#f1f3ff] dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#4b5563] flex items-center justify-center rounded-[4px] shrink-0 size-[32px] text-[20px] font-medium leading-[24px] text-[#01091e] dark:text-[#fbfeff] cursor-pointer transition-colors"
              data-node-id="1005:8817"
            >
              ×
            </button>
          </div>
          <div className="bg-[#bfc7d3] dark:bg-[#292b2f] h-px w-full" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-[12px] px-[24px] pt-[14px] pb-[18px]">
            {error && (
              <div className="p-3 rounded-[4px] bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-medium">
                {error}
              </div>
            )}

            {/* Diagnosis Name * */}
            <div className="flex flex-col gap-[6px] w-full">
              <label
                htmlFor="diag-name"
                className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
              >
                {messages["Diagnosis Name"]} <span className="text-rose-600">*</span>
              </label>
              <input
                id="diag-name"
                type="text"
                required
                value={diagnosisName}
                onChange={(e) => setDiagnosisName(e.target.value)}
                placeholder={messages["Enter diagnosis name"]}
                className="h-[40px] w-full px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
              />
            </div>

            {/* Diagnosing Doctor & Diagnosis Date * */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="diag-doctor"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Diagnosing Doctor"]}
                </label>
                <input
                  id="diag-doctor"
                  type="text"
                  value={diagnosingDoctor}
                  onChange={(e) => setDiagnosingDoctor(e.target.value)}
                  placeholder={messages["Enter doctor's name"]}
                  className="h-[40px] w-full px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="diag-date"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Diagnosis Date"]} <span className="text-rose-600">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    ref={diagDateRef}
                    id="diag-date"
                    type="date"
                    required
                    value={diagnosisDate}
                    onChange={(e) => setDiagnosisDate(e.target.value)}
                    className="h-[40px] w-full ps-[12px] pe-[36px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] focus:outline-none focus:border-[#078bde] [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => diagDateRef.current?.showPicker?.()}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="absolute end-[12px] size-[16px] pointer-events-none"
                  >
                    <Image
                      src="/assets/figma/updates/calendar-icon.svg"
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                      className="size-[16px] dark:invert"
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Severity & Follow-up Date (Optional) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="diag-severity"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages.Severity}
                </label>
                <div className="relative flex items-center">
                  <select
                    id="diag-severity"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="h-[40px] w-full ps-[12px] pe-[36px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] appearance-none focus:outline-none focus:border-[#078bde]"
                  >
                    <option value="">{messages["Select severity"]}</option>
                    {severityOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="size-[18px] text-[#41474f] dark:text-[#bacfd7] absolute end-[12px] pointer-events-none" />
                </div>
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="diag-followup"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Follow-up Date (Optional)"]}
                </label>
                <div className="relative flex items-center">
                  <input
                    ref={followUpDateRef}
                    id="diag-followup"
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="h-[40px] w-full ps-[12px] pe-[36px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] focus:outline-none focus:border-[#078bde] [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => followUpDateRef.current?.showPicker?.()}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="absolute end-[12px] size-[16px] pointer-events-none"
                  >
                    <Image
                      src="/assets/figma/updates/calendar-icon.svg"
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                      className="size-[16px] dark:invert"
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Description & Additional Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="diag-description"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages.Description}
                </label>
                <textarea
                  id="diag-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={messages["Describe the diagnosis"]}
                  className="h-[58px] w-full pt-[8px] px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde] resize-none"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="diag-notes"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Additional Notes"]}
                </label>
                <textarea
                  id="diag-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={messages["Enter additional notes"]}
                  className="h-[58px] w-full pt-[8px] px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde] resize-none"
                />
              </div>
            </div>

            {/* Upload Diagnosis Report */}
            <div className="flex flex-col gap-[6px] w-full">
              <span className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                {messages["Upload Diagnosis Report"]}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => handleFilePick(e.target.files)}
                className="hidden"
              />
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFilePick(e.dataTransfer.files);
                }}
                className={`border border-dashed rounded-[4px] min-h-[68px] p-[12px] flex items-center gap-[12px] cursor-pointer transition-colors ${
                  isDragging
                    ? "border-[#078bde] bg-sky-50/60 dark:bg-[#078bde]/10"
                    : "border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] hover:border-[#078bde]"
                }`}
                data-node-id="1005:9040"
              >
                <div className="bg-[#f1f3ff] dark:bg-[#3f4042] flex items-center justify-center rounded-[4px] shrink-0 size-[32px]">
                  <Image
                    src="/assets/figma/updates/upload-drop.svg"
                    alt=""
                    width={16}
                    height={16}
                    unoptimized
                    className="size-[16px] dark:invert dark:brightness-150"
                  />
                </div>
                <div className="flex flex-col gap-[3px] min-w-0 flex-1">
                  <p className="font-semibold text-[13px] leading-[18px] text-[#02307d] dark:text-[#7cc1f3] truncate">
                    {selectedFile
                      ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                      : messages["Choose files or drag and drop"]}
                  </p>
                  <p className="text-[12px] leading-[16px] text-[#41474f] dark:text-[#bacfd7]">
                    {messages["PDF or image"]}
                  </p>
                </div>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline px-2 py-1 cursor-pointer"
                  >
                    {dict.common.actions.remove}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col gap-[20px] pb-[22px] px-[24px] shrink-0">
            <div className="bg-[#bfc7d3] dark:bg-[#292b2f] h-px w-full" />
            <div className="flex gap-[12px] items-center justify-end w-full">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#3f4042] h-[36px] w-[96px] rounded-[4px] text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] cursor-pointer transition-colors"
                data-node-id="1005:9051"
              >
                {messages.Cancel}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#02307d] hover:bg-[#01225c] disabled:opacity-60 h-[36px] min-w-[125px] px-4 rounded-[4px] text-[14px] font-semibold text-white cursor-pointer transition-colors"
                data-node-id="1005:9053"
              >
                {isSubmitting ? messages["Saving..."] : messages["Save Record"]}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

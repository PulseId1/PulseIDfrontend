"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AttachmentsService, RadiologyTestsService } from "@/lib/api";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { DatePicker } from "@/components/ui/date-picker";
import { formatAclError } from "@/lib/api/format-acl-error";
import { showAppToast } from "@/components/ui/app-toast";

interface AddRadiologyModalProps {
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

function formatTotalSize(files: File[]): string | undefined {
  if (files.length === 0) return undefined;
  const total = files.reduce((acc, f) => acc + f.size, 0);
  if (total >= 1024 * 1024) {
    return `${(total / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(total / 1024))} KB`;
}

export function AddRadiologyModal({
  isOpen,
  targetPatientId = null,
  onClose,
  onSaved,
}: AddRadiologyModalProps) {
  const { isDemo, userId } = useAuth();
  const effectivePatientId = targetPatientId || userId;
  useLockBodyScroll(isOpen);
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  const [examName, setExamName] = useState("");
  const [bodyPart, setBodyPart] = useState("");
  const [results, setResults] = useState("");
  const [requestingDoctor, setRequestingDoctor] = useState("");
  const [performedBy, setPerformedBy] = useState("");
  const [examDate, setExamDate] = useState("");
  const [notes, setNotes] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resetForm = useCallback(() => {
    setExamName("");
    setBodyPart("");
    setResults("");
    setRequestingDoctor("");
    setPerformedBy("");
    setExamDate("");
    setNotes("");
    setAttachedFiles([]);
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

  const mergeSelectedFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming = Array.from(fileList);
    setAttachedFiles((prev) => {
      const next: File[] = [...prev];
      let hasPdf = next.some((f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"));
      for (const file of incoming) {
        const isPdf =
          file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
        if (isPdf) {
          if (hasPdf) {
            // Replace existing PDF so at most 1 PDF report is attached
            const idx = next.findIndex(
              (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
            );
            if (idx >= 0) next[idx] = file;
          } else {
            next.push(file);
            hasPdf = true;
          }
        } else if (file.type.startsWith("image/")) {
          next.push(file);
        }
      }
      return next;
    });
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = examName.trim();
    const trimmedResults = results.trim();
    if (!trimmedName || !trimmedResults || !examDate) {
      setError(dict.common.errors.requiredField);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isDemo) {
        const pdfFile = attachedFiles.find(
          (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
        );
        const primaryFile = pdfFile || attachedFiles[0];
        const fileUrl = primaryFile ? await readFileAsDataUrl(primaryFile) : undefined;
        const formattedDate = formatDate(examDate, language);
        const studyCode = `RAD-${new Date(examDate).getFullYear()}-${String(Date.now()).slice(-3)}`;
        const radiologist = performedBy.trim() || requestingDoctor.trim() || "Imaging Specialist";

        DemoService.addMedicalRecord({
          category: "radiology",
          title: trimmedName,
          subtitle: `${formattedDate} • ${studyCode} • ${radiologist}`,
          date: formattedDate,
          facility: "PulseID Diagnostic Imaging",
          doctor: radiologist,
          requestedBy: requestingDoctor.trim() || undefined,
          performedBy: performedBy.trim() || undefined,
          bodyPart: bodyPart.trim() || undefined,
          studyCode,
          studySizeLabel: formatTotalSize(attachedFiles),
          findings: trimmedResults,
          instructions: notes.trim() || undefined,
          fileUrl,
          fileName: primaryFile?.name,
          dicomViewerUrl: "#dicom",
          downloadUrl: "#download",
          pdfAvailable: Boolean(primaryFile),
          statusBadge: { label: messages.Final, variant: "final" },
          isBackendSupported: false,
        });

        resetForm();
        showAppToast(language === "ar" ? "تمت إضافة سجل الأشعة بنجاح." : "Radiology record added successfully.");
        onSaved();
        onClose();
        return;
      }

      if (!effectivePatientId) {
        setError(messages["Authenticated patient ID is required to add medical records."]);
        return;
      }

      const res = await RadiologyTestsService.create({
        patientId: effectivePatientId,
        name: trimmedName,
        description: notes.trim() || trimmedName,
        results: trimmedResults,
        radiologyDoctorName: performedBy.trim() || requestingDoctor.trim() || undefined,
        radiologyCenterName: performedBy.trim() || undefined,
        radiologyDescription: bodyPart.trim() || trimmedName,
        note: notes.trim() || trimmedResults,
        date: new Date(examDate).toISOString(),
        statusId: 2,
      });

      if (!res.success) {
        setError(formatAclError(res.error, language, messages["Failed to save medical item to backend."]));
        return;
      }

      let fileNotice: string | undefined;
      if (attachedFiles.length > 0) {
        if (res.data?.id) {
          let failedCount = 0;
          let lastError = "";
          for (const file of attachedFiles) {
            const uploadRes = await AttachmentsService.upload(
              "RadiologyTests",
              res.data.id,
              file,
              file.name
            );
            if (!uploadRes.success) {
              failedCount += 1;
              lastError = uploadRes.error || "server error";
            }
          }
          if (failedCount > 0) {
            fileNotice =
              language === "ar"
                ? `تم حفظ سجل الأشعة، لكن فشل رفع ${failedCount} ملف: ${lastError}`
                : `Radiology record saved, but ${failedCount} attachment(s) failed to upload: ${lastError}`;
          }
        } else {
          fileNotice =
            language === "ar"
              ? `تم حفظ سجل الأشعة، لكن لم يرجع الخادم معرف السجل لرفع الملفات.`
              : `Radiology record saved, but backend did not return record ID to upload attachments.`;
        }
      }

      resetForm();
      showAppToast(language === "ar" ? "تمت إضافة سجل الأشعة بنجاح." : "Radiology record added successfully.");
      onSaved(fileNotice);
      onClose();
    } catch (err: unknown) {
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
      aria-labelledby="add-radiology-title"
    >
      <div
        className="w-full max-w-[580px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col bg-white dark:bg-[#3f4042] border border-[#bfc7d3b3] dark:border-[#292b2f] border-solid rounded-[12px] overflow-y-auto custom-scrollbar shadow-2xl text-start"
        data-node-id="1005:8213"
        data-name="Add New Radiology Record"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 4px Accent Bar */}
        <div className="bg-[#078bde] h-[4px] w-full shrink-0" data-node-id="1005:8214" />

        {/* Header */}
        <div className="pt-[14px] px-[24px] flex flex-col gap-[10px] shrink-0">
          <div className="flex gap-[12px] items-start justify-between w-full">
            <div className="flex flex-col gap-[4px] min-w-0 flex-1">
              <h2
                id="add-radiology-title"
                className="font-bold text-[22px] leading-[28px] text-[#01091e] dark:text-[#fbfeff]"
                data-node-id="1005:8218"
              >
                {messages["Add New Radiology Record"]}
              </h2>
              <p
                className="text-[12px] leading-[16px] text-[#41474f] dark:text-[#bacfd7]"
                data-node-id="1005:8219"
              >
                {messages["Record an imaging examination and attach its images and report."]}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label={messages["Close modal"]}
              className="bg-[#f1f3ff] dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#4b5563] flex items-center justify-center rounded-[4px] shrink-0 size-[32px] text-[20px] font-medium leading-[24px] text-[#01091e] dark:text-[#fbfeff] cursor-pointer transition-colors"
              data-node-id="1005:8220"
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
              <div
                role="alert"
                className="p-3 rounded-[4px] bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-medium break-words [overflow-wrap:anywhere] whitespace-normal max-w-full"
              >
                {error}
              </div>
            )}

            {/* Examination Name * & Body Part */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="rad-exam-name"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Examination Name"]} <span className="text-rose-600">*</span>
                </label>
                <input
                  id="rad-exam-name"
                  type="text"
                  required
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                  placeholder={messages["Enter examination name"]}
                  className="h-[40px] w-full px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="rad-body-part"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Body Part"]}
                </label>
                <input
                  id="rad-body-part"
                  type="text"
                  value={bodyPart}
                  onChange={(e) => setBodyPart(e.target.value)}
                  placeholder={messages["e.g. Chest"]}
                  className="h-[40px] w-full px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
                />
              </div>
            </div>

            {/* Requesting Doctor & Performed By */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full items-end">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="rad-requesting-doctor"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Requesting Doctor"]}
                </label>
                <input
                  id="rad-requesting-doctor"
                  type="text"
                  value={requestingDoctor}
                  onChange={(e) => setRequestingDoctor(e.target.value)}
                  placeholder={messages["Enter doctor's name"]}
                  className="h-[40px] w-full px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="rad-performed-by"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Performed By (Radiologist / Technician)"]}
                </label>
                <input
                  id="rad-performed-by"
                  type="text"
                  value={performedBy}
                  onChange={(e) => setPerformedBy(e.target.value)}
                  placeholder={messages["Enter radiologist or technician"]}
                  className="h-[40px] w-full px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
                />
              </div>
            </div>

            {/* Examination Date * */}
            <div className="flex flex-col gap-[6px] w-full">
              <label
                htmlFor="rad-exam-date"
                className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
              >
                {messages["Examination Date"]} <span className="text-rose-600">*</span>
              </label>
              <DatePicker
                id="rad-exam-date"
                required
                value={examDate}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(val) => setExamDate(val)}
              />
            </div>

            {/* Findings / Results * */}
            <div className="flex flex-col gap-[6px] w-full">
              <label
                htmlFor="rad-results"
                className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
              >
                {language === "ar" ? "النتائج / التقرير" : "Findings / Results"}{" "}
                <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="rad-results"
                required
                value={results}
                onChange={(e) => setResults(e.target.value)}
                placeholder={
                  language === "ar"
                    ? "مثال: الرئتان صافيتان، حجم القلب طبيعي ولا توجد نتائج حادة."
                    : "e.g. Clear bilateral lung fields, normal cardiac silhouette."
                }
                className="h-[60px] w-full pt-[8px] px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde] resize-none"
              />
            </div>

            {/* Additional Notes */}
            <div className="flex flex-col gap-[6px] w-full">
              <label
                htmlFor="rad-notes"
                className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
              >
                {messages["Additional Notes"]}
              </label>
              <textarea
                id="rad-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={messages["Enter additional notes"]}
                className="h-[54px] w-full pt-[8px] px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde] resize-none"
              />
            </div>

            {/* Upload Radiology Images / Report */}
            <div className="flex flex-col gap-[6px] w-full">
              <span className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                {messages["Upload Radiology Images / Report"]}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                multiple
                onChange={(e) => mergeSelectedFiles(e.target.files)}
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
                  mergeSelectedFiles(e.dataTransfer.files);
                }}
                className={`border border-dashed rounded-[4px] min-h-[68px] p-[12px] flex items-center gap-[12px] cursor-pointer transition-colors ${
                  isDragging
                    ? "border-[#078bde] bg-sky-50/60 dark:bg-[#078bde]/10"
                    : "border-[#bfc7d3] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] hover:border-[#078bde]"
                }`}
                data-node-id="1005:8425"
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
                    {attachedFiles.length > 0
                      ? attachedFiles.map((f) => f.name).join(", ")
                      : messages["Choose files or drag and drop"]}
                  </p>
                  <p className="text-[12px] leading-[16px] text-[#41474f] dark:text-[#bacfd7]">
                    {messages["Multiple images and one PDF report"]}
                  </p>
                </div>
                {attachedFiles.length > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAttachedFiles([]);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline px-2 py-1 cursor-pointer"
                  >
                    {dict.common.actions.clear}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col gap-[20px] pb-[22px] px-[24px]">
            <div className="bg-[#bfc7d3] dark:bg-[#292b2f] h-px w-full" />
            <div className="flex gap-[12px] items-center justify-end w-full">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#3f4042] h-[36px] w-[96px] rounded-[4px] text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] cursor-pointer transition-colors"
                data-node-id="1005:8436"
              >
                {messages.Cancel}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#02307d] hover:bg-[#01225c] disabled:opacity-60 h-[36px] min-w-[125px] px-4 rounded-[4px] text-[14px] font-semibold text-white cursor-pointer transition-colors"
                data-node-id="1005:8438"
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

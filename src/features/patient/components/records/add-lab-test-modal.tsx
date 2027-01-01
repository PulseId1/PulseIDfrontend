"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AttachmentsService, LabTestsService } from "@/lib/api";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { DatePicker } from "@/components/ui/date-picker";
import { formatAclError } from "@/lib/api/format-acl-error";
import { showAppToast } from "@/components/ui/app-toast";

interface AddLabTestModalProps {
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

export function AddLabTestModal({
  isOpen,
  targetPatientId = null,
  onClose,
  onSaved,
}: AddLabTestModalProps) {
  const { isDemo, userId } = useAuth();
  const effectivePatientId = targetPatientId || userId;
  useLockBodyScroll(isOpen);
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  const [testName, setTestName] = useState("");
  const [results, setResults] = useState("");
  const [requestingDoctor, setRequestingDoctor] = useState("");
  const [performedBy, setPerformedBy] = useState("");
  const [testDate, setTestDate] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const resetForm = useCallback(() => {
    setTestName("");
    setResults("");
    setRequestingDoctor("");
    setPerformedBy("");
    setTestDate("");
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

  const handleFilePick = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setSelectedFile(files[0]);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = testName.trim();
    const trimmedResults = results.trim();
    if (!trimmedName || !trimmedResults || !testDate) {
      setError(dict.common.errors.requiredField);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isDemo) {
        const fileUrl = selectedFile
          ? await readFileAsDataUrl(selectedFile)
          : undefined;
        const formattedDate = formatDate(testDate, language);
        const docName = requestingDoctor.trim() || "Self-Recorded";
        const labTech = performedBy.trim();

        DemoService.addMedicalRecord({
          category: "labs",
          title: trimmedName,
          subtitle: `${messages["Requested by:"]} ${docName} • ${messages["Laboratory:"]} ${labTech || "Patient Lab Upload"} • ${messages["Date:"]} ${formattedDate}`,
          date: formattedDate,
          facility: labTech || "Patient Uploaded Lab",
          doctor: requestingDoctor.trim() || undefined,
          requestedBy: requestingDoctor.trim() || undefined,
          performedBy: labTech || undefined,
          laboratory: labTech || "Diagnostic Laboratory",
          findings: trimmedResults,
          instructions: notes.trim() || undefined,
          fileUrl,
          fileName: selectedFile?.name,
          studySizeLabel: selectedFile
            ? formatFileSize(selectedFile.size)
            : undefined,
          statusBadge: { label: messages.Final, variant: "final" },
          pdfAvailable: Boolean(selectedFile),
          isBackendSupported: false,
        });

        resetForm();
        showAppToast(language === "ar" ? "تمت إضافة التحليل المخبري بنجاح." : "Lab test added successfully.");
        onSaved();
        onClose();
        return;
      }

      if (!effectivePatientId) {
        setError(messages["Authenticated patient ID is required to add medical records."]);
        return;
      }

      const res = await LabTestsService.create({
        patientId: effectivePatientId,
        name: trimmedName,
        description: notes.trim() || trimmedName,
        results: trimmedResults,
        labDoctorName: requestingDoctor.trim() || undefined,
        labDescription: performedBy.trim() || trimmedName,
        labName: performedBy.trim() || undefined,
        note: notes.trim() || undefined,
        date: new Date(testDate).toISOString(),
        statusId: 2,
      });

      if (!res.success) {
        setError(formatAclError(res.error, language, messages["Failed to save medical item to backend."]));
        return;
      }

      let fileNotice: string | undefined;
      if (selectedFile) {
        if (res.data?.id) {
          const uploadRes = await AttachmentsService.upload(
            "LabTests",
            res.data.id,
            selectedFile,
            selectedFile.name
          );
          if (!uploadRes.success) {
            fileNotice =
              language === "ar"
                ? `تم حفظ سجل التحليل، لكن فشل رفع المرفق (${selectedFile.name}): ${uploadRes.error || "خطأ في الخادم"}`
                : `Lab record saved, but attachment upload failed (${selectedFile.name}): ${uploadRes.error || "server error"}`;
          }
        } else {
          fileNotice =
            language === "ar"
              ? `تم حفظ سجل التحليل، لكن لم يرجع الخادم معرف السجل لرفع المرفق (${selectedFile.name}).`
              : `Lab record saved, but backend did not return record ID to upload attachment (${selectedFile.name}).`;
        }
      }

      resetForm();
      showAppToast(language === "ar" ? "تمت إضافة التحليل المخبري بنجاح." : "Lab test added successfully.");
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
      aria-labelledby="add-lab-test-title"
    >
      <div
        className="w-full max-w-[580px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col bg-white dark:bg-[#3f4042] border border-[#bfc7d3b3] dark:border-[#292b2f] border-solid rounded-[12px] overflow-y-auto custom-scrollbar shadow-2xl text-start"
        data-node-id="1005:7617"
        data-name="Add New Lab Test"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 4px Accent Bar */}
        <div className="bg-[#078bde] h-[4px] w-full shrink-0" data-node-id="1005:7618" />

        {/* Header */}
        <div className="pt-[14px] px-[24px] flex flex-col gap-[10px] shrink-0" data-node-id="1005:7619">
          <div className="flex gap-[12px] items-start justify-between w-full">
            <div className="flex flex-col gap-[4px] min-w-0 flex-1">
              <h2
                id="add-lab-test-title"
                className="font-bold text-[22px] leading-[28px] text-[#01091e] dark:text-[#fbfeff]"
                data-node-id="1005:7622"
              >
                {messages["Add New Lab Test"]}
              </h2>
              <p
                className="text-[12px] leading-[16px] text-[#41474f] dark:text-[#bacfd7]"
                data-node-id="1005:7623"
              >
                {messages["Record lab test results and attach the lab report."]}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label={messages["Close modal"]}
              className="bg-[#f1f3ff] dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#4b5563] flex items-center justify-center rounded-[4px] shrink-0 size-[32px] text-[20px] font-medium leading-[24px] text-[#01091e] dark:text-[#fbfeff] cursor-pointer transition-colors"
              data-node-id="1005:7624"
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

            {/* Test Name * */}
            <div className="flex flex-col gap-[6px] w-full">
              <label
                htmlFor="lab-test-name"
                className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
              >
                {messages["Test Name"]} <span className="text-rose-600">*</span>
              </label>
              <input
                id="lab-test-name"
                type="text"
                required
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                placeholder={messages["Enter test name"]}
                className="h-[40px] w-full px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
              />
            </div>

            {/* 2-col Doctor & Technician */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="lab-requesting-doctor"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Requesting Doctor"]}
                </label>
                <input
                  id="lab-requesting-doctor"
                  type="text"
                  value={requestingDoctor}
                  onChange={(e) => setRequestingDoctor(e.target.value)}
                  placeholder={messages["Enter doctor's name"]}
                  className="h-[40px] w-full px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
                />
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="lab-performed-by"
                  className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  {messages["Performed By (Lab Technician)"]}
                </label>
                <input
                  id="lab-performed-by"
                  type="text"
                  value={performedBy}
                  onChange={(e) => setPerformedBy(e.target.value)}
                  placeholder={messages["Enter technician's name"]}
                  className="h-[40px] w-full px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
                />
              </div>
            </div>

            {/* Test Date * */}
            <div className="flex flex-col gap-[6px] w-full">
              <label
                htmlFor="lab-test-date"
                className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
              >
                {messages["Test Date"]} <span className="text-rose-600">*</span>
              </label>
              <DatePicker
                id="lab-test-date"
                required
                value={testDate}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(val) => setTestDate(val)}
              />
            </div>

            {/* Test Results * */}
            <div className="flex flex-col gap-[6px] w-full">
              <label
                htmlFor="lab-test-results"
                className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
              >
                {language === "ar" ? "نتائج التحليل" : "Test Results"}{" "}
                <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="lab-test-results"
                required
                value={results}
                onChange={(e) => setResults(e.target.value)}
                placeholder={
                  language === "ar"
                    ? "مثال: السكر الصائم 94 ملغ/ديسيلتر، HbA1c 5.6%"
                    : "e.g. Fasting Glucose: 94 mg/dL, HbA1c: 5.6%"
                }
                className="h-[60px] w-full pt-[8px] px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde] resize-none"
              />
            </div>

            {/* Additional Notes */}
            <div className="flex flex-col gap-[6px] w-full">
              <label
                htmlFor="lab-notes"
                className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]"
              >
                {messages["Additional Notes"]}
              </label>
              <textarea
                id="lab-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={messages["Enter additional notes"]}
                className="h-[54px] w-full pt-[8px] px-[12px] rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde] resize-none"
              />
            </div>

            {/* Upload Lab Report (PDF / Image) */}
            <div className="flex flex-col gap-[6px] w-full">
              <span className="font-semibold text-[14px] leading-[18px] text-[#01091e] dark:text-[#fbfeff]">
                {messages["Upload Lab Report (PDF / Image)"]}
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
                data-node-id="1005:7828"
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
          <div className="flex flex-col gap-[20px] pb-[22px] px-[24px]">
            <div className="bg-[#bfc7d3] dark:bg-[#292b2f] h-px w-full" />
            <div className="flex gap-[12px] items-center justify-end w-full">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="bg-white dark:bg-[#2b2b2b] border border-[#bfc7d3] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#3f4042] h-[36px] w-[96px] rounded-[4px] text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] cursor-pointer transition-colors"
                data-node-id="1005:7839"
              >
                {messages.Cancel}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#02307d] hover:bg-[#01225c] disabled:opacity-60 h-[36px] min-w-[125px] px-4 rounded-[4px] text-[14px] font-semibold text-white cursor-pointer transition-colors"
                data-node-id="1005:7841"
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

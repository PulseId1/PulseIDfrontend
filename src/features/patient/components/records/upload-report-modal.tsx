"use client";

import React, { useMemo, useState } from "react";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { useLanguage } from "@/lib/i18n/language-context";
import { useAuth } from "@/lib/auth/auth-context";
import { AttachmentsService } from "@/lib/api/attachments-service";
import type { MedicalRecordItem } from "@/lib/api/patient-types";
import type { RecordCategory } from "../../hooks/use-medical-records";

interface UploadReportModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly recordType?: string;
  readonly recordId?: number;
  readonly activeTab?: RecordCategory;
  readonly availableRecords?: readonly MedicalRecordItem[];
  readonly onUploaded?: (notice?: string) => void;
  readonly onCreateRecord?: (category: "labs" | "radiology" | "history") => void;
}

const MAX_REPORT_BYTES = 50 * 1024 * 1024;
const ALLOWED_ATTACHMENT_RECORD_TYPES = new Set([
  "LabTests",
  "RadiologyTests",
  "Prescription",
  "MedicalDiagnoses",
  "MedicalHistory",
  "OTC",
  "Consultation",
]);
const ALLOWED_REPORT_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/dicom",
]);

function inferRecordType(item: MedicalRecordItem): string {
  if (item.recordType) return item.recordType;
  switch (item.category) {
    case "labs":
      return "LabTests";
    case "radiology":
      return "RadiologyTests";
    case "diagnoses":
      return "MedicalDiagnoses";
    case "prescriptions":
      return "Prescription";
    case "otc":
      return "OTC";
    case "history":
    default:
      return "MedicalHistory";
  }
}

export function UploadReportModal({
  isOpen,
  onClose,
  recordType,
  recordId,
  activeTab,
  availableRecords = [],
  onUploaded,
  onCreateRecord,
}: UploadReportModalProps) {
  const { dict, language } = useLanguage();
  const { isDemo } = useAuth();
  const messages = dict.patient.messages;
  const isAr = language === "ar";

  const attachableRecords = useMemo(
    () =>
      availableRecords.filter(
        (item) =>
          typeof item.recordId === "number" &&
          item.recordId > 0 &&
          ALLOWED_ATTACHMENT_RECORD_TYPES.has(inferRecordType(item)),
      ),
    [availableRecords],
  );

  const defaultSelectionKey = useMemo(() => {
    if (recordId && recordId > 0) {
      return `${recordType || "LabTests"}:${recordId}`;
    }
    const matchingTab = activeTab
      ? attachableRecords.find((item) => item.category === activeTab)
      : undefined;
    const chosen = matchingTab || attachableRecords[0];
    if (!chosen || !chosen.recordId) return "";
    return `${inferRecordType(chosen)}:${chosen.recordId}`;
  }, [activeTab, attachableRecords, recordId, recordType]);

  const [selectedTargetKey, setSelectedTargetKey] = useState<string>(defaultSelectionKey);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const openKey = `${isOpen}:${defaultSelectionKey}`;
  const [prevOpenKey, setPrevOpenKey] = useState(openKey);
  if (prevOpenKey !== openKey) {
    setPrevOpenKey(openKey);
    if (isOpen) {
      setSelectedTargetKey(defaultSelectionKey);
      setError(null);
      setSelectedFile(null);
    }
  }

  useLockBodyScroll(isOpen);
  if (!isOpen) return null;

  const hasFixedTarget = Boolean(recordId && recordId > 0);
  const effectiveTarget = (() => {
    if (hasFixedTarget && recordId) {
      return { recordType: recordType || "LabTests", recordId };
    }
    const raw = selectedTargetKey || defaultSelectionKey;
    if (!raw || !raw.includes(":")) return null;
    const sep = raw.lastIndexOf(":");
    const parsedType = raw.slice(0, sep);
    const parsedId = Number(raw.slice(sep + 1));
    if (!parsedType || Number.isNaN(parsedId) || parsedId <= 0) return null;
    return { recordType: parsedType, recordId: parsedId };
  })();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const isDicom = file.name.toLowerCase().endsWith(".dcm");
    if (!ALLOWED_REPORT_TYPES.has(file.type) && !isDicom) {
      setSelectedFile(null);
      setError(
        isAr
          ? "صيغة الملف غير مدعومة. المسموح: PDF، DICOM، JPG، PNG، WebP."
          : "Unsupported file format. Allowed: PDF, DICOM (.dcm), JPG, PNG, WebP.",
      );
      return;
    }
    if (file.size > MAX_REPORT_BYTES) {
      setSelectedFile(null);
      setError(
        isAr
          ? "حجم الملف يتجاوز الحد الأقصى (50 ميجابايت)."
          : "File exceeds maximum allowed size of 50MB.",
      );
      return;
    }
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setError(null);

    if (isDemo) {
      onUploaded?.(
        isAr
          ? `تمت محاكاة رفع الملف (${selectedFile.name}) في الوضع التجريبي.`
          : `Simulated attachment upload (${selectedFile.name}) in Demo Mode.`,
      );
      setSelectedFile(null);
      onClose();
      return;
    }

    if (!effectiveTarget) {
      setError(
        isAr
          ? "يرجى اختيار سجل طبي أولًا لربط المرفق به."
          : "Please select a target medical record to attach this file to.",
      );
      return;
    }

    setUploading(true);
    const res = await AttachmentsService.upload(
      effectiveTarget.recordType,
      effectiveTarget.recordId,
      selectedFile,
    );
    setUploading(false);

    if (!res.success) {
      setError(
        res.error ||
          (isAr
            ? "تعذر رفع الملف إلى الخادم."
            : "Failed to upload attachment to backend storage."),
      );
      return;
    }

    onUploaded?.(
      isAr
        ? `تم رفع الملف (${selectedFile.name}) وربطه بالسجل بنجاح.`
        : `Uploaded and attached "${selectedFile.name}" successfully.`,
    );
    setSelectedFile(null);
    onClose();
  };

  const needsRecordFirst = !isDemo && !hasFixedTarget && attachableRecords.length === 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white dark:bg-[#3f4042] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col gap-4 animate-in fade-in zoom-in-95 text-start"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#292b2f]">
          <h3 className="text-lg font-bold text-[#02307D] dark:text-[#fbfeff]">
            {messages["Upload Diagnostic Report"]}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] cursor-pointer"
            aria-label={messages["Close modal"]}
          >
            ✕
          </button>
        </div>

        {needsRecordFirst ? (
          <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/50 p-4 flex flex-col gap-3 text-xs text-amber-900 dark:text-amber-200">
            <p className="font-semibold">
              {isAr
                ? "لا توجد سجلات طبية محفوظة لربط المرفق بها."
                : "No saved medical records are available yet to attach a file to."}
            </p>
            <p>
              {isAr
                ? "أضف تحليلًا أو أشعة أو سجلًا في التاريخ المرضي أولًا ثم ارفع التقرير المرفق به."
                : "Create a Lab Test, Radiology study, or Past Medical History record first, then attach your PDF/image report to it."}
            </p>
            {onCreateRecord && (
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCreateRecord("labs");
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#0080DF] text-white font-semibold cursor-pointer hover:bg-[#0070C5]"
                >
                  {isAr ? "+ إضافة تحليل" : "+ Add Lab Test"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCreateRecord("radiology");
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#0080DF] text-[#0080DF] dark:text-[#7cc1f3] font-semibold cursor-pointer hover:bg-sky-50 dark:hover:bg-[#078bde]/15"
                >
                  {isAr ? "+ إضافة أشعة" : "+ Add Radiology"}
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {!isDemo && !hasFixedTarget && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="upload-target-record"
                  className="text-xs font-bold text-[#02307D] dark:text-[#7cc1f3]"
                >
                  {isAr ? "السجل الطبي المرتبط" : "Target Medical Record"} *
                </label>
                <select
                  id="upload-target-record"
                  value={selectedTargetKey || defaultSelectionKey}
                  onChange={(e) => setSelectedTargetKey(e.target.value)}
                  className="h-[40px] w-full px-3 rounded-xl border border-slate-200 dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-xs font-medium text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:border-[#0080DF]"
                >
                  {attachableRecords.map((item) => {
                    const key = `${inferRecordType(item)}:${item.recordId}`;
                    return (
                      <option key={key} value={key}>
                        {item.title} ({inferRecordType(item)} #{item.recordId} • {item.date})
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            <div className="border-2 border-dashed border-slate-200 dark:border-[#4b5563] rounded-xl p-8 text-center flex flex-col items-center gap-3 bg-slate-50 dark:bg-[#2b2b2b] w-full">
              <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-[#078bde]/15 flex items-center justify-center text-[#0080DF] dark:text-[#34d8e1]">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-[#02307D] dark:text-[#fbfeff]">
                  {selectedFile ? selectedFile.name : messages["Click or drag & drop diagnostic file"]}
                </p>
                <p className="text-xs text-slate-500 dark:text-[#bacfd7] mt-1">
                  {messages["PDF, DICOM (.dcm), JPG, PNG up to 50MB"]}
                </p>
              </div>
              <input
                type="file"
                accept=".pdf,.dcm,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
                id="report-upload-input"
              />
              <label
                htmlFor="report-upload-input"
                className="px-4 py-2 rounded-xl bg-[#0080DF] text-white text-xs font-semibold cursor-pointer shadow-sm hover:bg-[#0070C5]"
              >
                {messages["Select File"]}
              </label>
            </div>
          </>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/60 px-3 py-2 text-xs text-rose-700 dark:text-rose-300 font-medium"
          >
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-[#292b2f]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-[#bacfd7] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] cursor-pointer"
          >
            {messages.Cancel}
          </button>
          {!needsRecordFirst && (
            <button
              type="button"
              disabled={!selectedFile || uploading || (!isDemo && !effectiveTarget)}
              onClick={() => void handleUpload()}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#0080DF] text-white hover:bg-[#0070C5] disabled:opacity-50 cursor-pointer"
            >
              {uploading
                ? isAr
                  ? "جاري الرفع..."
                  : "Uploading..."
                : isAr
                  ? "رفع الملف"
                  : "Upload"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

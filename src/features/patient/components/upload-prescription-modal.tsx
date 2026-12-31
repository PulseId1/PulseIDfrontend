"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Upload, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
import { AiOcrService } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate } from "@/lib/i18n/formatters";

interface UploadPrescriptionModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSaveSuccess?: () => void;
}

function buildDemoScannedPrescription(
  extractedData: {
    medications: Array<{ name: string; dosage: string; frequency: string }>;
    diagnosisNotes: string;
  },
  addedDateLabel: string
) {
  const now = new Date();
  const rxCode = `RX-${now.toISOString().slice(2, 10).replace(/-/g, "")}-${String(
    now.getTime()
  ).slice(-2)}`;

  return {
    category: "prescriptions" as const,
    title: extractedData.medications.map((m) => m.name).join(" + "),
    subtitle: `${rxCode}  •  Added ${addedDateLabel}`,
    date: addedDateLabel,
    facility: "Patient Added",
    doctor: "",
    instructions: extractedData.diagnosisNotes,
    statusBadge: { label: "PATIENT ADDED", variant: "normal" as const },
    description: extractedData.medications
      .map((m) => `${m.name} · 1 unit · ${m.dosage} · ${m.frequency}`)
      .join("\n"),
    findings: extractedData.diagnosisNotes,
    prescriptionMeta: {
      rxCode,
      addedDate: addedDateLabel,
      origin: "patient" as const,
      status: "patient_added" as const,
      instructions: extractedData.diagnosisNotes,
      medications: extractedData.medications.map((m) => ({
        name: m.name,
        quantity: m.name.toLowerCase().includes("inhaler") ? "1 inhaler" : "30 tablets",
        dosage: m.dosage,
        frequency: m.frequency,
        duration: "As directed",
        instructions: extractedData.diagnosisNotes,
      })),
    },
    pdfAvailable: true,
    isBackendSupported: false as const,
  };
}

export function UploadPrescriptionModal({
  isOpen,
  onClose,
  onSaveSuccess,
}: UploadPrescriptionModalProps) {
  const router = useRouter();
  const { isDemo, userId } = useAuth();
  const { language, dict, dir } = useLanguage();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExtracted, setIsExtracted] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<Record<string, unknown> | null>(null);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [isSavingLive, setIsSavingLive] = useState(false);
  const [liveSaveNotice, setLiveSaveNotice] = useState(false);
  const [hasReviewedOcr, setHasReviewedOcr] = useState(false);
  const [safetyWarnings, setSafetyWarnings] = useState<string[]>([]);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setIsAnalyzing(false);
      setIsExtracted(false);
      setSelectedFile(null);
      setSelectedFileName(null);
      setOcrResult(null);
      setOcrError(null);
      setIsSavingLive(false);
      setLiveSaveNotice(false);
      setHasReviewedOcr(false);
      setSafetyWarnings([]);
    }
  }

  const resetAndClose = () => {
    setIsAnalyzing(false);
    setIsExtracted(false);
    setSelectedFile(null);
    setSelectedFileName(null);
    setOcrResult(null);
    setOcrError(null);
    setIsSavingLive(false);
    setLiveSaveNotice(false);
    setHasReviewedOcr(false);
    setSafetyWarnings([]);
    onClose();
  };

  const liveOcrMeds: Array<{ name: string; dosage: string; frequency: string }> = (() => {
    if (!ocrResult) return [];
    const rawMeds = ocrResult.medications || ocrResult.items || ocrResult.lines;
    if (Array.isArray(rawMeds)) {
      return rawMeds
        .map((m) => {
          if (typeof m === "string") {
            return { name: m, dosage: "As directed", frequency: "As prescribed" };
          }
          if (m && typeof m === "object") {
            const obj = m as Record<string, unknown>;
            const resolvedName = String(
              obj.drug_after || obj.drugAfter || obj.drugName || obj.name || obj.drug_before || obj.drugBefore || obj.medication || obj.text || "Medication"
            ).trim();
            const resolvedDosage = String(
              obj.dosage_form || obj.dosageForm || obj.dosage || obj.dose || "As directed"
            ).trim();
            const resolvedInstructions = String(
              obj.instructions_after || obj.instructionsAfter || obj.frequency || obj.instructions || obj.instructions_before || "As prescribed"
            ).trim();
            return {
              name: resolvedName || "Medication",
              dosage: resolvedDosage || "As directed",
              frequency: resolvedInstructions || "As prescribed",
            };
          }
          return null;
        })
        .filter((x): x is { name: string; dosage: string; frequency: string } => Boolean(x));
    }
    return [];
  })();

  const liveOcrText = (() => {
    const parts: string[] = [];
    const theme = ocrResult?.clinical_theme ?? ocrResult?.clinicalTheme;
    if (typeof theme === "string" && theme.trim()) parts.push(`Clinical Theme: ${theme.trim()}`);
    const warnings = ocrResult?.context_warnings_ar ?? ocrResult?.contextWarningsAr;
    if (Array.isArray(warnings) && warnings.length > 0) {
      parts.push(...warnings.map((w) => `⚠️ ${String(w)}`));
    }
    if (typeof ocrResult?.rawText === "string" && ocrResult.rawText.trim()) parts.push(ocrResult.rawText.trim());
    else if (typeof ocrResult?.text === "string" && ocrResult.text.trim()) parts.push(ocrResult.text.trim());
    else if (typeof ocrResult?.summary === "string" && ocrResult.summary.trim()) parts.push(ocrResult.summary.trim());
    return parts.join("\n");
  })();

  const extractedData = isDemo
    ? {
        doctor: "Dr. Tarek Al-Husseini",
        clinic: "Cairo Pulmonology & Allergy Center",
        date: formatDate("2026-11-14", language, {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        medications: [
          { name: "Ventolin Inhaler (100mcg)", dosage: "2 puffs", frequency: "As needed for wheezing" },
          { name: "Lisinopril 10mg", dosage: "1 tablet", frequency: "Once daily in the morning" },
        ],
        diagnosisNotes: "Controlled mild hypertension with seasonal allergen-induced asthma.",
      }
    : {
        doctor:
          typeof ocrResult?.doctorName === "string" && ocrResult.doctorName.trim()
            ? ocrResult.doctorName.trim()
            : dict.patient.messages["Pending OCR verification"],
        clinic:
          typeof ocrResult?.clinicName === "string" && ocrResult.clinicName.trim()
            ? ocrResult.clinicName.trim()
            : dict.patient.messages["Uploaded Patient Document"],
        date: formatDate(new Date(), language, {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        medications: liveOcrMeds,
        diagnosisNotes: ocrError
          ? ocrError
          : liveOcrText
          ? liveOcrText
          : selectedFileName
          ? `Scanned file: ${selectedFileName}. Review extracted details before saving.`
          : dict.patient.messages["No document selected."],
      };

  if (!isOpen) return null;

  const handleSimulateUpload = async (file?: File) => {
    setLiveSaveNotice(false);
    setOcrError(null);
    setIsAnalyzing(true);
    if (isDemo) {
      setTimeout(() => {
        setIsAnalyzing(false);
        setIsExtracted(true);
      }, 1200);
      return;
    }
    if (!file) {
      setIsAnalyzing(false);
      return;
    }
    const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowedTypes.includes(file.type) && !/\.(jpe?g|png|pdf)$/i.test(file.name)) {
      setIsAnalyzing(false);
      setOcrResult(null);
      setOcrError("Unsupported file format. Please upload a JPEG, PNG, or PDF file.");
      setIsExtracted(true);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setIsAnalyzing(false);
      setOcrResult(null);
      setOcrError("File exceeds the 10MB upload limit.");
      setIsExtracted(true);
      return;
    }
    const res = await AiOcrService.scanPrescription(file, userId ?? undefined);
    setIsAnalyzing(false);
    if (res.success && res.data) {
      setOcrResult(res.data);
    } else {
      setOcrResult(null);
      setOcrError(res.error || "Unable to extract prescription details from this image.");
    }
    setIsExtracted(true);
  };

  const handleSave = async () => {
    if (!isDemo) {
      if (ocrError || !ocrResult || !hasReviewedOcr) {
        return;
      }
      if (!userId) {
        setOcrError("Sign in to save scanned prescriptions to your medical record.");
        setLiveSaveNotice(true);
        return;
      }
      setIsSavingLive(true);
      const items =
        extractedData.medications.length > 0
          ? extractedData.medications.map((m) => ({
              drugName: m.name,
              dosageForm: m.dosage,
              instructions: m.frequency,
              notes: extractedData.diagnosisNotes,
              category: "Prescription",
            }))
          : [
              {
                drugName: selectedFileName || "Scanned Prescription",
                instructions: liveOcrText || "Patient-uploaded OCR scan",
                notes: extractedData.diagnosisNotes,
                category: "Prescription",
              },
            ];
      const saveRes = await AiOcrService.confirmAndSave({
        patientId: userId,
        items,
        diagnosisOrNotes: extractedData.diagnosisNotes,
        date: new Date().toISOString(),
      });
      setIsSavingLive(false);
      if (!saveRes.success) {
        setOcrError(saveRes.error || "Failed to confirm and save OCR prescription.");
        setLiveSaveNotice(true);
        return;
      }
      const returnedWarnings = (saveRes.data?.safetyCheck?.warnings || [])
        .map((w) => w.message_en || w.message || w.message_ar || "")
        .filter(Boolean);
      if (saveRes.data?.safetyCheck?.hasAlerts && returnedWarnings.length > 0) {
        setSafetyWarnings(returnedWarnings);
        onSaveSuccess?.();
        return;
      }
      onSaveSuccess?.();
      resetAndClose();
      return;
    }

    const addedDateLabel = formatDate(new Date(), "en", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    DemoService.addMedicalRecord(
      buildDemoScannedPrescription(extractedData, addedDateLabel)
    );

    onSaveSuccess?.();
    resetAndClose();
  };

  const handleNavigateManualEntry = () => {
    resetAndClose();
    router.push("/patient/records?tab=prescriptions");
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-[120] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={resetAndClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl bg-white dark:bg-[#3f4042] rounded-t-[28px] sm:rounded-[24px] max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col gap-6 text-start animate-in slide-in-from-bottom sm:zoom-in-95 duration-200"
      >
        {/* Mobile Drag Indicator */}
        <div className="sm:hidden w-12 h-1.5 bg-slate-300 dark:bg-[#4b5563] rounded-full mx-auto -mt-2 mb-2 shrink-0" />

        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-100 dark:border-[#292b2f] pb-4">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-sky-50 dark:bg-[#078bde]/15 border border-sky-100 dark:border-[#078bde]/30 flex items-center justify-center text-[#078BDE] dark:text-[#34d8e1] shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#01091E] dark:text-[#fbfeff] font-heading">
                {dict.patient.messages["Upload & Digitize Prescription"]}
              </h2>
              <p className="text-xs text-[#41474F] dark:text-[#bacfd7] font-sans">
                {dict.patient.messages["Scan or upload a prescription to automatically extract clinical details using OCR."]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] p-1 rounded-lg transition-colors cursor-pointer"
            aria-label={dict.common.actions.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Dropzone */}
        {!isExtracted && !isAnalyzing && (
          <label
            className="border-2 border-dashed border-slate-200 dark:border-[#4b5563] hover:border-[#078BDE] dark:hover:border-[#34d8e1] bg-[#F8FAFC] dark:bg-[#2b2b2b] hover:bg-sky-50/30 dark:hover:bg-[#078bde]/10 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all group"
          >
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setSelectedFile(file);
                setSelectedFileName(file.name);
                void handleSimulateUpload(file);
              }}
            />
            <div className="size-14 rounded-full bg-white dark:bg-[#3f4042] shadow-sm border border-slate-200 dark:border-[#292b2f] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Upload className="w-6 h-6 text-[#078BDE] dark:text-[#34d8e1]" />
            </div>
            <h3 className="text-sm font-bold text-[#02307D] dark:text-[#fbfeff] font-heading">
              {dict.patient.messages["Click to select or drop prescription scan"]}
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#bacfd7] mt-1">
              {dict.patient.messages["Supports JPEG, PNG, or PDF images up to 10MB"]}
            </p>
            {isDemo && (
              <span className="mt-4 px-3 py-1 bg-white dark:bg-[#3f4042] rounded-full text-[11px] font-semibold text-[#078BDE] dark:text-[#7cc1f3] border border-slate-200 dark:border-[#292b2f] shadow-xs">
                {dict.patient.messages["Simulate Egyptian Doctor Prescription Scan"]}
              </span>
            )}
          </label>
        )}

        {/* OCR Processing State */}
        {isAnalyzing && (
          <div className="py-12 flex flex-col items-center justify-center text-center gap-4">
            <div className="size-14 rounded-full border-4 border-[#078BDE]/20 border-t-[#078BDE] animate-spin" />
            <div>
              <h3 className="text-base font-bold text-[#02307D] dark:text-[#fbfeff] font-heading">
                {dict.patient.messages["Extracting Prescription Telemetry..."]}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#bacfd7] mt-1">
                {dict.patient.messages["Applying OCR neural model calibrated on handwritten clinical scripts."]}
              </p>
            </div>
          </div>
        )}

        {/* OCR Extracted Results Preview */}
        {isExtracted && (
          <div className="flex flex-col gap-4 text-start">
            <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                {isDemo
                  ? dict.patient.messages["OCR Extraction Completed: 2 standardized medications recognized."]
                  : interpolate(
                      dict.patient.messages["File attached: {file} (OCR backend parser not connected yet)"],
                      { file: selectedFileName || dict.patient.messages.Document }
                    )}
              </span>
            </div>

            <div className="p-4 bg-[#F8FAFC] dark:bg-[#2b2b2b] rounded-xl border border-slate-200 dark:border-[#292b2f] flex flex-col gap-3">
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-[#bacfd7] border-b border-slate-200 dark:border-[#292b2f] pb-2">
                <span>{dict.patient.messages["Physician:"]} <strong className="text-slate-800 dark:text-[#fbfeff]">{extractedData.doctor}</strong></span>
                <span>{dict.patient.messages["Date:"]} <strong className="text-slate-800 dark:text-[#fbfeff]">{extractedData.date}</strong></span>
              </div>
              <p className="text-xs text-slate-600 dark:text-[#bacfd7] font-medium">
                {dict.patient.messages["Clinic:"]} {extractedData.clinic}
              </p>

              {extractedData.medications.length > 0 ? (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#02307D] dark:text-[#7cc1f3]">
                    {dict.patient.messages["Standardized Medications"]}
                  </span>
                  <div className="mt-1.5 flex flex-col gap-2">
                    {extractedData.medications.map((med, i) => (
                      <div key={i} className="p-2.5 bg-white dark:bg-[#3f4042] rounded-lg border border-slate-100 dark:border-[#292b2f] flex justify-between items-center text-xs">
                        <div>
                          <p className="font-bold text-[#02307D] dark:text-[#fbfeff]">{med.name}</p>
                          <p className="text-[11px] text-slate-500 dark:text-[#bacfd7]">{med.frequency}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-[#078bde]/15 text-[#078BDE] dark:text-[#7cc1f3] font-semibold text-[11px]">
                          {med.dosage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-600 dark:text-[#bacfd7]">
                  {extractedData.diagnosisNotes}
                </p>
              )}
              {!isDemo && ocrError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-xs"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{ocrError}</span>
                </div>
              )}

              {!isDemo && !ocrError && (
                <label className="flex items-center gap-2 pt-2 text-xs font-medium text-slate-700 dark:text-[#bacfd7] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasReviewedOcr}
                    onChange={(e) => setHasReviewedOcr(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>
                    {language === "ar"
                      ? "أقرّ بمراجعة تفاصيل الوصفة المستخرجة قبل الحفظ."
                      : "I have reviewed the extracted prescription details before saving."}
                  </span>
                </label>
              )}

              {safetyWarnings.length > 0 && (
                <div
                  role="alert"
                  className="flex flex-col gap-1 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs"
                >
                  <p className="font-bold">Saved with Clinical Safety Alerts:</p>
                  {safetyWarnings.map((w, i) => (
                    <p key={i}>• {w}</p>
                  ))}
                </div>
              )}
            </div>

            {!isDemo && liveSaveNotice && (
              <div
                role="status"
                className="flex items-start gap-2.5 p-3.5 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 rounded-xl text-amber-900 dark:text-amber-200 text-xs leading-relaxed"
              >
                <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-2">
                  <p className="font-semibold">
                    {language === "ar"
                      ? "استخراج OCR الآلي غير متصل بنقطة نهاية خلفية في هذا الإصدار."
                      : "Automated OCR prescription extraction has no connected backend endpoint in API v1."}
                  </p>
                  <p>
                    {language === "ar"
                      ? "لا يتم حفظ ملفات ممسوحة ضوئيًا بدون خادم. يمكنك إضافة تفاصيل الوصفة يدويًا في صفحة السجلات الطبية."
                      : "Please add the prescription details manually in Medical Records → Prescriptions so they are saved to your live account."}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-[#292b2f]">
          <button
            type="button"
            onClick={resetAndClose}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] text-slate-700 dark:text-[#bacfd7] font-semibold text-sm hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
          >
            {dict.patient.messages.Cancel}
          </button>
          {isExtracted ? (
            !isDemo && (liveSaveNotice || Boolean(ocrError)) ? (
              <button
                type="button"
                onClick={handleNavigateManualEntry}
                className="px-6 py-2.5 rounded-xl bg-[#078BDE] hover:bg-[#0072C6] text-white font-semibold text-sm shadow-[0px_4px_10px_rgba(7,139,222,0.3)] transition-all cursor-pointer"
              >
                {language === "ar"
                  ? "إضافة يدوية في الوصفات الطبية"
                  : "Add Manually in Prescriptions"}
              </button>
            ) : (
              <button
                type="button"
                disabled={isSavingLive || (!isDemo && (!hasReviewedOcr || Boolean(ocrError)))}
                onClick={handleSave}
                className="px-6 py-2.5 rounded-xl bg-[#078BDE] hover:bg-[#0072C6] text-white font-semibold text-sm shadow-[0px_4px_10px_rgba(7,139,222,0.3)] transition-all disabled:opacity-50 cursor-pointer"
              >
                {dict.patient.messages["Save to Medical Records"]}
              </button>
            )
          ) : isDemo ? (
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => void handleSimulateUpload()}
              className="px-6 py-2.5 rounded-xl bg-[#078BDE] hover:bg-[#0072C6] text-white font-semibold text-sm shadow-[0px_4px_10px_rgba(7,139,222,0.3)] transition-all disabled:opacity-50 cursor-pointer"
            >
              {dict.patient.messages["Select Sample Scan"]}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

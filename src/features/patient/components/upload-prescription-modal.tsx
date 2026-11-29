"use client";

import React, { useState } from "react";
import { X, Upload, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";

interface UploadPrescriptionModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSaveSuccess?: () => void;
}

export function UploadPrescriptionModal({
  isOpen,
  onClose,
  onSaveSuccess,
}: UploadPrescriptionModalProps) {
  const { isDemo } = useAuth();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExtracted, setIsExtracted] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const extractedData = isDemo
    ? {
        doctor: "Dr. Tarek Al-Husseini",
        clinic: "Cairo Pulmonology & Allergy Center",
        date: "14 Nov 2026",
        medications: [
          { name: "Ventolin Inhaler (100mcg)", dosage: "2 puffs", frequency: "As needed for wheezing" },
          { name: "Lisinopril 10mg", dosage: "1 tablet", frequency: "Once daily in the morning" },
        ],
        diagnosisNotes: "Controlled mild hypertension with seasonal allergen-induced asthma.",
      }
    : {
        doctor: "Pending OCR verification",
        clinic: "Uploaded Patient Document",
        date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        medications: [],
        diagnosisNotes: selectedFileName
          ? `Attached file (${selectedFileName}) staged. Automated OCR endpoint is not connected to backend v1.`
          : "No document selected.",
      };

  if (!isOpen) return null;

  const handleSimulateUpload = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setIsExtracted(true);
    }, 1200);
  };

  const handleSave = () => {
    onSaveSuccess?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full sm:max-w-xl bg-white dark:bg-[#3f4042] rounded-t-[28px] sm:rounded-[24px] max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col gap-6 animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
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
                Upload & Digitize Prescription
              </h2>
              <p className="text-xs text-[#41474F] dark:text-[#bacfd7] font-sans">
                Scan or upload a prescription to automatically extract clinical details using OCR.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] p-1 rounded-lg transition-colors cursor-pointer"
            aria-label="Close"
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
                setSelectedFileName(file.name);
                handleSimulateUpload();
              }}
            />
            <div className="size-14 rounded-full bg-white dark:bg-[#3f4042] shadow-sm border border-slate-200 dark:border-[#292b2f] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Upload className="w-6 h-6 text-[#078BDE] dark:text-[#34d8e1]" />
            </div>
            <h3 className="text-sm font-bold text-[#02307D] dark:text-[#fbfeff] font-heading">
              Click to select or drop prescription scan
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#bacfd7] mt-1">
              Supports JPEG, PNG, or PDF images up to 10MB
            </p>
            {isDemo && (
              <span className="mt-4 px-3 py-1 bg-white dark:bg-[#3f4042] rounded-full text-[11px] font-semibold text-[#078BDE] dark:text-[#7cc1f3] border border-slate-200 dark:border-[#292b2f] shadow-xs">
                Simulate Egyptian Doctor Prescription Scan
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
                Extracting Prescription Telemetry...
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#bacfd7] mt-1">
                Applying OCR neural model calibrated on handwritten clinical scripts.
              </p>
            </div>
          </div>
        )}

        {/* OCR Extracted Results Preview */}
        {isExtracted && (
          <div className="flex flex-col gap-4 text-left">
            <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                {isDemo
                  ? "OCR Extraction Completed: 2 standardized medications recognized."
                  : `File attached: ${selectedFileName || "Document"} (OCR backend parser not connected yet)`}
              </span>
            </div>

            <div className="p-4 bg-[#F8FAFC] dark:bg-[#2b2b2b] rounded-xl border border-slate-200 dark:border-[#292b2f] flex flex-col gap-3">
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-[#bacfd7] border-b border-slate-200 dark:border-[#292b2f] pb-2">
                <span>Physician: <strong className="text-slate-800 dark:text-[#fbfeff]">{extractedData.doctor}</strong></span>
                <span>Date: <strong className="text-slate-800 dark:text-[#fbfeff]">{extractedData.date}</strong></span>
              </div>
              <p className="text-xs text-slate-600 dark:text-[#bacfd7] font-medium">
                Clinic: {extractedData.clinic}
              </p>

              {extractedData.medications.length > 0 ? (
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#02307D] dark:text-[#7cc1f3]">
                    Standardized Medications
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
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-[#292b2f]">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] text-slate-700 dark:text-[#bacfd7] font-semibold text-sm hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          {isExtracted ? (
            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2.5 rounded-xl bg-[#078BDE] hover:bg-[#0072C6] text-white font-semibold text-sm shadow-[0px_4px_10px_rgba(7,139,222,0.3)] transition-all cursor-pointer"
            >
              Save to Medical Records
            </button>
          ) : isDemo ? (
            <button
              type="button"
              disabled={isAnalyzing}
              onClick={handleSimulateUpload}
              className="px-6 py-2.5 rounded-xl bg-[#078BDE] hover:bg-[#0072C6] text-white font-semibold text-sm shadow-[0px_4px_10px_rgba(7,139,222,0.3)] transition-all disabled:opacity-50 cursor-pointer"
            >
              Select Sample Scan
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

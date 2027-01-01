"use client";

import React, { useState } from "react";
import { Check, Copy, Lock, Stethoscope, X } from "lucide-react";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { DatePicker } from "@/components/ui/date-picker";
import { CreatePrescriptionModal } from "@/features/patient/components/records/create-prescription-modal";
import { DICOMViewerModal } from "@/features/patient/components/dicom-viewer-modal";

const ACCESS_CATEGORIES = [
  "Medical History",
  "Past Medical History",
  "Chronic Conditions",
  "Allergies",
  "Current Medications",
  "Previous Surgeries",
  "Lab Tests",
  "Radiology",
  "Diagnoses",
  "Prescriptions",
  "Consultations",
  "OTC Dispensing",
];

interface DoctorChartModalsProps {
  readonly isDemo: boolean;
  readonly patientId: string;
  readonly patientName: string;
  readonly showConsultationModal: boolean;
  readonly onCloseConsultation: () => void;
  readonly onSaveConsultation: (payload: {
    consultType: string;
    symptoms: string;
    diagnosis: string;
    notes: string;
    followUpDate: string;
  }) => void;
  readonly showPrescriptionModal: boolean;
  readonly onClosePrescription: () => void;
  readonly onPrescriptionCreated: () => void;
  readonly showDicomModal: boolean;
  readonly onCloseDicom: () => void;
  readonly showShareModal: boolean;
  readonly onCloseShare: () => void;
  readonly showRequestModal: boolean;
  readonly onCloseRequest: () => void;
  readonly onSubmitRequest: (payload: {
    permission: "View" | "Edit";
    categories: string[];
    reason: string;
  }) => Promise<void>;
}

export function DoctorChartModals({
  isDemo,
  patientId,
  patientName,
  showConsultationModal,
  onCloseConsultation,
  onSaveConsultation,
  showPrescriptionModal,
  onClosePrescription,
  onPrescriptionCreated,
  showDicomModal,
  onCloseDicom,
  showShareModal,
  onCloseShare,
  showRequestModal,
  onCloseRequest,
  onSubmitRequest,
}: DoctorChartModalsProps) {
  useLockBodyScroll(showConsultationModal || showShareModal || showRequestModal);

  const [consultType, setConsultType] = useState("In-person Follow-up Visit");
  const [consultSymptoms, setConsultSymptoms] = useState("");
  const [consultDx, setConsultDx] = useState(
    isDemo ? "E11.9 Type 2 Diabetes Mellitus without complications" : ""
  );
  const [consultNotes, setConsultNotes] = useState("");
  const [consultFollowUp, setConsultFollowUp] = useState("2027-01-28");

  const [shareExpiry, setShareExpiry] = useState("24 hours");
  const [shareCopied, setShareCopied] = useState(false);

  const [reqPermission, setReqPermission] = useState<"View" | "Edit">("View");
  const [reqCategories, setReqCategories] = useState<string[]>([
    "Lab Tests",
    "Radiology",
  ]);
  const [reqReason, setReqReason] = useState("");
  const [isSubmittingReq, setIsSubmittingReq] = useState(false);

  const toggleReqCategory = (cat: string) => {
    setReqCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      setShareCopied(true);
    }
  };

  return (
    <>
      {/* 1. New Clinical Consultation Modal (single-scroll) */}
      {showConsultationModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#3f4042] rounded-2xl w-full max-w-xl max-h-[calc(100dvh-2rem)] shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col overflow-hidden">
            <div className="p-6 bg-[#02307D] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <Stethoscope className="size-6 text-sky-300" />
                <div>
                  <h3 className="text-lg font-bold">New Clinical Consultation</h3>
                  <p className="text-xs text-sky-200">
                    Patient: {patientName} ({patientId})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseConsultation}
                className="text-white/80 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6 space-y-4 text-start">
              <div>
                <label className="block text-xs font-bold text-[#41474F] dark:text-[#bacfd7] mb-1">
                  Visit Type
                </label>
                <select
                  value={consultType}
                  onChange={(e) => setConsultType(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm"
                >
                  <option>In-person Follow-up Visit</option>
                  <option>Telehealth Video Consultation</option>
                  <option>Acute Diagnostic Evaluation</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#41474F] dark:text-[#bacfd7] mb-1">
                  Chief Complaint / Symptoms
                </label>
                <input
                  type="text"
                  value={consultSymptoms}
                  onChange={(e) => setConsultSymptoms(e.target.value)}
                  placeholder="Enter reported symptoms..."
                  className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#41474F] dark:text-[#bacfd7] mb-1">
                  Working Diagnosis
                </label>
                <input
                  type="text"
                  value={consultDx}
                  onChange={(e) => setConsultDx(e.target.value)}
                  placeholder="Enter assessment or ICD diagnosis..."
                  className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#41474F] dark:text-[#bacfd7] mb-1">
                  Clinical Notes &amp; Plan
                </label>
                <textarea
                  rows={3}
                  value={consultNotes}
                  onChange={(e) => setConsultNotes(e.target.value)}
                  placeholder="Document physical exam findings and treatment plan..."
                  className="w-full p-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#41474F] dark:text-[#bacfd7] mb-1">
                  Next Follow-up Date
                </label>
                <DatePicker
                  value={consultFollowUp}
                  onChange={(val) => setConsultFollowUp(val)}
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#2b2b2b] border-t border-slate-100 dark:border-[#292b2f] flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={onCloseConsultation}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 dark:text-[#bacfd7] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  onSaveConsultation({
                    consultType,
                    symptoms: consultSymptoms,
                    diagnosis: consultDx,
                    notes: consultNotes,
                    followUpDate: consultFollowUp,
                  })
                }
                className="px-5 py-2 rounded-lg bg-[#078BDE] hover:bg-[#0070C5] text-white text-sm font-bold cursor-pointer"
              >
                Sign &amp; Save Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Shared Patient Prescription Modal */}
      <CreatePrescriptionModal
        isOpen={showPrescriptionModal}
        patientId={patientId}
        isDemo={isDemo}
        onClose={onClosePrescription}
        onCreated={onPrescriptionCreated}
      />

      {/* 3. Shared Patient DICOM Viewer Modal */}
      <DICOMViewerModal
        isOpen={showDicomModal}
        onClose={onCloseDicom}
        studyId="RAD-2025-0842"
        patientName={patientName}
        patientId={patientId}
      />

      {/* 4. Share Chart Link Modal */}
      {showShareModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#3f4042] rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 dark:border-[#292b2f] overflow-hidden p-6 space-y-4 text-start">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#02307D] dark:text-[#7cc1f3]">
                Share Clinical Record
              </h3>
              <button
                type="button"
                onClick={onCloseShare}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#41474F] dark:text-[#bacfd7] mb-1">
                Link Validity
              </label>
              <select
                value={shareExpiry}
                onChange={(e) => setShareExpiry(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-sm"
              >
                <option>24 hours</option>
                <option>7 days</option>
                <option>Single Consultation</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="w-full h-10 rounded-lg bg-[#078BDE] hover:bg-[#0070C5] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {shareCopied ? <Check className="size-4" /> : <Copy className="size-4" />}
              <span>{shareCopied ? "Chart Link Copied!" : "Copy Chart Link"}</span>
            </button>
          </div>
        </div>
      )}

      {/* 5. Consent Request Modal (Figma 423:6539 / 1041:17065) */}
      {showRequestModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#3f4042] rounded-2xl w-full max-w-lg max-h-[calc(100dvh-2rem)] shadow-2xl border border-[#DDE7FF] dark:border-[#292b2f] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#02307D] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <Lock className="size-5 text-amber-300" />
                <div>
                  <h3 className="font-bold text-base">Request Patient Consent</h3>
                  <p className="text-xs text-sky-200">
                    {patientName} · {patientId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseRequest}
                className="text-white/80 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setIsSubmittingReq(true);
                try {
                  await onSubmitRequest({
                    permission: reqPermission,
                    categories: reqCategories,
                    reason: reqReason,
                  });
                } finally {
                  setIsSubmittingReq(false);
                }
              }}
              className="flex-1 min-h-0 flex flex-col overflow-hidden"
            >
              <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6 space-y-4 text-start">
                <div className="grid grid-cols-2 gap-2.5">
                  {([
                    { mode: "View", title: "View (Read-only)", desc: "Read authorized records only" },
                    { mode: "Edit", title: "Edit (Read & Write)", desc: "Add & update approved categories" },
                  ] as const).map((opt) => (
                    <button
                      key={opt.mode}
                      type="button"
                      aria-pressed={reqPermission === opt.mode}
                      onClick={() => setReqPermission(opt.mode)}
                      className={`p-2.5 rounded-lg border text-start cursor-pointer transition-colors ${
                        reqPermission === opt.mode
                          ? "bg-[#078BDE] border-[#078BDE] text-white"
                          : "bg-white dark:bg-[#2b2b2b] border-[#DDE7FF] dark:border-[#3f4042] text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50"
                      }`}
                    >
                      <span className="block text-xs font-bold">{opt.title}</span>
                      <span
                        className={`block text-[10.5px] mt-0.5 ${
                          reqPermission === opt.mode ? "text-sky-100" : "text-[#64748b] dark:text-[#bacfd7]"
                        }`}
                      >
                        {opt.desc}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ACCESS_CATEGORIES.map((cat) => {
                    const active = reqCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleReqCategory(cat)}
                        className={`p-2.5 rounded-lg border text-xs font-medium text-start cursor-pointer ${
                          active
                            ? "bg-sky-50 dark:bg-[#078bde]/20 border-[#078BDE] text-[#078BDE] dark:text-[#34d8e1]"
                            : "bg-white dark:bg-[#2b2b2b] border-[#DDE7FF] dark:border-[#3f4042] text-[#41474F] dark:text-[#bacfd7]"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  rows={3}
                  value={reqReason}
                  onChange={(e) => setReqReason(e.target.value)}
                  placeholder="Clinical reason shown to the patient..."
                  className="w-full rounded-lg border border-[#DDE7FF] dark:border-[#3f4042] bg-[#FBFEFF] dark:bg-[#2b2b2b] p-3 text-xs"
                />
              </div>

              <div className="px-6 py-4 border-t border-[#e9effd] dark:border-[#292b2f] flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onCloseRequest}
                  className="px-4 py-2 rounded-lg border border-[#DDE7FF] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReq || reqCategories.length === 0}
                  className="px-4 py-2 rounded-lg bg-[#078BDE] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isSubmittingReq ? "Sending..." : "Send Access Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

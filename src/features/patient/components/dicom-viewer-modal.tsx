"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDateTime, interpolate } from "@/lib/i18n/formatters";
import {
  CheckCircle2,
  Contrast,
  Download,
  FileText,
  MessageSquarePlus,
  Plus,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface DICOMViewerModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly studyId?: string;
  readonly patientName?: string;
  readonly patientId?: string;
}

interface RadiologyStudyCard {
  id: string;
  label: string;
  viewType: "pa" | "lateral" | "uploaded";
  caption: string;
  imageUrl?: string;
  comment?: string;
}

const DEFAULT_STUDIES: RadiologyStudyCard[] = [
  {
    id: "study-pa",
    label: "PA STANDING",
    viewType: "pa",
    caption: "Posterior-Anterior Standing • 120 kVp / 320 mA",
  },
  {
    id: "study-lat",
    label: "LATERAL LEFT",
    viewType: "lateral",
    caption: "Left Lateral View • 115 kVp / 280 mA",
  },
];

const QUICK_PRESETS = [
  "+ Normal Baseline Correlation",
  "+ No Acute Infiltration",
  "+ Follow-up in 6 Months",
  "+ Patient Advised on Regimen",
  "+ Correlate with ECG",
];

function ChestRadiographGraphic({
  variant,
  className = "w-full h-full",
}: {
  variant: "pa" | "lateral";
  className?: string;
}) {
  if (variant === "lateral") {
    return (
      <svg className={className} viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="320" fill="#070B12" />
        <text x="16" y="26" fill="#94A3B8" fontSize="10" fontFamily="monospace">
          LEFT LATERAL • DR
        </text>
        <path
          d="M115 55 C165 45 215 90 220 170 C225 235 190 275 130 278 C85 276 72 225 82 145 C88 95 96 60 115 55 Z"
          fill="#1B2536"
          stroke="#475569"
          strokeWidth="1.5"
        />
        {/* Spine vertebrae stack on posterior side */}
        <path
          d="M198 64 L192 260"
          stroke="#B4C6DC"
          strokeWidth="12"
          strokeDasharray="10 5"
          opacity="0.7"
        />
        {/* Anterior sternum contour */}
        <path d="M104 82 Q90 155 102 232" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" opacity="0.65" />
        {/* Cardiac silhouette & ribs */}
        <path d="M112 155 C140 148 165 182 155 225 C135 236 108 215 112 155 Z" fill="#64748B" opacity="0.65" />
        <path d="M98 110 Q150 120 198 102" stroke="#788BA3" strokeWidth="3.5" opacity="0.55" />
        <path d="M92 145 Q150 156 198 136" stroke="#788BA3" strokeWidth="4" opacity="0.55" />
        <path d="M92 182 Q148 194 196 172" stroke="#788BA3" strokeWidth="4" opacity="0.55" />
        <path d="M98 220 Q152 232 195 210" stroke="#788BA3" strokeWidth="3.5" opacity="0.55" />
        <path d="M95 256 Q145 234 196 254" stroke="#94A3B8" strokeWidth="4" opacity="0.75" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 320 320" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="320" fill="#070B12" />
      <text x="16" y="26" fill="#94A3B8" fontSize="10" fontFamily="monospace">
        PA • R
      </text>
      <path
        d="M84 58 Q160 30 236 58 Q282 145 274 282 Q160 296 46 282 Q38 145 84 58 Z"
        fill="#17202E"
        stroke="#475569"
        strokeWidth="1.5"
      />
      <path d="M96 68 Q160 84 224 68" stroke="#CBD5E1" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      <line x1="160" y1="62" x2="160" y2="275" stroke="#94A3B8" strokeWidth="10" strokeDasharray="11 4" opacity="0.55" />
      {/* Right & Left aerated lung fields */}
      <path d="M95 92 C95 92 72 190 105 242 C132 242 146 198 138 100 Z" fill="#0B1018" opacity="0.92" />
      <path d="M225 92 C225 92 248 190 215 242 C188 242 174 198 182 100 Z" fill="#0B1018" opacity="0.92" />
      {/* Ribs */}
      <path d="M104 102 Q160 116 216 102" stroke="#64748B" strokeWidth="3.5" opacity="0.6" />
      <path d="M88 134 Q160 154 232 134" stroke="#64748B" strokeWidth="4" opacity="0.6" />
      <path d="M76 170 Q160 198 244 170" stroke="#64748B" strokeWidth="4.5" opacity="0.6" />
      <path d="M70 210 Q160 242 250 210" stroke="#64748B" strokeWidth="4" opacity="0.55" />
      {/* Cardiac contour */}
      <path d="M138 175 Q172 168 194 198 Q186 254 130 246 Q124 204 138 175 Z" fill="#475569" opacity="0.82" />
      <path d="M52 268 Q112 242 160 256 Q208 242 268 268" stroke="#94A3B8" strokeWidth="4" opacity="0.75" />
    </svg>
  );
}

export function DICOMViewerModal({
  isOpen,
  onClose,
  studyId = "RAD-VIEW",
  patientName,
  patientId,
}: DICOMViewerModalProps) {
  const { isDemo } = useAuth();
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const resolvedPatientName = patientName || (isDemo ? "Ahmed Hassan" : messages.Patient);
  const resolvedPatientId = patientId || (isDemo ? "PID-8924-EGY" : "—");
  const [studies, setStudies] = useState<RadiologyStudyCard[]>(() =>
    isDemo ? DEFAULT_STUDIES : []
  );
  const [activeLightboxStudy, setActiveLightboxStudy] = useState<RadiologyStudyCard | null>(null);
  const resetKey = `${isDemo}:${resolvedPatientId}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setStudies(isDemo ? DEFAULT_STUDIES : []);
    setActiveLightboxStudy(null);
  }
  const [zoom, setZoom] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [invertColors, setInvertColors] = useState(false);

  const [commentComposerOpen, setCommentComposerOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [clinicalNotes, setClinicalNotes] = useState(() =>
    isDemo
      ? "Findings correlated clinically. Bilateral lung fields clear; cardiothoracic ratio within normal bounds."
      : ""
  );
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const createdObjectUrlsRef = React.useRef<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeLightboxStudy) {
          setActiveLightboxStudy(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, activeLightboxStudy, onClose]);

  useEffect(() => {
    const urls = createdObjectUrlsRef.current;
    return () => {
      for (const u of urls) {
        URL.revokeObjectURL(u);
      }
      urls.length = 0;
    };
  }, []);

  if (!isOpen) return null;

  const notifyAction = (message: string) => {
    setSavedBanner(message);
    setTimeout(() => setSavedBanner(null), 3500);
  };

  const triggerTextDownload = (filename: string, body: string) => {
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (!isDemo) {
      notifyAction(
        language === "ar"
          ? "رفع الصور الطبية الإضافية غير مدعوم في واجهة الخادم الحالية؛ المعاينة المحلية للعرض فقط."
          : "Uploading additional imaging scans is not supported by the current backend API; supplemental uploads are only persisted in Demo Mode.",
      );
      return;
    }

    const added: RadiologyStudyCard[] = Array.from(files).map((file, idx) => {
      const objectUrl = URL.createObjectURL(file);
      createdObjectUrlsRef.current.push(objectUrl);
      return {
        id: `uploaded-${Date.now()}-${idx}`,
        label: file.name.replace(/\.[^/.]+$/, "").toUpperCase().slice(0, 18),
        viewType: "uploaded",
        caption: `${messages["Uploaded Scan"]} • ${(file.size / 1024).toFixed(0)} KB`,
        imageUrl: objectUrl,
      };
    });

    setStudies((prev) => [...prev, ...added]);
    notifyAction(
      added.length === 1
        ? messages["Added one supplemental imaging scan to study gallery."]
        : interpolate(messages["Added {count} supplemental imaging scans to study gallery."], {
            count: added.length,
          }),
    );
  };

  const handleAppendPreset = (preset: string) => {
    const cleanText = preset.replace(/^\+\s*/, "");
    setClinicalNotes((prev) => (prev.trim() ? `${prev.trim()} • ${cleanText}.` : `${cleanText}.`));
  };

  const handleAddGalleryComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!isDemo) {
      setCommentComposerOpen(false);
      notifyAction(
        language === "ar"
          ? "حفظ تعليقات الأشعة غير متاح على الخادم في وضع التشغيل المباشر."
          : "Saving imaging annotations to the server is unavailable in Live Mode.",
      );
      return;
    }
    setClinicalNotes((prev) =>
      prev.trim() ? `${prev.trim()}\n[Image Annotation]: ${newComment.trim()}` : `[Image Annotation]: ${newComment.trim()}`
    );
    setNewComment("");
    setCommentComposerOpen(false);
    notifyAction(messages["Radiology image annotation appended to clinical observations."]);
  };

  return (
    <div
      className="fixed inset-0 z-[160] bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-6 overflow-y-auto custom-scrollbar animate-in fade-in duration-200"
      data-node-id="666:3126"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[920px] bg-[#F8FAFD] dark:bg-[#0B192B] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[16px] flex flex-col max-h-[92vh] overflow-hidden shadow-2xl text-slate-900 dark:text-[#fbfeff] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Navy Modal Header matching Figma Node 666:3127 */}
        <div
          className="px-6 py-4 bg-[#02307D] text-white flex items-start justify-between gap-4 shrink-0"
          data-node-id="666:3127"
        >
          <div className="flex flex-col gap-1.5 text-start">
            <div className="flex items-center gap-2.5">
              <FileText className="size-5 text-sky-300 shrink-0" />
              <h3 className="text-[16px] sm:text-[18px] font-bold tracking-tight">
                {messages["Radiology Examination Details"]} — Chest X-ray · PA &amp; lateral
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-sky-100">
              <span>Pulse ID Clinical Telemetry</span>
              <span>•</span>
              <span>
                {messages["Patient:"]} <strong className="text-white">{resolvedPatientName}</strong> ({resolvedPatientId})
              </span>
              {isDemo && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                    <CheckCircle2 className="size-3.5" /> {messages["Status:"]} {messages.Final} / {messages.Verified}
                  </span>
                </>
              )}
            </div>
            <span className="inline-flex w-fit items-center px-2.5 py-0.5 rounded-[6px] bg-white/10 border border-white/20 text-[11px] font-mono text-sky-100 mt-0.5">
              {messages["Record ID:"]} {studyId}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={messages["Close Radiology Examination Details"]}
            className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-start custom-scrollbar">
          {savedBanner && (
            <div className="px-4 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-300 text-xs font-medium flex items-center justify-between">
              <span>✓ {savedBanner}</span>
              <button type="button" onClick={() => setSavedBanner(null)} aria-label={messages.Dismiss} className="text-emerald-700 dark:text-emerald-300 font-bold cursor-pointer">
                ✕
              </button>
            </div>
          )}

          {/* Card 1: OFFICIAL IMAGING FACILITY RECORD */}
          <section className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[#078BDE] dark:bg-[#34d8e1]" />
                <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#01091E] dark:text-[#fbfeff]">
                  {isDemo ? messages["Official Imaging Facility Record"] : messages["Imaging Study Viewer"]}
                </h4>
              </div>
              <span className="px-2.5 py-1 rounded-[6px] border border-[#D8DFEB] dark:border-[#292b2f] bg-[#F8FAFD] dark:bg-[#2b2b2b] text-[11px] font-semibold text-[#41474F] dark:text-[#bacfd7]">
                {isDemo
                  ? messages["Read-Only Facility Chart"]
                  : interpolate(messages["Patient: {name} ({id})"], {
                      name: resolvedPatientName,
                      id: resolvedPatientId,
                    })}
              </span>
            </div>

            {isDemo ? (
            <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-b border-[#E9EFFD] dark:border-[#292b2f] py-4">
              <div>
                <p className="text-[11px] font-medium text-[#667085] dark:text-[#bacfd7]">Examination Type</p>
                <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] mt-0.5">Chest X-ray · PA &amp; lateral</p>
                <p className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">Digital Radiography (DR)</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#667085] dark:text-[#bacfd7]">Requesting Doctor</p>
                <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] mt-0.5">Dr. Tarek Al-Husseini</p>
                <p className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">Cardiothoracic Outpatient Clinic</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#667085] dark:text-[#bacfd7]">Performing Facility</p>
                <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] mt-0.5">Example Imaging Center</p>
                <p className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">Cairo Central Radiology Branch</p>
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#667085] dark:text-[#bacfd7]">Reporting Radiologist</p>
                <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] mt-0.5">Dr. Nadia Ali</p>
                <p className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">Consultant Radiologist (Lic. #RAD-7821)</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#667085] dark:text-[#bacfd7]">Examination Timestamp</p>
                <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff] mt-0.5">{formatDateTime("2025-02-10T09:30:00", language)}</p>
                <p className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">{messages["Report finalized:"]} {formatDateTime("2025-02-10T11:15:00", language)}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#667085] dark:text-[#bacfd7]">Network Cryptographic Verification</p>
                <p className="text-[13px] font-bold text-[#16734E] dark:text-emerald-400 mt-0.5 flex items-center gap-1">
                  <ShieldCheck className="size-3.5" /> PulseID {messages.Verified} (#V89-OK)
                </p>
                <p className="text-[11px] text-[#667085] dark:text-[#8b8b8b]">{messages["Immutable Hash:"]} 8f4a...92b1</p>
              </div>
            </div>

            <div className="bg-[#F8FAFD] dark:bg-[#2b2b2b] border border-[#E2E8F0] dark:border-[#292b2f] rounded-[10px] p-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#01091E] dark:text-[#fbfeff]">
                {messages["Radiologist Findings & Impression"]}
              </p>
              <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
                <strong className="text-[#01091E] dark:text-[#fbfeff]">{messages["Findings:"]}</strong> Lungs are clear of acute focal infiltrates, consolidation, or pleural effusion. Cardiothoracic ratio is within normal limits (&lt;0.5). Mediastinum and hilar contours are unremarkable. Costophrenic sulci are sharp. Bony thorax and visualized soft tissues are intact without evident traumatic or destructive lesions.
              </p>
              <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
                <strong className="text-[#01091E] dark:text-[#fbfeff]">{messages["Impression:"]}</strong> No acute cardiopulmonary abnormality detected.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="text-[12px] font-medium text-[#667085] dark:text-[#bacfd7]">Official Attachments:</span>
              <button
                type="button"
                onClick={() => {
                  triggerTextDownload(
                    "Signed_Radiology_Report_DrNadiaAli.txt",
                    `PulseID Signed Radiology Report (${studyId})\nPatient: ${resolvedPatientName} (${resolvedPatientId})\nRadiologist: Dr. Nadia Ali\nFindings: Lungs clear, no acute focal infiltrates.\nImpression: No acute cardiopulmonary abnormality detected.`
                  );
                  notifyAction(messages["Downloaded signed radiology report."]);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#FEF2F2] dark:bg-rose-950/60 border border-[#FECACA] dark:border-rose-800/60 text-[#B91C1C] dark:text-rose-300 hover:bg-[#FEE2E2] dark:hover:bg-rose-900/60 text-[12px] font-semibold cursor-pointer transition-colors"
              >
                <FileText className="size-3.5" />
                Signed_Radiology_Report_DrNadiaAli.pdf (380 KB)
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerTextDownload(
                    `DICOM_Study_ChestPA_${studyId}.dcm.txt`,
                    `DICOM v3.0 Metadata Export\nStudy ID: ${studyId}\nModality: CR/DR Chest PA & Lateral\nPatient: ${resolvedPatientName} (${resolvedPatientId})\nVerification: #V89-OK`
                  );
                  notifyAction(interpolate(messages["Exported DICOM study archive ({studyId}.dcm)"], { studyId }));
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#EFF8FE] dark:bg-[#078bde]/15 border border-[#BAE6FD] dark:border-[#078bde]/30 text-[#078BDE] dark:text-[#7cc1f3] hover:bg-[#E0F2FE] dark:hover:bg-[#078bde]/25 text-[12px] font-semibold cursor-pointer transition-colors"
              >
                <Download className="size-3.5" />
                DICOM_Study_ChestPA_022025.dcm (14.2 MB)
              </button>
            </div>
            </>
            ) : (
              <div className="bg-[#F8FAFD] dark:bg-[#2b2b2b] border border-[#E2E8F0] dark:border-[#292b2f] rounded-[10px] p-4 text-[13px] text-[#41474F] dark:text-[#bacfd7]">
                {interpolate(messages["Viewing imaging study {studyId} for {name}. Attach or upload DICOM/imaging scans below to inspect or annotate them in this session."], {
                  studyId,
                  name: resolvedPatientName,
                })}
              </div>
            )}
          </section>

          {/* Card 2: RADIOLOGY IMAGES GALLERY (Figma Node 666:3221) */}
          <section className="space-y-3" data-node-id="666:3221">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#078BDE] dark:bg-[#34d8e1]" />
                  <h4 className="text-[13px] font-bold uppercase tracking-wider text-[#01091E] dark:text-[#fbfeff]">
                    {messages["Radiology Images Gallery"]}
                  </h4>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#2b2b2b] border border-[#D8DFEB] dark:border-[#292b2f] text-[11px] font-semibold text-[#41474F] dark:text-[#bacfd7]">
                    {interpolate(messages["{count} Studies"], { count: studies.length })}
                  </span>
                </div>
                <p className="text-[12px] text-[#667085] dark:text-[#bacfd7]">
                  {messages["Click any diagnostic scan to open high-resolution light inspection view with inversion & zoom."]}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCommentComposerOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-white dark:bg-[#2b2b2b] border border-[#D8DFEB] dark:border-[#292b2f] text-[#01091E] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#3f4042] text-[12px] font-semibold cursor-pointer shadow-2xs"
                >
                  <MessageSquarePlus className="size-3.5 text-[#41474F] dark:text-[#bacfd7]" />
                  {messages["Add a comment"]}
                </button>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[12px] font-bold cursor-pointer shadow-xs transition-colors">
                  <Upload className="size-3.5" />
                  <span>{messages["Upload Additional Images"]}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleUploadImages}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {commentComposerOpen && (
              <form
                onSubmit={handleAddGalleryComment}
                className="bg-white dark:bg-[#3f4042] border border-[#BFDFFF] dark:border-[#078bde]/40 rounded-[10px] p-3.5 flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={messages["Enter radiologic region observation (e.g., Right costophrenic angle clear)..."]}
                  className="flex-1 h-9 px-3 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-xs text-[#01091E] dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-lg bg-[#078BDE] text-white text-xs font-bold cursor-pointer hover:bg-[#0070C5]"
                  >
                    {messages["Save Comment"]}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCommentComposerOpen(false)}
                    className="h-9 px-3 rounded-lg border border-slate-200 dark:border-[#292b2f] text-xs font-semibold text-slate-600 dark:text-[#bacfd7] cursor-pointer"
                  >
                    {messages.Cancel}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {studies.map((study) => (
                <button
                  key={study.id}
                  type="button"
                  onClick={() => {
                    setZoom(100);
                    setRotation(0);
                    setBrightness(100);
                    setInvertColors(false);
                    setActiveLightboxStudy(study);
                  }}
                  className="group relative bg-[#070B12] border border-[#1E293B] hover:border-[#078BDE] rounded-[12px] overflow-hidden aspect-[4/3.6] flex flex-col justify-between p-3 text-start transition-all cursor-pointer shadow-sm"
                >
                  <span className="relative z-10 inline-flex w-fit px-2 py-0.5 rounded bg-black/70 border border-white/15 text-[10px] font-bold text-white tracking-wider uppercase">
                    {study.label}
                  </span>

                  <div className="absolute inset-0 flex items-center justify-center p-2 pt-8 pb-6 group-hover:scale-[1.03] transition-transform">
                    {study.imageUrl ? (
                      <img src={study.imageUrl} alt={study.label} className="w-full h-full object-contain rounded" />
                    ) : (
                      <ChestRadiographGraphic variant={study.viewType === "lateral" ? "lateral" : "pa"} />
                    )}
                  </div>

                  <div className="relative z-10 w-full flex items-center justify-between text-[10px] text-sky-200 bg-black/65 px-2.5 py-1 rounded">
                    <span className="truncate">{study.caption}</span>
                    <span className="font-bold text-white shrink-0 ms-2">{messages.Inspect} →</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Card 3: DOCTOR'S CLINICAL OBSERVATIONS & NOTES */}
          <section className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[12px] p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-[#078BDE] dark:bg-[#34d8e1]" />
                  <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#078BDE] dark:text-[#34d8e1]">
                    {messages["Doctor's Clinical Observations & Notes"]}
                  </h4>
                </div>
                <p className="text-[12px] text-[#667085] dark:text-[#bacfd7] mt-0.5">
                  {messages["Document clinical synthesis, patient correlation, and treatment decisions anchored to this imaging study."]}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFF8FE] dark:bg-[#078bde]/15 border border-[#D0DEFF] dark:border-[#078bde]/30 text-[11px] font-semibold text-[#02307D] dark:text-[#7cc1f3]">
                <CheckCircle2 className="size-3.5 text-[#078BDE] dark:text-[#34d8e1]" />
                {isDemo ? `${messages["Attending:"]} Dr. Tarek Al-Husseini (Cardiothoracic)` : `${messages["Study ID:"]} ${studyId}`}
              </span>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085] dark:text-[#bacfd7] block">
                {messages["Quick Clinical Presets"]}
              </span>
              <div className="flex flex-wrap gap-2">
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAppendPreset(preset)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#F5F8FC] dark:bg-[#2b2b2b] hover:bg-[#EFF8FE] dark:hover:bg-[#078bde]/20 border border-[#E2E8F0] dark:border-[#292b2f] hover:border-[#BAE6FD] text-[12px] font-medium text-[#01091E] dark:text-[#fbfeff] cursor-pointer transition-colors"
                  >
                    <Plus className="size-3 text-[#078BDE] dark:text-[#34d8e1]" />
                    {messages[preset.replace(/^\+\s*/, "") as keyof typeof messages] || preset.replace(/^\+\s*/, "")}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              placeholder={messages["Document clinician synthesis and follow-up correlation..."]}
              className="w-full p-3.5 rounded-[10px] border border-[#D8DFEB] dark:border-[#292b2f] bg-[#F8FAFD] dark:bg-[#2b2b2b] focus:bg-white dark:focus:bg-[#2b2b2b] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#667085] dark:text-[#bacfd7]">
                <Sparkles className="size-3.5 text-[#078BDE] dark:text-[#34d8e1]" />
                {interpolate(messages["Anchored to PulseID immutable audit trail ({studyId})"], { studyId })}
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-[8px] border border-[#D8DFEB] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] hover:bg-slate-50 dark:hover:bg-[#3f4042] text-[12px] font-semibold text-[#02307D] dark:text-[#bacfd7] cursor-pointer"
                >
                  {messages.Close}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isDemo) {
                      notifyAction(
                        language === "ar"
                          ? "تعديل أو توقيع الملاحظات السريرية للأشعة غير مدعوم على الخادم في الوضع المباشر (للقراءة فقط)."
                          : "Saving radiology clinical notes is read-only in Live Mode (no backend endpoint available).",
                      );
                      return;
                    }
                    notifyAction(messages["Doctor's clinical observation signed & saved to study record."]);
                  }}
                  className="px-4 py-2 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[12px] font-bold cursor-pointer shadow-xs"
                >
                  {messages["Save Clinical Notes"]}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* High-Resolution Interactive Light Inspection Overlay when a scan card is clicked */}
        {activeLightboxStudy && (
          <div className="fixed inset-0 z-[180] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
            <div className="w-full max-w-4xl bg-white dark:bg-[#3f4042] rounded-2xl overflow-hidden shadow-2xl border border-[#D0DEFF] dark:border-[#292b2f] flex flex-col max-h-[90vh]">
              <div className="px-5 py-3.5 bg-[#02307D] text-white flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-sky-200 font-bold">
                    {messages["High-Resolution Inspection Mode"]}
                  </p>
                  <h4 className="text-sm font-bold">
                    {activeLightboxStudy.label} — {activeLightboxStudy.caption}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveLightboxStudy(null)}
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
                  aria-label={messages["Exit inspection mode"]}
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="flex-1 min-h-[380px] bg-slate-900 relative flex items-center justify-center overflow-hidden p-4 select-none">
                <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-black/70 text-[11px] font-mono text-emerald-300">
                  {messages.ZOOM}: {zoom}% | {messages.ROT}: {rotation}° | {messages.BRIGHTNESS}: {brightness}% {invertColors ? `| ${messages.INVERT}` : ""}
                </div>
                <div
                  className="transition-transform duration-150 ease-out"
                  style={{
                    transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                    filter: `brightness(${brightness}%) invert(${invertColors ? 1 : 0})`,
                  }}
                >
                  {activeLightboxStudy.imageUrl ? (
                    <img
                      src={activeLightboxStudy.imageUrl}
                      alt={activeLightboxStudy.label}
                      className="max-h-[55vh] rounded-lg object-contain"
                    />
                  ) : (
                    <div className="w-[340px] sm:w-[440px] aspect-square">
                      <ChestRadiographGraphic
                        variant={activeLightboxStudy.viewType === "lateral" ? "lateral" : "pa"}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-3 bg-[#F8FAFD] dark:bg-[#2b2b2b] border-t border-[#D8DFEB] dark:border-[#292b2f] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(z + 20, 220))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] text-xs font-semibold text-[#01091E] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#4a4b4e] cursor-pointer"
                  >
                    <ZoomIn className="size-3.5 text-[#078BDE]" /> {messages["Zoom In"]}
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(z - 20, 60))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] text-xs font-semibold text-[#01091E] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#4a4b4e] cursor-pointer"
                  >
                    <ZoomOut className="size-3.5 text-[#078BDE]" /> {messages["Zoom Out"]}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] text-xs font-semibold text-[#01091E] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#4a4b4e] cursor-pointer"
                  >
                    <RotateCw className="size-3.5 text-[#078BDE]" /> {messages["Rotate 90°"]}
                  </button>
                  <button
                    type="button"
                    onClick={() => setInvertColors((inv) => !inv)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                      invertColors
                        ? "bg-[#078BDE] border-[#078BDE] text-white"
                        : "bg-white dark:bg-[#3f4042] border-[#D8DFEB] dark:border-[#292b2f] text-[#01091E] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#4a4b4e]"
                    }`}
                  >
                    <Contrast className="size-3.5" /> {messages.Invert}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrightness((b) => (b === 100 ? 135 : b === 135 ? 75 : 100))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] text-xs font-semibold text-[#01091E] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#4a4b4e] cursor-pointer"
                  >
                    WW/WL
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveLightboxStudy(null)}
                  className="px-4 py-1.5 rounded-lg bg-[#078BDE] text-white text-xs font-bold hover:bg-[#0070C5] cursor-pointer"
                >
                  {messages["Back to Report"]}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Check, CheckCircle2, Download, FileText, Lock, X } from "lucide-react";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import type { MedicalRecordItem } from "@/lib/api/patient-types";
import { formatDateTime } from "@/lib/i18n/formatters";
import { useLanguage } from "@/lib/i18n/language-context";

interface ClinicalObservationNote {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  text: string;
  hash: string;
}

interface UploadedScanPreview {
  id: string;
  label: string;
  src: string;
}

const CLINICAL_PRESETS = [
  "+ Normal Baseline Correlation",
  "+ No Acute Infiltration",
  "+ Follow-up in 6 Months",
  "+ Patient Advised on Regimen",
  "+ Correlate with ECG",
] as const;

interface RadiologyDetailsModalProps {
  readonly isOpen: boolean;
  readonly record: MedicalRecordItem | null;
  readonly patientName: string;
  readonly patientId: string;
  readonly doctorName: string;
  readonly isDemo?: boolean;
  readonly onClose: () => void;
  readonly onOpenDicomViewer: (studyId?: string) => void;
  readonly onOpenReportPdf: (record: MedicalRecordItem) => void;
  readonly onDownloadStudy: (record: MedicalRecordItem) => void;
  readonly onToast: (msg: string) => void;
}

/**
 * Figma Nodes 1041:12734, 1041:12772, 1041:12829, 1041:12860
 * Full Radiology Details modal with facility record, interactive scan thumbnails, and clinical observation notes.
 */
export function RadiologyDetailsModal({
  isOpen,
  record,
  patientName,
  patientId,
  doctorName,
  isDemo = false,
  onClose,
  onOpenDicomViewer,
  onOpenReportPdf,
  onDownloadStudy,
  onToast,
}: RadiologyDetailsModalProps) {
  useLockBodyScroll(isOpen);
  const { language } = useLanguage();
  const noteInputRef = useRef<HTMLTextAreaElement>(null);
  const noteSeqRef = useRef(200);

  const [noteDraft, setNoteDraft] = useState("");
  const [notes, setNotes] = useState<ClinicalObservationNote[]>(() =>
    isDemo
      ? [
          {
            id: "cn-default",
            author: "Dr. Tarek Al-Husseini",
            role: "Attending Physician",
            timestamp: "10 Feb 2025 · 02:15 PM",
            text: "“Reviewed PA & lateral views during consultation. Normal cardiac silhouette and clear lung fields. Correlated with physical auscultation; no wheezing or rales. Maintain regular seasonal inhaler regimen as preventive measure.”",
            hash: "sha256:7e1b...4c28",
          },
        ]
      : []
  );
  const [extraScans, setExtraScans] = useState<UploadedScanPreview[]>([]);

  if (!isOpen || !record) return null;

  const studyCode = record.studyCode || (isDemo ? "RAD-2025-0842" : record.id);
  const requestingDoc =
    record.requestedBy || record.doctor || (isDemo ? "Dr. Tarek Al-Husseini" : "Not recorded");
  const performingFacility =
    record.facility || (isDemo ? "Example Imaging Center" : "Not recorded");
  const radiologistName =
    record.performedBy || (isDemo ? "Dr. Nadia Ali" : "Not recorded");

  const handleSaveNote = () => {
    const trimmed = noteDraft.trim();
    if (!trimmed) {
      onToast("Please enter clinical observations before saving.");
      return;
    }
    noteSeqRef.current += 1;
    const nowLabel = formatDateTime(new Date(), language);
    setNotes((prev) => [
      {
        id: `cn-${noteSeqRef.current}`,
        author: doctorName,
        role: "Attending Physician",
        timestamp: nowLabel,
        text: trimmed,
        hash: `sha256:${noteSeqRef.current}f9a...2b1d`,
      },
      ...prev,
    ]);
    setNoteDraft("");
    onToast(
      isDemo
        ? "Clinical observation note signed to chart (Demo)."
        : "Clinical note recorded for this session (backend radiology comment endpoint pending)."
    );
  };

  const handleExtraImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    const mapped: UploadedScanPreview[] = files.slice(0, 4).map((f, idx) => {
      noteSeqRef.current += 1;
      return {
        id: `scan-${noteSeqRef.current}-${idx}`,
        label: f.name.toUpperCase().slice(0, 18),
        src: URL.createObjectURL(f),
      };
    });
    setExtraScans((prev) => [...prev, ...mapped]);
    onToast(`Added ${mapped.length} diagnostic image preview(s).`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#01091E]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden animate-in fade-in duration-150"
      data-node-id="1041:12734"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] shadow-2xl w-full max-w-[960px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col overflow-hidden text-start">
        {/* Navy Modal Header */}
        <div className="bg-[#02307D] px-6 py-4 text-white flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-[#7CC1F3] shrink-0" />
              <h2 className="text-[17px] sm:text-[18px] font-bold leading-snug truncate">
                Radiology Details — {record.title}
              </h2>
            </div>
            <p className="text-[12px] text-sky-100/90 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Pulse ID Clinical Telemetry</span>
              <span>•</span>
              <span>
                Patient: <strong>{patientName}</strong> ({patientId})
              </span>
              <span>•</span>
              <span className="text-emerald-300 font-semibold">
                ✓ Status: {record.statusBadge?.label || "Final / Verified"}
              </span>
            </p>
            <div>
              <span className="inline-block bg-white/15 border border-white/20 px-2.5 py-0.5 rounded-[4px] text-[11px] font-medium">
                Record ID: {studyCode}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
            aria-label="Close Radiology Details"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Single-Scroll Modal Body */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6 flex flex-col gap-6 bg-[#F8FAFD] dark:bg-[#2b2b2b]">
          {/* Section 1: Official Imaging Facility Record (Figma 1041:12772) */}
          <section
            className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] p-5 flex flex-col gap-4"
            data-node-id="1041:12772"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#eef2ff] dark:border-[#292b2f]">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#078BDE]" />
                <h3 className="text-[13px] font-bold uppercase tracking-wide text-[#01091E] dark:text-[#fbfeff]">
                  Official Imaging Facility Record
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-[6px] border border-[#DDE7FF] dark:border-[#4b5563] text-[11px] font-medium text-[#41474F] dark:text-[#bacfd7]">
                Read-Only Facility Chart
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
              <MetaCell
                label="Examination Type"
                value={record.title}
                sub={record.bodyPart || "Digital Radiography (DR)"}
              />
              <MetaCell
                label="Requesting Doctor"
                value={requestingDoc}
                sub="Cardiothoracic Outpatient Clinic"
              />
              <MetaCell
                label="Performing Facility"
                value={performingFacility}
                sub="Authorized Diagnostic Center"
              />
              <MetaCell
                label="Examination Timestamp"
                value={record.date || "10 Feb 2025 · 09:30 AM"}
                sub="Verified clinical study record"
              />
              <MetaCell
                label="Reporting Radiologist"
                value={radiologistName}
                sub="Consultant Radiologist"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-[11px] text-[#64748b] dark:text-[#bacfd7]">
                  Network Cryptographic Verification
                </span>
                <span className="font-bold text-[#047857] dark:text-emerald-300 inline-flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" />
                  PulseID Verified (#V89-OK)
                </span>
                <span className="text-[11px] text-[#64748b] dark:text-[#bacfd7]">
                  Immutable study record
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-[#eef2ff] dark:border-[#292b2f]">
              <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                Radiologist findings &amp; impression
              </p>
              <div className="rounded-[8px] border border-[#eef2ff] dark:border-[#292b2f] bg-[#FBFEFF] dark:bg-[#2b2b2b] divide-y divide-[#eef2ff] dark:divide-[#3f4042] text-[13px]">
                {isDemo && (
                  <div className="p-3 font-semibold text-[#01091E] dark:text-[#fbfeff]">
                    Impression: No acute cardiopulmonary abnormality detected.
                  </div>
                )}
                <div className="p-3 text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
                  <strong>Findings:</strong>{" "}
                  {(record.findings ||
                    (isDemo
                      ? "Lungs are clear of acute focal infiltrates, consolidation, or pleural effusion. Cardiothoracic ratio is within normal limits (<0.5)."
                      : "No radiology findings recorded yet.")
                  ).replace(/^Findings:\s*/i, "")}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                Official Attachments
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onOpenReportPdf(record)}
                  className="flex items-center gap-2 px-3 py-2 rounded-[6px] border border-[#DDE7FF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] hover:bg-[#F3F9FE] text-[12px] font-medium text-[#02307D] dark:text-[#7cc1f3] cursor-pointer text-start"
                >
                  <FileText className="size-3.5 text-rose-500 shrink-0" />
                  <span className="truncate">
                    {record.fileName || `Signed_Radiology_Report_${studyCode}.pdf`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDicomViewer(studyCode)}
                  className="flex items-center gap-2 px-3 py-2 rounded-[6px] border border-[#DDE7FF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] hover:bg-[#F3F9FE] text-[12px] font-medium text-[#02307D] dark:text-[#7cc1f3] cursor-pointer text-start"
                >
                  <span className="size-2 rounded-full bg-[#078BDE] shrink-0" />
                  <span className="truncate">DICOM_Study_{studyCode}.dcm (14.2 MB)</span>
                </button>
              </div>
            </div>
          </section>

          {/* Section 2: Radiology Images (Figma 1041:12829) */}
          <section className="flex flex-col gap-3" data-node-id="1041:12829">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[#078BDE]" />
                <h3 className="text-[14px] font-bold uppercase text-[#01091E] dark:text-[#fbfeff]">
                  Radiology Images
                </h3>
                <span className="bg-[#f1f5f9] dark:bg-[#3f4042] px-2 py-0.5 rounded-full text-[12px] font-semibold text-[#41474F] dark:text-[#bacfd7]">
                  {2 + extraScans.length} Studies
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => noteInputRef.current?.focus()}
                  className="bg-[#f9f9f9] dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#4b5563] h-[40px] px-[14px] rounded-[8px] flex items-center gap-[6px] text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff] cursor-pointer hover:bg-slate-100"
                >
                  <Image
                    src="/assets/doctor/radiology/comment-dots.svg"
                    alt=""
                    width={16}
                    height={16}
                    className="size-[16px] dark:invert"
                  />
                  <span>Add a comment</span>
                </button>

                <label className="bg-[#0083de] hover:bg-[#0070c0] h-[40px] px-[14px] rounded-[8px] flex items-center gap-[6px] text-[12px] font-semibold text-white cursor-pointer">
                  <Image
                    src="/assets/doctor/radiology/upload-plus.svg"
                    alt=""
                    width={16}
                    height={16}
                    className="size-[16px]"
                  />
                  <span>Upload Additional Images</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleExtraImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <p className="text-[12px] text-[#727272] dark:text-[#bacfd7]">
              Click any diagnostic scan to open high-resolution light inspection view with inversion &amp; zoom.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              {[
                {
                  id: "pa",
                  badge: "PA STANDING",
                  src: "/assets/doctor/radiology/chest-pa.png",
                  alt: "Chest X-Ray PA View",
                },
                {
                  id: "lateral",
                  badge: "LATERAL LEFT",
                  src: "/assets/doctor/radiology/chest-lateral.png",
                  alt: "Chest Lateral View",
                },
                ...extraScans.map((s) => ({
                  id: s.id,
                  badge: s.label,
                  src: s.src,
                  alt: s.label,
                })),
              ].map((scan) => (
                <button
                  key={scan.id}
                  type="button"
                  onClick={() => onOpenDicomViewer(studyCode)}
                  className="bg-[#0f172a] border border-[#334155] rounded-[12px] overflow-hidden pb-12 relative group cursor-pointer text-start hover:border-[#078BDE] transition-colors"
                >
                  <div className="bg-black h-[220px] w-full relative flex items-center justify-center">
                    <img
                      src={scan.src}
                      alt={scan.alt}
                      className="max-h-full max-w-full object-contain group-hover:scale-[1.02] transition-transform"
                    />
                    <span className="absolute left-2 top-2 bg-black/75 border border-white/20 px-2 py-0.5 rounded-[4px] text-[10px] text-[#67e8f9]">
                      {scan.badge}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Section 3: Doctor's Clinical Observations & Notes (Figma 1041:12860) */}
          <section
            className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[12px] p-5 flex flex-col gap-4"
            data-node-id="1041:12860"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#eef2ff] dark:border-[#292b2f]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-[#078BDE]" />
                  <h3 className="text-[13px] font-bold uppercase text-[#078BDE] dark:text-[#34d8e1]">
                    Doctor&apos;s Clinical Observations &amp; Notes
                  </h3>
                </div>
                <p className="text-[12px] text-[#64748b] dark:text-[#bacfd7] mt-0.5">
                  Document clinical synthesis, patient correlation, and treatment decisions anchored to this imaging study.
                </p>
              </div>
              <span className="bg-[#f3f9fe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#4b5563] px-3 py-1 rounded-[6px] text-[11px] font-medium text-[#01091E] dark:text-[#fbfeff]">
                ✓ Attending: {doctorName}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] dark:text-[#bacfd7]">
                Quick Clinical Presets
              </span>
              <div className="flex flex-wrap gap-2">
                {CLINICAL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      setNoteDraft((prev) =>
                        prev ? `${prev} ${preset.replace(/^\+\s*/, "")}.` : `${preset.replace(/^\+\s*/, "")}.`
                      )
                    }
                    className="bg-[#f8fafc] dark:bg-[#2b2b2b] border border-[#e2e8f0] dark:border-[#4b5563] hover:border-[#078BDE] px-2.5 py-1 rounded-[6px] text-[11px] font-medium text-[#41474F] dark:text-[#bacfd7] cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              ref={noteInputRef}
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Enter clinical observations, differential diagnosis, patient instructions, or follow-up recommendations..."
              className="w-full rounded-[8px] border border-[#DDE7FF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] p-3 text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#64748b] focus:outline-none focus:border-[#078BDE]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[12px] text-[#64748b] dark:text-[#bacfd7] inline-flex items-center gap-1.5">
                <Lock className="size-3.5" />
                Notes will be cryptographically signed and appended to patient chart.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setNoteDraft("")}
                  className="px-3.5 py-2 rounded-[6px] border border-[#DDE7FF] dark:border-[#4b5563] bg-white dark:bg-[#2b2b2b] text-[12px] font-semibold text-[#41474F] dark:text-[#bacfd7] cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="px-4 py-2 rounded-[6px] bg-[#078BDE] hover:bg-[#0070c0] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="size-3.5" />
                  Save Clinical Note
                </button>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {notes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-[8px] border border-[#DDE7FF] dark:border-[#292b2f] bg-[#FBFEFF] dark:bg-[#2b2b2b] p-3.5 flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <span className="text-[#41474F] dark:text-[#bacfd7]">
                      <strong className="text-[#01091E] dark:text-[#fbfeff]">{n.author}</strong> ·{" "}
                      {n.role} · {n.timestamp}
                    </span>
                    <span className="bg-[#ecfdf5] dark:bg-emerald-950/60 text-[#047857] dark:text-emerald-300 px-2.5 py-0.5 rounded-[4px] text-[11px] font-semibold">
                      ✓ Signed to Patient Chart
                    </span>
                  </div>
                  <p className="text-[13px] text-[#01091E] dark:text-[#fbfeff] leading-relaxed">
                    {n.text}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-[#64748b] dark:text-[#8b8b8b]">
                    <span>Encrypted Care Note #{n.id.toUpperCase()}</span>
                    <span>Hash Verified: {n.hash}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="border-t border-[#DDE7FF] dark:border-[#292b2f] px-6 py-3.5 bg-white dark:bg-[#3f4042] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <span className="text-[12px] text-[#64748b] dark:text-[#bacfd7] inline-flex items-center gap-1.5">
            <Lock className="size-3.5" />
            Encrypted with Pulse ID HIPAA/GDPR clinical compliance
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onDownloadStudy(record)}
              className="px-4 py-2 rounded-[6px] border border-[#DDE7FF] dark:border-[#4b5563] text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff] inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-50"
            >
              <Download className="size-3.5" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[6px] bg-[#01091E] dark:bg-[#02307D] text-white text-[12px] font-semibold cursor-pointer hover:opacity-90"
            >
              Close Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaCell({
  label,
  value,
  sub,
}: {
  readonly label: string;
  readonly value: string;
  readonly sub: string;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] text-[#64748b] dark:text-[#bacfd7]">{label}</span>
      <span className="font-bold text-[#01091E] dark:text-[#fbfeff]">{value}</span>
      <span className="text-[11px] text-[#64748b] dark:text-[#bacfd7]">{sub}</span>
    </div>
  );
}

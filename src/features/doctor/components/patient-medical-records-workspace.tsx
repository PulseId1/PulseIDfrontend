"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Check, FileText, Lock, Search, X } from "lucide-react";
import { RequestsService } from "@/lib/api";
import { deleteMedicalRecordByType } from "@/lib/api/delete-medical-record";
import { formatAclError } from "@/lib/api/format-acl-error";
import { DemoService } from "@/lib/demo/demo-service";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { MedicalRecordItem } from "@/lib/api/patient-types";
import {
  type RecordCategory,
  useMedicalRecords,
} from "@/features/patient/hooks/use-medical-records";
import { RecordsListPanel } from "@/features/patient/components/records/records-list-panel";
import { AddLabTestModal } from "@/features/patient/components/records/add-lab-test-modal";
import { AddRadiologyModal } from "@/features/patient/components/records/add-radiology-modal";
import { AddDiagnosisModal } from "@/features/patient/components/records/add-diagnosis-modal";
import { CreatePrescriptionModal } from "@/features/patient/components/records/create-prescription-modal";
import { UploadReportModal } from "@/features/patient/components/records/upload-report-modal";
import { RadiologyDetailsModal } from "./patient-chart/radiology-details-modal";
import { formatDate } from "@/lib/i18n/formatters";

const ACCESS_CATEGORIES = [
  "Lab Tests",
  "Radiology",
  "Prescriptions",
  "Diagnoses",
  "OTC Dispensing",
  "Medical History",
  "Past Medical History",
  "Allergies",
  "Chronic Conditions",
  "Current Medications",
  "Previous Surgeries",
  "Consultations",
];

const DOCTOR_RECORD_CATEGORIES: Array<{ id: RecordCategory; label: string }> = [
  { id: "labs", label: "Lab Tests" },
  { id: "radiology", label: "Radiology" },
  { id: "prescriptions", label: "Prescriptions" },
  { id: "diagnoses", label: "Diagnoses" },
  { id: "otc", label: "OTC Dispensing" },
];

const CATEGORY_HEADER_META: Record<
  Exclude<RecordCategory, "history">,
  { title: string; subtitle: string; buttonLabel?: string; sectionLabel: string }
> = {
  labs: {
    title: "Lab Tests",
    subtitle: "Review previous results and request new laboratory tests.",
    buttonLabel: "Request lab tests",
    sectionLabel: "Previous records",
  },
  radiology: {
    title: "Radiology",
    subtitle: "Review imaging reports and request a new examination.",
    buttonLabel: "Request imaging",
    sectionLabel: "Previous records",
  },
  prescriptions: {
    title: "Prescriptions",
    subtitle: "Review medication history and create a new prescription.",
    buttonLabel: "Add prescription",
    sectionLabel: "Prescriptions",
  },
  diagnoses: {
    title: "Diagnoses",
    subtitle: "Review current and previous diagnoses or add a new diagnosis.",
    buttonLabel: "Add diagnosis",
    sectionLabel: "Previous records",
  },
  otc: {
    title: "OTC Dispensing",
    subtitle: "Review pharmacist-led dispensing and record a new OTC supply.",
    sectionLabel: "Dispensing History",
  },
};

interface PatientMedicalRecordsWorkspaceProps {
  readonly patientId: string;
  readonly patientName: string;
  readonly isAuthorized?: boolean;
  readonly isCheckingAuth?: boolean;
  readonly pendingRequest?: { id: number | string; categories: string } | null;
  readonly grantedScope?: { permission: "View" | "Edit"; categories: string } | null;
  readonly onAuthorizationChanged?: () => void;
  readonly onOpenDicom: (item?: MedicalRecordItem) => void;
  readonly onTriggerToast: (msg: string) => void;
  readonly externalLabModalOpen?: boolean;
  readonly onCloseExternalLabModal?: () => void;
}

/**
 * Doctor Medical Records Workspace:
 * Implements Figma 1041:11532 (Restricted consent workspace),
 * 1041:12191 / 1041:13032 / 1041:13761 (Authorized workspace + PATIENT-APPROVED SCOPE + compliance footer),
 * and 1041:12734 (Radiology Details modal) while reusing Patient's RecordsSidebar, RecordsListPanel, and modals.
 */
export function PatientMedicalRecordsWorkspace({
  patientId,
  patientName,
  isAuthorized = true,
  isCheckingAuth = false,
  pendingRequest = null,
  grantedScope = null,
  onAuthorizationChanged,
  onOpenDicom,
  onTriggerToast,
  externalLabModalOpen = false,
  onCloseExternalLabModal,
}: PatientMedicalRecordsWorkspaceProps) {
  const { isDemo, userId, userName } = useAuth();
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  const isLockedLive = !isDemo && !isAuthorized;
  const isViewOnly = !isDemo && grantedScope?.permission === "View";

  const {
    activeTab,
    setActiveTab,
    displayedRecords,
    recordSearch,
    setRecordSearch,
    handleOpenAddForTab,
    refreshRecords,
    liveError,
    isLoading,
    pdfPreviewItem,
    setPdfPreviewItem,
    addLabModalOpen,
    setAddLabModalOpen,
    addRadiologyModalOpen,
    setAddRadiologyModalOpen,
    addDiagnosisModalOpen,
    setAddDiagnosisModalOpen,
    createPrescriptionModalOpen,
    setCreatePrescriptionModalOpen,
    uploadModalOpen,
    setUploadModalOpen,
  } = useMedicalRecords({
    targetPatientId: patientId,
    skipFetch: isLockedLive,
    initialTab: "labs",
    syncUrl: false,
  });

  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const sortedRecords = useMemo(() => {
    const withIdx = displayedRecords.map((item, idx) => ({
      item,
      idx,
      ts: item.date ? Date.parse(item.date) : Number.NaN,
    }));
    withIdx.sort((a, b) => {
      const aValid = !Number.isNaN(a.ts);
      const bValid = !Number.isNaN(b.ts);
      if (aValid && bValid && a.ts !== b.ts) {
        return sortOrder === "newest" ? b.ts - a.ts : a.ts - b.ts;
      }
      return sortOrder === "newest" ? a.idx - b.idx : b.idx - a.idx;
    });
    return withIdx.map((entry) => entry.item);
  }, [displayedRecords, sortOrder]);

  useEffect(() => {
    if (externalLabModalOpen && !isLockedLive) {
      setActiveTab("labs");
      setAddLabModalOpen(true);
    }
  }, [externalLabModalOpen, isLockedLive, setActiveTab, setAddLabModalOpen]);

  const [radiologyDetailRecord, setRadiologyDetailRecord] = useState<MedicalRecordItem | null>(null);
  const [recordToDelete, setRecordToDelete] = useState<MedicalRecordItem | null>(null);
  const [isDeletingRecord, setIsDeletingRecord] = useState(false);
  const [deleteRecordError, setDeleteRecordError] = useState<string | null>(null);
  useLockBodyScroll(Boolean(pdfPreviewItem));

  const [reqModalOpen, setReqModalOpen] = useState(false);
  useLockBodyScroll(reqModalOpen);
  const [reqPermission, setReqPermission] = useState<"View" | "Edit">("View");
  const [reqCategories, setReqCategories] = useState<string[]>([
    "Lab Tests",
    "Radiology",
    "Prescriptions",
    "Diagnoses",
  ]);
  const [reqReason, setReqReason] = useState("");
  const [isSubmittingReq, setIsSubmittingReq] = useState(false);
  const [isCancellingReq, setIsCancellingReq] = useState(false);

  const toggleReqCategory = (cat: string) => {
    setReqCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const handleSubmitConsentRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reqCategories.length === 0) {
      onTriggerToast("Select at least one record category.");
      return;
    }
    setIsSubmittingReq(true);
    try {
      if (!isDemo) {
        await RequestsService.create({
          doctorId: userId || "",
          patientId,
          statusId: 1,
          permissionLevel: reqPermission,
          categories: reqCategories.join(","),
          note: `[Permission: ${reqPermission}] Categories: ${reqCategories.join(" · ")}${
            reqReason.trim() ? ` | Reason: ${reqReason.trim()}` : ""
          }`,
        });
      }
      setReqModalOpen(false);
      setReqReason("");
      onTriggerToast(`Access request sent to ${patientName}.`);
      onAuthorizationChanged?.();
    } catch (err) {
      onTriggerToast(err instanceof Error ? err.message : "Failed to submit access request.");
    } finally {
      setIsSubmittingReq(false);
    }
  };

  const handleCancelPending = async () => {
    const reqNum = Number(pendingRequest?.id);
    if (!pendingRequest?.id || Number.isNaN(reqNum)) return;
    setIsCancellingReq(true);
    try {
      await RequestsService.delete(reqNum);
      onTriggerToast("Pending access request cancelled.");
      onAuthorizationChanged?.();
    } catch (err) {
      onTriggerToast(err instanceof Error ? err.message : "Failed to cancel pending request.");
    } finally {
      setIsCancellingReq(false);
    }
  };

  const handleDownloadStudy = (item: MedicalRecordItem) => {
    if (item.fileUrl) {
      const link = document.createElement("a");
      link.href = item.fileUrl;
      link.download = item.fileName || `${item.title}.pdf`;
      link.click();
      return;
    }
    const summary = [
      `Patient: ${patientName} (${patientId})`,
      `Title: ${item.title}`,
      item.date ? `Date: ${formatDate(item.date, language)}` : "",
      item.facility ? `Facility: ${item.facility}` : "",
      item.findings ? `Findings: ${item.findings}` : "",
      item.instructions ? `Instructions: ${item.instructions}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "record"}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmDeleteRecord = async () => {
    if (!recordToDelete) return;
    setDeleteRecordError(null);
    setIsDeletingRecord(true);
    try {
      if (isDemo) {
        DemoService.deleteMedicalRecord(recordToDelete.id);
        setRecordToDelete(null);
        refreshRecords();
        onTriggerToast("Record deleted in Demo Mode.");
        return;
      }
      const ok = await deleteMedicalRecordByType(recordToDelete);
      if (!ok) {
        setDeleteRecordError("Failed to delete this record on the backend.");
        return;
      }
      setRecordToDelete(null);
      refreshRecords();
      onTriggerToast("Record deleted from patient chart.");
    } catch (err) {
      setDeleteRecordError(
        formatAclError(err, language, "Unable to delete this record.")
      );
    } finally {
      setIsDeletingRecord(false);
    }
  };

  if (isCheckingAuth && !isDemo) {
    return (
      <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[12px] p-10 text-center text-sm text-[#41474F] dark:text-[#bacfd7]">
        Verifying your access authorization for {patientName}...
      </div>
    );
  }

  /* Figma 1041:11532 — Restricted Record Workspace */
  if (isLockedLive) {
    return (
      <>
        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-[32px] items-start w-full text-start"
          data-node-id="1041:11532"
        >
          {/* Left Restricted Sidebar */}
          <aside className="lg:col-span-4 border border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] rounded-[8px] p-[12px] flex flex-col gap-[4px] w-full">
            <p className="font-bold text-[12px] text-[#41474f] dark:text-[#bacfd7] uppercase px-[12px] py-[6px]">
              MEDICAL RECORD CATEGORIES
            </p>
            {ACCESS_CATEGORIES.map((cat, idx) => (
              <div
                key={cat}
                className={`flex items-center gap-[12px] p-[12px] rounded-[4px] ${
                  idx === 0 ? "bg-[#fbfeff] dark:bg-[#2b2b2b]" : ""
                }`}
              >
                <Lock className="size-[16px] text-[#078bde] shrink-0" />
                <span
                  className={`text-[14px] text-[#01091e] dark:text-[#fbfeff] ${
                    idx === 0 ? "font-bold" : "font-normal"
                  }`}
                >
                  {cat}
                </span>
              </div>
            ))}
          </aside>

          {/* Right Restricted Workspace Cards */}
          <div className="lg:col-span-8 flex flex-col gap-[24px] w-full">
            <div className="border border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] rounded-[8px] p-[24px] flex flex-col gap-[16px]">
              <Lock className="size-[32px] text-[#078bde]" />
              <h2 className="font-bold text-[24px] text-[#01091e] dark:text-[#fbfeff] leading-[1.35]">
                {pendingRequest
                  ? "Medical record access request pending"
                  : "Medical records are restricted"}
              </h2>
              <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7] leading-[1.45]">
                {pendingRequest
                  ? `Waiting for ${patientName} to approve access (${pendingRequest.categories}). No record details or attachments are visible before approval.`
                  : `Ask ${patientName} to share the records needed for care. No record details or attachments are visible before approval.`}
              </p>

              <div>
                <p className="font-bold text-[12px] text-[#41474f] dark:text-[#bacfd7] uppercase mb-1.5">
                  REQUEST ACCESS TO
                </p>
                <div className="text-[14px] text-[#01091e] dark:text-[#fbfeff] leading-[1.5]">
                  <p>Lab Tests</p>
                  <p>Radiology</p>
                  <p>Prescriptions</p>
                  <p>Diagnoses</p>
                  <p>Medical Reports</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {pendingRequest ? (
                  <button
                    type="button"
                    disabled={isCancellingReq}
                    onClick={handleCancelPending}
                    className="px-4 py-2.5 rounded-[4px] bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[13px] font-bold hover:bg-rose-100 cursor-pointer disabled:opacity-60"
                  >
                    {isCancellingReq ? "Cancelling..." : "Cancel Pending Request"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setReqModalOpen(true)}
                    className="px-5 py-2.5 rounded-[4px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold cursor-pointer"
                  >
                    Request Access
                  </button>
                )}
              </div>

              <p className="text-[12px] text-[#41474f] dark:text-[#bacfd7]">
                The patient chooses categories and actions. A request does not grant access.
              </p>
            </div>

            <div className="border border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] rounded-[8px] p-[24px] flex flex-col gap-1.5">
              <h3 className="font-bold text-[16px] text-[#01091e] dark:text-[#fbfeff]">
                Upload permission required
              </h3>
              <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7]">
                Adding records and uploading documents require separate patient approval. Upload is unavailable while access is restricted.
              </p>
            </div>
          </div>
        </div>

        {reqModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-[#01091E]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[16px] shadow-2xl w-full max-w-lg max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
              <div className="px-6 py-4 bg-[#02307D] text-white flex items-center justify-between shrink-0">
                <div>
                  <h3 className="font-bold text-base">Request Record Access</h3>
                  <p className="text-xs text-sky-200">
                    {patientName} · {patientId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReqModalOpen(false)}
                  className="p-1.5 rounded-lg text-white/80 hover:text-white cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form
                onSubmit={handleSubmitConsentRequest}
                className="flex-1 min-h-0 flex flex-col overflow-hidden"
              >
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    {(["View", "Edit"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setReqPermission(mode)}
                        className={`py-2 rounded-lg border text-xs font-bold cursor-pointer ${
                          reqPermission === mode
                            ? "bg-[#078BDE] border-[#078BDE] text-white"
                            : "bg-white dark:bg-[#2b2b2b] border-[#DDE7FF] dark:border-[#3f4042] text-[#02307D] dark:text-[#7cc1f3]"
                        }`}
                      >
                        {mode} Permission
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
                    placeholder="Reason for requesting access..."
                    className="w-full rounded-lg border border-[#DDE7FF] dark:border-[#3f4042] bg-[#FBFEFF] dark:bg-[#2b2b2b] p-3 text-xs text-[#01091E] dark:text-[#fbfeff]"
                  />
                </div>
                <div className="px-6 py-4 border-t border-[#e9effd] dark:border-[#292b2f] flex justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setReqModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#DDE7FF] text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReq}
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

  const effectiveDoctorTab: Exclude<RecordCategory, "history"> =
    activeTab === "history" ? "labs" : activeTab;
  const activeMeta = CATEGORY_HEADER_META[effectiveDoctorTab];

  const handlePrimaryRecordAction = () => {
    if (effectiveDoctorTab === "prescriptions") {
      setCreatePrescriptionModalOpen(true);
      return;
    }
    handleOpenAddForTab();
  };

  /* Figma 1041:12191 / 1041:12429 / 1041:13032 / 1041:13408 / 1041:13761 — Authorized Medical Records Workspace */
  return (
    <div className="flex flex-col gap-[24px] w-full text-start" data-node-id="1041:12191">
      {/* 1. Top Notice Banner (1041:12192 / 1041:13512) */}
      <div
        className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] p-[16px] flex items-center gap-[16px]"
        data-node-id="1041:12192"
      >
        <Check className="size-[20px] text-[#078BDE] shrink-0" />
        <div className="flex flex-col gap-[4px] min-w-0 flex-1">
          <p className="font-bold text-[15px] sm:text-[16px] text-[#01091e] dark:text-[#fbfeff]">
            {isDemo
              ? "Authorized workspace · design preview"
              : `Authorized workspace · ${grantedScope?.permission || "View"} access`}
          </p>
          <p className="text-[13px] sm:text-[14px] text-[#41474f] dark:text-[#bacfd7]">
            {isDemo
              ? `Example records are not part of ${patientName}'s chart. New entries require role permissions and patient authorization.`
              : `Approved scope: ${
                  grantedScope?.categories || "Approved clinical categories"
                }. Access is checked for every record and attachment.`}
          </p>
        </div>
      </div>

      {/* 2. Full-Width Category Title + Primary Action Row (1041:13519) */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-[16px] w-full"
        data-node-id="1041:13519"
      >
        <div className="flex flex-col gap-[4px] min-w-0 flex-1">
          <h2 className="font-bold text-[24px] text-[#01091e] dark:text-[#fbfeff] leading-[1.35]">
            {activeMeta.title}
          </h2>
          <p className="text-[14px] text-[#41474f] dark:text-[#bacfd7] leading-[1.45]">
            {activeMeta.subtitle}
          </p>
        </div>

        {!isViewOnly && activeMeta.buttonLabel && (
          <button
            type="button"
            onClick={handlePrimaryRecordAction}
            className="bg-[#078BDE] hover:bg-[#0070C5] border border-[#078BDE] rounded-[4px] px-[16px] py-[8px] text-[12px] font-bold text-white cursor-pointer transition-colors shrink-0 self-start sm:self-auto"
          >
            {activeMeta.buttonLabel}
          </button>
        )}
      </div>

      {/* 3. Full-Width Search & Sort Bar (1041:13525) */}
      <div
        className="flex flex-col sm:flex-row sm:items-center gap-[12px] w-full"
        data-node-id="1041:13525"
      >
        <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] px-[14px] h-[48px] flex items-center gap-[12px] flex-1 min-w-0">
          <Search className="size-[18px] text-[#078BDE] shrink-0" />
          <input
            type="text"
            value={recordSearch}
            onChange={(e) => setRecordSearch(e.target.value)}
            aria-label="Search this category by record, doctor or medical source"
            placeholder="Search this category by record, doctor or medical source..."
            className="w-full bg-transparent text-[14px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#41474f] dark:placeholder-[#bacfd7] focus:outline-none min-w-0"
          />
          {recordSearch && (
            <button
              type="button"
              onClick={() => setRecordSearch("")}
              aria-label="Clear search"
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer shrink-0"
            >
              ✕
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))}
          className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-[#fbfeff] dark:hover:bg-[#2b2b2b] rounded-[4px] px-[14px] h-[36px] text-[12px] font-bold text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer transition-colors"
        >
          {sortOrder === "newest" ? "Newest first" : "Oldest first"}
        </button>
      </div>

      {/* 4. 2-Column Master-Detail Workspace (1041:13534) */}
      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full"
        data-node-id="1041:13534"
      >
        {/* Left Compact Figma Sidebar (4 of 12 cols on Desktop) */}
        <aside
          className="lg:col-span-4 w-full bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] p-[12px] flex flex-col gap-[4px]"
          data-node-id="1041:13535"
        >
          <p className="font-bold text-[12px] text-[#41474f] dark:text-[#bacfd7] uppercase px-[12px] py-[6px]">
            MEDICAL RECORD CATEGORIES
          </p>

          {DOCTOR_RECORD_CATEGORIES.map((cat) => {
            const isActive = effectiveDoctorTab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTab(cat.id)}
                className={`w-full text-start flex items-center gap-[12px] p-[12px] rounded-[4px] transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#fbfeff] dark:bg-[#2b2b2b] text-[#01091e] dark:text-[#fbfeff] font-bold"
                    : "bg-transparent hover:bg-[#fbfeff]/70 dark:hover:bg-[#2b2b2b]/60 text-[#01091e] dark:text-[#fbfeff] font-normal"
                }`}
              >
                <FileText className="size-[18px] text-[#078BDE] shrink-0" />
                <span className="text-[14px] leading-[1.45]">{cat.label}</span>
              </button>
            );
          })}

          <div className="mt-2 pt-3 border-t border-[#dde7ff] dark:border-[#292b2f] px-[12px] pb-[6px] flex flex-col gap-1">
            <p className="text-[12px] font-bold text-[#02307d] dark:text-[#7cc1f3] uppercase">
              PATIENT-APPROVED SCOPE
            </p>
            <p className="text-[12px] font-medium text-[#01091e] dark:text-[#fbfeff]">
              {isViewOnly ? "View · Download" : "View · Download · Upload"}
            </p>
            <p className="text-[11px] text-[#41474f] dark:text-[#bacfd7] leading-relaxed">
              New entries require separate authorization. Access is checked for each record and attachment.
            </p>
          </div>
        </aside>

        {/* Right Records List Column */}
        <RecordsListPanel
          activeTab={effectiveDoctorTab}
          displayedRecords={sortedRecords}
          recordSearch={recordSearch}
          onSearchChange={setRecordSearch}
          onOpenUpload={handleOpenAddForTab}
          onOpenCreatePrescription={() => setCreatePrescriptionModalOpen(true)}
          onOpenDicom={(item) => setRadiologyDetailRecord(item)}
          onOpenPdf={(item) => setPdfPreviewItem(item)}
          onDownloadStudy={handleDownloadStudy}
          onDeleteRecord={
            !isViewOnly
              ? (item) => {
                  setDeleteRecordError(null);
                  setRecordToDelete(item);
                }
              : undefined
          }
          isDemo={isDemo}
          readOnly={isViewOnly}
          isLoading={isLoading}
          liveError={liveError}
          hideHeaderAndSearch
          sectionHeading={
            effectiveDoctorTab === "prescriptions" ? (
              <div className="flex items-center justify-between gap-3 w-full">
                <h3 className="text-[18px] font-bold text-[#01091e] dark:text-[#fbfeff]">
                  {activeMeta.sectionLabel}
                </h3>
                <span className="px-3 py-1 rounded-full bg-[#EFF8FE] dark:bg-[#078bde]/20 text-[#078BDE] dark:text-[#7cc1f3] text-[12px] font-semibold">
                  {sortedRecords.length} prescriptions
                </span>
              </div>
            ) : (
              <h3 className="text-[18px] font-bold text-[#01091e] dark:text-[#fbfeff]">
                {activeMeta.sectionLabel}
              </h3>
            )
          }
        />
      </div>

      {/* 5. Bottom Compliance Banner (1041:12191 / 1041:13032 / 1041:13408 / 1041:13761) */}
      <div className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] p-[16px] flex flex-col gap-1">
        <p className="font-bold text-[15px] text-[#01091e] dark:text-[#fbfeff]">
          Record-level access protects every document
        </p>
        <p className="text-[13px] text-[#41474f] dark:text-[#bacfd7]">
          Only patient-authorized records appear in search and category results. Downloads and uploads require their own permission; consent is rechecked before each action.
        </p>
      </div>

      {/* Full Radiology Details Modal (Figma 1041:12734, 1041:12772, 1041:12829, 1041:12860) */}
      <RadiologyDetailsModal
        isOpen={Boolean(radiologyDetailRecord)}
        record={radiologyDetailRecord}
        patientName={patientName}
        patientId={patientId}
        doctorName={isDemo ? "Dr. Tarek Al-Husseini (Cardiothoracic)" : userName || "Attending Physician"}
        isDemo={isDemo}
        onClose={() => setRadiologyDetailRecord(null)}
        onOpenDicomViewer={() => onOpenDicom(radiologyDetailRecord ?? undefined)}
        onOpenReportPdf={(item) => setPdfPreviewItem(item)}
        onDownloadStudy={handleDownloadStudy}
        onToast={onTriggerToast}
      />

      {/* Single-scroll PDF / Report Preview Modal */}
      {pdfPreviewItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#3f4042] border border-[#bfc7d34d] dark:border-[#292b2f] rounded-[8px] max-w-2xl w-full max-h-[calc(100dvh-2rem)] shadow-2xl flex flex-col overflow-hidden text-start">
            <div className="px-6 py-4 border-b border-[#bfc7d34d] dark:border-[#292b2f] flex items-center justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <h3 className="text-[18px] font-bold text-[#01091e] dark:text-[#fbfeff] truncate">
                  {pdfPreviewItem.fileName || pdfPreviewItem.title}
                </h3>
                <p className="text-[12px] text-[#41474f] dark:text-[#bacfd7] truncate">
                  {pdfPreviewItem.title} • {pdfPreviewItem.facility}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPdfPreviewItem(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-6">
              {pdfPreviewItem.fileUrl ? (
                pdfPreviewItem.fileUrl.startsWith("data:image/") ||
                /\.(png|jpe?g|webp|gif)$/i.test(pdfPreviewItem.fileName || "") ? (
                  <div className="flex justify-center bg-[#f8fbff] dark:bg-[#2b2b2b] rounded-[8px] p-4 border border-[#bfc7d34d]">
                    <Image
                      src={pdfPreviewItem.fileUrl}
                      alt={pdfPreviewItem.fileName || pdfPreviewItem.title}
                      width={760}
                      height={420}
                      unoptimized
                      className="max-h-[420px] w-auto object-contain rounded"
                    />
                  </div>
                ) : (
                  <iframe
                    src={pdfPreviewItem.fileUrl}
                    title={pdfPreviewItem.fileName || pdfPreviewItem.title}
                    className="w-full h-[420px] rounded-[8px] border border-[#bfc7d34d]"
                  />
                )
              ) : (
                <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[8px] p-4 space-y-2.5 text-[13px] text-[#41474f] dark:text-[#bacfd7]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
                    <p>
                      <strong className="text-[#01091e] dark:text-[#fbfeff]">
                        {messages["Patient:"]}
                      </strong>{" "}
                      {patientName}
                    </p>
                    <p>
                      <strong className="text-[#01091e] dark:text-[#fbfeff]">
                        {messages["Status:"]}
                      </strong>{" "}
                      {pdfPreviewItem.severity || pdfPreviewItem.statusBadge.label}
                    </p>
                  </div>
                  {(pdfPreviewItem.description || pdfPreviewItem.findings) && (
                    <p className="pt-2 border-t border-[#bfc7d34d] dark:border-[#3f4042] leading-relaxed">
                      {pdfPreviewItem.description || pdfPreviewItem.findings}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#bfc7d34d] dark:border-[#292b2f] flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleDownloadStudy(pdfPreviewItem)}
                className="px-4 py-2 rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] text-[13px] font-semibold cursor-pointer"
              >
                {messages["Download Study"]}
              </button>
              <button
                type="button"
                onClick={() => setPdfPreviewItem(null)}
                className="px-4 py-2 rounded-[4px] bg-[#02307d] text-white text-[13px] font-semibold cursor-pointer"
              >
                {messages.Close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shared Creation Modals targeting this patient */}
      <AddLabTestModal
        isOpen={addLabModalOpen}
        targetPatientId={patientId}
        onClose={() => {
          setAddLabModalOpen(false);
          onCloseExternalLabModal?.();
        }}
        onSaved={() => {
          refreshRecords();
          onTriggerToast("Lab test added to patient record.");
        }}
      />

      <AddRadiologyModal
        isOpen={addRadiologyModalOpen}
        targetPatientId={patientId}
        onClose={() => setAddRadiologyModalOpen(false)}
        onSaved={() => {
          refreshRecords();
          onTriggerToast("Radiology study added to patient record.");
        }}
      />

      <AddDiagnosisModal
        isOpen={addDiagnosisModalOpen}
        targetPatientId={patientId}
        onClose={() => setAddDiagnosisModalOpen(false)}
        onSaved={() => {
          refreshRecords();
          onTriggerToast("Diagnosis recorded in patient chart.");
        }}
      />

      <CreatePrescriptionModal
        isOpen={createPrescriptionModalOpen}
        patientId={patientId}
        isDemo={isDemo}
        onClose={() => setCreatePrescriptionModalOpen(false)}
        onCreated={() => {
          refreshRecords();
          onTriggerToast("Prescription issued and recorded.");
        }}
      />

      <UploadReportModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        activeTab={activeTab}
        availableRecords={displayedRecords}
        onUploaded={() => refreshRecords()}
      />

      <ConfirmDeleteDialog
        isOpen={Boolean(recordToDelete)}
        title="Delete Medical Record"
        itemLabel={recordToDelete?.title ?? ""}
        description={`Are you sure you want to delete "${recordToDelete?.title ?? ""}" from ${patientName}'s chart?`}
        error={deleteRecordError}
        isDeleting={isDeletingRecord}
        onCancel={() => {
          if (isDeletingRecord) return;
          setDeleteRecordError(null);
          setRecordToDelete(null);
        }}
        onConfirm={() => void handleConfirmDeleteRecord()}
      />
    </div>
  );
}

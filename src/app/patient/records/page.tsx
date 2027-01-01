"use client";

import React from "react";
import Image from "next/image";
import {
  PatientNavbar,
  PatientFooter,
  PatientInfoCard,
  mapProfileToPatientIdentity,
} from "@/features/patient";
import { DICOMViewerModal } from "@/features/patient/components/dicom-viewer-modal";
import { useMedicalRecords } from "@/features/patient/hooks/use-medical-records";
import {
  RecordsSidebar,
  RecordsListPanel,
  UploadReportModal,
} from "@/features/patient/components/records";
import { AddLabTestModal } from "@/features/patient/components/records/add-lab-test-modal";
import { AddRadiologyModal } from "@/features/patient/components/records/add-radiology-modal";
import { AddDiagnosisModal } from "@/features/patient/components/records/add-diagnosis-modal";
import { CreatePrescriptionModal } from "@/features/patient/components/records/create-prescription-modal";
import { AddPastHistoryModal } from "@/features/patient/components/records/add-past-history-modal";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { deleteMedicalRecordByType } from "@/lib/api/delete-medical-record";
import { DemoService } from "@/lib/demo/demo-service";
import { formatAclError } from "@/lib/api/format-acl-error";
import { MedicalRecordItem } from "@/lib/api/patient-types";
import { useLanguage } from "@/lib/i18n/language-context";

function MedicalRecordsContent() {
  const { dict, language } = useLanguage();
  const messages = dict.patient.messages;
  const [addHistoryModalOpen, setAddHistoryModalOpen] = React.useState(false);
  const [recordToDelete, setRecordToDelete] = React.useState<MedicalRecordItem | null>(null);
  const [isDeletingRecord, setIsDeletingRecord] = React.useState(false);
  const [deleteRecordError, setDeleteRecordError] = React.useState<string | null>(null);
  const {
    isDemo,
    userId,
    activeTab,
    setActiveTab,
    dicomModalItem,
    setDicomModalItem,
    pdfPreviewItem,
    setPdfPreviewItem,
    uploadModalOpen,
    setUploadModalOpen,
    addLabModalOpen,
    setAddLabModalOpen,
    addRadiologyModalOpen,
    setAddRadiologyModalOpen,
    addDiagnosisModalOpen,
    setAddDiagnosisModalOpen,
    createPrescriptionModalOpen,
    setCreatePrescriptionModalOpen,
    shareToast,
    setShareToast,
    actionNotice,
    setActionNotice,
    showNotice,
    recordSearch,
    setRecordSearch,
    profile,
    records,
    displayedRecords,
    categoryCounts,
    isLoading,
    liveError,
    handleShare,
    handleOpenAddForTab,
    refreshRecords,
    syncRecords,
    lastSyncedAt,
    isSyncing,
    syncError,
  } = useMedicalRecords();

  const patientIdentity = mapProfileToPatientIdentity(profile, isDemo, language);

  const handleDownloadStudy = (item: MedicalRecordItem) => {
    const safeSlug = item.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (item.fileUrl) {
      const link = document.createElement("a");
      link.href = item.fileUrl;
      link.download = item.fileName || `${safeSlug || "study-report"}.pdf`;
      link.click();
      return;
    }

    const lines = [
      `PulseID Clinical Record Export`,
      `==============================`,
      `Title: ${item.title}`,
      `Category: ${item.category}`,
      `Date: ${item.date}`,
      `Facility: ${item.facility}`,
      item.requestedBy ? `Requested by: ${item.requestedBy}` : "",
      item.performedBy ? `Performed by: ${item.performedBy}` : "",
      item.doctor ? `Doctor: ${item.doctor}` : "",
      item.studyCode ? `Study Code: ${item.studyCode}` : "",
      `Status: ${item.severity || item.statusBadge.label}`,
      item.description ? `Description: ${item.description}` : "",
      item.treatment ? `Treatment: ${item.treatment}` : "",
      item.followUp ? `Follow-up: ${item.followUp}` : "",
      item.findings ? `Findings / Notes: ${item.findings}` : "",
      item.instructions ? `Instructions: ${item.instructions}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${safeSlug || "clinical-record"}.txt`;
    link.click();
    URL.revokeObjectURL(url);

    if (!isDemo) {
      showNotice(
        language === "ar"
          ? "لا يوجد ملف مرفق على الخادم لهذا السجل؛ تم تنزيل ملخص نصي منظم للبيانات المسجلة."
          : "No binary file is attached on the backend for this record; downloaded a structured clinical summary instead.",
      );
    }
  };

  const handleModalSaved = (notice?: string) => {
    refreshRecords();
    if (notice) {
      showNotice(notice);
    }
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
        showNotice(
          language === "ar"
            ? "تم حذف السجل من الوضع التجريبي."
            : "Record deleted in Demo Mode."
        );
        return;
      }

      const ok = await deleteMedicalRecordByType(recordToDelete);
      if (!ok) {
        setDeleteRecordError(
          language === "ar"
            ? "تعذّر حذف السجل من الخادم."
            : "Failed to delete this record on the backend."
        );
        return;
      }
      setRecordToDelete(null);
      refreshRecords();
      showNotice(
        language === "ar" ? "تم حذف السجل بنجاح." : "Record deleted successfully."
      );
    } catch (err) {
      setDeleteRecordError(
        formatAclError(
          err,
          language,
          language === "ar"
            ? "تعذّر حذف السجل."
            : "Unable to delete this record."
        )
      );
    } finally {
      setIsDeletingRecord(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#0080DF]/30 selection:text-[#0080DF] transition-colors">
      <PatientNavbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 flex flex-col gap-6 lg:gap-8">
        {/* Page Introduction matching Figma Node 299:3286 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-start">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#01091E] dark:text-[#fbfeff] tracking-tight font-heading">
              {messages["Medical Records"]}
            </h1>
            <p className="text-sm sm:text-base text-[#41474F] dark:text-[#bacfd7] leading-normal font-sans max-w-2xl">
              {
                messages[
                  "Review and manage your authenticated personal health data and diagnostic reports securely anchored with PulseID biometric telemetry."
                ]
              }
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D0E5F5] dark:border-[#292b2f] dark:bg-[#2b2b2b] text-[13px] font-semibold text-[#0080DF] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#3f4042] transition-colors shadow-sm cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
              </svg>
              <span>{messages["Share Record"]}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0080DF] hover:bg-[#0070C5] text-white text-[13px] font-semibold transition-colors shadow-sm cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              <span>{messages["Export PDF"]}</span>
            </button>
          </div>
        </div>

        {/* Share toast */}
        {shareToast && (
          <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-[#078bde]/15 border border-sky-200 dark:border-[#078bde]/30 text-[#0080DF] dark:text-[#7cc1f3] text-xs font-semibold flex items-center justify-between animate-in fade-in">
            <span>{messages["Encrypted QR link copied to clipboard for authorized doctor consultation!"]}</span>
            <button
              type="button"
              onClick={() => setShareToast(false)}
              aria-label={dict.common.actions.close}
              className="cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Action / Backend Honesty Notice */}
        {actionNotice && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs font-medium flex items-center justify-between gap-3 animate-in fade-in">
            <span>{actionNotice}</span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              aria-label={dict.common.actions.close}
              className="cursor-pointer shrink-0 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Unified Authoritative Patient Information Card */}
        <PatientInfoCard
          patient={patientIdentity}
          variant="general"
          isDemoPreview={isDemo}
          lastSyncedAt={lastSyncedAt}
          onSync={syncRecords}
          isSyncing={isSyncing}
          syncError={syncError}
          nodeId="299:3287"
        />

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
          <RecordsSidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            categoryCounts={categoryCounts}
            isDemo={isDemo}
          />

          <RecordsListPanel
            activeTab={activeTab}
            displayedRecords={displayedRecords}
            recordSearch={recordSearch}
            onSearchChange={setRecordSearch}
            onOpenUpload={handleOpenAddForTab}
            onOpenCreatePrescription={() => setCreatePrescriptionModalOpen(true)}
            onOpenDicom={(item) => setDicomModalItem(item)}
            onOpenPdf={(item) => setPdfPreviewItem(item)}
            onDownloadStudy={handleDownloadStudy}
            onDeleteRecord={(item) => {
              setDeleteRecordError(null);
              setRecordToDelete(item);
            }}
            isDemo={isDemo}
            isPatientLive={!isDemo}
            onAddPastHistory={() => setAddHistoryModalOpen(true)}
            isLoading={isLoading}
            liveError={liveError}
          />
        </div>
      </main>

      {/* Rich Interactive DICOM Radiographic Viewer Modal */}
      <DICOMViewerModal
        isOpen={Boolean(dicomModalItem)}
        onClose={() => setDicomModalItem(null)}
        studyId={dicomModalItem?.studyCode || dicomModalItem?.id || "RAD-VIEW"}
        patientName={patientIdentity.name}
        patientId={patientIdentity.id}
      />

      {/* Clinical PDF / Report Preview Modal */}
      {pdfPreviewItem && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
          onClick={() => setPdfPreviewItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-[#3f4042] border border-[#bfc7d3b3] dark:border-[#292b2f] rounded-[12px] overflow-hidden shadow-2xl my-auto text-start"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#078bde] h-[4px] w-full" />
            <div className="px-6 py-4 border-b border-[#bfc7d34d] dark:border-[#292b2f] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[18px] font-bold text-[#01091e] dark:text-[#fbfeff]">
                  {pdfPreviewItem.title}
                </h2>
                <p className="text-[12px] text-[#41474f] dark:text-[#bacfd7] mt-0.5">
                  {pdfPreviewItem.facility} • {pdfPreviewItem.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPdfPreviewItem(null)}
                aria-label={dict.common.actions.close}
                className="bg-[#f1f3ff] dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#4b5563] size-[32px] rounded-[4px] flex items-center justify-center text-[20px] text-[#01091e] dark:text-[#fbfeff] cursor-pointer shrink-0"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {pdfPreviewItem.fileUrl ? (
                pdfPreviewItem.fileUrl.startsWith("data:image/") ? (
                  <div className="rounded-[8px] overflow-hidden border border-[#bfc7d34d] dark:border-[#292b2f] bg-slate-50 dark:bg-[#2b2b2b] flex justify-center p-2">
                    <Image
                      src={pdfPreviewItem.fileUrl}
                      alt={pdfPreviewItem.fileName || pdfPreviewItem.title}
                      width={800}
                      height={420}
                      unoptimized
                      className="max-h-[420px] w-auto object-contain rounded"
                    />
                  </div>
                ) : (
                  <iframe
                    src={pdfPreviewItem.fileUrl}
                    title={pdfPreviewItem.fileName || pdfPreviewItem.title}
                    className="w-full h-[420px] rounded-[8px] border border-[#bfc7d34d] dark:border-[#292b2f]"
                  />
                )
              ) : (
                <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[8px] p-4 space-y-2.5 text-[13px] text-[#41474f] dark:text-[#bacfd7]">
                  {!isDemo && (
                    <p className="text-[12px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-[4px] p-2.5">
                      {language === "ar"
                        ? "لا يوجد ملف PDF مرفق لهذا السجل على الخادم؛ يتم عرض ملخص التقرير السريري الموثق."
                        : "No binary PDF file is attached on the backend for this record. Displaying structured clinical report summary."}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
                    <p>
                      <strong className="text-[#01091e] dark:text-[#fbfeff]">{messages["Patient:"]}</strong>{" "}
                      {patientIdentity.name}
                    </p>
                    <p>
                      <strong className="text-[#01091e] dark:text-[#fbfeff]">{messages["Status:"]}</strong>{" "}
                      {pdfPreviewItem.severity || pdfPreviewItem.statusBadge.label}
                    </p>
                    {(pdfPreviewItem.requestedBy || pdfPreviewItem.doctor) && (
                      <p>
                        <strong className="text-[#01091e] dark:text-[#fbfeff]">{messages["Physician:"]}</strong>{" "}
                        {pdfPreviewItem.requestedBy || pdfPreviewItem.doctor}
                      </p>
                    )}
                    {pdfPreviewItem.studyCode && (
                      <p>
                        <strong className="text-[#01091e] dark:text-[#fbfeff]">{messages["Study ID:"]}</strong>{" "}
                        {pdfPreviewItem.studyCode}
                      </p>
                    )}
                  </div>
                  {(pdfPreviewItem.description || pdfPreviewItem.findings) && (
                    <p className="pt-2 border-t border-[#bfc7d34d] dark:border-[#3f4042] leading-relaxed">
                      {pdfPreviewItem.description || pdfPreviewItem.findings}
                    </p>
                  )}
                  {pdfPreviewItem.treatment && (
                    <p className="leading-relaxed">
                      <strong className="text-[#01091e] dark:text-[#fbfeff]">{messages["TREATMENT PLAN"]}:</strong>{" "}
                      {pdfPreviewItem.treatment}
                    </p>
                  )}
                  {pdfPreviewItem.followUp && (
                    <p className="leading-relaxed">
                      <strong className="text-[#01091e] dark:text-[#fbfeff]">{messages["Follow-up"]}:</strong>{" "}
                      {pdfPreviewItem.followUp}
                    </p>
                  )}
                  {pdfPreviewItem.instructions && (
                    <p className="leading-relaxed">
                      <strong className="text-[#01091e] dark:text-[#fbfeff]">{messages.Instructions}:</strong>{" "}
                      {pdfPreviewItem.instructions}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#bfc7d34d] dark:border-[#292b2f] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => handleDownloadStudy(pdfPreviewItem)}
                className="px-4 py-2 rounded-[4px] border border-[#bfc7d3] dark:border-[#292b2f] text-[13px] font-semibold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer"
              >
                {messages["Download Study"]}
              </button>
              <button
                type="button"
                onClick={() => setPdfPreviewItem(null)}
                className="px-4 py-2 rounded-[4px] bg-[#02307d] hover:bg-[#01225c] text-white text-[13px] font-semibold cursor-pointer"
              >
                {messages.Close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Creation Modals per Tab */}
      <AddLabTestModal
        isOpen={addLabModalOpen}
        onClose={() => setAddLabModalOpen(false)}
        onSaved={handleModalSaved}
      />

      <AddRadiologyModal
        isOpen={addRadiologyModalOpen}
        onClose={() => setAddRadiologyModalOpen(false)}
        onSaved={handleModalSaved}
      />

      <AddDiagnosisModal
        isOpen={addDiagnosisModalOpen}
        onClose={() => setAddDiagnosisModalOpen(false)}
        onSaved={handleModalSaved}
      />

      <CreatePrescriptionModal
        isOpen={createPrescriptionModalOpen}
        patientId={profile?.id || userId}
        isDemo={isDemo}
        onClose={() => setCreatePrescriptionModalOpen(false)}
        onCreated={() => handleModalSaved()}
      />

      {/* Add Past Medical History Modal (patient-authorized endpoint) */}
      <AddPastHistoryModal
        isOpen={addHistoryModalOpen}
        targetPatientId={profile?.id || userId}
        onClose={() => setAddHistoryModalOpen(false)}
        onSaved={handleModalSaved}
      />

      {/* Upload Diagnostic Report Modal (links attachment to a real saved record) */}
      <UploadReportModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        activeTab={activeTab}
        availableRecords={records}
        onUploaded={handleModalSaved}
        onCreateRecord={(cat) => {
          setActiveTab(cat);
          if (cat === "labs") setAddLabModalOpen(true);
          else if (cat === "radiology") setAddRadiologyModalOpen(true);
          else setAddHistoryModalOpen(true);
        }}
      />

      <ConfirmDeleteDialog
        isOpen={Boolean(recordToDelete)}
        title={language === "ar" ? "حذف السجل الطبي" : "Delete Medical Record"}
        itemLabel={recordToDelete?.title ?? ""}
        description={
          language === "ar"
            ? `هل أنت متأكد من رغبتك في حذف "${recordToDelete?.title ?? ""}"؟ قد لا يمكن التراجع عن هذا الإجراء.`
            : `Are you sure you want to delete "${recordToDelete?.title ?? ""}"? This action may be permanent.`
        }
        error={deleteRecordError}
        isDeleting={isDeletingRecord}
        onCancel={() => {
          if (isDeletingRecord) return;
          setDeleteRecordError(null);
          setRecordToDelete(null);
        }}
        onConfirm={() => void handleConfirmDeleteRecord()}
      />

      <PatientFooter />
    </div>
  );
}

export default function MedicalRecordsPage() {
  return (
    <React.Suspense
      fallback={<div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e]" />}
    >
      <MedicalRecordsContent />
    </React.Suspense>
  );
}

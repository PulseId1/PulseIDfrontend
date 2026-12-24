"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useLanguage } from "@/lib/i18n/language-context";
import { getDoctorCopy, type DoctorCopyKey } from "@/lib/i18n/dictionaries/doctor";
import { Header } from "@/components/common/Header";
import { PatientFooter } from "@/features/patient/components/patient-footer";
import { PatientInfoCard } from "@/features/patient/components/patient-info-card";
import {
  VisitDetailsModal,
  type DoctorVisitItem,
} from "@/features/patient/components/doctor-view/visit-details-modal";
import { PatientMedicalRecordsWorkspace } from "@/features/doctor/components/patient-medical-records-workspace";
import { DoctorAiAssistantPanel } from "@/features/doctor/components/doctor-ai-assistant-panel";
import { DoctorMedicalInfoTab } from "@/features/doctor/components/patient-chart/doctor-medical-info-tab";
import { DoctorVisitsFollowupTab } from "@/features/doctor/components/patient-chart/doctor-visits-followup-tab";
import { MedicalActivityAuditPanel } from "@/features/doctor/components/patient-chart/medical-activity-audit-panel";
import { DoctorChartModals } from "@/features/doctor/components/patient-chart/doctor-chart-modals";
import { useDoctorPatientChart } from "@/features/doctor/hooks/use-doctor-patient-chart";
import { ChevronLeft, Download, Lock, Share2, Sparkles } from "lucide-react";

export default function DoctorPatientDetailPage() {
  const params = useParams();
  const rawPatientId = params?.id ? decodeURIComponent(String(params.id)) : "";
  const { dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);
  const chart = useDoctorPatientChart(rawPatientId);
  const [selectedVisit, setSelectedVisit] = useState<DoctorVisitItem | null>(null);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F8FAFD] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      style={{ fontFamily: "var(--font-inter, Inter), sans-serif" }}
    >
      <Header role="doctor" />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-[32px] py-8 lg:py-[40px] flex flex-col gap-[32px]">
        {chart.toastMessage && (
          <div className="w-full p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm flex items-center justify-between shadow-xs animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">✓</span>
              <span>{chart.toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => chart.setToastMessage(null)}
              className="text-emerald-700 dark:text-emerald-300 font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Breadcrumb & Header Actions */}
        <div className="flex flex-col gap-4 text-start">
          <Link
            href="/doctor/find-patient"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#078BDE] dark:text-[#34d8e1] hover:text-[#0070C5] transition-colors w-fit"
          >
            <ChevronLeft className="size-4" />
            <span>{t("Back to my patients")}</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5 max-w-[850px]">
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#01091E] dark:text-[#fbfeff] tracking-tight font-heading">
                {t("Patient Medical Profile")}
              </h1>
              <p className="text-sm sm:text-base text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
                {t("Review and manage patient-authorized health information and medical records.")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-[12px] shrink-0" data-node-id="1041:16773">
              {chart.isAuthorized ? (
                <>
                  <button
                    type="button"
                    onClick={() => chart.setShowShareModal(true)}
                    className="inline-flex items-center gap-[8px] px-[16px] py-[8px] rounded-[8px] border border-[#DDE7FF] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] text-[#01091E] dark:text-[#fbfeff] text-[13px] font-bold hover:bg-slate-50 cursor-pointer shadow-xs"
                  >
                    <Share2 className="size-3.5 text-[#078BDE]" />
                    <span>{t("Share Record")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-[8px] px-[16px] py-[8px] rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold cursor-pointer shadow-xs"
                  >
                    <Download className="size-3.5" />
                    <span>{t("Export PDF")}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => chart.setShowRequestModal(true)}
                  disabled={Boolean(chart.pendingRequest) || chart.isCheckingAuth}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#02307D] hover:bg-[#078BDE] text-white text-[13px] font-bold cursor-pointer disabled:opacity-60"
                >
                  <Lock className="size-4" />
                  <span>
                    {chart.pendingRequest ? "Access Request Pending" : "Request Access"}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Shared Patient Identity Card */}
        <PatientInfoCard
          patient={chart.patientIdentity}
          variant="general"
          isDemoPreview={chart.isDemo}
          nodeId="1041:16782"
        />

        {chart.liveError && !chart.isDemo && (
          <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-[10px] px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium">
            {chart.liveError}
          </div>
        )}

        {/* Organized Navigation Tabs matching Figma 1041:16817 without empty dead space */}
        <div
          className="grid grid-cols-2 lg:flex lg:items-center gap-1.5 p-1.5 bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] w-full"
          data-node-id="1041:16817"
        >
          {[
            { key: "medical-info" as const, label: t("Medical Information") },
            { key: "records" as const, label: t("Medical Records") },
            { key: "visits" as const, label: t("Visits & Follow-up") },
            { key: "activity" as const, label: t("Activity History") },
          ].map((tab) => {
            const active = chart.activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => chart.setActiveTab(tab.key)}
                className={`flex items-center justify-center h-[44px] lg:h-[48px] px-3 sm:px-5 rounded-[4px] text-[13px] sm:text-[14px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[#078BDE] text-white"
                    : "bg-white dark:bg-[#3f4042] text-[#41474F] dark:text-[#bacfd7] hover:bg-[#F5F8FC] dark:hover:bg-[#2b2b2b] hover:text-[#02307D]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          <div className="hidden lg:block lg:flex-1" />

          <button
            type="button"
            onClick={() => chart.setAiAssistantOpen((prev) => !prev)}
            className={`col-span-2 lg:col-span-1 lg:min-w-[230px] flex items-center justify-center gap-2 h-[44px] lg:h-[48px] px-5 rounded-[4px] border border-[#078BDE] text-[13px] sm:text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              chart.aiAssistantOpen
                ? "bg-[#02307D] border-[#02307D] text-white"
                : "bg-[#078BDE] hover:bg-[#0079C3] text-white"
            }`}
            data-node-id="1041:16829"
          >
            <Sparkles className="size-4 text-sky-200 shrink-0" />
            <span>{t("AI Medical Assistant")}</span>
          </button>
        </div>

        {/* Consent-Gated Non-Records Tabs */}
        {chart.activeTab !== "records" && !chart.isDemo && chart.isCheckingAuth && (
          <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[12px] p-10 text-center text-sm text-[#41474F] dark:text-[#bacfd7]">
            Verifying your authorization status for {chart.patientIdentity.name}...
          </div>
        )}

        {chart.activeTab !== "records" &&
          !chart.isDemo &&
          !chart.isCheckingAuth &&
          !chart.isAuthorized && (
            <div
              className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[16px] p-6 sm:p-8 flex flex-col gap-4 shadow-xs"
              data-node-id="423:6539"
            >
              <div className="flex items-start gap-4">
                <div className="size-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center shrink-0">
                  <Lock className="size-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#02307D] dark:text-[#7cc1f3]">
                    {chart.pendingRequest
                      ? "Patient Authorization Pending"
                      : "Consent Required to View Chart"}
                  </h2>
                  <p className="text-sm text-[#41474F] dark:text-[#bacfd7] mt-1">
                    {chart.pendingRequest
                      ? `Waiting for ${chart.patientIdentity.name} to approve access (${chart.pendingRequest.categories}).`
                      : `Clinical history, follow-up notes, and medical information for ${chart.patientIdentity.name} remain locked until consent is granted.`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {chart.pendingRequest ? (
                  <button
                    type="button"
                    disabled={chart.isCancellingReq}
                    onClick={chart.handleCancelPendingRequest}
                    className="px-4 py-2 rounded-lg bg-rose-50 text-rose-700 text-sm font-semibold cursor-pointer"
                  >
                    {chart.isCancellingReq ? "Cancelling..." : "Cancel Pending Request"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => chart.setShowRequestModal(true)}
                    className="px-5 py-2.5 rounded-lg bg-[#078BDE] text-white text-sm font-bold cursor-pointer"
                  >
                    Request Access
                  </button>
                )}
              </div>
            </div>
          )}

        {(chart.isDemo || (!chart.isCheckingAuth && chart.isAuthorized)) &&
          chart.aiAssistantOpen && (
            <DoctorAiAssistantPanel
              patientName={chart.patientIdentity.name}
              patientId={chart.patientIdentity.id}
              isDemo={chart.isDemo}
              onClose={() => chart.setAiAssistantOpen(false)}
              onNavigateSource={(target) => {
                if (target === "dicom") {
                  chart.setShowDicomModal(true);
                } else {
                  chart.setActiveTab(target === "records" ? "records" : "medical-info");
                  chart.setAiAssistantOpen(false);
                }
              }}
            />
          )}

        {(chart.isDemo || (!chart.isCheckingAuth && chart.isAuthorized)) &&
          chart.activeTab === "medical-info" && (
            <DoctorMedicalInfoTab
              patientId={chart.patientIdentity.id}
              isAuthorized={chart.isAuthorized}
              canEditMedicalInfo={chart.canEditMedicalInfo}
              grantedCategories={chart.grantedScope?.categories}
              onAppendAudit={chart.appendAudit}
              onTriggerToast={chart.triggerToast}
            />
          )}

        {(chart.isDemo || (!chart.isCheckingAuth && chart.isAuthorized)) &&
          chart.activeTab === "visits" && (
            <DoctorVisitsFollowupTab
              isDemo={chart.isDemo}
              visits={chart.visits}
              isLoadingVisits={chart.isLoadingVisits}
              canEditMedicalInfo={chart.canEditMedicalInfo}
              onNewConsultation={() => chart.setShowConsultationModal(true)}
            />
          )}

        {(chart.isDemo || (!chart.isCheckingAuth && chart.isAuthorized)) &&
          chart.activeTab === "activity" && (
            <MedicalActivityAuditPanel
              entries={chart.auditEntries}
              onResetDemoAudit={chart.resetDemoAudit}
              isDemo={chart.isDemo}
              onSelectVisitRow={
                chart.visits.length > 0
                  ? (entry) => {
                      const matched =
                        chart.visits.find((v) =>
                          entry.entrySubtitle
                            .toLowerCase()
                            .includes((v.diagnosis || "").toLowerCase().slice(0, 12))
                        ) || chart.visits[0];
                      setSelectedVisit(matched);
                    }
                  : undefined
              }
            />
          )}

        {chart.activeTab === "records" && (
          <PatientMedicalRecordsWorkspace
            patientId={chart.patientIdentity.id}
            patientName={chart.patientIdentity.name}
            isAuthorized={chart.isAuthorized}
            isCheckingAuth={chart.isCheckingAuth}
            pendingRequest={chart.pendingRequest}
            grantedScope={chart.grantedScope}
            onAuthorizationChanged={chart.refreshAuth}
            onOpenDicom={() => chart.setShowDicomModal(true)}
            onTriggerToast={chart.triggerToast}
            externalLabModalOpen={chart.showLabOrderModal}
            onCloseExternalLabModal={() => chart.setShowLabOrderModal(false)}
          />
        )}
      </main>

      <PatientFooter />

      <VisitDetailsModal
        visit={selectedVisit}
        isOpen={Boolean(selectedVisit)}
        onClose={() => setSelectedVisit(null)}
      />

      <DoctorChartModals
        isDemo={chart.isDemo}
        patientId={chart.patientIdentity.id}
        patientName={chart.patientIdentity.name}
        showConsultationModal={chart.showConsultationModal}
        onCloseConsultation={() => chart.setShowConsultationModal(false)}
        onSaveConsultation={chart.handleCreateDemoConsultation}
        showPrescriptionModal={chart.showPrescriptionModal}
        onClosePrescription={() => chart.setShowPrescriptionModal(false)}
        onPrescriptionCreated={() =>
          chart.triggerToast("Prescription issued and saved to patient chart.")
        }
        showDicomModal={chart.showDicomModal}
        onCloseDicom={() => chart.setShowDicomModal(false)}
        showShareModal={chart.showShareModal}
        onCloseShare={() => chart.setShowShareModal(false)}
        showRequestModal={chart.showRequestModal}
        onCloseRequest={() => chart.setShowRequestModal(false)}
        onSubmitRequest={chart.handleSubmitConsentRequest}
      />
    </div>
  );
}

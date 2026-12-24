"use client";

import React from "react";
import Link from "next/link";
import { PatientNavbar } from "@/features/patient/components/patient-navbar";
import { PatientFooter } from "@/features/patient/components/patient-footer";
import { PatientInfoCard } from "@/features/patient/components/patient-info-card";
import { mapProfileToPatientIdentity } from "@/features/patient/utils/patient-mappers";
import { useAuth } from "@/lib/auth/auth-context";
import { useAccessRequests } from "@/features/patient/hooks/use-access-requests";
import { AccessSummaryCards } from "@/features/patient/components/access-requests/access-summary-cards";
import { AccessRequestCard } from "@/features/patient/components/access-requests/access-request-card";
import { ReviewApproveModal } from "@/features/patient/components/access-requests/review-approve-modal";
import { RejectRequestModal } from "@/features/patient/components/access-requests/reject-request-modal";
import { RevokeAccessModal } from "@/features/patient/components/access-requests/revoke-access-modal";
import { ShieldCheck, Clock3, History, ArrowRight } from "lucide-react";
import { ClientTodayDate } from "@/components/common";
import { useLanguage } from "@/lib/i18n/language-context";

export default function AccessRequestsPage() {
  const { isDemo, userName } = useAuth();
  const { language, dict } = useLanguage();
  const {
    profile,
    pendingList,
    activeList,
    historyList,
    pendingCount,
    activeCount,
    historyCount,
    lastSyncedAt,
    isSyncing,
    syncError,
    syncRequests,
    selectedRequest,
    modalType,
    actionNotice,
    actionError,
    openModal,
    closeModal,
    handleConfirmAction,
  } = useAccessRequests();
  const patientIdentity = mapProfileToPatientIdentity(profile, isDemo, language);
  const modalPatientName = isDemo
    ? "Ahmed Hassan"
    : userName || dict.patient.messages["Authenticated Patient"];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFD] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#0A7DC5]/30 selection:text-[#0A7DC5] transition-colors">
      <PatientNavbar />

      <main className="flex-1 w-full max-w-[1360px] xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 flex flex-col gap-6 lg:gap-8">
        {/* 1. PAGE INTRODUCTION — Figma Node 583:5013 & 583:5016 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-start">
          <div className="flex flex-col gap-1.5 max-w-[820px]">
            <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#0F172A] dark:text-[#fbfeff] tracking-tight font-heading">
              {dict.patient.messages["Access Requests"]}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-[#bacfd7] leading-relaxed font-sans max-w-[820px]">
              {dict.patient.messages["Review who can access your health records. Approve only what you're comfortable sharing, and revoke access at any time."]}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <ClientTodayDate className="text-xs font-semibold text-[#94A3B8] dark:text-[#8b8b8b] font-mono" />
            <Link
              href="/patient/access-requests/history"
              className="inline-flex items-center gap-2 h-[38px] px-4 rounded-[8px] bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] hover:border-[#078BDE] dark:hover:border-[#34d8e1] text-[13px] font-semibold text-[#02307D] dark:text-[#7cc1f3] transition-colors shadow-xs"
            >
              <History className="size-[16px] text-[#078BDE] dark:text-[#34d8e1]" />
              <span>{dict.patient.messages["View Full Request History"]}</span>
              <ArrowRight className="size-[14px] rtl:rotate-180" />
            </Link>
          </div>
        </div>

        {actionNotice && (
          <div className="w-full p-4 rounded-xl bg-blue-50 dark:bg-[#078bde]/15 border border-blue-200 dark:border-[#078bde]/30 text-blue-900 dark:text-[#7cc1f3] text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in">
            <span className="font-bold text-[#0A7DC5] dark:text-[#34d8e1] mt-0.5">✓</span>
            <div>{actionNotice}</div>
          </div>
        )}

        {actionError && !isDemo && (
          <div className="w-full p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-300 text-xs sm:text-sm font-medium">
            {actionError}
          </div>
        )}

        {/* 2. REUSABLE PATIENT INFORMATION CARD — Figma Node 583:5018 & 299:1910 */}
        <PatientInfoCard
          patient={patientIdentity}
          variant="general"
          isDemoPreview={isDemo}
          lastSyncedAt={lastSyncedAt}
          onSync={syncRequests}
          isSyncing={isSyncing}
          syncError={syncError}
          nodeId="583:5018"
        />

        {/* 3. ACCESS SUMMARY CARDS — Figma Node 583:5053 */}
        <AccessSummaryCards
          pendingCount={pendingCount}
          activeCount={activeCount}
          historyCount={historyCount}
        />

        {/* 4. PATIENT CONTROL NOTICE — Figma Node 583:5078 */}
        <div
          className="bg-[#EFF8FE] dark:bg-[#078bde]/15 dark:border dark:border-[#078bde]/30 content-stretch flex gap-[12px] items-start p-[16px] rounded-[8px] text-start w-full shadow-xs"
          data-node-id="583:5078"
          data-name="Patient control notice"
        >
          <div className="relative shrink-0 size-[20px] text-[#078BDE] dark:text-[#34d8e1] mt-0.5" data-node-id="583:5079">
            <ShieldCheck className="size-[20px]" />
          </div>
          <div className="flex flex-1 flex-col gap-[4px] text-start">
            <p className="font-semibold text-[13px] text-[#02307D] dark:text-[#fbfeff] leading-[1.5]" data-node-id="583:5082">
              {dict.patient.messages["Your records. Your permission."]}
            </p>
            <p className="font-normal text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-[1.5]" data-node-id="583:5083">
              {dict.patient.messages["Nothing is shared while a request is pending. Review the exact records and permission level before you approve."]}
            </p>
          </div>
        </div>

        {/* 5. PENDING REQUESTS SECTION — Figma Node 583:5084 & 583:5085 */}
        <section className="flex flex-col gap-4" data-node-id="583:5084">
          <div className="flex items-start justify-between gap-[12px] min-h-[56px]" data-node-id="583:5085" data-name="Section heading">
            <div className="flex items-start gap-[12px]">
              <div className="size-[23px] text-[#078BDE] dark:text-[#34d8e1] shrink-0 mt-1" data-node-id="583:5086">
                <Clock3 className="size-[23px]" />
              </div>
              <div className="flex flex-col gap-[6px] text-start" data-node-id="583:5088">
                <h2 className="text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]" data-node-id="583:5089">
                  {dict.patient.messages["Pending Requests"]}
                </h2>
                <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]" data-node-id="583:5090">
                  {dict.patient.messages["Review the requested information before making a decision. No access has been granted."]}
                </p>
              </div>
            </div>
            <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 px-[12px] py-[5px] rounded-[100px] shrink-0" data-node-id="583:5091">
              <span className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3] leading-normal" data-node-id="583:5092">
                {pendingList.length}
              </span>
            </div>
          </div>

          {pendingList.length === 0 ? (
            <div className="bg-white dark:bg-[#3f4042] rounded-[8px] p-8 border border-[#D8DFEB] dark:border-[#292b2f] text-center text-slate-400 dark:text-[#bacfd7] text-sm">
              {dict.patient.messages["No pending access requests. You have reviewed all active clinical requests."]}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" data-node-id="583:5093">
              {pendingList.map((req, idx) => (
                <AccessRequestCard
                  key={req.id}
                  request={req}
                  cardType="pending"
                  nodeId={idx === 0 ? "583:5094" : "583:5137"}
                  onAction={(action) => openModal(req, action as "approve" | "reject")}
                />
              ))}
            </div>
          )}
        </section>

        {/* 6. ACTIVE ACCESS SECTION — Doctor Grantees */}
        {activeList.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-[12px] min-h-[56px]">
              <div className="flex items-start gap-[12px]">
                <div className="size-[23px] text-[#16734E] dark:text-emerald-400 shrink-0 mt-1">
                  <ShieldCheck className="size-[23px]" />
                </div>
                <div className="flex flex-col gap-[6px] text-start">
                  <h2 className="text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]">
                    {dict.patient.messages["Active Access"]}
                  </h2>
                  <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]">
                    {dict.patient.messages["Authorized healthcare professionals who can currently view your records."]}
                  </p>
                </div>
              </div>
              <div className="bg-[#EAF7EF] dark:bg-emerald-950/60 px-[12px] py-[5px] rounded-[100px] shrink-0">
                <span className="text-[13px] font-bold text-[#16734E] dark:text-emerald-300 leading-normal">
                  {activeList.length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {activeList.map((req) => (
                <AccessRequestCard
                  key={req.id}
                  request={req}
                  cardType="active"
                  onAction={() => openModal(req, "revoke")}
                />
              ))}
            </div>
          </section>
        )}

        {/* 7. REQUEST HISTORY SECTION — Figma Node 583:5178 */}
        {historyList.length > 0 && (
          <section className="flex flex-col gap-4" data-node-id="583:5178">
            <div className="flex items-start justify-between gap-[12px] min-h-[56px]" data-node-id="583:5179">
              <div className="flex items-start gap-[12px]">
                <div className="size-[23px] text-[#078BDE] dark:text-[#34d8e1] shrink-0 mt-1" data-node-id="583:5180">
                  <History className="size-[23px]" />
                </div>
                <div className="flex flex-col gap-[6px] text-start" data-node-id="583:5182">
                  <h2 className="text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-[1.25]" data-node-id="583:5183">
                    {dict.patient.messages["Request History"]}
                  </h2>
                  <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-[1.5]" data-node-id="583:5184">
                    {dict.patient.messages["A transparent record of your past decisions. These doctors have no current access."]}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/patient/access-requests/history"
                  className="text-[13px] font-semibold text-[#078BDE] dark:text-[#34d8e1] hover:underline whitespace-nowrap"
                >
                  {dict.patient.messages["View Full Request History"]}
                </Link>
                <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 px-[12px] py-[5px] rounded-[100px]" data-node-id="583:5185">
                  <span className="text-[13px] font-bold text-[#02307D] dark:text-[#7cc1f3] leading-normal" data-node-id="583:5186">
                    {historyList.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {historyList.map((req) => (
                <AccessRequestCard
                  key={req.id}
                  request={req}
                  cardType="history"
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer matching Figma Node 610:17227 */}
      <PatientFooter />

      {/* Modal 1: Review & Approve */}
      <ReviewApproveModal
        request={selectedRequest}
        patientName={modalPatientName}
        isOpen={modalType === "approve"}
        onClose={closeModal}
        onConfirm={handleConfirmAction}
      />

      {/* Modal 2: Reject */}
      <RejectRequestModal
        request={selectedRequest}
        patientName={modalPatientName}
        isOpen={modalType === "reject"}
        onClose={closeModal}
        onConfirm={handleConfirmAction}
      />

      {/* Modal 3: Revoke */}
      <RevokeAccessModal
        request={selectedRequest}
        patientName={modalPatientName}
        isOpen={modalType === "revoke"}
        onClose={closeModal}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { PatientNavbar } from "@/features/patient/components/patient-navbar";
import { PatientFooter } from "@/features/patient/components/patient-footer";
import { PatientInfoCard } from "@/features/patient/components/patient-info-card";
import { mapProfileToPatientIdentity } from "@/features/patient/utils/patient-mappers";
import { AccessRequestCard } from "@/features/patient/components/access-requests/access-request-card";
import { useAccessRequests } from "@/features/patient/hooks/use-access-requests";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatNumber } from "@/lib/i18n/formatters";
import { ClientTodayDate } from "@/components/common";

type HistoryFilterTab = "all" | "approved" | "rejected" | "revoked";

export default function AccessRequestHistoryPage() {
  const { isDemo } = useAuth();
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const {
    profile,
    decidedList,
    isLoading,
    actionError,
    lastSyncedAt,
    isSyncing,
    syncError,
    syncRequests,
  } = useAccessRequests();
  const patientIdentity = mapProfileToPatientIdentity(profile, isDemo, language);

  const [statusFilter, setStatusFilter] = useState<HistoryFilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const counts = useMemo(
    () => ({
      all: decidedList.length,
      approved: decidedList.filter((r) => r.status === "approved").length,
      rejected: decidedList.filter((r) => r.status === "rejected").length,
      revoked: decidedList.filter((r) => r.status === "revoked").length,
    }),
    [decidedList]
  );

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return decidedList.filter((req) => {
      if (statusFilter !== "all" && req.status !== statusFilter) return false;
      if (!q) return true;
      return (
        req.doctorName.toLowerCase().includes(q) ||
        req.hospitalClinic.toLowerCase().includes(q) ||
        req.requestId.toLowerCase().includes(q) ||
        req.doctorSpecialty.toLowerCase().includes(q) ||
        req.reasonForAccess.toLowerCase().includes(q)
      );
    });
  }, [decidedList, searchQuery, statusFilter]);

  const filterTabs: Array<{ key: HistoryFilterTab; label: string; count: number }> = [
    { key: "all", label: messages.All, count: counts.all },
    { key: "approved", label: messages.Approved, count: counts.approved },
    { key: "rejected", label: messages.Rejected, count: counts.rejected },
    { key: "revoked", label: messages.Revoked, count: counts.revoked },
  ];

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F8FAFD] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#0A7DC5]/30 selection:text-[#0A7DC5] transition-colors"
      data-node-id="973:5422"
    >
      <PatientNavbar />

      <main className="flex-1 w-full max-w-[1360px] xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-12 flex flex-col gap-[24px]">
        {/* Back to Access Requests (Figma Node 973:5423) */}
        <div className="flex items-start" data-node-id="973:5423">
          <Link
            href="/patient/access-requests"
            className="inline-flex items-center gap-[8px] pe-[12px] py-[5px] rounded-[100px] text-[15px] sm:text-[16px] font-medium text-[#02307D] dark:text-[#7cc1f3] hover:opacity-80 transition-opacity"
            data-node-id="973:5424"
          >
            <ArrowLeft className="size-[16px] rtl:rotate-180" />
            <span>{messages["Back to Access Requests"]}</span>
          </Link>
        </div>

        {/* History Introduction (Figma Node 973:5425) */}
        <div
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-start"
          data-node-id="973:5425"
        >
          <div className="flex flex-col gap-[8px] max-w-[820px]" data-node-id="973:5426">
            <h1
              className="text-[28px] sm:text-[32px] font-bold leading-[1.25] text-[#01091E] dark:text-[#fbfeff] font-heading"
              data-node-id="973:5427"
            >
              {messages["Request History"]}
            </h1>
            <p
              className="text-[15px] font-normal leading-[1.5] text-[#41474F] dark:text-[#bacfd7] font-sans"
              data-node-id="973:5428"
            >
              {messages["Review each doctor's access decision and see whether access is still active."]}
            </p>
          </div>
          <ClientTodayDate
            className="text-[13px] font-normal text-[#667085] dark:text-[#8b8b8b] whitespace-nowrap shrink-0"
            dataNodeId="973:5429"
          />
        </div>

        {actionError && !isDemo && (
          <div className="w-full p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-300 text-xs sm:text-sm font-medium">
            {actionError}
          </div>
        )}

        {/* Reusable Patient Information Card (Figma Node 973:5430) */}
        <PatientInfoCard
          patient={patientIdentity}
          variant="general"
          isDemoPreview={isDemo}
          lastSyncedAt={lastSyncedAt}
          onSync={syncRequests}
          isSyncing={isSyncing}
          syncError={syncError}
          nodeId="973:5430"
        />

        {/* Decided Requests Section (Figma Node 973:5465) */}
        <section className="flex flex-col gap-[20px] w-full" data-node-id="973:5465">
          {/* Section heading (Figma Node 973:5466) */}
          <div
            className="flex flex-wrap items-center justify-between gap-[12px] w-full"
            data-node-id="973:5466"
          >
            <div className="flex items-center gap-[12px] flex-1 min-w-[240px]">
              <div className="relative shrink-0 size-[23px]" data-node-id="973:5467">
                <Image
                  src="/assets/figma/updates/history-navy.svg"
                  alt=""
                  width={23}
                  height={23}
                  unoptimized
                  className="size-full object-contain"
                />
              </div>
              <div className="flex flex-col gap-[6px] text-start" data-node-id="973:5469">
                <h2
                  className="text-[22px] sm:text-[24px] font-bold leading-[1.25] text-[#01091E] dark:text-[#fbfeff] font-heading"
                  data-node-id="973:5470"
                >
                  {messages["Decided requests"]}
                </h2>
                <p
                  className="text-[13px] font-normal leading-[1.5] text-[#41474F] dark:text-[#bacfd7] font-sans"
                  data-node-id="973:5471"
                >
                  {messages["Approved, rejected, or revoked after access began."]}
                </p>
              </div>
            </div>

            <div
              className="bg-[#F0F5FA] dark:bg-[#078bde]/15 px-[12px] py-[5px] rounded-[100px] shrink-0"
              data-node-id="973:5472"
            >
              <span
                className="text-[15px] sm:text-[16px] font-medium text-[#02307D] dark:text-[#7cc1f3] whitespace-nowrap"
                data-node-id="973:5473"
              >
                {formatNumber(filteredRequests.length, language)} · {messages["Decided requests"]}
              </span>
            </div>
          </div>

          {/* Interactive Filter Tabs + Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[8px] p-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist">
              {filterTabs.map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`px-3.5 py-2 rounded-[6px] text-[13px] font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                      isActive
                        ? "bg-[#078BDE] text-white shadow-xs"
                        : "bg-[#F5F8FC] dark:bg-[#2b2b2b] text-[#41474F] dark:text-[#bacfd7] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-[11px] font-mono px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-white dark:bg-[#3f4042] text-[#02307D] dark:text-[#7cc1f3]"
                      }`}
                    >
                      {formatNumber(tab.count, language)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-[320px]">
              <Search className="size-[16px] text-[#667085] dark:text-[#8b8b8b] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={messages["Search by doctor, hospital, or request ID..."]}
                aria-label={messages["Search by doctor, hospital, or request ID..."]}
                className="w-full h-[38px] ps-9 pe-3 rounded-[6px] bg-[#F5F8FC] dark:bg-[#2b2b2b] border border-[#D8DFEB] dark:border-[#292b2f] text-[13px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#667085] dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078BDE]"
              />
            </div>
          </div>

          {/* 2-Column Grid of Decided Request Cards */}
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px]">
              {[1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[8px] p-[24px] h-[340px] animate-pulse"
                />
              ))}
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[8px] p-10 text-center text-sm text-[#667085] dark:text-[#bacfd7]">
              {dict.common.errors.noData}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-[24px]" data-node-id="973:5474">
              {filteredRequests.map((req) => (
                <AccessRequestCard key={req.id} request={req} cardType="history" />
              ))}
            </div>
          )}
        </section>
      </main>

      <PatientFooter />
    </div>
  );
}

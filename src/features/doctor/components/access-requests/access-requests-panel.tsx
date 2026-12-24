"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, X } from "lucide-react";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import { getDoctorCopy, type DoctorCopyKey } from "@/lib/i18n/dictionaries/doctor";
import type { AccessRequestStatus, DoctorAccessRequestItem } from "../../types/access";

interface AccessRequestsPanelProps {
  readonly doctorDisplayName: string;
  readonly requests: DoctorAccessRequestItem[];
  readonly onCancelRequest: (id: string, patientName: string) => Promise<boolean> | void;
  readonly isLoading?: boolean;
  readonly loadError?: string | null;
  readonly isDemo?: boolean;
  readonly headerActionHref?: string;
  readonly headerActionLabel?: string;
  readonly showSearchFilter?: boolean;
}

export function AccessRequestsPanel({
  doctorDisplayName,
  requests,
  onCancelRequest,
  isLoading = false,
  loadError = null,
  isDemo = false,
  headerActionHref,
  headerActionLabel,
  showSearchFilter = false,
}: AccessRequestsPanelProps) {
  const { language, dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);

  const [activeTab, setActiveTab] = useState<AccessRequestStatus>("pending");
  const [filterQuery, setFilterQuery] = useState("");
  const [detailsItem, setDetailsItem] = useState<DoctorAccessRequestItem | null>(null);

  useLockBodyScroll(Boolean(detailsItem));

  const pendingList = requests.filter((r) => r.status === "pending");
  const approvedList = requests.filter((r) => r.status === "approved");
  const rejectedList = requests.filter((r) => r.status === "rejected");

  const activeList =
    activeTab === "pending"
      ? pendingList
      : activeTab === "approved"
      ? approvedList
      : rejectedList;

  const qLower = filterQuery.trim().toLowerCase();
  const visibleList = qLower
    ? activeList.filter(
        (r) =>
          r.patientName.toLowerCase().includes(qLower) ||
          r.patientPulseId.toLowerCase().includes(qLower) ||
          r.categories.toLowerCase().includes(qLower)
      )
    : activeList;

  const formatReqDate = (val: string) => {
    const parsed = new Date(val);
    if (Number.isNaN(parsed.getTime())) return val;
    return formatDate(parsed, language, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <section
      className="flex flex-col gap-4 w-full"
      data-node-id="1041:16101"
      data-name="SimpleAccessRequestsPanel"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 w-full">
        <div className="flex flex-col gap-1">
          <h2 className="font-bold text-[22px] sm:text-[24px] leading-tight text-[#02307d] dark:text-[#7cc1f3] tracking-[-0.5px]">
            {t("Access Requests")}
          </h2>
          <p className="text-[14px] text-[#64748b] dark:text-[#bacfd7]">
            {t("Track patient consent requests for accessing medical records.")}
          </p>
        </div>

        {headerActionHref && headerActionLabel && (
          <Link
            href={headerActionHref}
            className="text-[13px] font-semibold text-[#078bde] dark:text-[#34d8e1] hover:underline"
          >
            {headerActionLabel}
          </Link>
        )}
      </div>

      {loadError && !isDemo && (
        <div className="rounded-[12px] border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/60 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium">
          {loadError}
        </div>
      )}

      {/* Main Container matching Figma 1041:16101 */}
      <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] shadow-[0px_1px_2px_rgba(0,0,0,0.05)] w-full overflow-hidden">
        {/* Tabs + optional search bar */}
        <div className="border-b border-[#dde7ff] dark:border-[#292b2f] px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto">
            {(
              [
                { key: "pending", label: `Pending (${pendingList.length})` },
                { key: "approved", label: `Approved (${approvedList.length})` },
                { key: "rejected", label: `Rejected (${rejectedList.length})` },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`py-2 px-1 text-[14px] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#078bde] font-semibold text-[#078bde] dark:text-[#34d8e1]"
                      : "border-transparent font-medium text-[#64748b] dark:text-[#bacfd7] hover:text-[#02307d]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {showSearchFilter && (
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter requests..."
              className="h-9 px-3 rounded-[8px] border border-[#dde7ff] dark:border-[#292b2f] bg-[#f8fbff] dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#64748b] focus:outline-none focus:border-[#078bde] w-full sm:w-56"
            />
          )}
        </div>

        {/* Rows */}
        <div className="p-4 sm:p-6">
          {isLoading ? (
            <div className="py-8 text-center text-sm text-[#64748b] dark:text-[#bacfd7]">
              Loading access requests...
            </div>
          ) : visibleList.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#64748b] dark:text-[#bacfd7]">
              {activeTab === "pending"
                ? t("No pending access requests right now.")
                : activeTab === "approved"
                ? t("No approved patient requests yet.")
                : t("No rejected requests.")}
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-[#f1f5f9] dark:divide-[#292b2f]">
              {visibleList.map((item) => (
                <div
                  key={item.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    {item.avatarType === "image" && item.avatarImage ? (
                      <div className="relative rounded-[12px] shrink-0 size-[48px] overflow-hidden border border-[#e2e8f0] dark:border-[#292b2f]">
                        <Image
                          src={item.avatarImage}
                          alt={item.patientName}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className={`rounded-[12px] shrink-0 size-[48px] flex items-center justify-center font-bold text-sm ${
                          item.avatarBg || "bg-[#dbeafe] dark:bg-[#078bde]/20"
                        } ${item.avatarTextColor || "text-[#078bde] dark:text-[#34d8e1]"}`}
                      >
                        {item.initials || item.patientName.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[15px] text-[#02307d] dark:text-[#7cc1f3] truncate">
                          {item.patientName}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            item.status === "approved"
                              ? "bg-[#ecfdf5] dark:bg-emerald-950/60 text-[#047857] dark:text-emerald-300"
                              : item.status === "rejected"
                              ? "bg-[#fee2e2] dark:bg-rose-950/60 text-[#b91c1c] dark:text-rose-300"
                              : "bg-[#fff7e6] dark:bg-amber-950/60 text-[#996800] dark:text-amber-300"
                          }`}
                        >
                          {item.statusText}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                        <span className="bg-[#f1f5f9] dark:bg-[#2b2b2b] px-2 py-0.5 rounded-full text-[#475569] dark:text-[#bacfd7]">
                          {item.patientPulseId}
                        </span>
                        <span className="bg-[rgba(142,191,222,0.2)] dark:bg-[#078bde]/15 px-2 py-0.5 rounded-full font-semibold text-[#078bde] dark:text-[#34d8e1]">
                          {item.permission}
                        </span>
                        <span className="bg-[#f1f5f9] dark:bg-[#2b2b2b] px-2 py-0.5 rounded-full text-[#64748b] dark:text-[#bacfd7]">
                          {item.categories}
                        </span>
                        <span className="bg-[#f1f5f9] dark:bg-[#2b2b2b] px-2 py-0.5 rounded-full text-[#64748b] dark:text-[#8b8b8b]">
                          {formatReqDate(item.requestedDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
                    <button
                      type="button"
                      onClick={() => setDetailsItem(item)}
                      className="bg-[#f1f5f9] dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#4a4b4e] px-3.5 py-2 rounded-[10px] text-[13px] font-semibold text-[#41474f] dark:text-[#bacfd7] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {item.status === "pending" ? "View Request Details" : "View Details"}
                    </button>

                    {item.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => onCancelRequest(item.id, item.patientName)}
                        className="bg-[#fee2e2] dark:bg-rose-950/60 hover:bg-rose-200 dark:hover:bg-rose-900/70 px-3.5 py-2 rounded-[10px] text-[13px] font-semibold text-[#ef4444] dark:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Cancel Pending Request
                      </button>
                    )}

                    {item.status === "approved" && (
                      <Link
                        href={`/doctor/patient/${encodeURIComponent(item.patientPulseId)}`}
                        className="bg-[#078bde] hover:bg-[#0079c3] px-4 py-2 rounded-[10px] text-[13px] font-semibold text-white transition-colors whitespace-nowrap"
                      >
                        Open Patient Chart
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Request Details Modal matching Figma 1041:15891 + Privacy Guidance 1041:15886 */}
      {detailsItem && (
        <div
          className="fixed inset-0 z-50 bg-[#01091E]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden animate-in fade-in duration-150"
          data-node-id="1041:15891"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] shadow-2xl w-full max-w-lg max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e9effd] dark:border-[#292b2f] flex items-start justify-between gap-3 shrink-0">
              <div>
                <span className="text-[11px] font-bold text-[#078bde] dark:text-[#34d8e1] uppercase tracking-wider">
                  Request Details
                </span>
                <h3 className="text-[19px] font-bold text-[#02307d] dark:text-[#7cc1f3] mt-0.5">
                  {detailsItem.patientName}
                </h3>
                <p className="text-xs text-[#64748b] dark:text-[#bacfd7]">
                  Pulse ID: {detailsItem.patientPulseId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailsItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-[#fbfeff] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-6 py-5 space-y-4">
              <div className="bg-[#f8fbff] dark:bg-[#2b2b2b] border border-[#e2e8f0] dark:border-[#292b2f] rounded-[12px] p-4 space-y-2.5 text-[13px]">
                <SummaryRow label="Doctor" value={doctorDisplayName} />
                <SummaryRow label="Permission" value={detailsItem.permission} />
                <SummaryRow label="Categories" value={detailsItem.categories} />
                <SummaryRow
                  label="Submitted"
                  value={formatReqDate(detailsItem.requestedDate)}
                />
                <SummaryRow label="Status" value={detailsItem.statusText} />
                <SummaryRow label="Reason" value={detailsItem.reason} />
              </div>

              {/* Privacy guidance matching Figma 1041:15886 */}
              <div
                className="bg-[#f3f9fe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[12px] p-3.5 flex gap-3 items-start"
                data-node-id="1041:15886"
              >
                <ShieldCheck className="w-5 h-5 text-[#078bde] shrink-0 mt-0.5" />
                <div className="text-[12px] leading-relaxed text-[#41474f] dark:text-[#bacfd7]">
                  <p className="font-semibold text-[#02307d] dark:text-[#7cc1f3]">
                    Patient consent protects privacy
                  </p>
                  <p className="mt-0.5">{detailsItem.decisionNote}</p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#e9effd] dark:border-[#292b2f] flex items-center justify-end gap-2.5 shrink-0 bg-slate-50/60 dark:bg-[#2b2b2b]/80">
              {detailsItem.status === "pending" && (
                <button
                  type="button"
                  onClick={() => {
                    void onCancelRequest(detailsItem.id, detailsItem.patientName);
                    setDetailsItem(null);
                  }}
                  className="px-4 h-10 rounded-[8px] bg-[#fee2e2] dark:bg-rose-950/60 hover:bg-rose-200 text-[#dc2626] dark:text-rose-300 font-semibold text-[13px] cursor-pointer"
                >
                  Cancel Request
                </button>
              )}
              {detailsItem.status === "approved" && (
                <Link
                  href={`/doctor/patient/${encodeURIComponent(detailsItem.patientPulseId)}`}
                  className="px-4 h-10 rounded-[8px] bg-[#078bde] hover:bg-[#0079c3] text-white font-semibold text-[13px] inline-flex items-center"
                >
                  Open Patient Chart
                </Link>
              )}
              <button
                type="button"
                onClick={() => setDetailsItem(null)}
                className="px-4 h-10 rounded-[8px] border border-[#dde7ff] dark:border-[#3f4042] bg-white dark:bg-[#3f4042] text-[#02307d] dark:text-[#fbfeff] font-semibold text-[13px] hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function SummaryRow({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
      <span className="text-[#64748b] dark:text-[#bacfd7] shrink-0">{label}:</span>
      <span className="font-semibold text-[#02307d] dark:text-[#fbfeff] sm:text-end break-words">
        {value}
      </span>
    </div>
  );
}

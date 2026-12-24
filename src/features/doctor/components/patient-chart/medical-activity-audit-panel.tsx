"use client";

import React, { useState } from "react";

export type ActivityFilterKey =
  | "all"
  | "visits"
  | "diagnoses"
  | "updates"
  | "records"
  | "modifications";

export interface AuditLogEntry {
  id: string;
  category: Exclude<ActivityFilterKey, "all">;
  entryTitle: string;
  entrySubtitle: string;
  doctor: string;
  doctorNote: string;
  recordedAt: string;
  recordedNote: string;
  currentVal: string;
  previousVal: string;
}

interface MedicalActivityAuditPanelProps {
  readonly entries: AuditLogEntry[];
  readonly onResetDemoAudit?: () => void;
  readonly isDemo?: boolean;
  readonly onSelectVisitRow?: (entry: AuditLogEntry) => void;
}

const FILTER_TABS: Array<{ key: ActivityFilterKey; label: string }> = [
  { key: "all", label: "All activity" },
  { key: "visits", label: "Doctor visits" },
  { key: "diagnoses", label: "Diagnoses" },
  { key: "updates", label: "Clinical updates" },
  { key: "records", label: "Records & documents" },
  { key: "modifications", label: "Modifications" },
];

/**
 * Figma 1041:17377 — Medical Activity History & Clinical Audit Trail
 */
export function MedicalActivityAuditPanel({
  entries,
  onResetDemoAudit,
  isDemo = false,
  onSelectVisitRow,
}: MedicalActivityAuditPanelProps) {
  const [filter, setFilter] = useState<ActivityFilterKey>("all");

  const visibleEntries =
    filter === "all" ? entries : entries.filter((item) => item.category === filter);

  const hasUpdatesOrModifications = entries.some(
    (item) =>
      item.category === "updates" ||
      item.category === "records" ||
      item.category === "modifications"
  );

  return (
    <div
      className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] p-5 sm:p-6 flex flex-col gap-5 shadow-xs text-start w-full"
      data-node-id="1041:17377"
    >
      {/* Header Row matching Figma 1041:17377 */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div>
          <h2 className="text-[22px] sm:text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-tight">
            Medical Activity History
          </h2>
          <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] mt-1">
            Clinical history and audit trail
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start">
          <span className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
            Previous values retained · Versioned clinical changes
          </span>
          {isDemo && onResetDemoAudit && (
            <button
              type="button"
              onClick={onResetDemoAudit}
              className="px-2.5 py-1 rounded-[6px] border border-[#DDE7FF] dark:border-[#4b5563] text-[11px] font-semibold text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] cursor-pointer"
            >
              Reset demo history
            </button>
          )}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-2 rounded-[6px] text-[12px] font-semibold border transition-colors cursor-pointer ${
                active
                  ? "bg-[#078BDE] border-[#078BDE] text-white"
                  : "bg-white dark:bg-[#2b2b2b] border-[#DDE7FF] dark:border-[#3f4042] text-[#01091E] dark:text-[#bacfd7] hover:bg-[#F3F9FE]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Audit Table */}
      <div className="overflow-x-auto rounded-[8px] border border-[#eef2ff] dark:border-[#292b2f]">
        <table className="w-full text-start border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-[#FBFEFF] dark:bg-[#2b2b2b] border-b border-[#eef2ff] dark:border-[#292b2f] text-[12px] text-[#01091E] dark:text-[#fbfeff]">
              <th className="p-3.5 font-bold text-start">Activity / clinical entry</th>
              <th className="p-3.5 font-bold text-start">Doctor</th>
              <th className="p-3.5 font-bold text-start">Recorded date &amp; time</th>
              <th className="p-3.5 font-bold text-start">Version / previous value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2ff] dark:divide-[#292b2f] text-[12px] text-[#01091E] dark:text-[#fbfeff]">
            {visibleEntries.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center text-[#64748b] dark:text-[#bacfd7]">
                  {isDemo
                    ? "No audit entries match this filter."
                    : "No structured audit entries returned by backend for this filter."}
                </td>
              </tr>
            ) : (
              visibleEntries.map((row) => (
                <tr key={row.id} className="hover:bg-[#FBFEFF] dark:hover:bg-[#2b2b2b]/60">
                  <td className="p-3.5 align-top">
                    <p className="font-medium text-[#01091E] dark:text-[#fbfeff]">
                      {row.entryTitle}
                    </p>
                    <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7] mt-0.5">
                      {row.entrySubtitle}
                    </p>
                    {row.category === "visits" && onSelectVisitRow && (
                      <button
                        type="button"
                        onClick={() => onSelectVisitRow(row)}
                        className="mt-1 inline-flex items-center text-[11px] font-bold text-[#078BDE] dark:text-[#34d8e1] hover:underline cursor-pointer"
                      >
                        View Visit Details
                      </button>
                    )}
                  </td>
                  <td className="p-3.5 align-top">
                    <p className="font-medium text-[#01091E] dark:text-[#fbfeff]">{row.doctor}</p>
                    <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7] mt-0.5">
                      {row.doctorNote}
                    </p>
                  </td>
                  <td className="p-3.5 align-top">
                    <p className="font-medium text-[#01091E] dark:text-[#fbfeff]">
                      {row.recordedAt}
                    </p>
                    <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7] mt-0.5">
                      {row.recordedNote}
                    </p>
                  </td>
                  <td className="p-3.5 align-top">
                    <p className="font-medium text-[#01091E] dark:text-[#fbfeff]">
                      {row.currentVal}
                    </p>
                    <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7] mt-0.5">
                      {row.previousVal}
                    </p>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* No timestamped updates notice matching Figma 1041:17377 */}
      {!hasUpdatesOrModifications && (
        <div className="bg-[#FBFEFF] dark:bg-[#2b2b2b] border border-[#eef2ff] dark:border-[#292b2f] rounded-[8px] p-4 flex flex-col gap-1">
          <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">
            No timestamped updates or uploads supplied
          </p>
          <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
            No attributed medical-information updates, new record uploads or modifications are available in the supplied history. Existing clinical values remain unchanged.
          </p>
        </div>
      )}

      {/* Permanent Audit Context Banner matching Figma 1041:17377 */}
      <div className="bg-[#FBFEFF] dark:bg-[#2b2b2b] border border-[#eef2ff] dark:border-[#292b2f] rounded-[8px] p-4 flex flex-col gap-1">
        <p className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]">
          Every new clinical change keeps its audit context
        </p>
        <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
          Doctor identity · Exact date and time with timezone · Action and reason · Previous → New value · Source record / attachment reference
        </p>
        <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
          Corrections create a new version; previous values remain available. Unknown historical timestamps are never reconstructed.
        </p>
      </div>
    </div>
  );
}

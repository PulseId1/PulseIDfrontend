"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MedicalRecordItem } from "@/lib/api/patient-types";
import { RecordCategory } from "../../hooks/use-medical-records";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate } from "@/lib/i18n/formatters";
import { LabTestCard } from "./lab-test-card";
import { RadiologyCard } from "./radiology-card";
import { DiagnosisCard } from "./diagnosis-card";
import { PrescriptionsPanel } from "./prescriptions-panel";

interface RecordsListPanelProps {
  readonly activeTab: RecordCategory;
  readonly displayedRecords: MedicalRecordItem[];
  readonly recordSearch: string;
  readonly onSearchChange: (query: string) => void;
  readonly onOpenUpload: () => void;
  readonly onOpenCreatePrescription?: () => void;
  readonly onOpenDicom: (item: MedicalRecordItem) => void;
  readonly onOpenPdf: (item: MedicalRecordItem) => void;
  readonly onDownloadStudy: (item: MedicalRecordItem) => void;
  readonly isDemo?: boolean;
  readonly readOnly?: boolean;
  readonly isLoading?: boolean;
  readonly liveError?: string | null;
  readonly hideHeaderAndSearch?: boolean;
  readonly sectionHeading?: React.ReactNode;
}

function toComparableDate(value?: string, rawDate?: string): string | null {
  const source = rawDate || value;
  if (!source) return null;
  const trimmed = source.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function RecordsListPanel({
  activeTab,
  displayedRecords,
  recordSearch,
  onSearchChange,
  onOpenUpload,
  onOpenCreatePrescription,
  onOpenDicom,
  onOpenPdf,
  onDownloadStudy,
  isDemo = false,
  readOnly = false,
  isLoading = false,
  liveError = null,
  hideHeaderAndSearch = false,
  sectionHeading,
}: RecordsListPanelProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  const translateStatus = (status: string) => {
    const knownLabels: Record<string, string> = {
      Active: messages.Active,
      Final: messages.Final,
      Resolved: messages.Resolved,
      "DICOM Ready": messages["DICOM Ready"],
      "Within range": messages["Within range"],
    };
    const normalResult = status.match(/^Normal \((.+) mg\/dL\)$/);
    if (normalResult) {
      return interpolate(messages["Normal ({value} mg/dL)"], {
        value: normalResult[1],
      });
    }
    return knownLabels[status] || status;
  };

  const [otcFromDate, setOtcFromDate] = React.useState("");
  const [otcToDate, setOtcToDate] = React.useState("");
  const [editingDatePicker, setEditingDatePicker] = React.useState<"from" | "to" | null>(null);

  const visibleRecords = React.useMemo(() => {
    if (activeTab !== "otc" || (!otcFromDate && !otcToDate)) {
      return displayedRecords;
    }
    return displayedRecords.filter((item) => {
      const iso = toComparableDate(item.date);
      if (!iso) return false;
      if (otcFromDate && iso < otcFromDate) return false;
      if (otcToDate && iso > otcToDate) return false;
      return true;
    });
  }, [activeTab, displayedRecords, otcFromDate, otcToDate]);

  const getCategoryHeader = () => {
    const countLabel = interpolate(
      isDemo ? messages["{count} Sample Records"] : messages["{count} Records"],
      { count: visibleRecords.length },
    );
    switch (activeTab) {
      case "history":
        return {
          title: messages["Medical History"],
          badge: countLabel,
          subtitle: isDemo
            ? messages["Sample records • Previous illnesses, treatment and recovery."]
            : messages["Previous illnesses, treatment and recovery from your PulseID record."],
          buttonLabel: messages["Upload Report"],
          nodeId: "299:3911",
        };
      case "labs":
        return {
          title: messages["Lab Tests & Biomarkers"],
          badge:
            isDemo && visibleRecords.length === 4
              ? messages["4 Authenticated Results"]
              : interpolate(messages["{count} Results"], {
                  count: visibleRecords.length,
                }),
          subtitle:
            messages[
              "Diagnostic laboratory work, lipid panels, pathology analysis, and automated biometrics."
            ],
          buttonLabel: messages["Upload Report"],
          nodeId: "1005:7560",
        };
      case "radiology":
        return {
          title: messages["Radiology & X-rays"],
          badge: countLabel,
          subtitle: isDemo
            ? messages["Sample records • Imaging findings and study documents."]
            : messages["Imaging findings and study documents from your PulseID record."],
          buttonLabel: messages["Upload Report"],
          nodeId: "1005:8176",
        };
      case "diagnoses":
        return {
          title: messages["Medical Diagnoses"],
          badge: countLabel,
          subtitle: isDemo
            ? messages["Sample records • Physician assessments and clinical status."]
            : messages["Physician assessments and clinical diagnoses from your PulseID record."],
          buttonLabel: messages["Upload Report"],
          nodeId: "1005:8773",
        };
      case "prescriptions":
        return {
          title: messages.Prescriptions,
          badge: `${visibleRecords.length} ${messages["saved prescriptions"]}`,
          subtitle:
            messages["Prescriptions from your care team and records you've added."],
          buttonLabel: `＋ ${messages["Add Prescription"]}`,
          nodeId: "1006:9889",
        };
      case "otc":
      default:
        return {
          title: messages["OTC Dispensing History"],
          badge: isDemo
            ? messages["OTC Dispensing Logs"]
            : interpolate(messages["{count} OTC Logs"], {
                count: visibleRecords.length,
              }),
          subtitle: messages["Your OTC records only • Separate from prescribed medications"],
          buttonLabel: messages["Upload Report"],
          nodeId: "526:10331",
        };
    }
  };

  const header = getCategoryHeader();

  const handleHeaderAction = () => {
    if (activeTab === "prescriptions" && onOpenCreatePrescription) {
      onOpenCreatePrescription();
      return;
    }
    onOpenUpload();
  };

  return (
    <div
      className={
        hideHeaderAndSearch
          ? "lg:col-span-8 min-w-0 flex flex-col gap-[16px] w-full"
          : "lg:col-span-8 min-w-0 flex flex-col gap-6 w-full"
      }
    >
      {hideHeaderAndSearch && sectionHeading}

      {/* 1. Category Header Row */}
      {!hideHeaderAndSearch && (activeTab === "otc" ? (
        <div
          className="flex flex-col gap-[2px] items-start text-start w-full"
          data-node-id="526:10330"
          data-name="OTC history heading"
        >
          <div className="flex items-center gap-[8px] flex-wrap">
            <h2
              className="text-[22px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-[27px] font-sans"
              data-node-id="526:10331"
            >
              {messages["OTC Dispensing History"]}
            </h2>
            <div className="px-[10px] py-[2px] rounded-[12px] bg-[#B3EBFF] dark:bg-cyan-950/60 shrink-0">
              <span className="text-[11px] sm:text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3] whitespace-nowrap">
                {header.badge}
              </span>
            </div>
          </div>
          <p
            className="text-[13px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-[20px] font-sans"
            data-node-id="526:10332"
          >
            {messages["Your OTC records only • Separate from prescribed medications"]}
          </p>
        </div>
      ) : (
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-start w-full"
          data-node-id={header.nodeId}
          data-name="Category Header"
        >
          <div className="flex flex-col gap-[2px]">
            <div className="flex items-center gap-[8px] flex-wrap">
              <h2 className="text-[22px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-normal">
                {header.title}
              </h2>
              <div
                className={`px-[10px] py-[2px] rounded-[12px] shrink-0 ${
                  activeTab === "prescriptions"
                    ? "bg-[#dbe8fa] dark:bg-[#078bde]/20"
                    : "bg-[#B3EBFF] dark:bg-cyan-950/60"
                }`}
              >
                <span
                  className={`text-[11px] sm:text-[12px] font-bold leading-normal whitespace-nowrap ${
                    activeTab === "prescriptions"
                      ? "text-[#0752a4] dark:text-[#7cc1f3]"
                      : "text-[#02307D] dark:text-[#7cc1f3]"
                  }`}
                >
                  {header.badge}
                </span>
              </div>
            </div>
            <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans leading-normal">
              {header.subtitle}
            </p>
          </div>

          {!readOnly && (
            <button
              type="button"
              onClick={handleHeaderAction}
              className={`${
                activeTab === "prescriptions"
                  ? "bg-[#078bde] hover:bg-[#0070c5] px-[16px] py-[7px]"
                  : "bg-[#00609B] hover:bg-[#004E7E] px-[12px] py-[6px]"
              } rounded-[4px] text-[12px] sm:text-[13px] font-bold text-white transition-colors flex items-center gap-[6px] self-start sm:self-auto cursor-pointer shadow-xs shrink-0`}
            >
              {activeTab === "prescriptions" ? (
                <span>{header.buttonLabel}</span>
              ) : (
                <>
                  <Image
                    src="/assets/records/upload-cloud.svg"
                    alt=""
                    width={15}
                    height={11}
                    unoptimized
                    className="w-[14.67px] h-[10.67px]"
                  />
                  <span>{header.buttonLabel}</span>
                </>
              )}
            </button>
          )}
        </div>
      ))}

      {/* 2. Search Bar (All 6 Tabs) & OTC Date Filters */}
      {!hideHeaderAndSearch && (activeTab === "otc" ? (
        <div className="flex flex-col gap-[16px] w-full" data-node-id="526:10329">
          <div
            className="flex flex-wrap gap-[12px] items-center w-full"
            data-node-id="526:10333"
            data-name="Search and date filters"
          >
            <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[44px] px-[16px] flex items-center gap-[12px] flex-1 min-w-[260px]">
              <div className="relative shrink-0 size-[20px]">
                <Image
                  src="/assets/records/otc-search.svg"
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                  className="w-5 h-5 shrink-0"
                />
              </div>
              <input
                type="text"
                aria-label={messages["Search medications or pharmacy"]}
                value={recordSearch}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={messages["Search medications or pharmacy"]}
                className="w-full bg-transparent text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff] placeholder-[#727272] dark:placeholder-[#8b8b8b] focus:outline-none"
              />
              {recordSearch && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label={dict.common.actions.clear}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {editingDatePicker === "from" ? (
              <div className="bg-white dark:bg-[#3f4042] border border-[#078BDE] rounded-[8px] h-[40px] px-[12px] w-full sm:w-[204px] flex items-center justify-between gap-2 shrink-0">
                <span className="text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3]">
                  {messages["From:"]}
                </span>
                <input
                  type="date"
                  value={otcFromDate}
                  onChange={(e) => {
                    setOtcFromDate(e.target.value);
                    setEditingDatePicker(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setEditingDatePicker(null);
                  }}
                  autoFocus
                  className="text-[12px] text-[#01091E] dark:text-[#fbfeff] bg-transparent focus:outline-none min-w-0 flex-1"
                />
                <button
                  type="button"
                  onClick={() => setEditingDatePicker(null)}
                  aria-label={dict.common.actions.close}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditingDatePicker("from")}
                className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[40px] px-[16px] w-full sm:w-[204px] flex items-center justify-center text-[14px] font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors shrink-0 cursor-pointer"
                data-node-id="526:10335"
              >
                {interpolate(messages["From: {date}"], {
                  date: otcFromDate ? formatDate(otcFromDate, language) : messages["Any date"],
                })}
              </button>
            )}

            {editingDatePicker === "to" ? (
              <div className="bg-white dark:bg-[#3f4042] border border-[#078BDE] rounded-[8px] h-[40px] px-[12px] w-full sm:w-[204px] flex items-center justify-between gap-2 shrink-0">
                <span className="text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3]">
                  {messages["To:"]}
                </span>
                <input
                  type="date"
                  value={otcToDate}
                  onChange={(e) => {
                    setOtcToDate(e.target.value);
                    setEditingDatePicker(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setEditingDatePicker(null);
                  }}
                  autoFocus
                  className="text-[12px] text-[#01091E] dark:text-[#fbfeff] bg-transparent focus:outline-none min-w-0 flex-1"
                />
                <button
                  type="button"
                  onClick={() => setEditingDatePicker(null)}
                  aria-label={dict.common.actions.close}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditingDatePicker("to")}
                className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[40px] px-[16px] w-full sm:w-[204px] flex items-center justify-center text-[14px] font-semibold text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors shrink-0 cursor-pointer"
                data-node-id="526:10336"
              >
                {interpolate(messages["To: {date}"], {
                  date: otcToDate ? formatDate(otcToDate, language) : messages["Any date"],
                })}
              </button>
            )}
          </div>

          <div
            className="bg-[#F1F3FF] dark:bg-[#2b2b2b] p-[12px] rounded-[4px] text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-[20px] w-full flex flex-wrap items-center justify-between gap-2"
            data-node-id="526:10337"
          >
            <span>
              {isDemo
                ? otcFromDate || otcToDate
                  ? interpolate(
                      messages[
                        "Showing OTC preview filtered for {from} to {to}. No live OTC transaction feed connected."
                      ],
                      {
                        from: otcFromDate ? formatDate(otcFromDate, language) : messages.earliest,
                        to: otcToDate ? formatDate(otcToDate, language) : messages.latest,
                      },
                    )
                  : messages["Over-the-counter pharmacy dispensations recorded for your account appear below."]
                : messages["Over-the-counter pharmacy dispensations recorded for your account appear below."]}
            </span>
            {(otcFromDate || otcToDate) && (
              <button
                type="button"
                onClick={() => {
                  setOtcFromDate("");
                  setOtcToDate("");
                }}
                className="text-[12px] font-bold text-[#078BDE] dark:text-[#34d8e1] hover:underline cursor-pointer"
              >
                {messages["Reset dates"]}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] h-[44px] px-[16px] flex items-center gap-[12px] w-full">
          <div className="relative shrink-0 size-[18px]">
            <Image
              src="/assets/records/otc-search.svg"
              alt=""
              width={18}
              height={18}
              unoptimized
              className="w-[18px] h-[18px] shrink-0"
            />
          </div>
          <input
            type="text"
            aria-label={messages["Search medical records by title, doctor, or facility..."]}
            value={recordSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={messages["Search medical records by title, doctor, or facility..."]}
            className="w-full bg-transparent text-[13px] font-medium text-[#01091E] dark:text-[#fbfeff] placeholder-[#727272] dark:placeholder-[#8b8b8b] focus:outline-none"
          />
          {recordSearch && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label={dict.common.actions.clear}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      ))}

      {/* 3. List of Records Cards */}
      <div className="flex flex-col gap-[16px] w-full text-start">
        {!isDemo && isLoading ? (
          <div className="bg-white dark:bg-[#3f4042] rounded-[8px] p-8 border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] text-center text-[#02307D] dark:text-[#7cc1f3] text-sm font-medium">
            {messages["Loading medical records from PulseID backend..."]}
          </div>
        ) : !isDemo && liveError ? (
          <div className="bg-rose-50 dark:bg-rose-950/60 rounded-[8px] p-6 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-sm font-medium">
            {liveError}
          </div>
        ) : visibleRecords.length === 0 ? (
          <div className="bg-white dark:bg-[#3f4042] rounded-[8px] p-8 border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] text-center text-slate-500 dark:text-[#bacfd7] text-sm">
            {recordSearch || otcFromDate || otcToDate
              ? messages["No records found matching your search."]
              : messages["No medical records recorded yet in this category."]}
          </div>
        ) : activeTab === "prescriptions" ? (
          <PrescriptionsPanel
            records={visibleRecords}
            isDemo={isDemo}
            onOpenCreate={onOpenCreatePrescription}
            hideHeader
          />
        ) : (
          visibleRecords.map((item) => {
            if (activeTab === "labs") {
              return (
                <LabTestCard
                  key={item.id}
                  record={item}
                  onOpenPdf={onOpenPdf}
                  onDownloadStudy={onDownloadStudy}
                />
              );
            }

            if (activeTab === "radiology") {
              return (
                <RadiologyCard
                  key={item.id}
                  record={item}
                  onOpenDicom={onOpenDicom}
                  onOpenPdf={onOpenPdf}
                  onDownloadStudy={onDownloadStudy}
                />
              );
            }

            if (activeTab === "diagnoses") {
              return (
                <DiagnosisCard
                  key={item.id}
                  record={item}
                  onOpenPdf={onOpenPdf}
                  onDownloadStudy={onDownloadStudy}
                />
              );
            }

            if (activeTab === "otc") {
              const pharmacistName = item.prescriptionMeta?.pharmacistName || item.doctor || "";
              const pharmacistSlug =
                item.prescriptionMeta?.pharmacistId ||
                (pharmacistName
                  ? pharmacistName
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-|-$/g, "") || pharmacistName
                  : "");
              const dispensedDisplay = [pharmacistName, item.facility]
                .filter(Boolean)
                .join(" · ");
              const summaryLine = item.findings || item.description;

              return (
                <article
                  key={item.id}
                  className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] border-solid drop-shadow-[0px_1px_1.5px_rgba(2,48,125,0.04),0px_4px_6px_rgba(2,48,125,0.03)] flex flex-col gap-[14px] items-start px-[25px] py-[20px] relative rounded-[8px] shrink-0 w-full text-start"
                  data-node-id="971:5705"
                >
                  {/* Header: Medication title, subtitle & DISPENSED pill */}
                  <div className="flex items-start justify-between gap-3 w-full">
                    <div className="flex flex-col gap-[4px] items-start min-w-0">
                      <h3 className="font-bold text-[17px] text-[#081021] dark:text-[#fbfeff] font-sans leading-normal break-words">
                        {item.title}
                      </h3>
                      <p className="font-normal text-[12px] text-[#414750] dark:text-[#bacfd7] font-sans leading-normal">
                        {item.subtitle || `${item.facility} • ${formatDate(item.date, language)}`}
                      </p>
                    </div>

                    <div className="bg-[#e5efff] dark:bg-[#078bde]/20 px-[14px] py-[4px] rounded-[12px] shrink-0 self-start">
                      <span className="font-bold text-[10px] text-[#084d99] dark:text-[#7cc1f3] uppercase tracking-wider leading-normal whitespace-nowrap">
                        {translateStatus(item.statusBadge.label || messages.DISPENSED)}
                      </span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-b border-[#e9effd] dark:border-[#292b2f] w-full" />

                  {/* Provider & Dispensing Rows matching Figma 971:5715 - 971:5718 */}
                  <div className="flex flex-col gap-[8px] text-[13px] w-full">
                    {(item.requestedBy || item.doctor) && (
                      <div className="flex flex-wrap items-center gap-x-[16px] gap-y-1">
                        <span className="text-[11px] font-normal text-[#59616c] dark:text-[#bacfd7] w-[95px] shrink-0 font-sans">
                          {item.requestedBy ? messages["Prescribed by"] : messages["Staff Information"]}
                        </span>
                        {item.doctorId ? (
                          <Link
                            href={`/patient/doctors/${encodeURIComponent(item.doctorId)}`}
                            className="text-[13px] font-bold text-[#078bde] dark:text-[#7cc1f3] hover:underline font-sans"
                          >
                            {item.requestedBy || item.doctor}
                          </Link>
                        ) : (
                          <span className="text-[13px] font-bold text-[#081021] dark:text-[#fbfeff] font-sans">
                            {item.requestedBy || item.doctor}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-[16px] gap-y-1">
                      <span className="text-[11px] font-normal text-[#59616c] dark:text-[#bacfd7] w-[95px] shrink-0 font-sans">
                        {messages["Dispensed by"]}
                      </span>
                      {pharmacistSlug ? (
                        <Link
                          href={`/patient/pharmacists/${encodeURIComponent(pharmacistSlug)}`}
                          className="text-[13px] font-bold text-[#081021] dark:text-[#fbfeff] hover:text-[#078bde] dark:hover:text-[#7cc1f3] hover:underline font-sans transition-colors"
                        >
                          {dispensedDisplay || item.facility}
                        </Link>
                      ) : (
                        <span className="text-[13px] font-bold text-[#081021] dark:text-[#fbfeff] font-sans">
                          {dispensedDisplay || item.facility}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Summary Pill Box matching Figma 971:5719 */}
                  {summaryLine && (
                    <div className="bg-[#f0f5ff] dark:bg-[#2b2b2b] rounded-[4px] px-[14px] py-[8px] text-[12px] font-normal text-[#174f98] dark:text-[#7cc1f3] font-sans w-full">
                      {summaryLine}
                    </div>
                  )}
                </article>
              );
            }

            // Medical History Card
            return (
              <div
                key={item.id}
                className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] drop-shadow-[0px_1px_1.5px_rgba(2,48,125,0.04),0px_4px_6px_rgba(2,48,125,0.03)] rounded-[8px] p-[25px] flex flex-col gap-[16px] w-full"
                data-node-id="299:3925"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div
                      className="size-[40px] rounded-[8px] bg-[#D0E4FF] dark:bg-[#078bde]/20 flex items-center justify-center shrink-0 mt-0.5"
                      data-node-id="299:3927"
                    >
                      <Image
                        src="/assets/records/card-microscope.svg"
                        alt=""
                        width={14}
                        height={19}
                        unoptimized
                        className="w-[14px] h-[19px]"
                      />
                    </div>

                    <div className="flex flex-col">
                      <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-normal">
                        {item.title}
                      </h3>
                      <p className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7] font-sans mt-0.5">
                        {item.subtitle || `${item.facility} • ${messages["Date:"]} ${item.date}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div
                      className={`px-[10px] py-[4px] rounded-[12px] ${
                        item.statusBadge.label.toLowerCase().includes("recovered") ||
                        item.statusBadge.label.toLowerCase().includes("normal") ||
                        item.statusBadge.label.toLowerCase().includes("within") ||
                        item.statusBadge.label.toLowerCase().includes("no acute")
                          ? "bg-[#D0E4FF] dark:bg-[#078bde]/20 text-[#02307D] dark:text-[#7cc1f3]"
                          : "bg-[#B3EBFF] dark:bg-cyan-950/60 text-[#02307D] dark:text-[#7cc1f3]"
                      }`}
                    >
                      <span className="text-[12px] font-bold leading-normal whitespace-nowrap">
                        {translateStatus(item.statusBadge.label)}
                      </span>
                    </div>
                  </div>
                </div>

                {(item.findings || item.description) && (
                  <div className="bg-[#F1F3FF] dark:bg-[#2b2b2b] rounded-[4px] p-[12px] text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-[1.55] flex flex-col">
                    {(item.findings || item.description)!.split("\n").map((line, idx) => (
                      <p key={idx} className="mb-0 leading-[1.55]">
                        {line}
                      </p>
                    ))}
                  </div>
                )}

                {item.pdfAvailable && (
                  <div className="flex items-center gap-[8px] pt-1" data-node-id="299:3937">
                    <button
                      type="button"
                      onClick={() => onOpenPdf(item)}
                      className="border border-[rgba(0,96,155,0.3)] dark:border-[#078bde]/40 rounded-[4px] px-[11px] py-[5px] text-[12px] font-medium text-[#02307D] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] flex items-center gap-[4px] cursor-pointer"
                      data-node-id="299:3938"
                    >
                      <Image
                        src="/assets/records/card-pdf.svg"
                        alt=""
                        width={12}
                        height={12}
                        unoptimized
                        className="w-[11.67px] h-[11.67px]"
                      />
                      <span>{messages.PDF}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

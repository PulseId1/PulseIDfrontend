"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { MedicalRecordItem } from "@/lib/api/patient-types";
import { useLanguage } from "@/lib/i18n/language-context";

interface DiagnosisCardProps {
  readonly record: MedicalRecordItem;
  readonly onOpenPdf: (record: MedicalRecordItem) => void;
  readonly onDownloadStudy: (record: MedicalRecordItem) => void;
  readonly onDelete?: (record: MedicalRecordItem) => void;
}

export function DiagnosisCard({
  record,
  onOpenPdf,
  onDownloadStudy,
  onDelete,
}: DiagnosisCardProps) {
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  const isAr = language === "ar";
  const treatmentLabel = isAr ? "العلاج" : "Treatment";

  const rawSeverity = record.severity || record.statusBadge.label;
  const severityMap: Record<string, string> = {
    Mild: isAr ? "خفيف" : "Mild",
    Moderate: isAr ? "متوسط" : "Moderate",
    Severe: isAr ? "شديد" : "Severe",
    Critical: dict.common.status.critical,
    Active: messages.Active,
    Final: messages.Final,
    Resolved: messages.Resolved,
    Pending: messages.Pending,
  };
  const severityLabel = severityMap[rawSeverity] || rawSeverity;
  const descriptionText = record.description || record.findings;
  const additionalFindings =
    record.description && record.findings && record.findings !== record.description
      ? record.findings
      : null;

  return (
    <article
      className="bg-white dark:bg-[#3f4042] border border-[#bfc7d3b3] dark:border-[#292b2f] border-solid drop-shadow-[0px_1px_1.5px_#02307d0a,0px_4px_6px_#02307d08] flex flex-col gap-[16px] items-start p-[25px] relative rounded-[8px] shrink-0 w-full text-start"
      data-node-id="1005:8787"
      data-name={`Diagnosis Card: ${record.title}`}
    >
      {/* Record Header */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-[12px] w-full"
        data-node-id="1005:8788"
      >
        <div className="flex gap-[12px] items-center flex-1 min-w-0">
          <div
            className="bg-[#d0e4ff] dark:bg-[#078bde]/20 flex items-center justify-center relative rounded-[8px] shrink-0 size-[40px]"
            data-node-id="1005:8789"
          >
            <Image
              src="/assets/records/card-microscope.svg"
              alt=""
              width={14}
              height={19}
              unoptimized
              className="w-[14px] h-[19px] object-contain dark:invert dark:brightness-150"
            />
          </div>

          <div className="flex flex-col gap-[4px] items-start min-w-0 flex-1">
            <h3
              className="font-bold text-[18px] text-[#01091e] dark:text-[#fbfeff] leading-normal break-words w-full"
              data-node-id="1005:8793"
            >
              {record.title}
            </h3>

            <div className="text-[12px] text-[#41474f] dark:text-[#bacfd7] leading-normal flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              {record.subtitle ? (
                record.doctorId && record.doctor ? (
                  <>
                    <span>{record.date}</span>
                    <span>•</span>
                    <Link
                      href={`/patient/doctors/${encodeURIComponent(record.doctorId)}`}
                      className="font-semibold text-[#02307d] dark:text-[#7cc1f3] hover:underline"
                    >
                      {record.doctor}
                    </Link>
                    <span>•</span>
                    <span>{record.facility}</span>
                  </>
                ) : (
                  <span>{record.subtitle}</span>
                )
              ) : (
                <>
                  <span>{record.date}</span>
                  {record.doctor && (
                    <>
                      <span>•</span>
                      {record.doctorId ? (
                        <Link
                          href={`/patient/doctors/${encodeURIComponent(record.doctorId)}`}
                          className="font-semibold text-[#02307d] dark:text-[#7cc1f3] hover:underline"
                        >
                          {record.doctor}
                        </Link>
                      ) : (
                        <span>{record.doctor}</span>
                      )}
                    </>
                  )}
                  {record.facility && (
                    <>
                      <span>•</span>
                      <span>{record.facility}</span>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Severity Badge */}
        <div
          className="bg-[#d0e4ff] dark:bg-[#078bde]/20 flex items-center px-[10px] py-[4px] rounded-[12px] shrink-0 self-start sm:self-center"
          data-node-id="1005:8795"
        >
          <span className="font-bold text-[12px] text-[#02307d] dark:text-[#7cc1f3] whitespace-nowrap leading-normal">
            {severityLabel}
          </span>
        </div>
      </div>

      {/* Clinical Summary Box */}
      {(descriptionText || record.treatment || record.followUp) && (
        <div
          className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[4px] p-[12px] w-full text-[13px] text-[#41474f] dark:text-[#bacfd7] leading-[1.55] flex flex-col gap-0.5"
          data-node-id="1005:8797"
        >
          {descriptionText && (
            <p className="mb-0 leading-[1.55]">
              <span className="font-medium text-[#01091e] dark:text-[#fbfeff]">
                {messages.Description}:{" "}
              </span>
              {descriptionText}
            </p>
          )}
          {additionalFindings && (
            <p className="mb-0 leading-[1.55]">
              <span className="font-medium text-[#01091e] dark:text-[#fbfeff]">
                {messages.Findings}:{" "}
              </span>
              {additionalFindings}
            </p>
          )}
          {record.treatment && (
            <p className="mb-0 leading-[1.55]">
              <span className="font-medium text-[#01091e] dark:text-[#fbfeff]">
                {treatmentLabel}:{" "}
              </span>
              {record.treatment}
            </p>
          )}
          {record.followUp && (
            <p className="mb-0 leading-[1.55]">
              <span className="font-medium text-[#01091e] dark:text-[#fbfeff]">
                {messages["Follow-up"]}:{" "}
              </span>
              {record.followUp}
            </p>
          )}
        </div>
      )}

      {/* Optional Instructions */}
      {record.instructions && (
        <div className="flex flex-col gap-[2px] w-full" data-node-id="1008:10488">
          <span className="text-[11px] font-normal text-[#59616c] dark:text-[#bacfd7] leading-normal">
            {messages.Instructions}
          </span>
          <p className="text-[13px] font-bold text-[#081021] dark:text-[#fbfeff] leading-normal">
            {record.instructions}
          </p>
        </div>
      )}

      {/* Record Actions */}
      <div
        className="flex flex-wrap items-center gap-[12px] w-full"
        data-node-id="1005:8799"
      >
        <button
          type="button"
          onClick={() => onOpenPdf(record)}
          className="bg-[#078bde] hover:bg-[#0070c5] text-white drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center justify-center px-[25.48px] py-[8px] rounded-[4px] text-[12px] font-medium transition-colors cursor-pointer shrink-0"
          data-node-id="1005:8800"
        >
          <Image
            src="/assets/records/dicom-eye.svg"
            alt=""
            width={13}
            height={9}
            unoptimized
            className="w-[12.83px] h-[8.75px] shrink-0"
          />
          <span>{messages["Open PDF"]}</span>
        </button>

        <button
          type="button"
          onClick={() => onDownloadStudy(record)}
          className="border border-[#bfc7d3] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#01091e] dark:text-[#fbfeff] flex gap-[6px] items-center justify-center px-[13px] py-[7px] rounded-[4px] text-[12px] font-medium transition-colors cursor-pointer shrink-0"
          data-node-id="1005:8805"
        >
          <Image
            src="/assets/records/download-scan.svg"
            alt=""
            width={9}
            height={9}
            unoptimized
            className="w-[9.33px] h-[9.33px] shrink-0 dark:invert"
          />
          <span>
            {record.studySizeLabel
              ? `${messages["Download Study"]} (${record.studySizeLabel})`
              : messages["Download Study"]}
          </span>
        </button>

        {record.fileName && (
          <span className="text-[11px] font-medium text-[#41474f] dark:text-[#bacfd7] ms-auto">
            {record.fileName}
          </span>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(record)}
            className="border border-rose-200 dark:border-rose-800/60 bg-white dark:bg-[#3f4042] hover:bg-rose-50 dark:hover:bg-rose-950/60 text-rose-700 dark:text-rose-300 flex gap-[6px] items-center justify-center px-[12px] py-[7px] rounded-[4px] text-[12px] font-medium transition-colors cursor-pointer shrink-0 ms-auto"
          >
            <Trash2 className="size-[13px] shrink-0" />
            <span>{dict.common.actions.delete}</span>
          </button>
        )}
      </div>
    </article>
  );
}

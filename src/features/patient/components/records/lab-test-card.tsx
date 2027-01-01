"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { MedicalRecordItem } from "@/lib/api/patient-types";
import { useLanguage } from "@/lib/i18n/language-context";
import { interpolate } from "@/lib/i18n/formatters";

interface LabTestCardProps {
  readonly record: MedicalRecordItem;
  readonly onOpenPdf: (record: MedicalRecordItem) => void;
  readonly onDownloadStudy: (record: MedicalRecordItem) => void;
  readonly onDelete?: (record: MedicalRecordItem) => void;
}

export function LabTestCard({
  record,
  onOpenPdf,
  onDownloadStudy,
  onDelete,
}: LabTestCardProps) {
  const { dict } = useLanguage();
  const messages = dict.patient.messages;

  const translateBadge = (label: string) => {
    const known: Record<string, string> = {
      Active: messages.Active,
      Final: messages.Final,
      Resolved: messages.Resolved,
      "Within range": messages["Within range"],
    };
    const normalMatch = label.match(/^Normal \((.+) mg\/dL\)$/);
    if (normalMatch) {
      return interpolate(messages["Normal ({value} mg/dL)"], {
        value: normalMatch[1],
      });
    }
    return known[label] || label;
  };

  const doctorName = record.requestedBy || record.doctor;
  const labName = record.laboratory || record.facility;
  const clampedPercent = record.biomarker
    ? Math.max(4, Math.min(96, record.biomarker.percent))
    : 50;

  return (
    <article
      className="bg-white dark:bg-[#3f4042] border border-[#bfc7d3b3] dark:border-[#292b2f] border-solid drop-shadow-[0px_1px_1.5px_#02307d0a,0px_4px_6px_#02307d08] flex flex-col gap-[16px] items-start p-[25px] relative rounded-[8px] shrink-0 w-full text-start"
      data-node-id="1005:7574"
      data-name={`Lab Test Card: ${record.title}`}
    >
      {/* Top Header with HorizontalBorder */}
      <div
        className="border-[#bfc7d34d] dark:border-[#292b2f] border-b border-solid relative shrink-0 w-full pb-[17px]"
        data-node-id="1005:7575"
      >
        <div className="flex flex-col sm:flex-row items-start justify-between gap-3 w-full">
          <div className="flex gap-[12px] items-start flex-1 min-w-0">
            <div
              className="bg-[#b3ebff] dark:bg-cyan-950/60 flex items-center justify-center relative rounded-[8px] shrink-0 size-[40px]"
              data-node-id="1005:7577"
            >
              <div className="h-[20px] relative shrink-0 w-[16px]">
                <Image
                  src="/assets/records/lab-beaker.svg"
                  alt=""
                  width={16}
                  height={20}
                  unoptimized
                  className="w-[16px] h-[20px] object-contain dark:invert dark:brightness-150"
                />
              </div>
            </div>

            <div className="flex flex-col gap-[4px] items-start min-w-0 flex-1">
              <h3
                className="font-bold text-[18px] text-[#01091e] dark:text-[#fbfeff] leading-normal break-words w-full"
                data-node-id="1005:7582"
              >
                {record.title}
              </h3>

              <div className="text-[12px] leading-[16px] text-[#404751] dark:text-[#bacfd7] flex flex-wrap items-center gap-x-1 gap-y-0.5">
                {doctorName && (
                  <>
                    <span>{messages["Requested by:"]}</span>
                    {record.doctorId ? (
                      <Link
                        href={`/patient/doctors/${encodeURIComponent(record.doctorId)}`}
                        className="font-bold text-[#0a1a3a] dark:text-[#7cc1f3] hover:underline"
                      >
                        {doctorName}
                      </Link>
                    ) : (
                      <span className="font-bold text-[#0a1a3a] dark:text-[#fbfeff]">
                        {doctorName}
                      </span>
                    )}
                    <span>•</span>
                  </>
                )}
                <span>{messages["Laboratory:"]}</span>
                <span className="font-bold text-[#0a1a3a] dark:text-[#fbfeff]">
                  {labName}
                </span>
                {record.performedBy && (
                  <>
                    <span>•</span>
                    <span>{record.performedBy}</span>
                  </>
                )}
                <span>•</span>
                <span>
                  {messages["Date:"]} {record.date}
                </span>
              </div>
            </div>
          </div>

          {/* Result Badge */}
          <div
            className="bg-[#8ebfde33] dark:bg-[#078bde]/20 flex flex-col items-start px-[10px] py-[4px] rounded-[12px] shrink-0"
            data-node-id="1005:7586"
          >
            <span className="font-bold text-[12px] text-[#41474f] dark:text-[#7cc1f3] whitespace-nowrap leading-normal">
              {translateBadge(record.statusBadge.label)}
            </span>
          </div>
        </div>
      </div>

      {/* Biomarker Visual Range (when present) */}
      {record.biomarker && (
        <div
          className="flex flex-col gap-[4px] items-start relative shrink-0 w-full"
          data-node-id="1005:7588"
          data-name="Biomarker Visual Range"
        >
          <div className="flex flex-wrap items-start justify-between gap-2 w-full">
            <span className="font-medium text-[12px] text-[#41474f] dark:text-[#bacfd7] leading-normal">
              {record.biomarker.minLabel}
            </span>
            <span className="font-bold text-[12px] text-[#01091e] dark:text-[#fbfeff] leading-normal">
              {record.biomarker.valueLabel}
            </span>
            <span className="font-medium text-[12px] text-[#41474f] dark:text-[#bacfd7] leading-normal">
              {record.biomarker.maxLabel}
            </span>
          </div>

          <div
            className="bg-[#e9edff] dark:bg-[#2b2b2b] h-[10px] overflow-hidden relative rounded-[12px] shrink-0 w-full"
            data-node-id="1005:7596"
          >
            {/* Optimal low/baseline segment */}
            <div className="absolute inset-y-0 start-0 w-[60%] bg-[#2d5ba833] dark:bg-[#078bde]/25" />
            {/* High alert segment */}
            <div className="absolute inset-y-0 end-0 w-[10%] bg-[#ef444433] dark:bg-rose-950/60" />
            {/* Patient value fill & indicator */}
            <div
              className="absolute inset-y-0 start-0 bg-[#078bde] rounded-s-[12px]"
              style={{ width: `${clampedPercent}%` }}
            />
            <div
              className="absolute inset-y-0 w-[6px] bg-white dark:bg-[#fbfeff] shadow-xs -translate-x-1/2 rtl:translate-x-1/2"
              style={{ insetInlineStart: `${clampedPercent}%` }}
            />
          </div>

          <div className="flex flex-wrap items-start justify-between pt-[2px] gap-2 w-full">
            <span className="font-normal text-[11px] text-[#41474f] dark:text-[#bacfd7] leading-normal">
              {record.biomarker.rangeNote || messages["Optimal Clinical Range"]}
            </span>
            <span className="font-medium text-[11px] text-[#727272] dark:text-[#8b8b8b] leading-normal">
              {record.biomarker.statusNote ||
                messages["Within safe physiological threshold"]}
            </span>
          </div>
        </div>
      )}

      {/* Segmented Sub-indicators (for Lipid Panel etc.) */}
      {record.metrics && record.metrics.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-[12px] w-full">
          {record.metrics.map((m) => (
            <div
              key={m.label}
              className="bg-[#f1f3ff] dark:bg-[#2b2b2b] flex flex-col gap-[2px] items-center p-[12px] rounded-[4px] w-full text-center"
            >
              <span className="font-medium text-[10px] text-[#41474f] dark:text-[#bacfd7] uppercase leading-normal">
                {m.label}
              </span>
              <span className="font-bold text-[15px] text-[#01091e] dark:text-[#fbfeff] leading-normal">
                {m.value}
              </span>
              {(m.note || m.isAbnormal !== undefined) && (
                <span className="font-normal text-[10px] text-[#727272] dark:text-[#8b8b8b] leading-normal">
                  {m.note || (m.isAbnormal ? messages.Flagged : messages.Normal)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Findings / Notes Summary Box */}
      {(record.findings || record.description) && (
        <div className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[4px] p-[12px] w-full text-[13px] text-[#41474f] dark:text-[#bacfd7] leading-[1.55]">
          {(record.findings || record.description)!
            .split("\n")
            .map((line, idx) => (
              <p key={idx} className="mb-0 leading-[1.55]">
                {line}
              </p>
            ))}
        </div>
      )}

      {/* Instructions Row (when present) */}
      {record.instructions && (
        <div className="flex flex-col gap-[2px] w-full" data-node-id="1008:10432">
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
        data-node-id="1005:7606"
        data-name="Record actions"
      >
        <button
          type="button"
          onClick={() => onOpenPdf(record)}
          className="bg-[#078bde] hover:bg-[#0070c5] text-white drop-shadow-[0px_1px_1px_#0000000d] flex gap-[6px] items-center justify-center px-[25.48px] py-[8px] rounded-[4px] text-[12px] font-medium transition-colors cursor-pointer shrink-0"
          data-node-id="1005:7607"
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
          data-node-id="1005:7612"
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

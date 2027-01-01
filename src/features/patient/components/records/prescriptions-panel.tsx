"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { MedicalRecordItem } from "@/lib/api/patient-types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatNumber } from "@/lib/i18n/formatters";
import {
  PrescriptionDetailsModal,
  derivePrescriptionMeta,
} from "./prescription-details-modal";

export interface PrescriptionsPanelProps {
  readonly records: MedicalRecordItem[];
  readonly isDemo?: boolean;
  readonly onOpenCreate?: () => void;
  readonly onDeleteRecord?: (record: MedicalRecordItem) => void;
  readonly hideHeader?: boolean;
}

export function PrescriptionsPanel({
  records,
  isDemo = false,
  onOpenCreate,
  onDeleteRecord,
  hideHeader = false,
}: PrescriptionsPanelProps) {
  const { dict, language } = useLanguage();
  const messages = dict.patient.messages;
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecordItem | null>(null);

  return (
    <div
      className="flex flex-col gap-[20px] items-start w-full text-start"
      data-node-id="1006:9889"
      data-name="Prescriptions"
      data-demo={isDemo ? "true" : "false"}
    >
      {/* Header Row */}
      {!hideHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
          <div className="flex flex-col gap-[6px] items-start">
            <div className="flex flex-wrap items-center gap-[12px]">
              <h2 className="text-[22px] font-bold text-[#081021] dark:text-[#fbfeff] leading-normal">
                {messages.Prescriptions}
              </h2>
              <span className="bg-[#e5efff] dark:bg-[#078bde]/20 text-[#0752a4] dark:text-[#7cc1f3] rounded-full px-[12px] py-[3px] text-[11px] font-bold leading-normal whitespace-nowrap">
                {formatNumber(records.length, language)} {messages["saved prescriptions"]}
              </span>
            </div>
            <p className="text-[13px] font-normal text-[#414750] dark:text-[#bacfd7] leading-normal">
              {messages["Prescriptions from your care team and records you've added."]}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCreate}
            className="bg-[#078bde] hover:bg-[#0070c5] text-white text-[13px] font-bold rounded-[8px] px-[16px] py-[8px] inline-flex items-center justify-center gap-[6px] shadow-xs cursor-pointer transition-colors shrink-0 self-start sm:self-auto whitespace-nowrap"
          >
            <span>＋</span>
            <span>{messages["Add Prescription"]}</span>
          </button>
        </div>
      )}

      {/* Prescription Records List */}
      {records.length === 0 ? (
        hideHeader ? null : (
          <div className="bg-white dark:bg-[#3f4042] border border-[#e9effd] dark:border-[#292b2f] rounded-[12px] p-8 text-center text-sm text-[#414750] dark:text-[#bacfd7] w-full">
            {messages["No medical records recorded yet in this category."]}
          </div>
        )
      ) : (
        <div className="flex flex-col gap-[16px] w-full">
          {records.map((record) => {
            const meta = derivePrescriptionMeta(record);
            const isPatientAdded = meta.origin === "patient";

            const addedDateDisplay = meta.addedDate
              ? formatDate(meta.addedDate, language)
              : formatDate(record.date, language);
            const dispensedDateDisplay = meta.dispensedDate
              ? formatDate(meta.dispensedDate, language)
              : "";

            const statusLabel =
              meta.status === "dispensed"
                ? messages.DISPENSED
                : meta.status === "patient_added"
                  ? messages["PATIENT ADDED"]
                  : language === "ar"
                    ? messages.Pending
                    : messages.Pending.toUpperCase();

            const pharmacistDisplay = [
              meta.pharmacistName,
              [meta.pharmacyName, meta.pharmacyLocation].filter(Boolean).join(", "),
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <div
                key={record.id}
                className="bg-white dark:bg-[#3f4042] border border-[#e9effd] dark:border-[#292b2f] rounded-[12px] px-[26px] py-[18px] shadow-[0px_1px_2px_rgba(2,48,125,0.04)] flex flex-col gap-[12px] w-full"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-4 w-full">
                  <div className="flex flex-col gap-[5px] min-w-0 flex-1">
                    <h3 className="text-[17px] font-bold text-[#081021] dark:text-[#fbfeff] leading-normal">
                      {record.title}
                    </h3>
                    <p className="text-[12px] font-normal text-[#414750] dark:text-[#bacfd7] leading-normal flex flex-wrap items-center gap-x-1.5">
                      <span dir="ltr">{meta.rxCode}</span>
                      <span>•</span>
                      <span>
                        {language === "ar" ? "أُضيفت" : "Added"} {addedDateDisplay}
                      </span>
                      {dispensedDateDisplay && (
                        <>
                          <span>•</span>
                          <span>
                            {language === "ar" ? "صُرفت" : "Dispensed"} {dispensedDateDisplay}
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <span className="bg-[#e5efff] dark:bg-[#078bde]/20 text-[#084d99] dark:text-[#7cc1f3] rounded-[30px] px-[12px] py-[5px] text-[10px] font-bold uppercase tracking-wide leading-normal whitespace-nowrap shrink-0">
                    {statusLabel}
                  </span>
                </div>

                {/* Divider */}
                <div className="border-b border-[#e9effd] dark:border-[#292b2f] w-full" />

                {/* Medication Summary Box */}
                <div className="bg-[#f0f4ff] dark:bg-[#2b2b2b] rounded-[6px] px-[12px] py-[10px] flex flex-col gap-[4px] w-full">
                  {meta.medications.map((med, idx) => {
                    const details = [
                      med.quantity,
                      med.dosage,
                      med.frequency,
                      med.duration,
                    ]
                      .filter((v) => v && v !== "—")
                      .join("  ·  ");

                    return (
                      <p
                        key={`${med.name}-${idx}`}
                        className="text-[12px] text-[#234f97] dark:text-[#7cc1f3] leading-[18px]"
                      >
                        <span className="font-semibold">{med.name}</span>
                        {details ? <span>{`  ·  ${details}`}</span> : null}
                      </p>
                    );
                  })}
                </div>

                {/* Card Footer */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-[2px] w-full">
                  {isPatientAdded ? (
                    <div className="flex flex-col gap-[2px] flex-1 min-w-0">
                      <span className="text-[11px] font-normal text-[#59616c] dark:text-[#bacfd7] leading-normal">
                        {messages.Instructions}
                      </span>
                      <p className="text-[13px] font-bold text-[#081021] dark:text-[#fbfeff] leading-normal">
                        {meta.instructions || record.instructions || record.findings || "—"}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-start gap-x-10 gap-y-2 flex-1 min-w-0">
                      {meta.doctorName && (
                        <div className="flex flex-col gap-[2px] min-w-0">
                          <span className="text-[11px] font-normal text-[#59616c] dark:text-[#bacfd7] leading-normal">
                            {messages["Prescribed by"]}
                          </span>
                          {meta.doctorId ? (
                            <Link
                              href={`/patient/doctors/${encodeURIComponent(meta.doctorId)}`}
                              className="text-[13px] font-bold text-[#081021] dark:text-[#fbfeff] hover:text-[#078bde] dark:hover:text-[#7cc1f3] hover:underline transition-colors leading-normal"
                            >
                              {meta.doctorName}
                              {meta.doctorSpecialty ? ` · ${meta.doctorSpecialty}` : ""}
                            </Link>
                          ) : (
                            <p className="text-[13px] font-bold text-[#081021] dark:text-[#fbfeff] leading-normal">
                              {meta.doctorName}
                              {meta.doctorSpecialty ? ` · ${meta.doctorSpecialty}` : ""}
                            </p>
                          )}
                        </div>
                      )}

                      {(meta.pharmacistName || meta.pharmacistId || meta.pharmacyName) && (
                        <div className="flex flex-col gap-[2px] min-w-0">
                          <span className="text-[11px] font-normal text-[#59616c] dark:text-[#bacfd7] leading-normal">
                            {messages["Dispensed by"]}
                          </span>
                          {meta.pharmacistId || meta.pharmacistName ? (
                            <Link
                              href={`/patient/pharmacists/${encodeURIComponent(
                                meta.pharmacistId ||
                                  (meta.pharmacistName!
                                    .toLowerCase()
                                    .replace(/[^a-z0-9]+/g, "-")
                                    .replace(/^-|-$/g, "") ||
                                    meta.pharmacistName!)
                              )}`}
                              className="text-[13px] font-bold text-[#234f97] dark:text-[#7cc1f3] underline [text-underline-position:from-font] hover:text-[#078bde] transition-colors leading-normal"
                            >
                              {pharmacistDisplay}
                            </Link>
                          ) : (
                            <p className="text-[13px] font-bold text-[#081021] dark:text-[#fbfeff] leading-normal">
                              {pharmacistDisplay}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                    {onDeleteRecord && (
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(record)}
                        className="border border-rose-200 dark:border-rose-800/60 bg-white dark:bg-[#3f4042] hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-[8px] px-[12px] py-[9px] text-[13px] font-bold text-rose-700 dark:text-rose-300 shadow-[0px_1px_2px_0px_#0000000d] cursor-pointer transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Trash2 className="size-3.5 shrink-0" />
                        <span>{dict.common.actions.delete}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedRecord(record)}
                      className="border border-[#d0deff] dark:border-[#4b5563] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] rounded-[8px] px-[17px] py-[9px] text-[13px] font-bold text-[#01091e] dark:text-[#fbfeff] shadow-[0px_1px_2px_0px_#0000000d] cursor-pointer transition-colors whitespace-nowrap"
                    >
                      {messages["View Details"]}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PrescriptionDetailsModal
        isOpen={Boolean(selectedRecord)}
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import { useLockBodyScroll } from "@/components/ui/modal-shell";

export interface TransactionDetailsItem {
  id: string;
  kind: "rx" | "otc";
  patientName: string;
  patientId: string;
  patientHref?: string;
  reference: string;
  dispensedDate: string;
  originalDate?: string;
  dispensedBy: string;
  pharmacistHref?: string;
  prescribingDoctor?: string;
  doctorHref?: string;
  pharmacyBranch: string;
  statusKind: "dispensed" | "partial" | "pending" | "cancelled";
  statusLabel: string;
  details: Array<{
    medication: string;
    dosage: string;
    frequency: string;
    duration: string;
    quantity: string;
  }>;
}

interface OtcTransactionDetailsModalProps {
  readonly item: TransactionDetailsItem | null;
  readonly onClose: () => void;
}

/**
 * Shared Transaction Details Modal
 * - Doctor Prescription Details (Figma 1206:21889)
 * - OTC Transaction Details (Figma 1206:21954)
 */
export function OtcTransactionDetailsModal({
  item,
  onClose,
}: OtcTransactionDetailsModalProps) {
  const { language, dir } = useLanguage();
  const isAr = language === "ar";
  useLockBodyScroll(Boolean(item));

  if (!item) return null;

  const statusClasses =
    item.statusKind === "dispensed"
      ? "bg-[#ecfdf5] text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300"
      : item.statusKind === "partial"
      ? "bg-[#fef3c7] text-[#b45309] dark:bg-amber-950/60 dark:text-amber-300"
      : item.statusKind === "cancelled"
      ? "bg-[#ffe4e6] text-[#be123c] dark:bg-rose-950/60 dark:text-rose-300"
      : "bg-[#f1f5f9] text-[#475569] dark:bg-slate-800 dark:text-slate-300";

  return (
    <div
      className="fixed inset-0 z-[130] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        dir={dir}
        role="dialog"
        aria-modal="true"
        data-node-id={item.kind === "rx" ? "1206:21889" : "1206:21954"}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl w-full max-w-[742px] max-h-[calc(100dvh-2rem)] overflow-y-auto shadow-2xl text-start"
      >
        <div className="p-6 border-b border-[#e9effd] dark:border-[#292b2f] flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#01091e] dark:text-[#fbfeff]">
              {item.kind === "rx"
                ? isAr
                  ? "تفاصيل وصفة الطبيب"
                  : "Doctor Prescription Details"
                : isAr
                ? "تفاصيل معاملة OTC"
                : "OTC Transaction Details"}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#e0f2fe] text-[#0369a1] dark:bg-sky-950/60 dark:text-sky-300">
                {item.kind === "rx"
                  ? isAr
                    ? "وصفة طبية"
                    : "Doctor Prescription"
                  : isAr
                  ? "معاملة OTC"
                  : "OTC Transaction"}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusClasses}`}>
                {item.statusLabel}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? "إغلاق" : "Close"}
            className="size-8 rounded-lg border border-[#dde7ff] dark:border-[#3f4042] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                {item.kind === "rx"
                  ? isAr
                    ? "مرجع الوصفة"
                    : "Prescription reference"
                  : isAr
                  ? "مرجع معاملة OTC"
                  : "OTC transaction reference"}
              </p>
              <p dir="ltr" className="font-bold font-mono text-[#01091e] dark:text-[#fbfeff]">
                {item.reference}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                {isAr ? "المريض" : "Patient"}
              </p>
              <p className="font-bold text-[#01091e] dark:text-[#fbfeff]">
                {item.patientHref ? (
                  <Link href={item.patientHref} className="hover:text-[#078bde] hover:underline">
                    {item.patientName}
                  </Link>
                ) : (
                  item.patientName
                )}{" "}
                ·{" "}
                <span dir="ltr" className="font-mono text-xs text-[#64748b]">
                  {item.patientId}
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                {isAr ? "تاريخ الصرف" : "Dispensing date"}
              </p>
              <p className="font-semibold text-[#01091e] dark:text-[#fbfeff]">
                {item.dispensedDate ? formatDate(item.dispensedDate, language) : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                {isAr ? "صُرفت بواسطة" : "Dispensed by"}
              </p>
              <p className="font-semibold text-[#01091e] dark:text-[#fbfeff]">
                {item.pharmacistHref ? (
                  <Link href={item.pharmacistHref} className="text-[#078bde] hover:underline">
                    {item.dispensedBy}
                  </Link>
                ) : (
                  item.dispensedBy
                )}
              </p>
            </div>
            {item.kind === "rx" && (
              <>
                <div>
                  <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                    {isAr ? "الطبيب الواصف" : "Prescribing doctor"}
                  </p>
                  <p className="font-semibold text-[#01091e] dark:text-[#fbfeff]">
                    {item.doctorHref && item.prescribingDoctor ? (
                      <Link href={item.doctorHref} className="text-[#078bde] hover:underline">
                        {item.prescribingDoctor}
                      </Link>
                    ) : (
                      item.prescribingDoctor || "—"
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                    {isAr ? "تاريخ الوصفة الأصلية" : "Original prescription date"}
                  </p>
                  <p className="font-semibold text-[#01091e] dark:text-[#fbfeff]">
                    {item.originalDate ? formatDate(item.originalDate, language) : "—"}
                  </p>
                </div>
              </>
            )}
          </div>

          <div>
            <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
              {isAr ? "الصيدلية والفرع" : "Pharmacy and branch"}
            </p>
            <p className="font-semibold text-[#01091e] dark:text-[#fbfeff]">
              {item.pharmacyBranch}
            </p>
          </div>

          <div>
            <h3 className="font-bold text-sm mb-2 text-[#01091e] dark:text-[#fbfeff]">
              {isAr ? "الأدوية المصروفة" : "Dispensed medications"}
            </h3>
            <div className="border border-[#dde7ff] dark:border-[#292b2f] rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-[#f8fbff] dark:bg-[#1a2234] text-[#64748b]">
                  <tr>
                    <th className="p-2.5 text-start">{isAr ? "الدواء" : "Medication"}</th>
                    <th className="p-2.5 text-start">{isAr ? "الجرعة" : "Dosage"}</th>
                    <th className="p-2.5 text-start">{isAr ? "التكرار" : "Frequency"}</th>
                    <th className="p-2.5 text-start">{isAr ? "المدة" : "Duration"}</th>
                    <th className="p-2.5 text-start">{isAr ? "الكمية" : "Quantity"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9effd] dark:divide-[#292b2f]">
                  {item.details.map((d, i) => (
                    <tr key={i}>
                      <td className="p-2.5 font-semibold text-[#01091e] dark:text-[#fbfeff]">
                        {d.medication}
                      </td>
                      <td className="p-2.5">{d.dosage}</td>
                      <td className="p-2.5">{d.frequency}</td>
                      <td className="p-2.5">{d.duration}</td>
                      <td className="p-2.5">{d.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-[#e9effd] dark:border-[#292b2f] flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
              {isAr
                ? "هذه المعاملة الموثقة للقراءة فقط."
                : "This recorded transaction is read-only."}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 h-9 rounded-lg bg-[#02307d] hover:bg-[#012562] text-white text-xs font-semibold cursor-pointer"
            >
              {isAr ? "إغلاق" : "Close"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, X } from "lucide-react";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { Footer } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import { PharmacyService } from "@/lib/api";
import type { IncomingPrescriptionDTO, OTCDTO } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatPluralCount } from "@/lib/i18n/formatters";

type ActivityFilter = "all" | "rx" | "otc";
type ActivityStatusKind = "dispensed" | "partial" | "pending" | "cancelled";

interface DispensingActivityItem {
  id: string;
  kind: "rx" | "otc";
  patientName: string;
  patientId: string;
  medications: string;
  reference: string;
  dispensedDate: string;
  originalDate?: string;
  dispensedBy: string;
  prescribingDoctor?: string;
  pharmacyBranch: string;
  statusKind: ActivityStatusKind;
  statusLabel: string;
  details: Array<{
    medication: string;
    dosage: string;
    frequency: string;
    duration: string;
    quantity: string;
  }>;
}

const DEMO_ACTIVITIES: DispensingActivityItem[] = [
  {
    id: "RX-261218-041",
    kind: "rx",
    patientName: "Nour Hassan",
    patientId: "PID-6724-EGY",
    medications: "Amoxicillin 500 mg · Paracetamol 500 mg",
    reference: "RX-261218-041",
    dispensedDate: "2026-12-18T14:42:00",
    originalDate: "2026-12-17",
    dispensedBy: "Dr. Mohamed Abdo",
    prescribingDoctor: "Dr. Salma Farouk",
    pharmacyBranch: "Al-Shifa Clinical Pharmacy Network · Downtown Cairo Branch",
    statusKind: "dispensed",
    statusLabel: "Dispensed",
    details: [
      { medication: "Amoxicillin 500 mg", dosage: "1 capsule", frequency: "Every 8 hours", duration: "7 days", quantity: "21 capsules" },
      { medication: "Paracetamol 500 mg", dosage: "1 tablet", frequency: "Up to 3 times daily", duration: "3 days", quantity: "9 tablets" },
    ],
  },
  {
    id: "OTC-261218-019",
    kind: "otc",
    patientName: "Omar El-Sayed",
    patientId: "PID-3051-EGY",
    medications: "Cetirizine 10 mg · Saline nasal spray",
    reference: "OTC-261218-019",
    dispensedDate: "2026-12-18T11:16:00",
    dispensedBy: "Dr. Mohamed Abdo",
    pharmacyBranch: "Al-Shifa Clinical Pharmacy Network · Downtown Cairo Branch",
    statusKind: "dispensed",
    statusLabel: "Dispensed",
    details: [
      { medication: "Cetirizine 10 mg", dosage: "1 tablet", frequency: "Once daily", duration: "5 days", quantity: "5 tablets" },
      { medication: "Saline nasal spray", dosage: "1 spray per nostril", frequency: "As needed", duration: "—", quantity: "1 bottle" },
    ],
  },
  {
    id: "RX-261217-087",
    kind: "rx",
    patientName: "Mariam Fathy",
    patientId: "PID-9186-EGY",
    medications: "Metformin 500 mg · Vitamin D3 1,000 IU",
    reference: "RX-261217-087",
    dispensedDate: "2026-12-17T16:08:00",
    originalDate: "2026-12-16",
    dispensedBy: "Dr. Mohamed Abdo",
    prescribingDoctor: "Dr. Sherif Mansour",
    pharmacyBranch: "Al-Shifa Clinical Pharmacy Network · Downtown Cairo Branch",
    statusKind: "dispensed",
    statusLabel: "Dispensed",
    details: [
      { medication: "Metformin 500 mg", dosage: "1 tablet", frequency: "Twice daily", duration: "30 days", quantity: "60 tablets" },
    ],
  },
];

export default function PharmacistActivitiesPage() {
  const { isDemo, userName } = useAuth();
  const { dir, language, isRtl } = useLanguage();
  const isAr = language === "ar";

  const [filter, setFilter] = useState<ActivityFilter>("all");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [items, setItems] = useState<DispensingActivityItem[]>(() => (isDemo ? DEMO_ACTIVITIES : []));
  const [loadedKey, setLoadedKey] = useState<string>(() => (isDemo ? "demo" : ""));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<DispensingActivityItem | null>(null);
  const fetchKey = isDemo ? "demo" : `live:${isAr}`;
  const isLoading = !isDemo && loadedKey !== fetchKey;
  const effectiveItems = isDemo ? DEMO_ACTIVITIES : items;

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    Promise.allSettled([
      PharmacyService.getIncomingPrescriptions({ pageNumber: 1, pageSize: 50 }),
      PharmacyService.getIncomingPrescriptions({ statusId: 2, pageNumber: 1, pageSize: 50 }),
      PharmacyService.getIncomingPrescriptions({ statusId: 3, pageNumber: 1, pageSize: 50 }),
      PharmacyService.getOtcHistory({ pageNumber: 1, pageSize: 50 }),
    ])
      .then(([rxOpenRes, rxDispensedRes, rxCancelledRes, otcRes]) => {
        if (!active) return;
        const anyRxOk =
          rxOpenRes.status === "fulfilled" ||
          rxDispensedRes.status === "fulfilled" ||
          rxCancelledRes.status === "fulfilled";
        if (!anyRxOk && otcRes.status === "rejected") {
          setErrorMsg(
            isAr
              ? "تعذر تحميل سجل الصرف من الخادم."
              : "Unable to load dispensing activities from backend."
          );
          return;
        }
        setErrorMsg(null);
        const merged: DispensingActivityItem[] = [];
        const seenRxIds = new Set<string>();
        const rxGroups = [rxOpenRes, rxDispensedRes, rxCancelledRes];
        rxGroups.forEach((group) => {
          if (group.status !== "fulfilled") return;
          (group.value.result || []).forEach((rx: IncomingPrescriptionDTO, idx: number) => {
            const dedupeKey = rx.id !== undefined && rx.id !== null ? String(rx.id) : `idx-${merged.length}-${idx}`;
            if (seenRxIds.has(dedupeKey)) return;
            seenRxIds.add(dedupeKey);
            const statusKind: ActivityStatusKind =
              rx.statusId === 2
                ? "dispensed"
                : rx.statusId === 4
                ? "partial"
                : rx.statusId === 3
                ? "cancelled"
                : "pending";
            const statusLabel =
              statusKind === "dispensed"
                ? isAr ? "تم الصرف" : "Dispensed"
                : statusKind === "partial"
                ? isAr ? "تم الصرف جزئياً" : "Partially Dispensed"
                : statusKind === "cancelled"
                ? isAr ? "ملغاة" : "Cancelled"
                : isAr ? "قيد الانتظار" : "Pending";
            merged.push({
              id: `rx-${dedupeKey}`,
              kind: "rx",
              patientName: rx.patientNameEn || rx.patientNameAr || rx.patientId || (isAr ? "مريض" : "Patient"),
              patientId: rx.patientId || "—",
              medications: rx.name || (isAr ? "وصفة طبية" : "Prescription"),
              reference: `RX-${rx.id ?? idx + 1}`,
              dispensedDate: rx.dispensedDate || rx.date || "",
              originalDate: rx.date || undefined,
              dispensedBy: userName || (isAr ? "صيدلي PulseID" : "PulseID Pharmacist"),
              prescribingDoctor: rx.doctorNameEn || rx.doctorNameAr || (rx.doctorId ? `Doctor ${rx.doctorId.slice(0, 8)}` : undefined),
              pharmacyBranch: rx.pharmacyName || (isAr ? "صيدلية PulseID" : "PulseID Pharmacy"),
              statusKind,
              statusLabel,
              details: [
                {
                  medication: rx.name || "—",
                  dosage: rx.description || "—",
                  frequency: "—",
                  duration: "—",
                  quantity: rx.dispensingNotes || rx.note || rx.receiptNumber || "—",
                },
              ],
            });
          });
        });
        if (otcRes.status === "fulfilled") {
          (otcRes.value.result || []).forEach((otc: OTCDTO, idx: number) => {
            const statusKind: ActivityStatusKind =
              otc.statusId === 3
                ? "cancelled"
                : otc.statusId === 1
                ? "pending"
                : otc.statusId === 4
                ? "partial"
                : "dispensed";
            const statusLabel =
              statusKind === "dispensed"
                ? isAr ? "تم الصرف" : "Dispensed"
                : statusKind === "partial"
                ? isAr ? "تم الصرف جزئياً" : "Partially Dispensed"
                : statusKind === "cancelled"
                ? isAr ? "ملغاة" : "Cancelled"
                : isAr ? "قيد الانتظار" : "Pending";
            merged.push({
              id: `otc-${otc.id ?? idx}`,
              kind: "otc",
              patientName: otc.patientId || (isAr ? "مريض عابر" : "Walk-in"),
              patientId: otc.patientId || "—",
              medications: otc.name || "OTC",
              reference: `OTC-${otc.id ?? idx + 1}`,
              dispensedDate: otc.date || "",
              dispensedBy: otc.pharmacyDoctorName || userName || (isAr ? "صيدلي PulseID" : "PulseID Pharmacist"),
              pharmacyBranch: otc.pharmacyName || (isAr ? "صيدلية PulseID" : "PulseID Pharmacy"),
              statusKind,
              statusLabel,
              details: [
                {
                  medication: otc.name || "—",
                  dosage: otc.results || "—",
                  frequency: otc.description || "—",
                  duration: "—",
                  quantity: "—",
                },
              ],
            });
          });
        }
        merged.sort((a, b) => (b.dispensedDate || "").localeCompare(a.dispensedDate || ""));
        setItems(merged);
      })
      .finally(() => {
        if (active) setLoadedKey(fetchKey);
      });
    return () => {
      active = false;
    };
  }, [isDemo, isAr, userName, fetchKey]);

  const filtered = useMemo(() => {
    const q = appliedSearch.trim().toLowerCase();
    return effectiveItems.filter((item) => {
      if (filter === "rx" && item.kind !== "rx") return false;
      if (filter === "otc" && item.kind !== "otc") return false;
      if (!q) return true;
      return (
        item.patientName.toLowerCase().includes(q) ||
        item.patientId.toLowerCase().includes(q) ||
        item.reference.toLowerCase().includes(q) ||
        item.medications.toLowerCase().includes(q)
      );
    });
  }, [effectiveItems, filter, appliedSearch]);

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-[#41474F] dark:text-[#bacfd7] flex flex-col font-sans"
      data-node-id="1206:21606"
    >
      <PharmacistNavbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-8 flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Link
            href="/pharmacist/profile"
            className="inline-flex items-center gap-1.5 w-fit px-3 py-1.5 rounded-lg border border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#232b3b] text-xs font-semibold text-[#02307d] dark:text-[#7cc1f3] hover:bg-slate-50"
          >
            <ArrowLeft className={`size-3.5 ${isRtl ? "rotate-180" : ""}`} />
            <span>{isAr ? "العودة إلى معلومات الصيدلي" : "Back to Pharmacist Information"}</span>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-[#01091e] dark:text-[#fbfeff] tracking-tight">
              {isAr ? "أنشطة الصرف الخاصة بي" : "My Dispensing Activities"}
            </h1>
            <p className="text-sm text-[#41474f] dark:text-[#bacfd7] mt-1">
              {isAr
                ? "عرض جميع الوصفات الطبية ومعاملات الأدوية بدون وصفة التي قمت بصرفها."
                : "View all prescriptions and OTC transactions you have dispensed."}
            </p>
          </div>
        </div>

        {errorMsg && (
          <div role="alert" className="rounded-xl px-4 py-3 text-xs sm:text-sm font-medium bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        <div className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-5 sm:p-6 shadow-xs flex flex-col gap-5">
          {/* Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#dde7ff] dark:border-[#292b2f] bg-[#f8fbff] dark:bg-[#1a2234] w-fit flex-wrap">
              {(
                [
                  ["all", isAr ? "كل الأنشطة" : "All Activities"],
                  ["rx", isAr ? "وصفات الطبيب" : "Doctor Prescriptions"],
                  ["otc", isAr ? "معاملات OTC" : "OTC Transactions"],
                ] as Array<[ActivityFilter, string]>
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    filter === key
                      ? "bg-[#078bde] text-white"
                      : "text-[#02307d] dark:text-[#bacfd7] hover:bg-white/70 dark:hover:bg-[#2b3446]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedSearch(searchInput);
              }}
              className="flex items-center gap-2 w-full lg:w-auto"
            >
              <div className="relative flex-1 lg:w-72">
                <Search className="size-4 text-[#078bde] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={
                    isAr
                      ? "ابحث باسم المريض أو رقم المرجع"
                      : "Search patient name or transaction reference"
                  }
                  className="w-full h-10 ps-9 pe-3 rounded-lg border border-[#dde7ff] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-xs text-[#01091e] dark:text-[#fbfeff]"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setAppliedSearch("");
                }}
                className="px-3 h-10 rounded-lg border border-[#dde7ff] dark:border-[#292b2f] text-xs font-semibold text-[#02307d] dark:text-[#bacfd7] cursor-pointer"
              >
                {isAr ? "مسح" : "Clear"}
              </button>
              <button
                type="submit"
                className="px-4 h-10 rounded-lg bg-[#02307d] hover:bg-[#012562] text-white text-xs font-semibold cursor-pointer"
              >
                {isAr ? "بحث" : "Search"}
              </button>
            </form>
          </div>

          <div className="flex items-center justify-between text-xs text-[#64748b] dark:text-[#94a3b8]">
            <span>
              {(() => {
                const completedCount = filtered.filter((i) => i.statusKind === "dispensed").length;
                if (filtered.length === completedCount) {
                  return formatPluralCount(filtered.length, language, {
                    enOne: "completed transaction",
                    enOther: "completed transactions",
                    arZero: "لا توجد معاملات مكتملة",
                    arOne: "معاملة واحدة مكتملة",
                    arTwo: "معاملتان مكتملتان",
                    arFew: "معاملات مكتملة",
                    arOther: "معاملة مكتملة",
                  });
                }
                const totalLabel = formatPluralCount(filtered.length, language, {
                  enOne: "transaction",
                  enOther: "transactions",
                  arZero: "لا توجد معاملات",
                  arOne: "معاملة واحدة",
                  arTwo: "معاملتان",
                  arFew: "معاملات",
                  arOther: "معاملة",
                });
                return isAr
                  ? `${totalLabel} (${completedCount} مكتملة)`
                  : `${totalLabel} (${completedCount} completed)`;
              })()}
            </span>
            <span>{isAr ? "الأحدث أولاً" : "Newest first"}</span>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="py-10 text-center text-sm text-[#64748b]">
              {isAr ? "جارٍ تحميل سجل الصرف..." : "Loading dispensing activities..."}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="font-semibold text-sm text-[#01091e] dark:text-[#fbfeff]">
                {isAr ? "لا توجد أنشطة صرف مطابقة" : "No dispensing activities found"}
              </p>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                {isAr
                  ? "جرّب تغيير الفلتر أو إزالة نص البحث."
                  : "Try switching filter tabs or clearing your search query."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-[#e9effd] dark:border-[#292b2f] text-xs font-semibold text-[#64748b] dark:text-[#94a3b8]">
                    <th className="py-2.5 text-start pe-3">{isAr ? "المريض" : "Patient"}</th>
                    <th className="py-2.5 text-start pe-3">{isAr ? "الدواء" : "Medication(s)"}</th>
                    <th className="py-2.5 text-start pe-3">{isAr ? "المرجع" : "Reference"}</th>
                    <th className="py-2.5 text-start pe-3">{isAr ? "تاريخ الصرف" : "Dispensed on"}</th>
                    <th className="py-2.5 text-start pe-3">{isAr ? "النوع والحالة" : "Type & status"}</th>
                    <th className="py-2.5 text-end">{isAr ? "إجراء" : ""}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9effd] dark:divide-[#292b2f] text-xs">
                  {filtered.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3.5 pe-3">
                        <p className="font-bold text-[#01091e] dark:text-[#fbfeff]">{item.patientName}</p>
                        <p dir="ltr" className="text-[11px] font-mono text-[#64748b]">{item.patientId}</p>
                      </td>
                      <td className="py-3.5 pe-3 font-medium text-[#01091e] dark:text-[#fbfeff]">
                        {item.medications}
                      </td>
                      <td className="py-3.5 pe-3 font-mono font-semibold text-[#02307d] dark:text-[#7cc1f3]" dir="ltr">
                        {item.reference}
                      </td>
                      <td className="py-3.5 pe-3">
                        {item.dispensedDate ? formatDate(item.dispensedDate, language) : "—"}
                      </td>
                      <td className="py-3.5 pe-3">
                        <div className="flex flex-col items-start gap-1">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#e0f2fe] text-[#0369a1] dark:bg-sky-950/60 dark:text-sky-300">
                            {item.kind === "rx"
                              ? (isAr ? "وصفة طبية" : "Doctor Prescription")
                              : "OTC"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              item.statusKind === "dispensed"
                                ? "bg-[#ecfdf5] text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-300"
                                : item.statusKind === "partial"
                                ? "bg-[#fef3c7] text-[#b45309] dark:bg-amber-950/60 dark:text-amber-300"
                                : item.statusKind === "cancelled"
                                ? "bg-[#ffe4e6] text-[#be123c] dark:bg-rose-950/60 dark:text-rose-300"
                                : "bg-[#f1f5f9] text-[#475569] dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {item.statusLabel}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 text-end">
                        <button
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="px-3 h-8 rounded-lg border border-[#dde7ff] dark:border-[#3f4042] text-xs font-semibold text-[#02307d] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#2b3446] cursor-pointer"
                        >
                          {isAr ? "عرض التفاصيل" : "View Details"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Doctor Prescription Details (1206:21889) / OTC Transaction Details (1206:21954) */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            data-node-id={selectedItem.kind === "rx" ? "1206:21889" : "1206:21954"}
            className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl w-full max-w-[742px] shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-[#e9effd] dark:border-[#292b2f] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#01091e] dark:text-[#fbfeff]">
                  {selectedItem.kind === "rx"
                    ? (isAr ? "تفاصيل وصفة الطبيب" : "Doctor Prescription Details")
                    : (isAr ? "تفاصيل معاملة OTC" : "OTC Transaction Details")}
                </h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#e0f2fe] text-[#0369a1]">
                    {selectedItem.kind === "rx"
                      ? (isAr ? "وصفة طبية" : "Doctor Prescription")
                      : (isAr ? "معاملة OTC" : "OTC Transaction")}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#ecfdf5] text-[#047857]">
                    {selectedItem.statusLabel}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="size-8 rounded-lg border border-[#dde7ff] dark:border-[#3f4042] flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#64748b]">
                    {selectedItem.kind === "rx"
                      ? (isAr ? "مرجع الوصفة" : "Prescription reference")
                      : (isAr ? "مرجع معاملة OTC" : "OTC transaction reference")}
                  </p>
                  <p dir="ltr" className="font-bold font-mono">{selectedItem.reference}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748b]">{isAr ? "المريض" : "Patient"}</p>
                  <p className="font-bold">{selectedItem.patientName} · <span dir="ltr" className="font-mono text-xs">{selectedItem.patientId}</span></p>
                </div>
                <div>
                  <p className="text-xs text-[#64748b]">{isAr ? "تاريخ الصرف" : "Dispensing date"}</p>
                  <p className="font-semibold">{selectedItem.dispensedDate ? formatDate(selectedItem.dispensedDate, language) : "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748b]">{isAr ? "صُرفت بواسطة" : "Dispensed by"}</p>
                  <p className="font-semibold">{selectedItem.dispensedBy}</p>
                </div>
                {selectedItem.kind === "rx" && (
                  <>
                    <div>
                      <p className="text-xs text-[#64748b]">{isAr ? "الطبيب الواصف" : "Prescribing doctor"}</p>
                      <p className="font-semibold">{selectedItem.prescribingDoctor || "—"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#64748b]">{isAr ? "تاريخ الوصفة الأصلية" : "Original prescription date"}</p>
                      <p className="font-semibold">{selectedItem.originalDate ? formatDate(selectedItem.originalDate, language) : "—"}</p>
                    </div>
                  </>
                )}
              </div>

              <div>
                <p className="text-xs text-[#64748b]">{isAr ? "الصيدلية والفرع" : "Pharmacy and branch"}</p>
                <p className="font-semibold">{selectedItem.pharmacyBranch}</p>
              </div>

              <div>
                <h3 className="font-bold text-sm mb-2">{isAr ? "الأدوية المصروفة" : "Dispensed medications"}</h3>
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
                      {selectedItem.details.map((d, i) => (
                        <tr key={i}>
                          <td className="p-2.5 font-semibold">{d.medication}</td>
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

              <div className="pt-3 border-t border-[#e9effd] dark:border-[#292b2f] flex items-center justify-between">
                <p className="text-xs text-[#64748b]">
                  {isAr ? "هذه المعاملة المكتملة للقراءة فقط." : "This completed transaction is read-only."}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-5 h-9 rounded-lg bg-[#02307d] text-white text-xs font-semibold cursor-pointer"
                >
                  {isAr ? "إغلاق" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { AiMedicalAssistantDrawer } from "@/features/pharmacist/ai-medical-assistant-drawer";
import { Footer } from "@/components/common";
import {
  PharmacyService,
  formatClinicianDisplayName,
  formatPatientDisplayName,
  resolveClinicianMap,
  resolvePatientMap,
} from "@/lib/api";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, formatPluralCount, getInitials } from "@/lib/i18n/formatters";

interface MedicationDetail {
  name: string;
  dose: string;
  frequency: string;
  duration: string;
  quantity: string;
  instructions: string;
  dispensedStatus: string;
}

interface IncomingPrescription {
  id: string;
  rxNumber: string;
  patientName: string;
  patientId: string;
  patientAvatar: string;
  doctorName: string;
  doctorSpecialty?: string;
  status: "pending" | "partial" | "completed" | "expired";
  statusBadge: string;
  statusColor: string;
  statusSubtext: string;
  issueDate: string;
  expirationDate: string;
  medCount: string;
  previewText: string;
  subPreviewText?: string;
  canDispense: boolean;
  medications: MedicationDetail[];
}

export default function PharmacistIncomingPrescriptionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientFilterParam = searchParams.get("patient") || "";
  const { dict, dir, language } = useLanguage();
  const t = dict.pharmacist.prescriptions;
  const common = dict.common;
  const { isDemo, userId } = useAuth();
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeStatusTab, setActiveStatusTab] = useState<
    "all" | "pending" | "partial" | "completed" | "expired"
  >("all");
  const [selectedDateFilter, setSelectedDateFilter] = useState("all");
  const [filterReferenceMs, setFilterReferenceMs] = useState<number>(() => Date.now());
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [expandedRxId, setExpandedRxId] = useState<string | null>(() => (isDemo ? "RX-2026-9042" : null));
  const [liveError, setLiveError] = useState<string | null>(null);

  const prescriptions: IncomingPrescription[] = [
    {
      id: "RX-2026-9042",
      rxNumber: "RX-2026-9042",
      patientName: "Ahmed Hassan",
      patientId: "PT-10482",
      patientAvatar: "/assets/pharmacist/e36177f193c85b45ffc5c98695a3a33c15facbf4.png",
      doctorName: "Dr. Farida Amin",
      doctorSpecialty: t.prescribedDoctor,
      status: "pending",
      statusBadge: "●  Pending",
      statusColor: "text-[#07377f] dark:text-[#7cc1f3]",
      statusSubtext: "Waiting for dispensing",
      issueDate: "Nov 12, 2026",
      expirationDate: "Dec 12, 2026",
      medCount: "2 medications",
      previewText: "Amoxicillin 500 mg, Potassium chloride 10 mEq",
      canDispense: true,
      medications: [
        {
          name: "Amoxicillin 500 mg",
          dose: "1 capsule",
          frequency: "Three times daily",
          duration: "7 days",
          quantity: "21 capsules",
          instructions: "Doctor’s instructions: Take after food. Complete the prescribed course.",
          dispensedStatus: "0 of 21 capsules dispensed",
        },
        {
          name: "Potassium chloride 10 mEq",
          dose: "1 tablet",
          frequency: "Once daily",
          duration: "14 days",
          quantity: "14 tablets",
          instructions: "Doctor’s instructions: Take with food and a full glass of water. Do not crush.",
          dispensedStatus: "0 of 14 tablets dispensed",
        },
      ],
    },
    {
      id: "RX-2026-9051",
      rxNumber: "RX-2026-9051",
      patientName: "Salma Adel",
      patientId: "PT-10635",
      patientAvatar: "/assets/pharmacist/aa824485f5de52e1131d4a4b59799f31d35747b1.png",
      doctorName: "Dr. Nadia Saleh",
      doctorSpecialty: "Endocrinology",
      status: "partial",
      statusBadge: "●  Partially Dispensed",
      statusColor: "text-[#045385] dark:text-[#7cc1f3]",
      statusSubtext: "1 of 2 medications dispensed",
      issueDate: "Nov 10, 2026",
      expirationDate: "Dec 10, 2026",
      medCount: "2 medications",
      previewText: "Metformin 500 mg, Atorvastatin 20 mg",
      subPreviewText: "30 Metformin tablets remaining to dispense",
      canDispense: true,
      medications: [
        {
          name: "Metformin 500 mg",
          dose: "1 tablet",
          frequency: "Twice daily with meals",
          duration: "30 days",
          quantity: "60 tablets",
          instructions: "Doctor’s instructions: Take with meals to reduce GI effects.",
          dispensedStatus: "30 of 60 tablets dispensed",
        },
        {
          name: "Atorvastatin 20 mg",
          dose: "1 tablet",
          frequency: "Once daily at bedtime",
          duration: "30 days",
          quantity: "30 tablets",
          instructions: "Doctor’s instructions: Take at night.",
          dispensedStatus: "30 of 30 tablets dispensed",
        },
      ],
    },
    {
      id: "RX-2026-8827",
      rxNumber: "RX-2026-8827",
      patientName: "Tarek Ibrahim",
      patientId: "PT-10891",
      patientAvatar: "/assets/pharmacist/62ac8540e98b2a02d94d67498b0383b9a21ec7dc.png",
      doctorName: "Dr. Omar Nabil",
      doctorSpecialty: "Cardiology",
      status: "completed",
      statusBadge: "●  Completed",
      statusColor: "text-[#056e4f] dark:text-emerald-300",
      statusSubtext: "All prescribed medications dispensed",
      issueDate: "Oct 30, 2026",
      expirationDate: "Nov 29, 2026",
      medCount: "1 medication",
      previewText: "Amlodipine 5 mg",
      canDispense: false,
      medications: [
        {
          name: "Amlodipine 5 mg",
          dose: "1 tablet",
          frequency: "Once daily",
          duration: "30 days",
          quantity: "30 tablets",
          instructions: "Doctor’s instructions: Monitor morning blood pressure.",
          dispensedStatus: "30 of 30 tablets dispensed",
        },
      ],
    },
    {
      id: "RX-2026-8316",
      rxNumber: "RX-2026-8316",
      patientName: "Mohamed Kareem",
      patientId: "PT-10374",
      patientAvatar: "/assets/pharmacist/1af2086220affecd5f498aeca93f64918a91bf86.png",
      doctorName: "Dr. Leila Mansour",
      doctorSpecialty: "Gastroenterology",
      status: "expired",
      statusBadge: "●  Expired",
      statusColor: "text-[#b81f29] dark:text-rose-300",
      statusSubtext: "Prescription is no longer valid",
      issueDate: "Oct 1, 2026",
      expirationDate: "Oct 31, 2026",
      medCount: "1 medication",
      previewText: "Omeprazole 20 mg",
      canDispense: false,
      medications: [
        {
          name: "Omeprazole 20 mg",
          dose: "1 capsule",
          frequency: "Once daily before breakfast",
          duration: "30 days",
          quantity: "30 capsules",
          instructions: "Doctor’s instructions: Take 30 minutes before first meal.",
          dispensedStatus: "0 of 30 capsules dispensed (Expired)",
        },
      ],
    },
  ];

  const handleApplySampleQuery = (q: string) => {
    setSearchQuery(q);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setActiveStatusTab("all");
    setSelectedDateFilter("all");
    setShowDateDropdown(false);
  };

  const [livePrescriptions, setLivePrescriptions] = useState<IncomingPrescription[]>([]);

  const resetKey = `${isDemo}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLiveError(null);
    setLivePrescriptions([]);
    setExpandedRxId(isDemo ? "RX-2026-9042" : null);
  }

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    async function fetchLiveRx() {
      try {
        const res = await PharmacyService.getIncomingPrescriptions({
          patientId: patientFilterParam || undefined,
          pageNumber: 1,
          pageSize: 50,
        });
        if (!active) return;
        const rows = res.result || [];
        if (rows.length > 0) {
          const [clinicianMap, patientMap] = await Promise.all([
            resolveClinicianMap(
              rows
                .filter((item) => !item.doctorNameEn?.trim() && !item.doctorNameAr?.trim())
                .map((item) => item.doctorId)
            ),
            resolvePatientMap(
              rows
                .filter((item) => !item.patientNameEn?.trim() && !item.patientNameAr?.trim())
                .map((item) => item.patientId),
              { preferPharmacySummary: true }
            ),
          ]);
          if (!active) return;
          const mapped: IncomingPrescription[] = rows.map((item, idx) => {
            const st: IncomingPrescription["status"] =
              item.statusId === 2
                ? "completed"
                : item.statusId === 4
                ? "partial"
                : item.statusId === 3
                ? "expired"
                : "pending";
            const statusColor =
              st === "completed"
                ? "text-[#056e4f] dark:text-emerald-300"
                : st === "partial"
                ? "text-[#045385] dark:text-[#7cc1f3]"
                : st === "expired"
                ? "text-[#b81f29] dark:text-rose-300"
                : "text-[#07377f] dark:text-[#7cc1f3]";
            const resolvedPatient = item.patientId?.trim()
              ? patientMap[item.patientId.trim().toLowerCase()]
              : undefined;
            const resolvedDoctor = item.doctorId?.trim()
              ? clinicianMap[item.doctorId.trim().toLowerCase()]
              : undefined;
            const pName = formatPatientDisplayName(resolvedPatient, language, {
              inlineNameEn: item.patientNameEn,
              inlineNameAr: item.patientNameAr,
              fallbackLabel: language === "ar" ? "مريض مسجل" : "Assigned Patient",
            });
            const dName =
              formatClinicianDisplayName(resolvedDoctor, language, {
                inlineNameEn: item.doctorNameEn,
                inlineNameAr: item.doctorNameAr,
                roleHint: "doctor",
                fallbackLabel: t.prescribedDoctor,
              }) || t.prescribedDoctor;
            return {
              id: String(item.id || idx + 1),
              rxNumber: item.receiptNumber || `RX-${item.id || idx + 1}`,
              patientName: pName,
              patientId: item.patientId || "—",
              patientAvatar: "",
              doctorName: dName,
              doctorSpecialty: resolvedDoctor?.specialization || t.prescribedDoctor,
              status: st,
              statusBadge: `●  ${st}`,
              statusColor,
              statusSubtext:
                st === "completed"
                  ? "All prescribed medications dispensed"
                  : st === "partial"
                  ? "Partially dispensed"
                  : st === "expired"
                  ? "Cancelled / expired"
                  : "Waiting for dispensing",
              issueDate: item.date ? String(item.date) : "Recent",
              expirationDate: item.dispensedDate ? String(item.dispensedDate) : "—",
              medCount: "1 medication",
              previewText: item.name || "Prescription item",
              canDispense: st === "pending" || st === "partial",
              medications: [
                {
                  name: item.name || "Medicine",
                  dose: item.description || "As directed",
                  frequency: "As prescribed",
                  duration: "Standard course",
                  quantity: "1 unit",
                  instructions: item.note || item.dispensingNotes || "Take as directed",
                  dispensedStatus: st === "completed" ? "Dispensed" : "Pending",
                },
              ],
            };
          });
          setLivePrescriptions(mapped);
          setLiveError(null);
        } else {
          setLivePrescriptions([]);
          setLiveError(null);
        }
      } catch (err) {
        if (active) {
          setLivePrescriptions([]);
          setLiveError(
            err instanceof Error ? err.message : "Failed to load incoming prescriptions from backend."
          );
        }
      }
    }
    void fetchLiveRx();
    return () => {
      active = false;
    };
  }, [isDemo, userId, patientFilterParam, language, t.prescribedDoctor]);

  const activePool = isDemo
    ? livePrescriptions.length > 0
      ? [...livePrescriptions, ...prescriptions]
      : prescriptions
    : livePrescriptions;
  const filteredPrescriptions = activePool.filter((rx) => {
    // Status filter
    if (activeStatusTab !== "all" && rx.status !== activeStatusTab) {
      return false;
    }
    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesPatient = rx.patientName.toLowerCase().includes(q);
      const matchesPatientId = rx.patientId.toLowerCase().includes(q);
      const matchesRx = rx.rxNumber.toLowerCase().includes(q);
      const matchesDoc = rx.doctorName.toLowerCase().includes(q);
      if (!matchesPatient && !matchesPatientId && !matchesRx && !matchesDoc) {
        return false;
      }
    }
    // Date filter
    if (selectedDateFilter === "7days" || selectedDateFilter === "30days") {
      const issueDate = new Date(rx.issueDate);
      const cutoff =
        selectedDateFilter === "7days"
          ? filterReferenceMs - 7 * 86400000
          : filterReferenceMs - 30 * 86400000;
      if (Number.isNaN(issueDate.getTime()) || issueDate.getTime() < cutoff) {
        return false;
      }
    }
    if (selectedDateFilter === "beforeOct14") {
      const issueDate = new Date(rx.issueDate);
      if (Number.isNaN(issueDate.getTime()) || issueDate >= new Date("2026-10-14T00:00:00")) {
        return false;
      }
    }
    return true;
  });

  const displayDate = (value: string) =>
    value === "Recent" || value === "30 days" ? value : formatDate(value, language);
  const statusLabel = (status: IncomingPrescription["status"]) =>
    status === "pending"
      ? common.status.pending
      : status === "partial"
        ? common.status.partiallyDispensed
        : status === "completed"
          ? common.status.completed
          : common.status.expired;
  const statusSubtext = (rx: IncomingPrescription) => {
    if (rx.status === "pending") return t.waitingForDispensing;
    if (rx.status === "partial") {
      const counts = rx.statusSubtext.match(/(\d+) of (\d+) medications dispensed/);
      return counts
        ? t.partialProgress.replace("{dispensed}", counts[1]).replace("{total}", counts[2])
        : t.partialProgress.replace("{dispensed}", "1").replace("{total}", "2");
    }
    if (rx.status === "completed") return t.allMedicinesDispensed;
    return t.prescriptionInvalid;
  };
  const medicationCount = (value: string) => {
    const count = Number.parseInt(value, 10);
    const safeCount = Number.isNaN(count) ? 0 : count;
    return formatPluralCount(safeCount, language, {
      enOne: "medication",
      enOther: "medications",
      arZero: "لا توجد أدوية",
      arOne: "دواء واحد",
      arTwo: "دواءان",
      arFew: "أدوية",
      arOther: "دواء",
    });
  };
  const beforeDateLabel = t.beforeDate.replace("{date}", formatDate("2026-10-14", language));

  return (
    <div
      dir={dir}
      className="min-h-screen bg-white dark:bg-[#01091e] text-[#41474f] dark:text-[#bacfd7] flex flex-col font-sans selection:bg-[#078bde]/30 selection:text-[#078bde]"
      data-node-id="609:10815"
      data-name="Incoming Prescriptions"
    >
      <PharmacistNavbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-6">
        <div
          className="flex flex-col gap-[20px] items-start w-full max-w-[1216px] mx-auto pb-[40px]"
          data-node-id="609:10858"
          data-name="Incoming prescriptions body"
        >
          {/* Page header (Figma 609:10859) */}
          <div
            className="flex flex-col gap-[16px] items-start w-full"
            data-node-id="609:10859"
            data-name="Page header"
          >
            <p
              className="font-semibold text-sm leading-[20px] text-[#07377f] dark:text-[#7cc1f3] w-full"
              data-node-id="609:10860"
            >
              <Link href="/pharmacist" className="hover:text-[#078bde] transition-colors">
                {common.nav.home}
              </Link>{" "}
              &nbsp;/&nbsp; {common.nav.pharmacistNav.prescriptions} &nbsp;/&nbsp;{" "}
              <span className="text-[#07377f] dark:text-[#7cc1f3]">{t.breadcrumb}</span>
            </p>

            <div
              className="flex gap-[16px] items-center w-full justify-between"
              data-node-id="609:10861"
              data-name="Page title and prescription count"
            >
              <h1
                className="font-semibold text-[28px] leading-[36px] text-[#07377f] dark:text-[#7cc1f3]"
                data-node-id="609:10862"
              >
                {t.title}
              </h1>
              <div
                className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] flex items-center px-[12px] py-[6px] rounded-[8px] shrink-0 shadow-2xs"
                data-node-id="609:10863"
                data-name="Total prescription count"
              >
                <span
                  className="font-semibold text-xs leading-[20px] text-[#07377f] dark:text-[#7cc1f3]"
                  data-node-id="609:10864"
                >
                  {formatPluralCount(activePool.length, language, {
                    enOne: "prescription",
                    enOther: "prescriptions",
                    arZero: "لا توجد وصفات",
                    arOne: "وصفة واحدة",
                    arTwo: "وصفتان",
                    arFew: "وصفات",
                    arOther: "وصفة",
                  })}
                </span>
              </div>
            </div>

            <p
              className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full -mt-2"
              data-node-id="609:10865"
            >
              {t.description}
            </p>
          </div>

          {/* Search and date filters (Figma 609:10866 / 609:11157) */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[16px] items-start p-[24px] rounded-[16px] w-full"
            data-node-id="609:11157"
            data-name="Search and date filters"
          >
            <p
              className="font-semibold text-sm leading-[20px] text-[#07377f] dark:text-[#7cc1f3] w-full"
              data-node-id="609:11158"
            >
              {t.searchTitle}
            </p>

            {/* Search bar and submit */}
            <div
              className="flex flex-col sm:flex-row gap-[16px] items-center w-full"
              data-node-id="609:11159"
              data-name="Search bar and submit"
            >
              <div
                className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] flex flex-1 gap-[12px] h-[44px] items-center px-[16px] rounded-[8px] w-full"
                data-node-id="609:11160"
                data-name="Search by patient, prescription, or doctor"
              >
                <div
                  className="relative shrink-0 size-[24px]"
                  data-name="ant-design:search-outlined"
                >
                  <img
                    alt=""
                    className="absolute block inset-0 size-full"
                    src="/assets/pharmacist/38aeaad45a8148c71049cb40bfd845ffe5e101d0.svg"
                  />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="font-semibold text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] placeholder-[#727272] w-full bg-transparent focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery((prev) => prev.trim());
                  document.getElementById("prescriptions-list")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }}
                className="bg-[#008fe5] hover:bg-[#007cc7] text-white font-semibold text-sm leading-[20px] h-[40px] px-6 rounded-[8px] shrink-0 flex items-center justify-center cursor-pointer transition-colors shadow-xs w-full sm:w-[180px]"
                data-node-id="609:11161"
                data-name="Apply search"
              >
                {t.search}
              </button>
            </div>

            {liveError && !isDemo && (
              <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium w-full">
                {liveError}
              </div>
            )}

            {/* Search suggestions (Figma 609:11162 - Demo Mode only) */}
            {isDemo && (
            <div
              className="flex flex-col gap-[8px] items-start pt-[4px] w-full"
              data-node-id="609:11162"
              data-name="Search suggestions"
            >
              <p
                className="font-medium text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                data-node-id="609:11163"
              >
                {t.sampleSearch}
              </p>
              <div className="flex flex-wrap gap-2 w-full">
                <button
                  type="button"
                  onClick={() => handleApplySampleQuery("Ahmed Hassan")}
                  className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#07377f] dark:text-[#7cc1f3] font-semibold text-xs leading-[20px] h-[36px] px-3.5 rounded-[8px] cursor-pointer transition-colors"
                  data-name="Query 1 | Ahmed Hassan"
                >
                  {t.patientNameSample}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplySampleQuery("PT-10635")}
                  className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#07377f] dark:text-[#7cc1f3] font-semibold text-xs leading-[20px] h-[36px] px-3.5 rounded-[8px] cursor-pointer transition-colors"
                  data-name="Query 2 | PT-10635"
                >
                  {t.patientIdSample}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplySampleQuery("RX-2026-8827")}
                  className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#07377f] dark:text-[#7cc1f3] font-semibold text-xs leading-[20px] h-[36px] px-3.5 rounded-[8px] cursor-pointer transition-colors"
                  data-name="Query 3 | RX-2026-8827"
                >
                  {t.prescriptionIdSample}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplySampleQuery("Dr. Omar Nabil")}
                  className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#07377f] dark:text-[#7cc1f3] font-semibold text-xs leading-[20px] h-[36px] px-3.5 rounded-[8px] cursor-pointer transition-colors"
                  data-name="Query 4 | Dr. Omar Nabil"
                >
                  {t.doctorNameSample}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplySampleQuery("RX-2026-0000")}
                  className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#07377f] dark:text-[#7cc1f3] font-semibold text-xs leading-[20px] h-[36px] px-3.5 rounded-[8px] cursor-pointer transition-colors"
                  data-name="Query 5 | RX-2026-0000"
                >
                  {t.noMatchSample}
                </button>
              </div>
            </div>
            )}

            {/* Prescription date and clear filters (Figma 609:11169) */}
            <div
              className="flex flex-col sm:flex-row gap-[16px] items-start sm:items-center w-full pt-1"
              data-node-id="609:11169"
              data-name="Prescription date and clear filters"
            >
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowDateDropdown(!showDateDropdown)}
                  className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#07377f] dark:text-[#7cc1f3] font-semibold text-sm leading-[20px] h-[40px] px-4 rounded-[8px] flex items-center justify-between cursor-pointer w-full sm:w-[300px]"
                  data-node-id="609:11170"
                  data-name="Open date filters"
                >
                  <span>
                    {t.prescriptionDate}:{" "}
                    {selectedDateFilter === "all"
                      ? t.allDates
                      : selectedDateFilter === "7days"
                      ? t.last7Days
                      : selectedDateFilter === "30days"
                      ? t.last30Days
                      : beforeDateLabel}
                  </span>
                  <span className="ml-2">▾</span>
                </button>
                {showDateDropdown && (
                  <div className="absolute start-0 top-[44px] z-20 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] shadow-lg w-[300px] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDateFilter("all");
                        setShowDateDropdown(false);
                      }}
                      className="w-full text-start px-4 py-2.5 text-xs text-[#07377f] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#078bde]/15 font-semibold"
                    >
                      {t.allDates}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterReferenceMs(Date.now());
                        setSelectedDateFilter("7days");
                        setShowDateDropdown(false);
                      }}
                      className="w-full text-start px-4 py-2.5 text-xs text-[#07377f] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#078bde]/15 font-semibold"
                    >
                      {t.last7Days}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterReferenceMs(Date.now());
                        setSelectedDateFilter("30days");
                        setShowDateDropdown(false);
                      }}
                      className="w-full text-start px-4 py-2.5 text-xs text-[#07377f] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#078bde]/15 font-semibold"
                    >
                      {t.last30Days}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDateFilter("beforeOct14");
                        setShowDateDropdown(false);
                      }}
                      className="w-full text-start px-4 py-2.5 text-xs text-[#07377f] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#078bde]/15 font-semibold"
                    >
                      {beforeDateLabel}
                    </button>
                  </div>
                )}
              </div>

              <p
                className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] flex-1"
                data-node-id="609:11171"
              >
                {t.dateFilterHelp}
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#07377f] dark:text-[#7cc1f3] font-semibold text-sm leading-[20px] h-[40px] px-4 rounded-[8px] cursor-pointer transition-colors shrink-0"
                data-node-id="609:11172"
                data-name="Clear all filters"
              >
                {t.clearFilters}
              </button>
            </div>

            {/* Date options pills (Figma 609:11173) */}
            <div
              className="flex flex-wrap gap-[12px] items-center w-full pt-1"
              data-node-id="609:11173"
              data-name="Date options"
            >
              <button
                type="button"
                onClick={() => setSelectedDateFilter("all")}
                className={`border border-[#dde7ff] dark:border-[#292b2f] h-[40px] px-4 rounded-[8px] font-semibold text-sm transition-colors cursor-pointer ${
                  selectedDateFilter === "all"
                    ? "bg-[#07377f] dark:bg-[#078bde] text-white border-[#07377f] dark:border-[#078bde]"
                    : "bg-white dark:bg-[#3f4042] text-[#07377f] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]"
                }`}
                data-name="Date option 0"
              >
                {t.allDates}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterReferenceMs(Date.now());
                  setSelectedDateFilter("7days");
                }}
                className={`border border-[#dde7ff] dark:border-[#292b2f] h-[40px] px-4 rounded-[8px] font-semibold text-sm transition-colors cursor-pointer ${
                  selectedDateFilter === "7days"
                    ? "bg-[#07377f] dark:bg-[#078bde] text-white border-[#07377f] dark:border-[#078bde]"
                    : "bg-white dark:bg-[#3f4042] text-[#07377f] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]"
                }`}
                data-name="Date option 1"
              >
                {t.last7Days}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterReferenceMs(Date.now());
                  setSelectedDateFilter("30days");
                }}
                className={`border border-[#dde7ff] dark:border-[#292b2f] h-[40px] px-4 rounded-[8px] font-semibold text-sm transition-colors cursor-pointer ${
                  selectedDateFilter === "30days"
                    ? "bg-[#07377f] dark:bg-[#078bde] text-white border-[#07377f] dark:border-[#078bde]"
                    : "bg-white dark:bg-[#3f4042] text-[#07377f] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]"
                }`}
                data-name="Date option 2"
              >
                {t.last30Days}
              </button>
              <button
                type="button"
                onClick={() => setSelectedDateFilter("beforeOct14")}
                className={`border border-[#dde7ff] dark:border-[#292b2f] h-[40px] px-4 rounded-[8px] font-semibold text-sm transition-colors cursor-pointer ${
                  selectedDateFilter === "beforeOct14"
                    ? "bg-[#07377f] dark:bg-[#078bde] text-white border-[#07377f] dark:border-[#078bde]"
                    : "bg-white dark:bg-[#3f4042] text-[#07377f] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]"
                }`}
                data-name="Date option 3"
              >
                {beforeDateLabel}
              </button>
            </div>
          </div>

          {/* Prescription status tabs (Figma 609:10887) */}
          <div
            className="grid grid-cols-2 sm:grid-cols-5 gap-[12px] sm:gap-[16px] w-full"
            data-node-id="609:10887"
            data-name="Prescription status tabs"
          >
            {[
              { id: "all", label: t.statusTabs.all },
              { id: "pending", label: t.statusTabs.pending },
              { id: "partial", label: t.statusTabs.partial },
              { id: "completed", label: t.statusTabs.completed },
              { id: "expired", label: t.statusTabs.expired },
            ].map((tab) => {
              const isActive = activeStatusTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setActiveStatusTab(
                      tab.id as "all" | "pending" | "partial" | "completed" | "expired"
                    )
                  }
                  className={`border border-[#dde7ff] dark:border-[#292b2f] h-[40px] rounded-[8px] font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center cursor-pointer ${
                    isActive
                      ? "bg-[#008fe5] text-white border-[#008fe5] shadow-xs"
                      : "bg-white dark:bg-[#3f4042] text-[#07377f] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]"
                  }`}
                  data-name={`Status tab ${tab.id}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Prescription results (Figma 609:10893) */}
          <div
            className="flex flex-col gap-[20px] items-start w-full"
            data-node-id="609:10893"
            data-name="Prescription results"
          >
            {/* Result count and sorting */}
            <div
              className="flex gap-[16px] items-center w-full"
              data-node-id="609:10894"
              data-name="Result count and sorting"
            >
              <p
                className="font-semibold text-[18px] leading-[26px] text-[#07377f] dark:text-[#7cc1f3] whitespace-nowrap"
                data-node-id="609:10895"
              >
                {t.prescriptions}
              </p>
              <p
                className="font-semibold text-sm text-[#07377f] dark:text-[#7cc1f3] flex-1"
                data-node-id="609:10896"
              >
                {filteredPrescriptions.length}
              </p>
              <p
                className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] whitespace-nowrap"
                data-node-id="609:10897"
              >
                {t.newestFirst}
              </p>
            </div>

            {/* Prescription Cards List */}
            {filteredPrescriptions.length > 0 ? (
              filteredPrescriptions.map((rx) => {
                const isExpanded = expandedRxId === rx.id;
                return (
                  <div
                    key={rx.id}
                    className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[16px] items-start p-[24px] rounded-[16px] w-full"
                    data-name={`Prescription Card ${rx.rxNumber}`}
                  >
                    {/* Patient, prescriber and status */}
                    <div
                      className="flex flex-col sm:flex-row gap-[16px] sm:gap-[24px] items-start sm:items-center w-full justify-between"
                      data-name="Patient, prescriber and status"
                    >
                      {/* Patient identity */}
                      <div className="flex gap-[16px] h-[56px] items-center w-full sm:w-[360px]">
                        <div className="relative rounded-[12px] size-[56px] shrink-0 overflow-hidden bg-[#e0f2fe] dark:bg-[#078bde]/20 border border-[#d0deff] dark:border-[#292b2f] flex items-center justify-center">
                          {rx.patientAvatar ? (
                            <img
                              alt={rx.patientName}
                              className="absolute inset-0 object-cover rounded-[12px] size-full"
                              src={rx.patientAvatar}
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = "none";
                              }}
                            />
                          ) : (
                            <span className="font-bold text-base text-[#02307d] dark:text-[#7cc1f3] select-none">
                              {getInitials(rx.patientName, "PT")}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col gap-[4px] items-start flex-1 min-w-0">
                          <p className="font-semibold text-[18px] leading-[26px] text-[#07377f] dark:text-[#7cc1f3] truncate w-full">
                            {rx.patientName}
                          </p>
                          <p className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full">
                            {rx.patientId}
                          </p>
                        </div>
                      </div>

                      {/* Prescribing doctor */}
                      <div className="flex flex-col gap-[4px] items-start leading-[20px] flex-1 min-w-0">
                        <p className="font-semibold text-sm text-[#07377f] dark:text-[#7cc1f3] truncate w-full">
                          {rx.doctorName}
                        </p>
                        <p className="font-normal text-xs text-[#727272] dark:text-[#8b8b8b] w-full">
                          {rx.doctorSpecialty || t.prescribedDoctor}
                        </p>
                      </div>

                      {/* Prescription status */}
                      <div className="flex flex-col gap-[4px] h-[56px] items-start sm:items-end w-full sm:w-[310px] shrink-0">
                        <div className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] flex items-center px-[12px] py-[4px] rounded-[8px]">
                          <span className={`font-semibold text-xs leading-[20px] ${rx.statusColor}`}>
                            ● {statusLabel(rx.status)}
                          </span>
                        </div>
                        <p className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] whitespace-nowrap">
                          {statusSubtext(rx)}
                        </p>
                      </div>
                    </div>

                    {/* Prescription dates and medication count */}
                    <div
                      className="grid grid-cols-2 sm:grid-cols-4 gap-[16px] sm:gap-[24px] items-start leading-[20px] w-full pt-1"
                      data-name="Prescription dates and medication count"
                    >
                      <div className="flex flex-col gap-[2px] items-start">
                        <span className="font-normal text-xs text-[#727272] dark:text-[#8b8b8b]">{t.prescriptionId}</span>
                        <span className="font-medium text-sm text-[#41474f] dark:text-[#bacfd7]">{rx.rxNumber}</span>
                      </div>
                      <div className="flex flex-col gap-[2px] items-start">
                        <span className="font-normal text-xs text-[#727272] dark:text-[#8b8b8b]">{t.prescriptionDate}</span>
                        <span className="font-medium text-sm text-[#41474f] dark:text-[#bacfd7]">{displayDate(rx.issueDate)}</span>
                      </div>
                      <div className="flex flex-col gap-[2px] items-start">
                        <span className="font-normal text-xs text-[#727272] dark:text-[#8b8b8b]">{t.expirationDate}</span>
                        <span
                          className={`font-medium text-sm ${
                            rx.status === "expired" ? "text-[#b81f29] dark:text-rose-300" : "text-[#41474f] dark:text-[#bacfd7]"
                          }`}
                        >
                          {displayDate(rx.expirationDate)}
                        </span>
                      </div>
                      <div className="flex flex-col gap-[2px] items-start">
                        <span className="font-normal text-xs text-[#727272] dark:text-[#8b8b8b]">{t.prescribedMedications}</span>
                        <span className="font-medium text-sm text-[#41474f] dark:text-[#bacfd7]">{medicationCount(rx.medCount)}</span>
                      </div>
                    </div>

                    {/* Medication preview and actions */}
                    <div
                      className="flex flex-col sm:flex-row gap-[16px] items-start sm:items-center w-full pt-1"
                      data-name="Medication preview and actions"
                    >
                      <div className="flex flex-1 flex-col gap-[2px] items-start min-w-0">
                        <p className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] truncate w-full">
                          {rx.previewText}
                        </p>
                        {rx.subPreviewText && (
                          <p className="font-normal text-xs leading-[20px] text-[#045385] dark:text-[#7cc1f3] w-full">
                            {rx.subPreviewText?.startsWith("30 Metformin tablets")
                              ? t.subPreviewRemaining.replace("{count}", "30")
                              : rx.subPreviewText}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-[12px] items-center w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => setExpandedRxId(isExpanded ? null : rx.id)}
                          className="bg-[#008fe5] hover:bg-[#007cc7] text-white font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[180px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors shadow-xs"
                          data-name={`View prescription ${rx.rxNumber}`}
                        >
                          {isExpanded ? t.hideDetails : t.viewPrescription}
                        </button>

                        {rx.canDispense ? (
                          <button
                            type="button"
                            onClick={() =>
                              router.push(
                                `/pharmacist/dispense?rx=${encodeURIComponent(rx.id)}${
                                  rx.patientId ? `&patient=${encodeURIComponent(rx.patientId)}` : ""
                                }`,
                              )
                            }
                            className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#07377f] dark:text-[#7cc1f3] font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[200px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                            data-name={`Dispense prescription ${rx.rxNumber}`}
                          >
                            {t.dispenseMedication}
                          </button>
                        ) : (
                          <div
                            className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] text-[#07377f] dark:text-[#7cc1f3] opacity-45 font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[200px] rounded-[8px] flex items-center justify-center cursor-not-allowed"
                            data-name={`Unavailable dispense ${rx.rxNumber}`}
                          >
                            {t.dispenseMedication}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Expandable Full Prescription Details (Figma 609:11210 / 609:11178) */}
                    {isExpanded && (
                      <div
                        className="border-t border-[#dde7ff] dark:border-[#292b2f] flex flex-col gap-[16px] items-start pt-[16px] w-full animate-in fade-in"
                        data-name="Full prescription details"
                      >
                        <div className="flex gap-[16px] items-center w-full justify-between">
                          <p className="font-semibold text-base leading-[20px] text-[#07377f] dark:text-[#7cc1f3]">
                            {t.prescribedMedications}
                          </p>
                          <button
                            type="button"
                            onClick={() => setExpandedRxId(null)}
                            className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#07377f] dark:text-[#7cc1f3] font-semibold text-sm leading-[20px] h-[36px] px-4 rounded-[8px] flex items-center justify-center cursor-pointer"
                          >
                            {t.closeDetails}
                          </button>
                        </div>

                        {rx.medications.map((med, mIdx) => (
                          <div
                            key={mIdx}
                            className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] flex flex-col gap-[8px] items-start p-[16px] rounded-[8px] w-full"
                          >
                            <p className="font-semibold text-sm leading-[20px] text-[#07377f] dark:text-[#7cc1f3] w-full">
                              {med.name}
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-[16px] w-full text-xs">
                              <div className="flex flex-col gap-[2px]">
                                <span className="text-[#727272] dark:text-[#8b8b8b]">{t.dose}</span>
                                <span className="font-normal text-sm text-[#41474f] dark:text-[#bacfd7]">{med.dose}</span>
                              </div>
                              <div className="flex flex-col gap-[2px]">
                                <span className="text-[#727272] dark:text-[#8b8b8b]">{t.frequency}</span>
                                <span className="font-normal text-sm text-[#41474f] dark:text-[#bacfd7]">{med.frequency}</span>
                              </div>
                              <div className="flex flex-col gap-[2px]">
                                <span className="text-[#727272] dark:text-[#8b8b8b]">{t.duration}</span>
                                <span className="font-normal text-sm text-[#41474f] dark:text-[#bacfd7]">{med.duration}</span>
                              </div>
                              <div className="flex flex-col gap-[2px]">
                                <span className="text-[#727272] dark:text-[#8b8b8b]">{t.quantity}</span>
                                <span className="font-normal text-sm text-[#41474f] dark:text-[#bacfd7]">{med.quantity}</span>
                              </div>
                            </div>
                            <p className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full pt-1">
                              {med.instructions}
                            </p>
                            <p className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full">
                              {med.dispensedStatus}
                            </p>
                          </div>
                        ))}

                        {/* Figma Node 609:10968 & 609:10969 / 609:11248 & 609:11249 */}
                        {rx.canDispense && (
                          <div
                            className="border-t border-[#dde7ff] dark:border-[#292b2f] pt-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full"
                            data-node-id="609:11248"
                          >
                            <p className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b]">
                              {t.reviewBeforeContinue}
                            </p>
                            <Link
                              href={`/pharmacist/dispense?rx=${encodeURIComponent(rx.id)}${
                                rx.patientId ? `&patient=${encodeURIComponent(rx.patientId)}` : ""
                              }&step=0`}
                              className="bg-[#008fe5] hover:bg-[#007cc7] text-white font-semibold text-xs leading-[20px] h-[36px] px-4 rounded-[8px] flex items-center justify-center transition-colors shadow-xs cursor-pointer shrink-0"
                              data-node-id="609:11249"
                            >
                              {t.startDispensing}
                            </Link>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="bg-slate-50 dark:bg-[#2b2b2b] border border-dashed border-slate-300 dark:border-[#292b2f] rounded-[16px] p-8 text-center w-full">
                <p className="text-sm font-semibold text-slate-700 dark:text-[#bacfd7]">{t.empty}</p>
                <p className="text-xs text-slate-500 dark:text-[#8b8b8b] mt-1">
                  {t.emptyHelp}
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-3 text-xs font-semibold text-[#008fe5] hover:underline cursor-pointer"
                >
                  {t.clearAllFilters}
                </button>
              </div>
            )}
          </div>

          {/* Footer (Figma 609:11155) */}
          <div
            className="flex flex-col items-start w-full pt-4"
            data-node-id="609:11155"
            data-name="Footer"
          >
            <p
              className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
              data-node-id="609:11156"
            >
              {isDemo ? t.demoWorkspace : t.liveWorkspace}
            </p>
          </div>
        </div>
      </main>

      {/* AI Assistant Drawer */}
      <AiMedicalAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        patientName={isDemo ? "Ahmed Hassan" : "Selected Patient"}
        patientId={isDemo ? "PT-10482" : "Live"}
      />

      <Footer />
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Pill, MapPin } from "lucide-react";
import { PatientNavbar } from "@/features/patient/components/patient-navbar";
import { PatientFooter } from "@/features/patient/components/patient-footer";
import {
  PrescriptionDetailsModal,
  derivePrescriptionMeta,
} from "@/features/patient/components/records/prescription-details-modal";
import {
  OTCService,
  PharmacistService,
  PrescriptionService,
  formatClinicianDisplayName,
  resolveClinicianMap,
} from "@/lib/api";
import { MedicalRecordItem } from "@/lib/api/patient-types";
import { useAuth } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
import { formatDate, getLocalizedName } from "@/lib/i18n/formatters";
import { useLanguage } from "@/lib/i18n/language-context";

interface PharmacistProfileView {
  id: string;
  name: string;
  roleTitle: string;
  pharmacyName: string;
  pharmacyLocation: string;
  avatarUrl?: string;
}

type HistoryTabKey = "prescriptions" | "otc";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PH";
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default function PatientPharmacistHistoryPage() {
  const params = useParams<{ id: string }>();
  const pharmacistId = params?.id ? decodeURIComponent(params.id) : "";
  const { isDemo, userId } = useAuth();
  const { dict, dir, language } = useLanguage();
  const messages = dict.patient.messages;

  const [activeTab, setActiveTab] = useState<HistoryTabKey>("prescriptions");
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecordItem | null>(
    null
  );
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [livePharmacist, setLivePharmacist] =
    useState<PharmacistProfileView | null>(null);
  const [livePrescriptions, setLivePrescriptions] = useState<
    MedicalRecordItem[]
  >([]);
  const [liveOtc, setLiveOtc] = useState<MedicalRecordItem[]>([]);
  const [liveLoading, setLiveLoading] = useState<boolean>(() => !isDemo);
  const [liveError, setLiveError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${pharmacistId}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setAvatarFailed(false);
    setSelectedRecord(null);
    setLivePharmacist(null);
    setLivePrescriptions([]);
    setLiveOtc([]);
    setLiveError(null);
    setLiveLoading(!isDemo);
  }

  useEffect(() => {
    if (isDemo || !pharmacistId) return;
    let active = true;

    async function loadLivePharmacistHistory() {
      try {
        const [pharmRes, rxRes, otcRes] = await Promise.allSettled([
          PharmacistService.getPharmacistById(pharmacistId),
          PrescriptionService.getAllPrescriptions(userId || undefined),
          OTCService.getAll(userId || undefined),
        ]);

        if (!active) return;

        let resolvedName = pharmacistId;
        if (pharmRes.status === "fulfilled" && pharmRes.value) {
          const dto = pharmRes.value;
          resolvedName = getLocalizedName(dto, language, pharmacistId);
          setLivePharmacist({
            id: dto.id || pharmacistId,
            name: resolvedName,
            roleTitle:
              language === "ar" ? "صيدلي صرف أدوية" : "Dispensing pharmacist",
            pharmacyName:
              dto.pharmacyName?.trim() ||
              dto.clinic_Hospital?.trim() ||
              dto.address?.trim() ||
              (language === "ar"
                ? "صيدلية شبكة PulseID"
                : "PulseID Partner Pharmacy"),
            pharmacyLocation: "",
          });
        } else {
          setLivePharmacist({
            id: pharmacistId,
            name:
              language === "ar"
                ? "صيدلي صرف أدوية"
                : "Dispensing Pharmacist",
            roleTitle:
              language === "ar" ? "صيدلي صرف أدوية" : "Dispensing pharmacist",
            pharmacyName:
              language === "ar"
                ? "صيدلية شبكة PulseID"
                : "PulseID Partner Pharmacy",
            pharmacyLocation: "",
          });
          if (pharmRes.status === "rejected") {
            setLiveError(
              pharmRes.reason instanceof Error
                ? pharmRes.reason.message
                : language === "ar"
                  ? "تعذر تحميل ملف الصيدلي من الخادم."
                  : "Failed to load pharmacist profile from backend."
            );
          }
        }

        const pharmNameLower = resolvedName.toLowerCase();
        const idLower = pharmacistId.toLowerCase();

        if (rxRes.status === "fulfilled") {
          const filteredRxs = (rxRes.value.result || []).filter(
            (rx) =>
              rx.pharmacistId?.toLowerCase() === idLower ||
              rx.results?.toLowerCase().includes(idLower) ||
              rx.results?.toLowerCase().includes(pharmNameLower) ||
              rx.note?.toLowerCase().includes(pharmNameLower) ||
              rx.note?.toLowerCase().includes(idLower)
          );
          const docMap = await resolveClinicianMap(
            filteredRxs.map((rx) => rx.doctorId)
          );
          if (!active) return;
          const matchedRx: MedicalRecordItem[] = filteredRxs.map((rx, idx) => {
            const docInfo = rx.doctorId?.trim()
              ? docMap[rx.doctorId.trim().toLowerCase()]
              : undefined;
            return {
              id: `rx-${rx.id ?? idx}`,
              category: "prescriptions",
              title: rx.name || messages.Prescription,
              subtitle: rx.description || messages["Active prescription"],
              date: rx.date ? formatDate(rx.date, language) : messages.Recent,
              facility: `${resolvedName} · ${rx.pharmacyName || (language === "ar" ? "صيدلية شريكة لـ PulseID" : "PulseID Partner Pharmacy")}`,
              doctor: rx.doctorId
                ? formatClinicianDisplayName(docInfo, language, {
                    roleHint: "doctor",
                    includeSpecialty: true,
                    fallbackLabel: messages["Attending Doctor"],
                  })
                : undefined,
              doctorId: rx.doctorId || undefined,
              pharmacistId: rx.pharmacistId || pharmacistId,
              pharmacistName: resolvedName,
              pharmacyName: rx.pharmacyName || undefined,
              statusBadge: { label: messages.DISPENSED, variant: "active" },
              description: rx.description || undefined,
              findings: rx.note || rx.results || undefined,
            };
          });
          setLivePrescriptions(matchedRx);
        }

        if (otcRes.status === "fulfilled") {
          const matchedOtc: MedicalRecordItem[] = (otcRes.value.result || [])
            .filter(
              (otc) =>
                otc.doctorId?.toLowerCase() === idLower ||
                otc.pharmacyDoctorName?.toLowerCase().includes(pharmNameLower)
            )
            .map((otc, idx) => ({
              id: `otc-${otc.id ?? idx}`,
              category: "otc",
              title: otc.name || messages["OTC Dispensation"],
              subtitle: `OTC-${otc.id ?? "LOG"} • ${otc.pharmacyName || (language === "ar" ? "صيدلية" : "Pharmacy")}`,
              date: otc.date ? formatDate(otc.date, language) : messages.Recent,
              facility:
                otc.pharmacyName ||
                (language === "ar" ? "صيدلية شريكة لـ PulseID" : "PulseID Partner Pharmacy"),
              doctor: otc.pharmacyDoctorName || resolvedName,
              statusBadge: {
                label: language === "ar" ? "تم الصرف بدون وصفة" : "Dispensed • OTC",
                variant: "normal",
              },
              description: otc.results || otc.description || undefined,
              findings: otc.note || otc.description || undefined,
            }));
          setLiveOtc(matchedOtc);
        }
      } finally {
        if (active) setLiveLoading(false);
      }
    }

    loadLivePharmacistHistory();
    return () => {
      active = false;
    };
  }, [isDemo, language, messages, pharmacistId, userId]);

  const demoData = useMemo(() => {
    if (!isDemo) return null;
    const summary = DemoService.getPharmacistById(pharmacistId);
    const history = DemoService.getPharmacistDispensingHistory(pharmacistId);
    return { summary, history };
  }, [isDemo, pharmacistId]);

  const pharmacist: PharmacistProfileView = isDemo && demoData
    ? {
        id: demoData.summary.id,
        name:
          language === "ar"
            ? demoData.summary.nameAr
            : demoData.summary.name,
        roleTitle:
          language === "ar"
            ? demoData.summary.roleTitleAr
            : demoData.summary.roleTitle,
        pharmacyName: demoData.summary.pharmacyName,
        pharmacyLocation: demoData.summary.pharmacyLocation,
        avatarUrl: demoData.summary.avatarUrl,
      }
    : livePharmacist || {
        id: pharmacistId,
        name:
          language === "ar" ? "الصيدلي الصارف" : "Dispensing Pharmacist",
        roleTitle:
          language === "ar" ? "صيدلي صرف أدوية" : "Dispensing pharmacist",
        pharmacyName:
          language === "ar"
            ? "صيدلية شبكة PulseID"
            : "PulseID Partner Pharmacy",
        pharmacyLocation: "",
      };

  const rxItems = isDemo && demoData ? demoData.history.prescriptions : livePrescriptions;
  const otcItems = isDemo && demoData ? demoData.history.otc : liveOtc;
  const totalCount = rxItems.length + otcItems.length;
  const displayedItems = activeTab === "prescriptions" ? rxItems : otcItems;

  const pharmacyDisplay = [
    pharmacist.pharmacyName,
    pharmacist.pharmacyLocation,
  ]
    .filter(Boolean)
    .join(" · ");

  const mapsQuery = [pharmacist.pharmacyName, pharmacist.pharmacyLocation]
    .filter(Boolean)
    .join(", ");

  return (
    <div
      dir={dir}
      className="min-h-screen flex flex-col bg-white dark:bg-[#01091e] text-[#01091e] dark:text-[#fbfeff] transition-colors"
      data-node-id="1006:10046"
    >
      <PatientNavbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 lg:px-[136px] py-8 flex flex-col gap-[28px] text-start">
        {/* Heading & Back Link */}
        <div className="flex flex-col gap-[8px] items-start w-full">
          <Link
            href="/patient/records?tab=prescriptions"
            className="inline-flex items-center gap-2 border border-[#d0deff] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] rounded-[8px] px-[17px] py-[9px] text-[13px] font-bold text-[#01091e] dark:text-[#fbfeff] shadow-[0px_1px_2px_0px_#0000000d] transition-colors"
          >
            <span aria-hidden="true" className="rtl:rotate-180 inline-block">←</span>
            <span>{messages["Back to Medical Records"]}</span>
          </Link>

          <div className="flex flex-col gap-[5px] pt-[5px] w-full">
            <h1 className="text-[32px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-normal">
              {messages["Pharmacist History"]}
            </h1>
            <p className="text-[15px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
              {language === "ar"
                ? `راجع الأدوية التي صرفها لك ${pharmacist.name}.`
                : `Review medications dispensed to you by ${pharmacist.name}.`}
            </p>
          </div>
        </div>

        {/* Live Error Banner */}
        {liveError && !isDemo && (
          <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-[10px] px-4 py-3 text-xs text-rose-700 dark:text-rose-300 font-medium w-full">
            {liveError}
          </div>
        )}

        {/* Pharmacist Profile Gradient Banner */}
        <div
          className="rounded-[16px] px-[26px] py-[24px] flex flex-col sm:flex-row items-start sm:items-center gap-[20px] w-full"
          style={{
            backgroundImage: "linear-gradient(135deg, #02307d, #0a7dc5)",
          }}
        >
          {/* 72px Rounded Avatar */}
          <div className="relative size-[72px] rounded-full overflow-hidden shrink-0 bg-white/15 border border-white/25 flex items-center justify-center">
            {pharmacist.avatarUrl && !avatarFailed ? (
              <Image
                src={pharmacist.avatarUrl}
                alt={pharmacist.name}
                width={72}
                height={72}
                unoptimized
                className="size-full object-cover"
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <span className="text-[22px] font-bold text-white">
                {getInitials(pharmacist.name)}
              </span>
            )}
          </div>

          {/* Identity Info */}
          <div className="flex-1 min-w-0 flex flex-col gap-[5px]">
            <h2 className="text-[22px] font-bold text-white leading-normal">
              {pharmacist.name}
            </h2>
            <p className="text-[13px] font-semibold text-[#eaedf6] leading-normal">
              {pharmacist.roleTitle}
            </p>
            {mapsQuery ? (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  mapsQuery
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-normal text-white hover:underline w-fit leading-normal"
              >
                <MapPin className="size-3.5 shrink-0 opacity-90" />
                <span>{pharmacyDisplay}</span>
              </a>
            ) : null}
          </div>

          {/* Total Transactions Card */}
          <div className="bg-[#f0f4ff] dark:bg-[#01091e]/85 rounded-[8px] px-[17px] py-[10px] flex flex-col gap-[3px] items-center shrink-0 text-[#02307d] dark:text-[#7cc1f3] self-start sm:self-center">
            <span className="text-[22px] font-bold leading-normal">
              {totalCount}
            </span>
            <span className="text-[12px] font-semibold leading-normal whitespace-nowrap">
              {messages["Dispensing transactions"]}
            </span>
          </div>
        </div>

        {/* Dispensing History Section */}
        <section className="flex flex-col gap-[12px] w-full">
          <div className="flex flex-wrap items-center justify-between gap-4 w-full">
            <h2 className="text-[22px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-normal">
              {messages["Dispensing History"]}
            </h2>
            <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal whitespace-nowrap">
              {messages["Most recent first"]}
            </span>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-[8px] items-center w-full">
            <button
              type="button"
              onClick={() => setActiveTab("prescriptions")}
              className={`h-[38px] px-[16px] rounded-[8px] border flex items-center justify-center gap-[9px] text-[14px] font-semibold cursor-pointer transition-colors ${
                activeTab === "prescriptions"
                  ? "bg-[#e9effd] dark:bg-[#078bde]/20 border-[#02307d] dark:border-[#078bde] text-[#02307d] dark:text-[#7cc1f3]"
                  : "bg-white dark:bg-[#3f4042] border-[#d0deff] dark:border-[#292b2f] text-[#02307d] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]"
              }`}
            >
              <span>{messages["Doctor Prescriptions"]}</span>
              <span className="bg-white dark:bg-[#2b2b2b] border border-[#d0deff] dark:border-[#4b5563] rounded-[10px] h-[21px] min-w-[23px] px-1.5 flex items-center justify-center text-[12px] font-semibold text-[#02307d] dark:text-[#7cc1f3]">
                {rxItems.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("otc")}
              className={`h-[38px] px-[16px] rounded-[8px] border flex items-center justify-center gap-[9px] text-[14px] font-semibold cursor-pointer transition-colors ${
                activeTab === "otc"
                  ? "bg-[#e9effd] dark:bg-[#078bde]/20 border-[#02307d] dark:border-[#078bde] text-[#02307d] dark:text-[#7cc1f3]"
                  : "bg-white dark:bg-[#3f4042] border-[#d0deff] dark:border-[#292b2f] text-[#02307d] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]"
              }`}
            >
              <span>{messages["Pharmacist OTC"]}</span>
              <span className="bg-white dark:bg-[#2b2b2b] border border-[#d0deff] dark:border-[#4b5563] rounded-[10px] h-[21px] min-w-[23px] px-1.5 flex items-center justify-center text-[12px] font-semibold text-[#02307d] dark:text-[#7cc1f3]">
                {otcItems.length}
              </span>
            </button>
          </div>

          {/* Transaction List */}
          {!isDemo && liveLoading ? (
            <div className="bg-white dark:bg-[#3f4042] border border-[#e9effd] dark:border-[#292b2f] rounded-[8px] p-8 text-center text-sm font-medium text-[#02307d] dark:text-[#7cc1f3]">
              {messages["Loading medical records from PulseID backend..."]}
            </div>
          ) : displayedItems.length === 0 ? (
            <div className="bg-white dark:bg-[#3f4042] border border-[#e9effd] dark:border-[#292b2f] rounded-[8px] p-8 text-center text-sm text-[#41474f] dark:text-[#bacfd7]">
              {messages["No medical records recorded yet in this category."]}
            </div>
          ) : (
            <div className="flex flex-col gap-[12px] w-full">
              {displayedItems.map((item) => {
                const meta = derivePrescriptionMeta(item);
                const isPrescription = item.category === "prescriptions";
                const dispensedDate =
                  meta.dispensedDate || item.date || "—";

                const metadataLine = isPrescription
                  ? [
                      `${language === "ar" ? "رمز الوصفة" : "Rx ID"}: ${meta.rxCode}`,
                      meta.doctorName
                        ? `${language === "ar" ? "الطبيب" : "Doctor"}: ${meta.doctorName}`
                        : null,
                      `${messages["Dispensed by"]}: ${meta.pharmacistName || pharmacist.name}`,
                    ]
                      .filter(Boolean)
                      .join("  ·  ")
                  : [
                      meta.rxCode,
                      item.facility,
                      `${messages["Dispensed by"]}: ${meta.pharmacistName || pharmacist.name}`,
                    ]
                      .filter(Boolean)
                      .join("  ·  ");

                const summarySegments =
                  item.prescriptionMeta?.medications?.length
                    ? item.prescriptionMeta.medications.map((m) =>
                        [m.name, m.quantity]
                          .filter((v) => v && v !== "—")
                          .join(" · ")
                      )
                    : [item.description || item.findings || item.title];

                return (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-[#3f4042] border border-[#c0c8d4] dark:border-[#292b2f] rounded-[8px] px-[20px] py-[16px] flex flex-col gap-[10px] w-full"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-[16px] sm:gap-[24px] w-full">
                      {/* Dispensed date */}
                      <div className="sm:w-[132px] shrink-0 flex flex-col gap-[4px]">
                        <span className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                          {messages["Dispensed date"]}
                        </span>
                        <span className="text-[14px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-normal">
                          {dispensedDate}
                        </span>
                      </div>

                      {/* Medication name and transaction metadata */}
                      <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                        <div className="flex flex-wrap items-center gap-[12px]">
                          <h3 className="text-[16px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-normal min-w-0">
                            {item.title}
                          </h3>

                          <span className="bg-[#e9effd] dark:bg-[#078bde]/20 rounded-[4px] px-[7px] py-[2px] inline-flex items-center gap-[5px] text-[12px] font-semibold text-[#234f97] dark:text-[#7cc1f3] shrink-0">
                            {isPrescription ? (
                              <>
                                <Image
                                  src="/assets/figma/updates/rx-badge-icon.svg"
                                  alt=""
                                  width={14}
                                  height={14}
                                  unoptimized
                                  className="size-[14px] shrink-0 dark:invert dark:brightness-150"
                                />
                                <span>{messages["Doctor Prescribed"]}</span>
                              </>
                            ) : (
                              <>
                                <Pill className="size-[13px] shrink-0" />
                                <span>{messages["Pharmacist OTC"]}</span>
                              </>
                            )}
                          </span>
                        </div>

                        <p className="text-[12px] font-normal text-[#41474f] dark:text-[#bacfd7] leading-normal">
                          {metadataLine}
                        </p>
                      </div>

                      {/* View Details button */}
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(item)}
                        className="border border-[#d0deff] dark:border-[#4b5563] bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] rounded-[8px] px-[17px] py-[9px] text-[13px] font-bold text-[#01091e] dark:text-[#fbfeff] shadow-[0px_1px_2px_0px_#0000000d] cursor-pointer transition-colors shrink-0 self-start sm:self-auto whitespace-nowrap"
                      >
                        {messages["View Details"]}
                      </button>
                    </div>

                    {/* Dispensed medications summary strip */}
                    <div className="bg-[#f0f4ff] dark:bg-[#2b2b2b] rounded-[4px] px-[12px] py-[8px] flex flex-wrap items-center gap-x-[12px] gap-y-1 text-[12px] text-[#234f97] dark:text-[#7cc1f3] w-full">
                      {summarySegments.map((segment, idx) => (
                        <React.Fragment key={`${segment}-${idx}`}>
                          {idx > 0 && <span aria-hidden="true">•</span>}
                          <span>{segment}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <PrescriptionDetailsModal
        isOpen={Boolean(selectedRecord)}
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />

      <PatientFooter />
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { PharmacistPortalHub } from "@/features/pharmacist/pharmacist-portal-hub";
import { PharmacistSelectedPatientCard } from "@/features/pharmacist/components/pharmacist-selected-patient-card";
import { Footer } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import { DashboardService, RequestsService } from "@/lib/api";
import type { DashboardDoctorPatientItem } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { showAppToast } from "@/components/ui/app-toast";
import {
  usePatientLookup,
  type PatientLookupResult,
} from "@/features/shared/hooks/use-patient-lookup";
import { PatientSearchResultCard } from "@/features/shared/components/patient-search-result-card";

interface PharmacistHubPatientCard extends PatientLookupResult {
  categories?: string;
}

const DEMO_SEARCH_RESULTS: PharmacistHubPatientCard[] = [
  {
    id: "PT-10482",
    name: "Ahmed Hassan",
    ageText: "34 Yrs",
    sexText: "Male",
    location: "Cairo",
    statusLabel: "Verified identity",
  },
  {
    id: "PT-10635",
    name: "Ahmed Hassan Ali",
    ageText: "41 Yrs",
    sexText: "Male",
    location: "Giza",
    statusLabel: "Verified identity",
  },
];

const DEMO_MY_PATIENTS: PharmacistHubPatientCard[] = [
  {
    id: "PT-10635",
    name: "Ahmed Hassan Ali",
    ageText: "41 Yrs",
    sexText: "Male",
    location: "Giza",
    statusLabel: "Approved",
    categories: "Prescriptions, OTC",
  },
  {
    id: "PT-10819",
    name: "Mariam Nasser",
    ageText: "29 Yrs",
    sexText: "Female",
    location: "Cairo",
    statusLabel: "Approved",
    categories: "LabTests, RadiologyTests",
  },
];

export function PharmacistPatientHubView({
  mode,
  initialQuery = "",
}: {
  readonly mode: "find" | "my-patients";
  readonly initialQuery?: string;
}) {
  const { isDemo, userId } = useAuth();
  const { dir, language, isRtl } = useLanguage();
  const isAr = language === "ar";

  const {
    query,
    setQuery,
    results,
    isSearching,
    error: lookupError,
    executeSearch,
  } = usePatientLookup({
    isDemo,
    isAr,
    demoPatients: DEMO_SEARCH_RESULTS,
    initialQuery: mode === "find" ? initialQuery : "",
  });

  const [myPatients, setMyPatients] = useState<PharmacistHubPatientCard[]>(() =>
    isDemo ? DEMO_MY_PATIENTS : []
  );
  const [myPatientsLoadedKey, setMyPatientsLoadedKey] = useState<string>("");
  const myPatientsKey = mode === "my-patients" && !isDemo && userId ? `${userId}:${isAr}` : "static";
  const isLoadingMyPatients = myPatientsKey !== "static" && myPatientsLoadedKey !== myPatientsKey;
  const effectiveMyPatients = isDemo ? DEMO_MY_PATIENTS : myPatients;
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [sentRequestPatientIds, setSentRequestPatientIds] = useState<Set<string>>(() => new Set());

  const runSearch = async (searchText: string) => {
    setFeedback(null);
    await executeSearch(searchText);
  };

  const activeFeedback =
    feedback || (lookupError ? { type: "error" as const, message: lookupError } : null);

  useEffect(() => {
    if (mode !== "my-patients" || isDemo || !userId) return;
    let active = true;
    DashboardService.getDoctorsPatients(userId)
      .then((list: DashboardDoctorPatientItem[]) => {
        if (!active) return;
        setMyPatients(
          list.map((p) => ({
            id: String(p.id || ""),
            name: p.nameEn || p.nameAr || String(p.id || "Patient"),
            ageText: "—",
            sexText: "—",
            location: "—",
            statusLabel: isAr ? "معتمد" : "Approved",
            categories: isAr ? "الوصول معتمد" : "Approved access",
          })).filter((x) => Boolean(x.id))
        );
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: "error",
          message:
            err instanceof Error
              ? err.message
              : isAr
              ? "تعذر تحميل المرضى المصرح لهم."
              : "Failed to load approved patients.",
        });
      })
      .finally(() => {
        if (active) setMyPatientsLoadedKey(myPatientsKey);
      });
    return () => {
      active = false;
    };
  }, [mode, isDemo, userId, isAr, myPatientsKey]);

  const submitInlineAccessRequest = async (payload: {
    patientId: string;
    patientName: string;
    permission: "View" | "Edit";
    categories: string[];
  }): Promise<boolean> => {
    const note = `[Permission: ${payload.permission}] Categories: ${payload.categories.join(", ")}`;
    if (isDemo) {
      setSentRequestPatientIds((prev) => new Set(prev).add(payload.patientId));
      const msg = isAr
        ? `تمت محاكاة إرسال طلب الوصول إلى ${payload.patientName} في الوضع التجريبي.`
        : `Access request sent to ${payload.patientName} (Demo Mode).`;
      setFeedback({ type: "success", message: msg });
      showAppToast(msg);
      return true;
    }
    if (!userId) return false;
    setFeedback(null);
    const res = await RequestsService.create({
      patientId: payload.patientId,
      doctorId: userId,
      statusId: 1,
      permissionLevel: payload.permission === "Edit" ? "ReadWrite" : "Read",
      categories: payload.categories.join(","),
      note,
      reason: "Pharmacist access request for dispensing review.",
      date: new Date().toISOString(),
    });
    if (!res.success) {
      const errMsg =
        res.error || (isAr ? "فشل إرسال طلب الوصول." : "Failed to send access request.");
      setFeedback({ type: "error", message: errMsg });
      return false;
    }
    setSentRequestPatientIds((prev) => new Set(prev).add(payload.patientId));
    const okMsg = isAr
      ? `تم إرسال طلب الوصول إلى ${payload.patientName} وهو بانتظار الموافقة.`
      : `Access request sent to ${payload.patientName} and awaiting approval.`;
    setFeedback({ type: "success", message: okMsg });
    showAppToast(okMsg);
    return true;
  };

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-[#41474F] dark:text-[#bacfd7] flex flex-col font-sans"
      data-node-id={mode === "my-patients" ? "1177:7615" : "1177:6735"}
    >
      <PharmacistNavbar />

      <PharmacistPortalHub
        active={mode === "my-patients" ? "patients" : "find"}
        breadcrumbLabel={
          mode === "my-patients"
            ? (isAr ? "مرضاي" : "My Patients")
            : (isAr ? "البحث عن مريض" : "Find Patient")
        }
        title={
          mode === "my-patients"
            ? (isAr ? "مرضاي" : "My Patients")
            : (isAr ? "البحث عن مريض" : "Find Patient")
        }
        subtitle={
          mode === "my-patients"
            ? (isAr
                ? "عرض المرضى الذين منحوك صلاحية الوصول وفتح سجلاتهم المصرح بها."
                : "View patients who have granted you access and open the records they approved.")
            : (isAr
                ? "ابحث عن مريض أو افتح المعلومات المصرح بها أو اطلب صلاحية الوصول."
                : "Find a patient, open permitted information, or request access to restricted records.")
        }
        patientCount={mode === "my-patients" ? effectiveMyPatients.length : undefined}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-8 flex flex-col gap-6">
        {activeFeedback && (
          <div
            role={activeFeedback.type === "error" ? "alert" : "status"}
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border ${
              activeFeedback.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300"
                : "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300"
            }`}
          >
            {activeFeedback.message}
          </div>
        )}

        {mode === "find" ? (
          <div data-node-id="1177:6814" className="flex flex-col gap-[28px] w-full">
            {/* Search Panel (Figma 1177:6815) */}
            <form
              data-node-id="1177:6815"
              onSubmit={(e) => {
                e.preventDefault();
                void runSearch(query);
              }}
              className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-[24px] sm:p-[28px] shadow-[0px_2px_4px_0px_#02307d08] flex flex-col gap-[20px] w-full text-start"
            >
              <div data-node-id="1177:6816" className="flex items-center gap-[14px] w-full">
                <div
                  data-node-id="1177:6817"
                  className="size-[48px] rounded-[12px] bg-[#e0f2fe] dark:bg-[#078bde]/20 flex items-center justify-center shrink-0"
                >
                  <Search className="size-[22px] text-[#078bde]" />
                </div>
                <div data-node-id="1177:6819" className="flex flex-col gap-[4px] min-w-0">
                  <h2
                    data-node-id="1177:6820"
                    className="font-bold text-[20px] leading-[1.25] tracking-[-0.4px] text-[#02307d] dark:text-[#7cc1f3]"
                  >
                    {isAr ? "البحث عن مريض" : "Search for a patient"}
                  </h2>
                  <p
                    data-node-id="1177:6821"
                    className="text-[13px] leading-[1.5] text-[#41474f] dark:text-[#94a3b8]"
                  >
                    {isAr
                      ? "استخدم الرقم القومي المكون من 14 رقماً أو معرّف Pulse ID أو الاسم الكامل."
                      : "Use a 14-digit National ID, Pulse ID or full patient name."}
                  </p>
                </div>
              </div>

              <div data-node-id="1177:6822" className="flex flex-col gap-[12px] w-full">
                <label
                  htmlFor="pharmacist-patient-lookup-input"
                  data-node-id="1177:6823"
                  className="text-[13px] font-semibold leading-[1.5] text-[#02307d] dark:text-[#fbfeff]"
                >
                  {isAr ? "اسم المريض أو معرّف Pulse ID" : "Full patient name"}
                </label>

                <div data-node-id="1177:6824" className="flex flex-col sm:flex-row gap-[12px] w-full">
                  <div className="relative flex-1">
                    <Search className="size-[18px] text-[#64748b] absolute start-[14px] top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="pharmacist-patient-lookup-input"
                      data-node-id="1177:6825"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={isAr ? "مثال: أحمد حسن أو PID..." : "Ahmed Hassan"}
                      className="w-full min-h-[48px] ps-[42px] pe-[14px] py-[12px] rounded-[8px] border border-[#d0deff] dark:border-[#3f4042] bg-white dark:bg-[#2b2b2b] text-[13px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#64748b] focus:outline-none focus:border-[#078bde]"
                    />
                  </div>
                  <button
                    type="submit"
                    data-node-id="1177:6828"
                    disabled={isSearching}
                    className="inline-flex items-center justify-center gap-[8px] px-[16px] py-[10px] min-h-[44px] rounded-[8px] bg-[#078bde] hover:bg-[#0677bf] border border-[#078bde] text-white text-[14px] font-semibold cursor-pointer disabled:opacity-60 shrink-0 transition-colors"
                  >
                    <Search className="size-[16px] shrink-0" />
                    <span>{isSearching ? (isAr ? "جارٍ البحث..." : "Searching...") : (isAr ? "بحث" : "Search")}</span>
                  </button>
                </div>

                <p
                  data-node-id="1177:6831"
                  className="text-[12px] leading-[1.5] text-[#64748b] dark:text-[#94a3b8]"
                >
                  {isAr
                    ? "للبحث بالرقم القومي، أدخل الأرقام الـ 14 كاملة. لا تُعرض المعرّفات الحساسة كاملة في النتائج."
                    : "For a National ID, enter all 14 digits. IDs are never shown in full in results."}
                </p>
              </div>
            </form>

            {/* Search Results (Figma 1177:6832) */}
            <div data-node-id="1177:6832" className="flex flex-col gap-[16px] w-full">
              <div data-node-id="1177:6833" className="flex items-center justify-between gap-3 w-full">
                <h2
                  data-node-id="1177:6834"
                  className="font-bold text-[22px] leading-[1.25] tracking-[-0.4px] text-[#02307d] dark:text-[#fbfeff]"
                >
                  {isAr ? "نتائج البحث" : "Search results"}
                </h2>
                <span
                  data-node-id="1177:6835"
                  className="px-[10px] py-[5px] rounded-full text-[11px] font-semibold leading-[1.3] bg-[#f3f9fe] dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#7cc1f3] shrink-0"
                >
                  {results.length} {isAr ? "نتائج" : "matches"}
                </span>
              </div>

              {query.trim() && (
                <p
                  data-node-id="1177:6837"
                  className="text-[14px] leading-[1.5] text-[#64748b] dark:text-[#94a3b8]"
                >
                  {isAr
                    ? `نتائج مطابقة لـ «${query.trim()}». تأكد من بيانات المريض قبل المتابعة.`
                    : `Matches for “${query.trim()}”. Confirm the patient’s details before continuing.`}
                </p>
              )}

              {results.length === 0 ? (
                <div className="bg-white dark:bg-[#232b3b] border border-dashed border-[#dde7ff] dark:border-[#3f4042] rounded-[16px] p-8 text-center text-sm text-[#64748b]">
                  {isAr
                    ? "ابحث بالاسم أو معرّف المريض لعرض النتائج."
                    : "Search by patient name, Pulse ID, or National ID to see matching patients."}
                </div>
              ) : (
                <div className="flex flex-col gap-[16px]">
                  {results.map((p) =>
                    selectedPatientId === p.id ? (
                      <PharmacistSelectedPatientCard
                        key={p.id}
                        patient={p}
                        profileHref={`/pharmacist/patient?id=${encodeURIComponent(p.id)}`}
                        isRequestSent={sentRequestPatientIds.has(p.id)}
                        onCancelSelection={() => setSelectedPatientId(null)}
                        onSubmitRequest={submitInlineAccessRequest}
                      />
                    ) : (
                      <PatientSearchResultCard
                        key={p.id}
                        patient={p}
                        profileHref={`/pharmacist/patient?id=${encodeURIComponent(p.id)}`}
                        selectLabel={isAr ? "اختيار المريض" : "Select Patient"}
                        isRtl={isRtl}
                        onSelect={(patient) => setSelectedPatientId(patient.id)}
                      />
                    )
                  )}
                </div>
              )}
            </div>

            <div className="bg-[#f3f9fe] dark:bg-[#1a2234] border border-[#dde7ff] dark:border-[#292b2f] rounded-[12px] p-4 flex items-start gap-3">
              <ShieldCheck className="size-5 text-[#078bde] shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-[#02307d] dark:text-[#7cc1f3]">
                  {isAr ? "خصوصية المريض أولاً" : "Patient privacy comes first"}
                </p>
                <p className="text-[#64748b] dark:text-[#94a3b8]">
                  {isAr
                    ? "تظهر نتائج البحث بيانات الهوية الأساسية فقط. اختر المريض لطلب موافقة الوصول إلى السجلات."
                    : "Search results show identity details only. Select a patient to see direct-access actions and request approval for restricted records."}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* My Patients (Figma 1177:7615) */
          <div className="space-y-4">
            <div>
              <h2 className="font-bold text-xl text-[#02307d] dark:text-[#fbfeff]">
                {isAr ? "المرضى ذوو الوصول المعتمد" : "Patients with access"}
              </h2>
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                {isAr
                  ? "اختر مريضاً لعرض السجلات المعتمدة أو فتح سجل الوصفات."
                  : "Select a patient to view approved records or open their prescriptions."}
              </p>
            </div>
            <div className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] overflow-hidden">
              {isLoadingMyPatients ? (
                <div className="p-10 text-center text-sm text-[#64748b]">
                  {isAr ? "جارٍ تحميل المرضى..." : "Loading authorized patients..."}
                </div>
              ) : effectiveMyPatients.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                  {isAr
                    ? "لا يوجد مرضى معتمدون حالياً. استخدم البحث عن مريض لإرسال طلب وصول."
                    : "No authorized patients yet. Use Find Patient to send an access request."}
                </div>
              ) : (
                <div className="divide-y divide-[#e9effd] dark:divide-[#292b2f]">
                  {effectiveMyPatients.map((p) => (
                    <div
                      key={p.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="size-11 rounded-xl bg-[#e0f2fe] dark:bg-[#078bde]/20 text-[#02307d] dark:text-[#7cc1f3] font-bold text-sm flex items-center justify-center shrink-0">
                          {p.name
                            .split(/\s+/)
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/pharmacist/patient?id=${encodeURIComponent(p.id)}`}
                              className="font-bold text-sm sm:text-base text-[#02307d] dark:text-[#fbfeff] hover:text-[#078bde] hover:underline"
                            >
                              {p.name}
                            </Link>
                            <span dir="ltr" className="text-xs font-mono text-[#64748b] break-all">{p.id}</span>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              {p.statusLabel}
                            </span>
                          </div>
                          {p.categories && (
                            <p className="text-xs text-[#64748b] mt-0.5">{p.categories}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <Link
                          href={`/pharmacist/patient?id=${encodeURIComponent(p.id)}`}
                          className="px-4 h-9 rounded-[8px] border border-[#dde7ff] dark:border-[#3f4042] flex items-center text-xs font-semibold text-[#02307d] dark:text-[#fbfeff] hover:bg-slate-50"
                        >
                          {isAr ? "عرض الملف" : "View Profile"}
                        </Link>
                        <Link
                          href={`/pharmacist/prescriptions`}
                          className="px-4 h-9 rounded-[8px] bg-[#078bde] hover:bg-[#0677bf] flex items-center text-xs font-semibold text-white"
                        >
                          {isAr ? "السجل" : "History"}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search, ShieldCheck, ArrowRight, X, Check } from "lucide-react";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { PharmacistPortalHub } from "@/features/pharmacist/pharmacist-portal-hub";
import { Footer } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import { DashboardService, PatientService, RequestsService } from "@/lib/api";
import type { DashboardDoctorPatientItem, UserAddUpdateDTO } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";

interface PharmacistHubPatientCard {
  id: string;
  name: string;
  ageText: string;
  sexText: string;
  location: string;
  statusLabel: string;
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

const REQUESTABLE_CATEGORIES = [
  { token: "Prescription", labelEn: "Prescriptions", labelAr: "الوصفات الطبية" },
  { token: "OTC", labelEn: "OTC Dispensing", labelAr: "الأدوية بدون وصفة (OTC)" },
  { token: "LabTests", labelEn: "Lab Results", labelAr: "التحاليل المخبرية" },
  { token: "RadiologyTests", labelEn: "Radiology & X-rays", labelAr: "الأشعة" },
];

function computeAge(dob?: string | null): string {
  if (!dob) return "—";
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return "—";
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1;
  return age > 0 && age < 130 ? `${age} Yrs` : "—";
}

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

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<PharmacistHubPatientCard[]>(() =>
    isDemo ? DEMO_SEARCH_RESULTS : []
  );
  const [myPatients, setMyPatients] = useState<PharmacistHubPatientCard[]>(() =>
    isDemo ? DEMO_MY_PATIENTS : []
  );
  const [isSearching, setIsSearching] = useState(false);
  const [myPatientsLoadedKey, setMyPatientsLoadedKey] = useState<string>("");
  const myPatientsKey = mode === "my-patients" && !isDemo && userId ? `${userId}:${isAr}` : "static";
  const isLoadingMyPatients = myPatientsKey !== "static" && myPatientsLoadedKey !== myPatientsKey;
  const effectiveMyPatients = isDemo ? DEMO_MY_PATIENTS : myPatients;
  const [selectedPatient, setSelectedPatient] = useState<PharmacistHubPatientCard | null>(null);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Prescription", "OTC"]);
  const [requestNote, setRequestNote] = useState("");
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [sentRequestPatientIds, setSentRequestPatientIds] = useState<Set<string>>(() => new Set());

  const runSearch = async (searchText: string) => {
    const q = searchText.trim();
    if (!q) return;
    setFeedback(null);
    if (isDemo) {
      const lowered = q.toLowerCase();
      setResults(
        DEMO_SEARCH_RESULTS.filter(
          (p) =>
            p.name.toLowerCase().includes(lowered) ||
            p.id.toLowerCase().includes(lowered)
        )
      );
      return;
    }
    setIsSearching(true);
    try {
      const list: UserAddUpdateDTO[] = await PatientService.searchPatients(q, 1, 15);
      setResults(
        list.map((p) => ({
          id: p.id || "",
          name: p.nameEn || p.nameAr || p.id || (isAr ? "مريض" : "Patient"),
          ageText: computeAge(p.birthDate),
          sexText: p.genderTypeId === 2 ? (isAr ? "أنثى" : "Female") : p.genderTypeId === 1 ? (isAr ? "ذكر" : "Male") : "—",
          location: p.cityNameEn || p.statesNameEn || p.address || "—",
          statusLabel: isAr ? "هوية موثقة" : "Verified identity",
        })).filter((x) => Boolean(x.id))
      );
    } catch (err) {
      setResults([]);
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : isAr
            ? "تعذر البحث عن المرضى."
            : "Failed to search patients.",
      });
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (mode !== "find" || !initialQuery.trim() || isDemo) return;
    let active = true;
    PatientService.searchPatients(initialQuery.trim(), 1, 15)
      .then((list: UserAddUpdateDTO[]) => {
        if (!active) return;
        setResults(
          list.map((p) => ({
            id: p.id || "",
            name: p.nameEn || p.nameAr || p.id || (isAr ? "مريض" : "Patient"),
            ageText: computeAge(p.birthDate),
            sexText: p.genderTypeId === 2 ? (isAr ? "أنثى" : "Female") : p.genderTypeId === 1 ? (isAr ? "ذكر" : "Male") : "—",
            location: p.cityNameEn || p.statesNameEn || p.address || "—",
            statusLabel: isAr ? "هوية موثقة" : "Verified identity",
          })).filter((x) => Boolean(x.id))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [mode, initialQuery, isDemo, isAr]);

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

  const toggleCategory = (token: string) => {
    setSelectedCategories((prev) =>
      prev.includes(token) ? prev.filter((c) => c !== token) : [...prev, token]
    );
  };

  const handleSendAccessRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    if (selectedCategories.length === 0) {
      setFeedback({
        type: "error",
        message: isAr ? "اختر فئة واحدة على الأقل." : "Select at least one category.",
      });
      return;
    }
    if (isDemo) {
      setSentRequestPatientIds((prev) => new Set(prev).add(selectedPatient.id));
      setRequestModalOpen(false);
      setFeedback({
        type: "success",
        message: isAr ? "تمت محاكاة إرسال طلب الوصول في الوضع التجريبي." : "Access request simulated in Demo Mode.",
      });
      return;
    }
    if (!userId) return;
    setIsSubmittingRequest(true);
    setFeedback(null);
    const res = await RequestsService.create({
      patientId: selectedPatient.id,
      doctorId: userId,
      statusId: 1,
      permissionLevel: "View",
      categories: selectedCategories.join(","),
      note: requestNote.trim() || "Pharmacist access request for safe dispensing review.",
      reason: requestNote.trim() || "Pharmacist access request for safe dispensing review.",
      date: new Date().toISOString(),
    });
    setIsSubmittingRequest(false);
    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.error || (isAr ? "فشل إرسال طلب الوصول." : "Failed to send access request."),
      });
      return;
    }
    setSentRequestPatientIds((prev) => new Set(prev).add(selectedPatient.id));
    setRequestModalOpen(false);
    setFeedback({
      type: "success",
      message: isAr
        ? "تم إرسال طلب الوصول بنجاح وهو الآن بانتظار موافقة المريض."
        : "Access request sent and awaiting patient approval.",
    });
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
        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border ${
              feedback.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300"
                : "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {mode === "find" ? (
          <>
            {/* Search Box (Figma 1177:6735) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runSearch(query);
              }}
              className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-6 shadow-xs space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="size-10 rounded-xl bg-[#e0f2fe] dark:bg-[#078bde]/20 flex items-center justify-center shrink-0">
                  <Search className="size-5 text-[#078bde]" />
                </div>
                <div>
                  <h2 className="font-bold text-lg text-[#02307d] dark:text-[#7cc1f3]">
                    {isAr ? "البحث عن مريض" : "Search for a patient"}
                  </h2>
                  <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                    {isAr
                      ? "استخدم الرقم القومي المكون من 14 رقماً أو معرّف Pulse ID أو الاسم الكامل."
                      : "Use a 14-digit National ID, Pulse ID or full patient name."}
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="size-4 text-[#078bde] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={isAr ? "مثال: أحمد حسن أو PID..." : "Ahmed Hassan or Pulse ID"}
                    className="w-full h-11 ps-10 pe-4 rounded-[8px] border border-[#d0deff] dark:border-[#3f4042] bg-white dark:bg-[#2b2b2b] text-sm text-[#01091e] dark:text-[#fbfeff]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching}
                  className="px-6 h-11 rounded-[8px] bg-[#078bde] hover:bg-[#0677bf] text-white text-sm font-semibold cursor-pointer disabled:opacity-60 shrink-0"
                >
                  {isSearching ? (isAr ? "جارٍ البحث..." : "Searching...") : (isAr ? "بحث" : "Search")}
                </button>
              </div>
            </form>

            {/* Selected Patient Card (Figma 1177:7000) */}
            {selectedPatient && (
              <div
                data-node-id="1177:7000"
                className="bg-white dark:bg-[#232b3b] border-[1.5px] border-[#078bde] rounded-[16px] p-6 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#078bde]">
                    {isAr ? "المريض المحدد" : "Selected patient"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {sentRequestPatientIds.has(selectedPatient.id)
                      ? (isAr ? "تم إرسال الطلب" : "Request sent")
                      : (isAr ? "محدد" : "Selected")}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="size-12 rounded-xl bg-[#dbeafe] dark:bg-[#078bde]/20 text-[#02307d] dark:text-[#7cc1f3] font-bold flex items-center justify-center shrink-0">
                    {selectedPatient.name
                      .split(/\s+/)
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-base text-[#02307d] dark:text-[#fbfeff]">{selectedPatient.name}</p>
                    <p dir="ltr" className="text-xs font-mono text-[#64748b] break-all">{selectedPatient.id}</p>
                    <p className="text-xs text-[#64748b]">
                      {selectedPatient.ageText} • {selectedPatient.sexText} • {selectedPatient.location}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href={`/pharmacist/patient?id=${encodeURIComponent(selectedPatient.id)}`}
                    className="h-10 rounded-[8px] border border-[#dde7ff] dark:border-[#3f4042] flex items-center justify-center text-sm font-semibold text-[#02307d] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#2b3446]"
                  >
                    {isAr ? "عرض الملف" : "View Profile"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setRequestModalOpen(true)}
                    className="h-10 rounded-[8px] bg-[#078bde] hover:bg-[#0677bf] text-white text-sm font-semibold cursor-pointer"
                  >
                    {isAr ? "طلب صلاحية الوصول" : "Request Access"}
                  </button>
                </div>
              </div>
            )}

            {/* Search Results */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-xl text-[#02307d] dark:text-[#fbfeff]">
                  {isAr ? "نتائج البحث" : "Search results"}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#e0f2fe] text-[#078bde]">
                  {results.length} {isAr ? "نتائج" : "matches"}
                </span>
              </div>

              {results.length === 0 ? (
                <div className="bg-white dark:bg-[#232b3b] border border-dashed border-[#dde7ff] dark:border-[#3f4042] rounded-[16px] p-8 text-center text-sm text-[#64748b]">
                  {isAr
                    ? "ابحث بالاسم أو معرّف المريض لعرض النتائج."
                    : "Search by patient name, Pulse ID, or National ID to see matching patients."}
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((p) => (
                    <div
                      key={p.id}
                      className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="size-12 rounded-xl bg-[#dbeafe] dark:bg-[#078bde]/20 text-[#02307d] dark:text-[#7cc1f3] font-bold flex items-center justify-center shrink-0">
                          {p.name
                            .split(/\s+/)
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-bold text-base text-[#02307d] dark:text-[#fbfeff]">{p.name}</p>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                              {p.statusLabel}
                            </span>
                          </div>
                          <p dir="ltr" className="text-xs font-mono text-[#64748b] break-all">{p.id}</p>
                          <p className="text-xs text-[#64748b]">
                            {p.ageText} • {p.sexText} • {p.location}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedPatient(p)}
                        className="inline-flex items-center justify-center gap-1.5 px-5 h-10 rounded-[8px] bg-[#078bde] hover:bg-[#0677bf] text-white text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
                      >
                        <span>{isAr ? "اختيار المريض" : "Select Patient"}</span>
                        <ArrowRight className={`size-4 ${isRtl ? "rotate-180" : ""}`} />
                      </button>
                    </div>
                  ))}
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
          </>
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
                            <p className="font-bold text-sm sm:text-base text-[#02307d] dark:text-[#fbfeff]">{p.name}</p>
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

      {/* Request Access Modal (Figma 1177:7000) */}
      {requestModalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSendAccessRequest}
            role="dialog"
            aria-modal="true"
            className="bg-white dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#02307d] text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                {isAr ? "طلب صلاحية الوصول" : "Request access"}
              </h3>
              <button
                type="button"
                onClick={() => setRequestModalOpen(false)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                {isAr
                  ? "اختر الفئات المطلوبة. يجب موافقة المريض قبل عرض هذه السجلات."
                  : "Choose the categories needed. The patient must approve before you can view these records."}
              </p>
              <div className="space-y-2">
                {REQUESTABLE_CATEGORIES.map((cat) => {
                  const active = selectedCategories.includes(cat.token);
                  return (
                    <button
                      key={cat.token}
                      type="button"
                      onClick={() => toggleCategory(cat.token)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? "bg-[#e0f2fe] border-[#078bde] text-[#02307d] dark:bg-[#078bde]/20 dark:text-[#7cc1f3]"
                          : "bg-white dark:bg-[#2b2b2b] border-[#dde7ff] dark:border-[#3f4042]"
                      }`}
                    >
                      <span>{isAr ? cat.labelAr : cat.labelEn}</span>
                      {active && <Check className="size-4 text-[#078bde]" />}
                    </button>
                  );
                })}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">
                  {isAr ? "سبب الطلب (اختياري)" : "Reason (optional)"}
                </label>
                <textarea
                  rows={2}
                  value={requestNote}
                  onChange={(e) => setRequestNote(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-[#dde7ff] dark:border-[#3f4042] bg-white dark:bg-[#2b2b2b] text-xs"
                  placeholder={
                    isAr
                      ? "مثال: مراجعة الأدوية قبل الصرف..."
                      : "e.g., Verify medication history before dispensing..."
                  }
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#e9effd] dark:border-[#292b2f]">
                <button
                  type="button"
                  onClick={() => setRequestModalOpen(false)}
                  className="px-4 h-9 rounded-lg border border-[#dde7ff] dark:border-[#3f4042] text-xs font-semibold cursor-pointer"
                >
                  {isAr ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingRequest}
                  className="px-4 h-9 rounded-lg bg-[#078bde] hover:bg-[#0677bf] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {isSubmittingRequest
                    ? (isAr ? "جارٍ الإرسال..." : "Sending...")
                    : (isAr ? "إرسال طلب الوصول" : "Send Access Request")}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <Footer />
    </div>
  );
}

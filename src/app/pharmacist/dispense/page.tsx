"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { AiMedicalAssistantDrawer } from "@/features/pharmacist/ai-medical-assistant-drawer";
import { Footer } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import {
  PharmacyService,
  formatClinicianDisplayName,
  resolveClinicianMap,
} from "@/lib/api";
import { Check, X, ShieldCheck, Printer, ArrowRight, ArrowLeft } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";

interface PrescriptionOption {
  id: string;
  rxNumber: string;
  doctor: string;
  specialty: string;
  clinic: string;
  date: string;
  medCount: number;
  status: "Pending Dispensing" | "Partially Dispensed";
  statusVariant: "sky" | "emerald";
  medicationsText: string;
}

interface MedicationItem {
  id: string;
  name: string;
  regimen: string;
  prescribedText: string;
  instructions: string;
  quantity: number;
  excluded: boolean;
  canExclude: boolean;
}

function DispensingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, dir, isRtl, language } = useLanguage();
  const t = dict.pharmacist.dispense;
  const common = dict.common;
  const { isDemo, userId, userName } = useAuth();
  const stepParam = searchParams.get("step");
  const rxParam = searchParams.get("rx") || searchParams.get("id") || "";
  const patientParam = searchParams.get("patient") || "";
  
  // Steps:
  // 0: Select Prescription & AI Safety Review (Figma 609:11294)
  // 1: Medication Review & Exclusions (Figma 609:11520)
  // 2: Dispensing Confirmation (Figma 609:11720)
  const initialStep = stepParam === "2" ? 2 : stepParam === "1" ? 1 : isDemo && !stepParam ? 1 : 0;
  const [currentStep, setCurrentStep] = useState<number>(initialStep);

  const [selectedRxId, setSelectedRxId] = useState<string>(() => rxParam || (isDemo ? "RX-2026-9042" : ""));
  const [alertsAcknowledged, setAlertsAcknowledged] = useState<boolean>(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState<boolean>(false);
  const [confirmedModalOpen, setConfirmedModalOpen] = useState<boolean>(false);
  const [isDispensing, setIsDispensing] = useState<boolean>(false);
  const [liveNotice, setLiveNotice] = useState<string | null>(null);
  const [liveRxOptions, setLiveRxOptions] = useState<PrescriptionOption[]>([]);

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    PharmacyService.getIncomingPrescriptions({
      patientId: patientParam || undefined,
      pageNumber: 1,
      pageSize: 50,
    })
      .then(async (res) => {
        if (!active) return;
        const rows = res.result || [];
        const clinicianMap = await resolveClinicianMap(
          rows
            .filter((r) => !r.doctorNameEn?.trim() && !r.doctorNameAr?.trim())
            .map((r) => r.doctorId)
        );
        if (!active) return;
        setLiveRxOptions(
          rows.map((r, idx) => {
            const resolvedDoc = r.doctorId?.trim()
              ? clinicianMap[r.doctorId.trim().toLowerCase()]
              : undefined;
            return {
              id: String(r.id ?? `RX-${idx + 1}`),
              rxNumber: r.receiptNumber || `RX-${r.id ?? idx + 1}`,
              doctor:
                formatClinicianDisplayName(resolvedDoc, language, {
                  inlineNameEn: r.doctorNameEn,
                  inlineNameAr: r.doctorNameAr,
                  roleHint: "doctor",
                  fallbackLabel: dict.pharmacist.prescriptions.prescribedDoctor,
                }) || dict.pharmacist.prescriptions.prescribedDoctor,
              specialty: resolvedDoc?.specialization || t.unknownPrescriber,
              clinic: r.pharmacyName || resolvedDoc?.clinicHospital || "PulseID Clinic",
              date: r.date ? String(r.date).slice(0, 10) : t.recent,
              medCount: 1,
              status: r.statusId === 4 ? "Partially Dispensed" : "Pending Dispensing",
              statusVariant: r.statusId === 4 ? "emerald" : "sky",
              medicationsText: r.name || t.prescriptionLabel,
            };
          })
        );
      })
      .catch(() => {
        // Surface empty state honestly if unavailable
      });
    return () => {
      active = false;
    };
  }, [
    isDemo,
    patientParam,
    language,
    dict.pharmacist.prescriptions.prescribedDoctor,
    t.prescriptionLabel,
    t.recent,
    t.unknownPrescriber,
  ]);

  // AI Assistant interactive state (Step 0)
  const [aiQuestion, setAiQuestion] = useState<string>("");
  const [aiResponse, setAiResponse] = useState<string>(() =>
    isDemo
      ? "Current medicines: Metformin 500 mg twice daily and lisinopril 10 mg daily [1].\nAllergy: Ibuprofen — hives [2].\nHistory: Type 2 diabetes and hypertension [3].\nSelected potassium chloride may raise potassium with lisinopril. Confirm monitoring with the prescriber [1,4]. No recent laboratory results are in the authorized record set."
      : t.aiInactiveNotice
  );
  const [activeQuestionTitle, setActiveQuestionTitle] = useState<string>(() =>
    isDemo ? t.questionHistory : t.liveScreeningStatus
  );

  const demoPrescriptions: PrescriptionOption[] = [
    {
      id: "RX-2026-9042",
      rxNumber: "RX-2026-9042",
      doctor: "Dr. Mohamed Ahmed",
      specialty: "Cardiology",
      clinic: "Al Shifa Medical Center",
      date: "Nov 10, 2026",
      medCount: 3,
      status: "Pending Dispensing",
      statusVariant: "sky",
      medicationsText: "Amoxicillin 500 mg, Potassium chloride 10 mEq, Lisinopril 10 mg",
    },
    {
      id: "RX-2026-9018",
      rxNumber: "RX-2026-9018",
      doctor: "Dr. Mohamed Ali",
      specialty: "Internal Medicine",
      clinic: "Cairo Medical Clinic",
      date: "Nov 08, 2026",
      medCount: 2,
      status: "Pending Dispensing",
      statusVariant: "sky",
      medicationsText: "Metformin 500 mg, Atorvastatin 20 mg",
    },
    {
      id: "RX-2026-8975",
      rxNumber: "RX-2026-8975",
      doctor: "Dr. Sara Mahmoud",
      specialty: "Dermatology",
      clinic: "Al Noor Clinic",
      date: "Nov 05, 2026",
      medCount: 4,
      status: "Partially Dispensed",
      statusVariant: "emerald",
      medicationsText: "Hydrocortisone cream, Cetirizine 10 mg, Multivitamin",
    },
  ];

  const prescriptions: PrescriptionOption[] = isDemo ? demoPrescriptions : liveRxOptions;
  const displayPrescriptionDate = (value: string) =>
    value === t.recent ? t.recent : formatDate(value, language);

  const selectedPrescription =
    prescriptions.find((p) => p.id === selectedRxId || p.rxNumber === selectedRxId) ||
    prescriptions[0] || {
      id: selectedRxId || "—",
      rxNumber: "—",
      doctor: dict.pharmacist.patient.notProvided,
      specialty: "—",
      clinic: "—",
      date: "—",
      medCount: 0,
      status: "Pending Dispensing" as const,
      statusVariant: "sky" as const,
      medicationsText: t.noLivePrescriptions,
    };

  const DEMO_MEDICATIONS: MedicationItem[] = [
    {
      id: "med-1",
      name: "Amoxicillin 500 mg",
      regimen: "1 capsule • Three times daily • 7 days",
      prescribedText: "Prescribed: 21 capsules • Previously dispensed: 0",
      instructions: "Take after food. Complete the prescribed course.",
      quantity: 21,
      excluded: false,
      canExclude: false,
    },
    {
      id: "med-2",
      name: "Potassium chloride 10 mEq",
      regimen: "1 tablet • Once daily • 14 days",
      prescribedText: "Prescribed: 14 tablets • Previously dispensed: 0",
      instructions: "Take with food and a full glass of water. Do not crush.",
      quantity: 14,
      excluded: false,
      canExclude: true,
    },
    {
      id: "med-3",
      name: "Potassium chloride 10 mEq",
      regimen: "1 tablet • Once daily • 14 days",
      prescribedText: "Prescribed: 14 tablets • Previously dispensed: 0",
      instructions: "Take with food and a full glass of water. Do not crush.",
      quantity: 14,
      excluded: true, // Default to excluded to match design total (2 selected, 35 units total)
      canExclude: true,
    },
  ];

  // Medications state (Demo RX-2026-9042 vs live prescription items)
  const [medications, setMedications] = useState<MedicationItem[]>(() =>
    isDemo ? DEMO_MEDICATIONS : []
  );

  const demoResetKey = `${isDemo}:${userId ?? ""}`;
  const [prevDemoResetKey, setPrevDemoResetKey] = useState(demoResetKey);
  if (prevDemoResetKey !== demoResetKey) {
    setPrevDemoResetKey(demoResetKey);
    if (isDemo) {
      setSelectedRxId("RX-2026-9042");
      setMedications(DEMO_MEDICATIONS);
      setActiveQuestionTitle(t.questionHistory);
      setAiResponse(
        "Current medicines: Metformin 500 mg twice daily and lisinopril 10 mg daily [1].\nAllergy: Ibuprofen — hives [2].\nHistory: Type 2 diabetes and hypertension [3].\nSelected potassium chloride may raise potassium with lisinopril. Confirm monitoring with the prescriber [1,4]. No recent laboratory results are in the authorized record set."
      );
    } else {
      setLiveRxOptions([]);
      setSelectedRxId("");
      setMedications([]);
      setActiveQuestionTitle(t.liveScreeningStatus);
      setAiResponse(
        t.aiInactiveNotice
      );
    }
  }

  const toggleExclude = (id: string) => {
    setMedications((prev) =>
      prev.map((med) => (med.id === id ? { ...med, excluded: !med.excluded } : med))
    );
  };

  const activeMedications = medications.filter((m) => !m.excluded);
  const selectedMedCount = activeMedications.length;
  const totalUnits = activeMedications.reduce((sum, m) => sum + m.quantity, 0);

  const goToStep = (step: number) => {
    setCurrentStep(step);
    const params = new URLSearchParams(searchParams.toString());
    params.set("step", String(step));
    if (selectedRxId && !params.get("rx") && !params.get("id")) {
      params.set("rx", selectedRxId);
    }
    router.push(`/pharmacist/dispense?${params.toString()}`);
  };

  const handleSelectQuestion = (q: string) => {
    setActiveQuestionTitle(q);
    if (!isDemo) {
      setAiResponse(
        t.liveQueriesDisabled
      );
      return;
    }
    if (q.includes("conflict")) {
      setAiResponse(
        "Potential interaction identified [1,4]: Concurrent potassium chloride and lisinopril may increase serum potassium. Lisinopril reduces aldosterone, impairing potassium excretion. Clinical verification recommended."
      );
    } else if (q.includes("allergies")) {
      setAiResponse(
        "Verified allergy record [2]: Patient has a confirmed allergic reaction to Ibuprofen presenting as hives (urticaria). Avoid all NSAIDs unless explicitly cleared by allergist."
      );
    } else if (q.includes("safety concerns")) {
      setAiResponse(
        "Safety alert: 1 moderate interaction between Lisinopril and Potassium chloride [4]. Kidney function (eGFR/Creatinine) and electrolyte panel should be verified prior to chronic administration."
      );
    } else {
      setAiResponse(
        "Current medicines: Metformin 500 mg twice daily and lisinopril 10 mg daily [1].\nAllergy: Ibuprofen — hives [2].\nHistory: Type 2 diabetes and hypertension [3].\nSelected potassium chloride may raise potassium with lisinopril. Confirm monitoring with the prescriber [1,4]. No recent laboratory results are in the authorized record set."
      );
    }
  };

  const handleSendCustomQuestion = () => {
    if (!aiQuestion.trim()) return;
    setActiveQuestionTitle(aiQuestion);
    setAiResponse(
      isDemo
        ? `AI review for query: "${aiQuestion}"\nBased on authorized patient records [1-3], no additional contraindications were found beyond the documented ibuprofen allergy and potassium monitoring advisory.`
        : t.liveQueriesDisabled
    );
    setAiQuestion("");
  };

  return (
    <div
      className="min-h-screen bg-white dark:bg-[#01091e] text-[#41474f] dark:text-[#bacfd7] flex flex-col font-sans selection:bg-[#078bde]/30 selection:text-[#078bde]"
      data-node-id={
        currentStep === 0
          ? "609:11294"
          : currentStep === 1
          ? "609:11520"
          : "609:11720"
      }
      dir={dir}
      data-name={
        currentStep === 0
          ? "Dispensing body • Prescription Selection & AI Review"
          : currentStep === 1
          ? "Dispensing body • Medication Review & Exclusions"
          : "Dispensing Confirmation body"
      }
    >
      <PharmacistNavbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-6">
        <div className="flex flex-col gap-[20px] items-start w-full max-w-[1216px] mx-auto">
          {/* Breadcrumb Navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
            <div
              className="font-semibold text-sm leading-[20px] text-[#040a17] dark:text-[#fbfeff]"
              data-node-id="609:11295"
            >
              <Link href="/pharmacist" className="hover:text-[#078bde] transition-colors">
                {common.nav.home}
              </Link>
              {"  /  "}
              <Link
                href="/pharmacist/prescriptions"
                className="hover:text-[#078bde] transition-colors"
              >
                {dict.pharmacist.prescriptions.title}
              </Link>
              {"  /  "}
              <span className="text-[#040a17] dark:text-[#fbfeff]">{t.breadcrumbTitle}</span>
            </div>

            {/* Step Navigation Pill Indicator */}
            <div className="flex items-center gap-1.5 bg-[#f8fafc] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] p-1 rounded-xl text-xs font-medium">
              <button
                type="button"
                onClick={() => goToStep(0)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  currentStep === 0
                    ? "bg-[#008fe5] text-white font-semibold shadow-xs"
                    : "text-[#07377f] dark:text-[#7cc1f3] hover:bg-white dark:hover:bg-[#3f4042]"
                }`}
              >
                {t.step1}
              </button>
              <span className="text-slate-300 dark:text-[#4b5563]">{isRtl ? "‹" : "›"}</span>
              <button
                type="button"
                onClick={() => goToStep(1)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  currentStep === 1
                    ? "bg-[#008fe5] text-white font-semibold shadow-xs"
                    : "text-[#07377f] dark:text-[#7cc1f3] hover:bg-white dark:hover:bg-[#3f4042]"
                }`}
              >
                {t.step2}
              </button>
              <span className="text-slate-300 dark:text-[#4b5563]">{isRtl ? "‹" : "›"}</span>
              <button
                type="button"
                onClick={() => goToStep(2)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  currentStep === 2
                    ? "bg-[#008fe5] text-white font-semibold shadow-xs"
                    : "text-[#07377f] dark:text-[#7cc1f3] hover:bg-white dark:hover:bg-[#3f4042]"
                }`}
              >
                {t.step3}
              </button>
            </div>
          </div>

          {/* ============================================================== */}
          {/* STEP 0: Prescription Selection & AI Safety Review (Figma 609:11294) */}
          {/* ============================================================== */}
          {currentStep === 0 && (
            <div
              className="flex flex-col gap-[24px] items-start w-full"
              data-node-id="609:11294"
              data-name="Dispensing body"
            >
              {/* Screen heading (Figma 609:11296) */}
              <div
                className="flex flex-col gap-[4px] items-start w-full"
                data-node-id="609:11296"
                data-name="Screen heading"
              >
                <h1
                  className="font-semibold text-[28px] leading-[36px] text-[#07377f] dark:text-[#7cc1f3] w-full"
                  data-node-id="609:11297"
                >
                  {t.reviewTitle}
                </h1>
                <p
                  className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                  data-node-id="609:11298"
                >
                  {t.reviewDescription}
                </p>
              </div>

              {/* Patient and dispensing information (Figma 609:11299) */}
              <div
                className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full"
                data-node-id="609:11299"
                data-name="Patient and dispensing information"
              >
                <div
                  className="flex flex-col sm:flex-row gap-[16px] sm:gap-[12px] items-start sm:items-center w-full"
                  data-node-id="609:11300"
                  data-name="Patient identity and pharmacy"
                >
                  <div
                    className="relative rounded-[12px] size-[56px] shrink-0 overflow-hidden bg-slate-100 dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] flex items-center justify-center"
                    data-node-id="609:11301"
                    data-name="Pulse / Patient avatar"
                  >
                    {isDemo ? (
                      <img
                        alt="Ahmed Hassan"
                        className="absolute inset-0 object-cover rounded-[12px] size-full"
                        src="/assets/pharmacist/e36177f193c85b45ffc5c98695a3a33c15facbf4.png"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/assets/pharmacist/aa824485f5de52e1131d4a4b59799f31d35747b1.png";
                        }}
                      />
                    ) : (
                      <span className="font-bold text-sm text-[#02307d] dark:text-[#7cc1f3]">RX</span>
                    )}
                  </div>

                  <div
                    className="flex flex-col gap-[4px] items-start w-full sm:w-[440px]"
                    data-node-id="609:11302"
                    data-name="Patient identity"
                  >
                    <p
                      className="font-semibold text-[18px] leading-[26px] text-[#078bde] w-full"
                      data-node-id="609:11303"
                    >
                      {isDemo
                        ? "Ahmed Hassan"
                        : selectedPrescription.rxNumber !== "—"
                          ? t.patientForPrescription.replace("{id}", selectedPrescription.rxNumber)
                          : t.noPrescriptionSelected}
                    </p>
                    <p
                      className="font-normal text-xs leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full"
                      data-node-id="609:11304"
                    >
                      {isDemo
                        ? `PT-10482 • ${dict.pharmacist.profile.male}, 48 ${dict.pharmacist.patient.years} • ${dict.pharmacist.patient.nationalIdLabel} ••••••4821`
                        : t.livePrescriptionWorkflow}
                    </p>
                  </div>

                  <div
                    className="flex flex-1 flex-col gap-[4px] items-start min-w-[200px]"
                    data-node-id="609:11305"
                    data-name="Pharmacy identity"
                  >
                    <p
                      className="font-semibold text-base leading-[26px] text-[#078bde] w-full"
                      data-node-id="609:11306"
                    >
                      {isDemo ? "Al Shifa Pharmacy" : "PulseID Live Pharmacy"}
                    </p>
                    <p
                      className="font-normal text-xs leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full"
                      data-node-id="609:11307"
                    >
                      {isDemo
                        ? `${t.actualPharmacist}: Mohamed Ali • PH-2841`
                        : `${t.dispensingPharmacist}: ${userName || common.nav.fallbackUser.pharmacist}${userId ? ` • ${userId}` : ""}`}
                    </p>
                  </div>
                </div>

                <p
                  className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                  data-node-id="609:11308"
                >
                  {t.authorizedAccess}
                </p>

                {/* Dispensing type buttons */}
                <div
                  className="flex gap-[12px] items-center w-full pt-1"
                  data-node-id="609:11309"
                  data-name="Dispensing type"
                >
                  <p
                    className="font-semibold text-sm leading-[20px] text-[#078bde] whitespace-nowrap"
                    data-node-id="609:11310"
                  >
                    {t.dispensingType}
                  </p>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(0)}
                    className="bg-[#008fe5] text-white font-semibold text-sm leading-[20px] h-[40px] w-[164px] rounded-[8px] flex items-center justify-center cursor-pointer shadow-xs transition-opacity"
                    data-node-id="609:11311"
                    data-name="@modeRx"
                  >
                    {t.prescription}
                  </button>
                  <Link
                    href="/pharmacist/otc"
                    className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] text-[#07377f] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] font-semibold text-sm leading-[20px] h-[40px] w-[104px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                    data-node-id="609:11312"
                    data-name="@modeOtc"
                  >
                    {t.otc}
                  </Link>
                </div>

                <div className="pt-1">
                  <p
                    className="font-semibold text-sm leading-[20px] text-[#078bde] w-full"
                    data-node-id="609:11313"
                  >
                    {t.prescriptionLabel} • {selectedPrescription.rxNumber}
                  </p>
                  <p
                    className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                    data-node-id="609:11314"
                  >
                    {isDemo
                      ? t.prescriptionCreator
                      : t.prescriberSummary.replace("{name}", selectedPrescription.doctor)}
                  </p>
                </div>
              </div>

              {/* Medication workspace and AI assistant (Figma 609:11315) */}
              <div
                className="flex flex-col lg:flex-row gap-[24px] items-start w-full"
                data-node-id="609:11315"
                data-name="Medication workspace and AI assistant"
              >
                {/* Left Column: Available Prescriptions */}
                <div
                  className="flex flex-1 flex-col gap-[16px] items-start w-full min-w-0"
                  data-node-id="609:11316"
                  data-name="Section - LEFT COLUMN: Available Prescriptions (8 Cols)"
                >
                  <div
                    className="flex flex-col gap-[2px] items-start w-full"
                    data-node-id="609:11317"
                    data-name="Header for Section"
                  >
                    <div
                      className="font-bold text-base leading-normal text-[#01091e] dark:text-[#fbfeff] w-full"
                      data-node-id="609:11319"
                    >
                      {t.availablePrescriptions}
                    </div>
                    <div
                      className="font-normal text-xs leading-normal text-[#41474f] dark:text-[#bacfd7] w-full"
                      data-node-id="609:11321"
                    >
                      {t.selectPrescriptionHelp}
                    </div>
                  </div>

                  {/* Prescriptions Container */}
                  <div
                    className="flex flex-col gap-[14px] items-start w-full"
                    data-node-id="609:11322"
                    data-name="Prescriptions Container"
                  >
                    {prescriptions.map((rx) => {
                      const isSelected = selectedRxId === rx.id;
                      return (
                        <div
                          key={rx.id}
                          onClick={() => setSelectedRxId(rx.id)}
                          className={`bg-white dark:bg-[#3f4042] rounded-[16px] transition-all cursor-pointer w-full ${
                            isSelected
                              ? "border-2 border-[#078bde] p-[22px] shadow-[0px_0px_0px_1px_rgba(0,133,215,0.2),0px_1px_2px_0px_rgba(0,0,0,0.05)]"
                              : "border border-[#d8e5f2] dark:border-[#292b2f] p-[21px] hover:border-[#078bde]/40"
                          } flex flex-col gap-[14px] items-start relative`}
                          data-node-id={isSelected ? "609:11323" : "609:11356"}
                        >
                          <div className="flex items-start justify-between w-full">
                            <div className="flex gap-[12px] items-start">
                              <div className="flex flex-col items-start pt-[2px]">
                                {isSelected ? (
                                  <div className="bg-white dark:bg-[#3f4042] border-2 border-[#078bde] rounded-full size-[20px] flex items-center justify-center p-[2px]">
                                    <div className="bg-[#078bde] rounded-full size-[10px]" />
                                  </div>
                                ) : (
                                  <div className="bg-white dark:bg-[#3f4042] border border-[#cbd5e1] dark:border-[#292b2f] rounded-full size-[20px]" />
                                )}
                              </div>

                              <div className="flex flex-col gap-[4px] items-start max-w-lg">
                                <div className="flex flex-wrap gap-[8px] items-center w-full">
                                  <span className="font-bold text-sm text-[#078bde] whitespace-nowrap">
                                    {t.prescriptionNumber} {rx.rxNumber}
                                  </span>
                                  {rx.statusVariant === "sky" ? (
                                    <span className="bg-[#8ebfde]/20 dark:bg-[#078bde]/15 border border-[#02307d]/55 dark:border-[#078bde]/40 text-[#022a43] dark:text-[#7cc1f3] text-[11px] font-semibold px-[9px] py-[3px] rounded-[6px] whitespace-nowrap">
                                      {rx.status === "Pending Dispensing" ? t.pendingDispensing : common.status.partiallyDispensed}
                                    </span>
                                  ) : (
                                    <span className="bg-[#ecfdf5] dark:bg-emerald-950/60 border border-[#a7f3d0] dark:border-emerald-800/60 text-[#047857] dark:text-emerald-300 text-[11px] font-semibold px-[9px] py-[3px] rounded-[6px] whitespace-nowrap">
                                      {rx.status === "Pending Dispensing" ? t.pendingDispensing : common.status.partiallyDispensed}
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap gap-x-2 gap-y-1 items-center w-full text-xs">
                                  <span className="font-medium text-[#02307d] dark:text-[#7cc1f3] whitespace-nowrap">
                                    {rx.doctor}
                                  </span>
                                  <span className="text-[#cbd5e1]">•</span>
                                  <span className="font-normal text-[#41474f] dark:text-[#bacfd7] whitespace-nowrap">
                                    {rx.specialty}
                                  </span>
                                  <span className="text-[#cbd5e1]">•</span>
                                  <span className="font-normal text-[#41474f] dark:text-[#bacfd7] whitespace-nowrap">
                                    {rx.clinic}
                                  </span>
                                  <span className="text-[#cbd5e1]">•</span>
                                  <span className="font-medium text-[#41474f] dark:text-[#bacfd7] whitespace-nowrap">
                                    {displayPrescriptionDate(rx.date)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div
                              className={`flex flex-col items-start px-[11px] py-[5px] rounded-[8px] border shrink-0 ${
                                isSelected
                                  ? "bg-[#eff6ff] dark:bg-[#078bde]/15 border-[#dbeafe] dark:border-[#292b2f] text-[#078bde]"
                                  : "bg-[#f8fafc] dark:bg-[#2b2b2b] border-[#e2e8f0] dark:border-[#292b2f] text-[#41474f] dark:text-[#bacfd7]"
                              }`}
                            >
                              <span className="font-semibold text-xs whitespace-nowrap">
                                {t.medicationCount.replace("{count}", String(rx.medCount))}
                              </span>
                            </div>
                          </div>

                          <div className="border-t border-[#f1f5f9] dark:border-[#292b2f] pt-[13px] ps-[32px] w-full">
                            <p className="text-xs">
                              <span
                                className={`font-medium ${
                                  isSelected ? "text-[#078bde]" : "text-[#02307d] dark:text-[#7cc1f3]"
                                }`}
                              >
                                {t.medications}:
                              </span>
                              <span className="font-normal text-[#41474f] dark:text-[#bacfd7]">
                                {" "}{rx.medicationsText}
                              </span>
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    {/* Drug interactions & allergy review card (Figma 609:11418) */}
                    <div
                      className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full"
                      data-node-id="609:11418"
                      data-name="Drug interactions and allergies"
                    >
                      <p
                        className="font-semibold text-[18px] leading-[26px] text-[#078bde] w-full"
                        data-node-id="609:11419"
                      >
                        {t.drugInteractions}
                      </p>
                      {isDemo ? (
                        <>
                          <div
                            className="font-normal text-sm text-[#41474f] dark:text-[#bacfd7] space-y-0 w-full"
                            data-node-id="609:11420"
                          >
                            <p className="leading-[20px] m-0">
                              {t.verifiedAllergy}
                            </p>
                            <p className="leading-[20px] m-0">
                              {t.currentMedicines}
                            </p>
                          </div>

                          <div
                            className="flex flex-col gap-[4px] items-start w-full text-sm leading-[20px]"
                            data-node-id="609:11424"
                            data-name="Potential interaction detected"
                          >
                            <p
                              className="font-semibold text-[#ab4a05] dark:text-amber-300 w-full"
                              data-node-id="609:11425"
                            >
                              {t.moderateInteraction}
                            </p>
                            <p
                              className="font-normal text-[#41474f] dark:text-[#bacfd7] w-full"
                              data-node-id="609:11426"
                            >
                              {t.interactionGuidance}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setAiAssistantOpen(true)}
                            className="font-semibold text-sm leading-[20px] text-[#078bde] hover:underline cursor-pointer text-start"
                            data-node-id="609:11431"
                          >
                            {t.viewAlertSources}
                          </button>
                        </>
                      ) : (
                        <p className="font-normal text-sm text-[#41474f] dark:text-[#bacfd7] leading-[20px] w-full">
                          {t.noLiveAlerts}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => setAlertsAcknowledged(!alertsAcknowledged)}
                        className={`border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] h-[40px] px-4 flex items-center justify-center cursor-pointer transition-all w-full max-w-[752px] ${
                          alertsAcknowledged
                            ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300"
                            : "bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#41474f] dark:text-[#bacfd7]"
                        }`}
                        data-node-id="609:11435"
                        data-name="@acknowledge"
                      >
                        <span className="font-semibold text-sm leading-[20px] flex items-center gap-2">
                          <span className="text-base font-mono">
                            {alertsAcknowledged ? "☑" : "□"}
                          </span>
                          <span>{t.acknowledgeAlerts}</span>
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column: AI Medical Assistant • RAG (Figma 609:11436) */}
                <div
                  className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full lg:w-[384px] shrink-0"
                  data-node-id="609:11436"
                  data-name="AI Medical Assistant • RAG"
                >
                  <p
                    className="font-semibold text-[18px] leading-[26px] text-[#07377f] dark:text-[#7cc1f3] w-full"
                    data-node-id="609:11437"
                  >
                    {t.assistantTitle}
                  </p>
                  <p
                    className="font-semibold text-xs leading-[20px] text-[#008fe5] w-full"
                    data-node-id="609:11438"
                  >
                    {t.assistantBadge}
                  </p>
                  <p
                    className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                    data-node-id="609:11439"
                  >
                    {isDemo ? t.aiDemoNotice : t.aiInactiveNotice}
                  </p>

                  <p
                    className="font-semibold text-sm leading-[20px] text-[#07377f] dark:text-[#7cc1f3] w-full pt-1"
                    data-node-id="609:11440"
                  >
                    {activeQuestionTitle}
                  </p>

                  <div
                    className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] p-3 w-full"
                    data-node-id="609:11441"
                    data-name="AI-generated medication review"
                  >
                    <div
                      className="font-normal text-xs leading-[18px] text-[#41474f] dark:text-[#bacfd7] space-y-1"
                      data-node-id="609:11442"
                    >
                      <p className="font-semibold text-[10px] tracking-wider text-[#008fe5] uppercase mb-1">
                        {t.aiReview}
                      </p>
                      {aiResponse.split("\n").map((line, idx) => (
                        <p key={idx} className="mb-0">
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAiAssistantOpen(true)}
                    className="font-semibold text-sm leading-[20px] text-[#07377f] dark:text-[#7cc1f3] hover:underline cursor-pointer text-left"
                    data-node-id="609:11443"
                  >
                    {t.authorizedSources}
                  </button>

                  <p
                    className="font-semibold text-sm leading-[20px] text-[#07377f] dark:text-[#7cc1f3] w-full pt-1"
                    data-node-id="609:11446"
                  >
                    {t.suggestedQuestions}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectQuestion(
                        t.questionInteractions
                      )
                    }
                    className="bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] p-[12px] rounded-[8px] w-full text-left transition-colors cursor-pointer"
                    data-node-id="609:11447"
                  >
                    <p className="font-normal text-xs leading-[18px] text-[#07377f] dark:text-[#7cc1f3]">
                      {t.questionInteractions}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectQuestion(t.questionAllergies)
                    }
                    className="bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] p-[12px] rounded-[8px] w-full text-left transition-colors cursor-pointer"
                    data-node-id="609:11449"
                  >
                    <p className="font-normal text-xs leading-[18px] text-[#07377f] dark:text-[#7cc1f3]">
                      {t.questionAllergies}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectQuestion(t.questionHistory)
                    }
                    className="bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] p-[12px] rounded-[8px] w-full text-left transition-colors cursor-pointer"
                    data-node-id="609:11451"
                  >
                    <p className="font-normal text-xs leading-[18px] text-[#07377f] dark:text-[#7cc1f3]">
                      {t.questionHistory}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectQuestion(t.questionSafety)
                    }
                    className="bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] p-[12px] rounded-[8px] w-full text-left transition-colors cursor-pointer"
                    data-node-id="609:11453"
                  >
                    <p className="font-normal text-xs leading-[18px] text-[#07377f] dark:text-[#7cc1f3]">
                      {t.questionSafety}
                    </p>
                  </button>

                  <div className="w-full pt-1">
                    <input
                      type="text"
                      value={aiQuestion}
                      onChange={(e) => setAiQuestion(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendCustomQuestion()}
                      placeholder={t.assistantPlaceholder}
                      className="bg-white dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] p-[12px] rounded-[8px] w-full text-sm text-[#41474f] dark:text-[#bacfd7] placeholder-[#727272] focus:outline-none focus:border-[#008fe5]"
                      data-node-id="609:11455"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleSendCustomQuestion}
                    className="bg-[#008fe5] hover:bg-[#007cc7] text-white font-semibold text-sm leading-[20px] h-[40px] rounded-[8px] w-full flex items-center justify-center cursor-pointer transition-colors shadow-xs"
                    data-node-id="609:11459"
                  >
                    {t.sendQuestion}
                  </button>

                  <p
                    className="font-normal text-xs leading-[18px] text-[#727272] dark:text-[#8b8b8b] w-full pt-1"
                    data-node-id="609:11460"
                  >
                    {t.assistantDisclaimer}
                  </p>
                </div>
              </div>

              {/* Dispensing summary card (Figma 609:11461) */}
              <div
                className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full"
                data-node-id="609:11461"
                data-name="Dispensing summary"
              >
                <p
                  className="font-semibold text-[18px] leading-[26px] text-[#07377f] dark:text-[#7cc1f3] w-full"
                  data-node-id="609:11462"
                >
                  {t.dispensingSummary}
                </p>

                <div
                  className="flex flex-col sm:flex-row gap-[16px] sm:gap-[24px] items-start sm:items-center w-full"
                  data-node-id="609:11463"
                  data-name="Dispensing totals"
                >
                  <div
                    className="flex flex-col gap-[4px] items-start w-full sm:w-[240px]"
                    data-node-id="609:11464"
                    data-name="Total units to dispense"
                  >
                    <p className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b]">
                      {t.totalUnits}
                    </p>
                    <p
                      className="font-semibold text-[24px] leading-[36px] text-[#07377f] dark:text-[#7cc1f3]"
                      data-node-id="609:11466"
                    >
                      {selectedPrescription.medCount}
                    </p>
                  </div>

                  <div
                    className="flex flex-1 flex-col gap-[4px] items-start"
                    data-node-id="609:11467"
                    data-name="Reviewed alerts"
                  >
                    <p className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b]">
                      {t.interactionAlerts}
                    </p>
                    <p className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7]">
                      {alertsAcknowledged ? (
                        <span className="text-emerald-600 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                          <Check className="size-4" /> {t.acknowledgedAlert}
                        </span>
                      ) : (
                        t.pendingAlert
                      )}
                    </p>
                  </div>
                </div>

                <p
                  className="font-semibold text-sm leading-[20px] text-[#07377f] dark:text-[#7cc1f3] w-full whitespace-pre-wrap pt-1"
                  data-node-id="609:11470"
                >
                  {isDemo
                    ? "Mohamed Ali • Pharmacist PH-2841 \u00a0|\u00a0 Al Shifa Pharmacy"
                    : `${userName || common.nav.fallbackUser.pharmacist}${userId ? ` • ${userId}` : ""} | ${t.liveWorkspace}`}
                </p>

                <div
                  className="flex flex-col sm:flex-row gap-[12px] items-center w-full pt-1"
                  data-node-id="609:11473"
                  data-name="Review actions"
                >
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="bg-[#008fe5] hover:bg-[#007cc7] text-white font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[280px] rounded-[8px] flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
                    data-node-id="609:11474"
                  >
                    <span>{t.continueMedicationReview}</span>
                    <ArrowRight className="size-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => router.push("/pharmacist/prescriptions")}
                    className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#02307d] dark:text-[#7cc1f3] font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[140px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                    data-node-id="609:11475"
                  >
                    {common.actions.cancel}
                  </button>
                </div>
              </div>

              {/* Footer audit text (Figma 609:11476) */}
              <p
                className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                data-node-id="609:11476"
              >
                Pulse ID • {isDemo ? t.illustrativeAuditFooter : t.liveAuditFooter}
              </p>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 1: Medication Review & Exclusions (Figma 609:11520) */}
          {/* ============================================================== */}
          {currentStep === 1 && (
            <div
              className="flex flex-col gap-[24px] items-start w-full"
              data-node-id="609:11520"
              data-name="Dispensing body"
            >
              {/* Screen heading (Figma 609:11522) */}
              <div
                className="flex flex-col gap-[4px] items-start w-full"
                data-node-id="609:11522"
                data-name="Screen heading"
              >
                <h1
                  className="font-semibold text-[28px] leading-[36px] text-[#07377f] dark:text-[#7cc1f3] w-full"
                  data-node-id="609:11523"
                >
                  {t.reviewTitle}
                </h1>
                <p
                  className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                  data-node-id="609:11524"
                >
                  {t.step1Description}
                </p>
              </div>

              {/* Patient and dispensing information (Figma 609:11525) */}
              <div
                className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full"
                data-node-id="609:11525"
                data-name="Patient and dispensing information"
              >
                <div
                  className="flex flex-col sm:flex-row gap-[16px] sm:gap-[12px] items-start sm:items-center w-full"
                  data-node-id="609:11526"
                  data-name="Patient identity and pharmacy"
                >
                  <div
                    className="relative rounded-[12px] size-[56px] shrink-0 overflow-hidden bg-slate-100 dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] flex items-center justify-center"
                    data-node-id="609:11527"
                    data-name="Pulse / Patient avatar"
                  >
                      {isDemo ? (
                        <img
                          alt="Ahmed Hassan"
                          className="absolute inset-0 object-cover rounded-[12px] size-full"
                          src="/assets/pharmacist/e36177f193c85b45ffc5c98695a3a33c15facbf4.png"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/assets/pharmacist/aa824485f5de52e1131d4a4b59799f31d35747b1.png";
                          }}
                        />
                      ) : (
                        <span className="font-bold text-sm text-[#02307d] dark:text-[#7cc1f3]">RX</span>
                      )}
                  </div>

                  <div
                    className="flex flex-col gap-[4px] items-start w-full sm:w-[440px]"
                    data-node-id="609:11528"
                    data-name="Patient identity"
                  >
                    <p
                      className="font-semibold text-[18px] leading-[26px] text-[#078bde] w-full"
                      data-node-id="609:11529"
                    >
                      {isDemo
                        ? "Ahmed Hassan"
                        : selectedPrescription.rxNumber !== "—"
                          ? t.patientForPrescription.replace("{id}", selectedPrescription.rxNumber)
                          : t.noPrescriptionSelected}
                    </p>
                    <p
                      className="font-normal text-xs leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full"
                      data-node-id="609:11530"
                    >
                      {isDemo
                        ? `PT-10482 • ${dict.pharmacist.profile.male}, 48 ${dict.pharmacist.patient.years} • ${dict.pharmacist.patient.nationalIdLabel} ••••••4821`
                        : t.livePrescriptionWorkflow}
                    </p>
                  </div>

                  <div
                    className="flex flex-1 flex-col gap-[4px] items-start min-w-[200px]"
                    data-node-id="609:11531"
                    data-name="Pharmacy identity"
                  >
                    <p
                      className="font-semibold text-base leading-[26px] text-[#078bde] w-full"
                      data-node-id="609:11532"
                    >
                      {isDemo ? "Al Shifa Pharmacy" : "PulseID Live Pharmacy"}
                    </p>
                    <p
                      className="font-normal text-xs leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full"
                      data-node-id="609:11533"
                    >
                      {isDemo
                        ? `${t.actualPharmacist}: Mohamed Ali • PH-2841`
                        : `${t.dispensingPharmacist}: ${userName || common.nav.fallbackUser.pharmacist}${userId ? ` • ${userId}` : ""}`}
                    </p>
                  </div>
                </div>

                <p
                  className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                  data-node-id="609:11534"
                >
                  {t.authorizedAccess}
                </p>

                {/* Dispensing type buttons */}
                <div
                  className="flex gap-[12px] items-center w-full pt-1"
                  data-node-id="609:11535"
                  data-name="Dispensing type"
                >
                  <p
                    className="font-semibold text-sm leading-[20px] text-[#078bde] whitespace-nowrap"
                    data-node-id="609:11536"
                  >
                    {t.dispensingType}
                  </p>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(0)}
                    className="bg-[#008fe5] text-white font-semibold text-sm leading-[20px] h-[40px] w-[164px] rounded-[8px] flex items-center justify-center cursor-pointer shadow-xs transition-opacity"
                    data-node-id="609:11537"
                    data-name="@modeRx"
                  >
                    {t.prescription}
                  </button>
                  <Link
                    href="/pharmacist/otc"
                    className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] text-[#07377f] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] font-semibold text-sm leading-[20px] h-[40px] w-[104px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                    data-node-id="609:11538"
                    data-name="@modeOtc"
                  >
                    {t.otc}
                  </Link>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2 w-full">
                  <div>
                    <p
                      className="font-semibold text-sm leading-[20px] text-[#078bde]"
                      data-node-id="609:11539"
                    >
                      {t.prescriptionLabel} • {selectedPrescription.rxNumber}
                    </p>
                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b]"
                      data-node-id="609:11540"
                    >
                      {isDemo
                        ? t.prescriptionCreator
                        : t.prescriberSummary.replace("{name}", selectedPrescription.doctor)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => goToStep(0)}
                    className="text-xs font-semibold text-[#008fe5] hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <ArrowLeft className="size-3.5" />
                    <span>{t.changePrescription}</span>
                  </button>
                </div>
              </div>

              {/* Medication workspace (Figma 609:11541) */}
              <div
                className="flex flex-col gap-[20px] items-start w-full"
                data-node-id="609:11541"
                data-name="Medication workspace and AI assistant"
              >
                <div
                  className="flex flex-col gap-[20px] items-start w-full"
                  data-node-id="609:11542"
                  data-name="Medication and safety review"
                >
                  <div className="flex flex-col gap-[4px] items-start w-full">
                    <p
                      className="font-semibold text-[18px] leading-[26px] text-[#01091e] dark:text-[#fbfeff] w-full"
                      data-node-id="609:11543"
                    >
                      {t.selectedMedications}
                    </p>
                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                      data-node-id="609:11544"
                    >
                      {t.quantityHelp}
                    </p>
                  </div>

                  {/* Medication cards list */}
                  {medications.map((med, index) => {
                    return (
                      <div
                        key={med.id}
                        className={`bg-white dark:bg-[#3f4042] border ${
                          med.excluded && index !== 2 ? "border-slate-200 dark:border-[#292b2f] opacity-60 bg-slate-50/50 dark:bg-[#2b2b2b]" : "border-[#dde7ff] dark:border-[#292b2f]"
                        } drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full transition-all`}
                        data-node-id={
                          index === 0
                            ? "609:11545"
                            : index === 1
                            ? "609:11564"
                            : "609:11584"
                        }
                        data-name={`Medication ${index + 1}`}
                      >
                        <div
                          className="flex items-center w-full justify-between"
                          data-node-id={
                            index === 0
                              ? "609:11546"
                              : index === 1
                              ? "609:11565"
                              : "609:11585"
                          }
                          data-name="Medication title"
                        >
                          <div className="flex flex-col gap-[4px] items-start flex-1 min-w-0">
                            <p className="font-semibold text-[18px] leading-[26px] text-[#078bde]">
                              {med.name}
                            </p>
                            <p className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7]">
                              {med.regimen}
                            </p>
                          </div>
                        </div>

                        <p className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full">
                          {med.prescribedText}
                        </p>

                        <p className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full">
                          {med.instructions}
                        </p>

                        {med.canExclude && (
                          <button
                            type="button"
                            onClick={() => toggleExclude(med.id)}
                            className="font-semibold text-sm leading-[20px] text-[#078bde] hover:underline cursor-pointer text-left transition-colors"
                            data-node-id={index === 1 ? "609:11583" : "609:11603"}
                          >
                            {t.excludeMedication}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dispensing summary card (Figma 609:11658) */}
              <div
                className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full"
                data-node-id="609:11658"
                data-name="Dispensing summary"
              >
                <p
                  className="font-semibold text-[18px] leading-[26px] text-[#07377f] dark:text-[#7cc1f3] w-full"
                  data-node-id="609:11659"
                >
                  {t.dispensingSummary}
                </p>

                <div
                  className="flex flex-col sm:flex-row gap-[16px] sm:gap-[24px] items-start sm:items-center w-full"
                  data-node-id="609:11660"
                  data-name="Dispensing totals"
                >
                  <div
                    className="flex flex-col gap-[12px] items-start w-full sm:w-[240px]"
                    data-node-id="609:11661"
                    data-name="Selected medications"
                  >
                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b]"
                      data-node-id="609:11662"
                    >
                      {t.selectedMedicationsSummary}
                    </p>
                    <p
                      className="font-semibold text-[24px] leading-[36px] text-[#07377f] dark:text-[#7cc1f3]"
                      data-node-id="609:11663"
                    >
                      {selectedMedCount}
                    </p>
                  </div>

                  <div
                    className="flex flex-col gap-[12px] items-start w-full sm:w-[240px]"
                    data-node-id="609:11664"
                    data-name="Total units to dispense"
                  >
                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b]"
                      data-node-id="609:11665"
                    >
                      {t.totalUnits}
                    </p>
                    <p
                      className="font-semibold text-[24px] leading-[36px] text-[#07377f] dark:text-[#7cc1f3]"
                      data-node-id="609:11666"
                    >
                      {totalUnits}
                    </p>
                  </div>

                  <div
                    className="flex flex-1 flex-col gap-[12px] items-start leading-[20px]"
                    data-node-id="609:11667"
                    data-name="Reviewed alerts"
                  >
                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b]"
                      data-node-id="609:11668"
                    >
                      {t.interactionAlerts}
                    </p>
                    <p
                      className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7]"
                      data-node-id="609:11669"
                    >
                      {t.pendingAlert}
                    </p>
                  </div>
                </div>

                <p
                  className="font-semibold text-sm leading-[20px] text-[#07377f] dark:text-[#7cc1f3] w-full whitespace-pre-wrap pt-1"
                  data-node-id="609:11670"
                >
                  {isDemo
                    ? "Mohamed Ali • Pharmacist PH-2841 \u00a0|\u00a0 Al Shifa Pharmacy"
                    : `${userName || common.nav.fallbackUser.pharmacist}${userId ? ` • ${userId}` : ""} | ${t.liveWorkspace}`}
                </p>

                <div
                  className="flex flex-col sm:flex-row gap-[12px] items-center w-full pt-1"
                  data-node-id="609:11673"
                  data-name="Review actions"
                >
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="bg-[#008fe5] hover:bg-[#007cc7] text-white font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[280px] rounded-[8px] flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
                    data-node-id="609:11674"
                    data-name="@continue"
                  >
                    <span>{t.continueConfirmation}</span>
                    <ArrowRight className={`size-4 ${isRtl ? "rotate-180" : ""}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => goToStep(0)}
                    className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#02307d] dark:text-[#7cc1f3] font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[180px] rounded-[8px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <ArrowLeft className={`size-4 ${isRtl ? "rotate-180" : ""}`} />
                    <span>{t.backToStep1}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => router.push("/pharmacist/prescriptions")}
                    className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#727272] dark:text-[#8b8b8b] font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[120px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                    data-node-id="609:11675"
                    data-name="@cancel"
                  >
                    {common.actions.cancel}
                  </button>
                </div>
              </div>

              {/* Footer audit text (Figma 609:11676) */}
              <p
                className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                data-node-id="609:11676"
              >
                Pulse ID • {isDemo ? t.illustrativeAuditFooter : t.liveAuditFooter}
              </p>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 2: Dispensing Confirmation (Figma 609:11720) */}
          {/* ============================================================== */}
          {currentStep === 2 && (
            <div
              className="flex flex-col gap-[24px] items-start w-full"
              data-node-id="609:11720"
              data-name="Dispensing body"
            >
              {/* Confirmation heading (Figma 609:11722) */}
              <div
                className="flex flex-col gap-[4px] items-start w-full"
                data-node-id="609:11722"
                data-name="Confirmation heading"
              >
                <h1
                  className="font-semibold text-[28px] leading-[36px] text-[#07377f] dark:text-[#7cc1f3] w-full"
                  data-node-id="609:11723"
                >
                  {t.confirmationTitle}
                </h1>
                <p
                  className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                  data-node-id="609:11724"
                >
                  {t.step2Description} {isDemo ? "Dr. Mohamed Ahmed" : selectedPrescription.doctor}
                </p>
              </div>

              {/* Patient and classification (Figma 609:11732) */}
              <div
                className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col items-start p-[24px] rounded-[16px] w-full"
                data-node-id="609:11732"
                data-name="Patient and classification"
              >
                <div
                  className="flex gap-[12px] items-center w-full"
                  data-node-id="609:11733"
                  data-name="Patient summary"
                >
                  <div
                    className="relative rounded-[12px] size-[56px] shrink-0 overflow-hidden bg-slate-100 dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] flex items-center justify-center"
                    data-node-id="609:11734"
                    data-name="Pulse / Patient avatar"
                  >
                    {isDemo ? (
                      <img
                        alt="Ahmed Hassan"
                        className="absolute inset-0 object-cover rounded-[12px] size-full"
                        src="/assets/pharmacist/e36177f193c85b45ffc5c98695a3a33c15facbf4.png"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/assets/pharmacist/aa824485f5de52e1131d4a4b59799f31d35747b1.png";
                        }}
                      />
                    ) : (
                      <span className="font-bold text-sm text-[#02307d] dark:text-[#7cc1f3]">RX</span>
                    )}
                  </div>
                  <div
                    className="flex flex-1 flex-col gap-[4px] items-start min-w-0"
                    data-node-id="609:11735"
                    data-name="Patient summary facts"
                  >
                    <p
                      className="font-semibold text-[18px] leading-[26px] text-[#078bde] w-full"
                      data-node-id="609:11736"
                    >
                      {isDemo
                        ? "Ahmed Hassan"
                        : selectedPrescription.rxNumber !== "—"
                          ? t.patientForPrescription.replace("{id}", selectedPrescription.rxNumber)
                          : t.noPrescriptionSelected}
                    </p>
                    <p
                      className="font-normal text-xs leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full"
                      data-node-id="609:11737"
                    >
                      {isDemo
                        ? `${dict.pharmacist.patient.patientId} PT-10482 • ${dict.pharmacist.patient.nationalIdLabel} ••••••4821`
                        : t.livePrescriptionWorkflow}
                    </p>
                    <p
                      className="font-semibold text-sm leading-[20px] text-[#078bde] w-full"
                      data-node-id="609:11738"
                    >
                      {t.prescriptionLabel} • {selectedPrescription.rxNumber}
                    </p>
                  </div>
                </div>
              </div>

              {/* Final medication review (Figma 609:11739) */}
              <div
                className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full"
                data-node-id="609:11739"
                data-name="Final medication review"
              >
                <p
                  className="font-semibold text-[18px] leading-[26px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="609:11740"
                >
                  {t.medicationsBeingDispensed}
                </p>

                <p
                  className="font-semibold text-[18px] leading-[26px] text-[#02307d] dark:text-[#7cc1f3] w-full"
                  data-node-id="609:11741"
                >
                  {isDemo ? (
                    <>
                      <span>DR . Mohamed Ahmed </span>
                      <span className="text-[#bacfd7]">•</span>
                      <span> </span>
                      <span className="text-[#41474f] dark:text-[#bacfd7]">Cardiology </span>
                      <span className="text-[#bacfd7]">•</span>
                      <span className="font-normal text-[#41474f] dark:text-[#bacfd7]"> {formatDate("Nov 10, 2026", language)}</span>
                    </>
                  ) : (
                    <>
                      <span>{selectedPrescription.doctor}</span>
                      {selectedPrescription.specialty && (
                        <>
                          <span className="text-[#bacfd7]"> • </span>
                          <span className="text-[#41474f] dark:text-[#bacfd7]">{selectedPrescription.specialty}</span>
                        </>
                      )}
                      {selectedPrescription.date && (
                        <>
                          <span className="text-[#bacfd7]"> • </span>
                          <span className="font-normal text-[#41474f] dark:text-[#bacfd7]">{formatDate(selectedPrescription.date, language)}</span>
                        </>
                      )}
                    </>
                  )}
                </p>

                {/* Final medication 1 */}
                <div
                  className="flex flex-col gap-[8px] items-start w-full pt-1"
                  data-node-id="609:11742"
                  data-name="Final medication 1"
                >
                  <p
                    className="font-semibold text-[18px] leading-[26px] text-[#078bde] w-full"
                    data-node-id="609:11743"
                  >
                    {medications.filter((m) => !m.excluded)[0]?.name || (isDemo ? "Amoxicillin 500 mg" : t.selectedMedicationNone)}
                  </p>
                  {medications.filter((m) => !m.excluded).length > 0 && (
                    <>
                      <p
                        className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full"
                        data-node-id="609:11744"
                      >
                        {medications.filter((m) => !m.excluded)[0]?.regimen}
                      </p>
                      <div
                        className="flex gap-[12px] items-center w-full whitespace-nowrap"
                        data-node-id="609:11745"
                        data-name="Dispensed quantity"
                      >
                        <p
                          className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b]"
                          data-node-id="609:11746"
                        >
                          {t.quantityToDispense}
                        </p>
                        <p
                          className="font-semibold text-[18px] leading-[26px] text-[#078bde]"
                          data-node-id="609:11747"
                        >
                          {medications.filter((m) => !m.excluded)[0]?.quantity}
                        </p>
                      </div>
                      <p
                        className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full"
                        data-node-id="609:11748"
                      >
                        {medications.filter((m) => !m.excluded)[0]?.instructions}
                      </p>
                    </>
                  )}
                </div>

                {/* Additional active medications */}
                {medications
                  .filter((m) => !m.excluded)
                  .slice(1)
                  .map((med, idx) => (
                    <div
                      key={med.id}
                      className="flex flex-col gap-[8px] items-start w-full pt-2"
                      data-node-id={idx === 0 ? "609:11749" : undefined}
                      data-name={`Final medication ${idx + 2}`}
                    >
                      <p className="font-semibold text-[18px] leading-[26px] text-[#078bde] w-full">
                        {med.name}
                      </p>
                      <p className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full">
                        {med.regimen}
                      </p>
                      <div className="flex gap-[12px] items-center w-full whitespace-nowrap">
                        <p className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b]">
                          {t.quantityToDispense}
                        </p>
                        <p className="font-semibold text-[18px] leading-[26px] text-[#078bde]">
                          {med.quantity}
                        </p>
                      </div>
                      <p className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full">
                        {med.instructions}
                      </p>
                    </div>
                  ))}

                {/* Final totals */}
                <div
                  className="flex gap-[12px] items-center w-full whitespace-nowrap pt-3 border-t border-[#f1f5f9] dark:border-[#292b2f]"
                  data-node-id="609:11756"
                  data-name="Final totals"
                >
                  <p
                    className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b]"
                    data-node-id="609:11757"
                  >
                    {t.totalMedications}
                  </p>
                  <p
                    className="font-semibold text-base leading-[26px] text-[#078bde]"
                    data-node-id="609:11758"
                  >
                    {selectedMedCount}
                  </p>
                  <p
                    className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b] ml-4"
                    data-node-id="609:11759"
                  >
                    {t.totalUnits}
                  </p>
                  <p
                    className="font-semibold text-base leading-[26px] text-[#078bde]"
                    data-node-id="609:11760"
                  >
                    {totalUnits}
                  </p>
                </div>
              </div>

              {/* Reviewed safety alerts card (Figma 609:11761) */}
              <div
                className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full"
                data-node-id="609:11761"
                data-name="Reviewed safety alerts"
              >
                <p
                  className="font-semibold text-[18px] leading-[26px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="609:11762"
                >
                  {t.reviewedAlerts}
                </p>
                {isDemo ? (
                  <>
                    <p
                      className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full"
                      data-node-id="609:11763"
                    >
                      {t.pendingAlert}
                    </p>

                    <div
                      className="flex flex-col gap-[12px] items-start leading-[20px] text-sm w-full"
                      data-node-id="609:11764"
                      data-name="Moderate alert review"
                    >
                      <p
                        className="font-semibold text-[#ab4a05] dark:text-amber-300 w-full"
                        data-node-id="609:11765"
                      >
                        {t.moderateInteraction}
                      </p>
                      <p
                        className="font-normal text-[#41474f] dark:text-[#bacfd7] w-full"
                        data-node-id="609:11766"
                      >
                        {t.interactionGuidance}
                      </p>
                    </div>

                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                      data-node-id="609:11767"
                    >
                      {t.knownAllergy}
                    </p>
                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                      data-node-id="609:11768"
                    >
                      {t.safetyAcknowledged}
                    </p>
                  </>
                ) : (
                  <p className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full">
                    {t.noLiveInteractions}
                  </p>
                )}
              </div>

              {/* Pharmacist and pharmacy audit card (Figma 609:11769) */}
              <div
                className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full"
                data-node-id="609:11769"
                data-name="Pharmacist and pharmacy audit"
              >
                <p
                  className="font-semibold text-[18px] leading-[26px] text-[#01091e] dark:text-[#fbfeff] w-full"
                  data-node-id="609:11770"
                >
                  {t.pharmacistAudit}
                </p>

                <div
                  className="flex flex-col sm:flex-row gap-[16px] sm:gap-[12px] items-start sm:items-center w-full"
                  data-node-id="609:11771"
                  data-name="Audit identity and timestamp"
                >
                  <div
                    className="flex flex-1 flex-col gap-[4px] items-start min-w-[200px]"
                    data-node-id="609:11772"
                    data-name="Actual dispensing pharmacist"
                  >
                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                      data-node-id="609:11773"
                    >
                      {t.actualPharmacist}
                    </p>
                    <div
                      className="font-semibold text-sm text-[#078bde] w-full"
                      data-node-id="609:11774"
                    >
                      <p className="leading-[20px] mb-0">{isDemo ? "Mohamed Ali" : userName || common.nav.fallbackUser.pharmacist}</p>
                      <p className="leading-[20px]">{t.pharmacistId} {isDemo ? "PH-2841" : userId || "—"}</p>
                    </div>
                  </div>

                  <div
                    className="flex flex-1 flex-col gap-[4px] items-start min-w-[200px]"
                    data-node-id="609:11775"
                    data-name="Dispensing pharmacy"
                  >
                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                      data-node-id="609:11776"
                    >
                      {t.dispensingPharmacy}
                    </p>
                    <div
                      className="font-semibold text-sm text-[#078bde] w-full"
                      data-node-id="609:11777"
                    >
                      <p className="leading-[20px] mb-0">{isDemo ? "Al Shifa Pharmacy" : "PulseID Live Pharmacy"}</p>
                      <p className="leading-[20px]">{isDemo ? t.pharmacyIdLabel.replace("{id}", "PHR-0048") : t.liveWorkspace}</p>
                    </div>
                  </div>

                  <div
                    className="flex flex-1 flex-col gap-[4px] items-start min-w-[200px]"
                    data-node-id="609:11778"
                    data-name="Dispensing date & time"
                  >
                    <p
                      className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                      data-node-id="609:11779"
                    >
                      {t.dispensingDateTime}
                    </p>
                    <div
                      className="font-semibold text-sm text-[#078bde] w-full"
                      data-node-id="609:11780"
                    >
                      <p className="leading-[20px] mb-0">{formatDate("Nov 12, 2026", language)}</p>
                      <p className="leading-[20px]">11:18 AM • {t.exampleTimestamp}</p>
                    </div>
                  </div>
                </div>

                <p
                  className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full pt-1"
                  data-node-id="609:11781"
                >
                  {t.prescriptionCreator}
                </p>
                <p
                  className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                  data-node-id="609:11782"
                >
                  {t.separateIdentities}
                </p>
              </div>

              {/* Final confirmation actions (Figma 609:11783) */}
              <div
                className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full"
                data-node-id="609:11783"
                data-name="Final confirmation actions"
              >
                <p
                  className="font-semibold text-[18px] leading-[26px] text-[#07377f] dark:text-[#7cc1f3] w-full"
                  data-node-id="609:11784"
                >
                  {t.confirmOperation}
                </p>
                <p
                  className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full"
                  data-node-id="609:11785"
                >
                  {t.confirmWarning}
                </p>

                <div
                  className="flex flex-col sm:flex-row gap-[12px] items-center w-full pt-1"
                  data-node-id="609:11788"
                  data-name="Confirmation controls"
                >
                  <button
                    type="button"
                    disabled={isDispensing}
                    onClick={async () => {
                      if (isDemo) {
                        setConfirmedModalOpen(true);
                        return;
                      }
                      const numericId = Number(selectedPrescription.id);
                      if (!Number.isFinite(numericId) || numericId <= 0) {
                        setLiveNotice(t.noLivePrescriptions);
                        return;
                      }
                      setIsDispensing(true);
                      setLiveNotice(null);
                      const hasExcluded = medications.some((m) => m.excluded);
                      const res = await PharmacyService.dispense({
                        prescriptionId: numericId,
                        statusId: hasExcluded ? 4 : 2,
                        pharmacyName: "PulseID Live Pharmacy",
                        pharmacyDoctorName: userName || undefined,
                        receiptNumber:
                          selectedPrescription.rxNumber !== "—"
                            ? selectedPrescription.rxNumber
                            : undefined,
                      });
                      setIsDispensing(false);
                      if (res.success) {
                        setLiveRxOptions((prev) =>
                          prev.map((opt) =>
                            opt.id === selectedPrescription.id
                              ? {
                                  ...opt,
                                  status: hasExcluded
                                    ? "Partially Dispensed"
                                    : opt.status,
                                  statusVariant: hasExcluded ? "emerald" : opt.statusVariant,
                                }
                              : opt
                          )
                        );
                        setConfirmedModalOpen(true);
                      } else {
                        setLiveNotice(res.error || t.mutationUnavailable);
                      }
                    }}
                    className="bg-[#008fe5] hover:bg-[#007cc7] disabled:opacity-50 text-white font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[320px] rounded-[8px] flex items-center justify-center cursor-pointer shadow-xs transition-colors"
                    data-node-id="609:11789"
                    data-name="@confirm"
                  >
                    {isDispensing ? "..." : t.confirmComplete}
                  </button>

                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#02307d] dark:text-[#7cc1f3] font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[180px] rounded-[8px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    data-node-id="609:11790"
                    data-name="@back"
                  >
                    <ArrowLeft className={`size-4 ${isRtl ? "rotate-180" : ""}`} />
                    <span>{t.backToReview}</span>
                  </button>
                </div>
                {liveNotice && !isDemo && (
                  <div role="status" aria-live="polite" className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-medium w-full">
                    {liveNotice}
                  </div>
                )}
              </div>

              {/* Footer audit text */}
              <p className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full">
                Pulse ID • {isDemo ? t.illustrativeAuditFooter : t.liveAuditFooter}
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Dispensing Completed Success Modal */}
      {confirmedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div dir={dir} role="dialog" aria-modal="true" aria-labelledby="dispense-success-title" className="bg-white dark:bg-[#3f4042] rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-6 bg-[#02307d] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-400">
                  <Check className="size-6" />
                </div>
                <div>
                  <h3 id="dispense-success-title" className="text-lg font-bold">{t.completedTitle}</h3>
                  <p className="text-xs text-sky-200">
                    {isDemo
                      ? "RX-2026-9042 • Ahmed Hassan (PT-10482)"
                      : `${selectedPrescription.rxNumber} • ${t.liveDispensing}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmedModalOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
                aria-label={common.actions.close}
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-start">
              <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-4 text-xs text-emerald-900 dark:text-emerald-200 space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-sm text-emerald-800 dark:text-emerald-300">
                  <ShieldCheck className="size-4" />
                  <span>{t.verifiedRecord}</span>
                </div>
                <p>
                  {t.receiptId} <span className="font-mono font-bold">RCPT-2026-9042-8841</span>
                </p>
                <p>
                  {isDemo
                    ? t.permanentReceiptDetails
                        .replace("{count}", String(selectedMedCount))
                        .replace("{units}", String(totalUnits))
                        .replace("{name}", "Mohamed Ali")
                        .replace("{id}", "PH-2841")
                        .replace("{pharmacy}", "Al Shifa Pharmacy")
                    : t.liveReceiptDetails
                        .replace("{count}", String(selectedMedCount))
                        .replace("{units}", String(totalUnits))
                        .replace("{name}", userName || common.nav.fallbackUser.pharmacist)
                        .replace("{id}", userId ? ` (${userId})` : "")}
                </p>
              </div>

              <div className="bg-sky-50 dark:bg-[#078bde]/15 border border-sky-200 dark:border-[#292b2f] rounded-xl p-4 space-y-2 text-xs">
                <p className="font-semibold text-[#02307d] dark:text-[#7cc1f3]">{t.dispensedItems}</p>
                {activeMedications.map((med, idx) => (
                  <div key={idx} className="flex justify-between text-slate-700 dark:text-[#bacfd7]">
                    <span>{med.name}</span>
                    <span className="font-semibold">{med.quantity} {t.units}</span>
                  </div>
                ))}
              </div>

              <p className="text-xs text-slate-500 dark:text-[#8b8b8b]">
                {t.patientRecordUpdated}
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#2b2b2b] border-t border-slate-100 dark:border-[#292b2f] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#292b2f] text-sm font-semibold text-slate-700 dark:text-[#bacfd7] hover:bg-white dark:hover:bg-[#2b2b2b] flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="size-4" />
                <span>{t.printReceipt}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedModalOpen(false);
                  router.push("/pharmacist/prescriptions");
                }}
                className="px-5 py-2 rounded-lg bg-[#008fe5] hover:bg-[#007cc7] text-white text-sm font-bold shadow-xs cursor-pointer"
              >
                {t.returnToPrescriptions}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant Drawer */}
      <AiMedicalAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        patientName={isDemo ? "Ahmed Hassan" : undefined}
        patientId={isDemo ? "PT-10482" : undefined}
      />

      <Footer />
    </div>
  );
}

export default function PharmacistDispensingPage() {
  const { dict } = useLanguage();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white dark:bg-[#01091e] flex items-center justify-center p-8">
          <p className="text-sm font-semibold text-[#07377f] dark:text-[#7cc1f3]">{dict.pharmacist.dispense.loading}</p>
        </div>
      }
    >
      <DispensingContent />
    </Suspense>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useSearchParams } from "next/navigation";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { PharmacistPatientHubView } from "@/features/pharmacist/pharmacist-patient-hub";
import { AiMedicalAssistantDrawer } from "@/features/pharmacist/ai-medical-assistant-drawer";
import { Footer } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import { PharmacyService, PatientService, ReferenceService } from "@/lib/api";
import type { UserAddUpdateDTO } from "@/lib/api/types";
import { useLanguage } from "@/lib/i18n/language-context";
import { getInitials } from "@/lib/i18n/formatters";

export default function PharmacistPatientMedicalOverviewPage() {
  const params = useParams<{ id?: string | string[] }>();
  const searchParams = useSearchParams();
  const { dict, dir, isRtl, language } = useLanguage();
  const t = dict.pharmacist.patient;
  const common = dict.common;
  const { isDemo } = useAuth();
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [changePatientModalOpen, setChangePatientModalOpen] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [liveSearchMatches, setLiveSearchMatches] = useState<UserAddUpdateDTO[]>([]);
  const [isSearchingLive, setIsSearchingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [hasLoadedSummary, setHasLoadedSummary] = useState(false);

  const routeIdParam = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const patientIdQuery = searchParams.get("id") || routeIdParam || "";
  const tabParam = searchParams.get("tab") || "";
  const querySearchParam = searchParams.get("q") || "";
  const showHubView = !patientIdQuery && (tabParam === "my-patients" || !isDemo || Boolean(querySearchParam) || tabParam === "find");

  const demoPatient = {
    id: patientIdQuery || "PT-10482",
    name: "Ahmed Hassan",
    nationalId: "••••••••••4821",
    age: 48,
    gender: "Male",
    bloodType: "O positive (O+)",
    bloodNote: "Verified in shared medical record",
    allergies: "Ibuprofen • Hives",
    allergyNote: "Avoid ibuprofen and review related NSAIDs",
    chronicDiseases: "Type 2 diabetes • Diagnosed 2019   |   Hypertension • Diagnosed 2020",
    currentMedications: [
      { name: "Metformin 500 mg", freq: "Twice daily with meals" },
      { name: "Lisinopril 10 mg", freq: "Once daily" },
    ],
    medicalHistory: "Hypertension follow-up • Oct 2026. No other history shared.",
    surgeries: "Appendectomy • 2014. No other surgeries shared.",
  };

  const [livePatient, setLivePatient] = useState({
    id: patientIdQuery || "—",
    name: patientIdQuery     ? `Patient ${patientIdQuery}` : "Select a Patient",
    nationalId: "Not provided",
    age: 0,
    gender: "Not recorded",
    bloodType: "Not recorded",
    bloodNote: "Requires backend patient record",
    allergies: "None recorded",
    allergyNote: "No live allergy warnings loaded",
    chronicDiseases: "None recorded",
    currentMedications: [] as { name: string; freq: string }[],
    medicalHistory: "No live medical history loaded.",
    surgeries: "No live surgical history loaded.",
  });

  const resetKey = `${isDemo}:${patientIdQuery ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLiveError(null);
    setLivePatient({
      id: patientIdQuery || "—",
      name: patientIdQuery ? `Patient ${patientIdQuery}` : "Select a Patient",
      nationalId: "Not provided",
      age: 0,
      gender: "Not recorded",
      bloodType: "Not recorded",
      bloodNote: "Requires backend patient record",
      allergies: "None recorded",
      allergyNote: "No live allergy warnings loaded",
      chronicDiseases: "None recorded",
      currentMedications: [],
      medicalHistory: "No live medical history loaded.",
      surgeries: "No live surgical history loaded.",
    });
  }

  useEffect(() => {
    if (isDemo || !patientIdQuery) return;
    let active = true;
    const calcAge = (dob?: string | null): number => {
      if (!dob) return 0;
      const d = new Date(dob);
      if (Number.isNaN(d.getTime())) return 0;
      const now = new Date();
      let age = now.getFullYear() - d.getFullYear();
      const m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1;
      return age > 0 && age < 130 ? age : 0;
    };
    Promise.all([
      PharmacyService.getPatientSummary(patientIdQuery),
      ReferenceService.getBloodTypes().catch(() => []),
    ])
      .then(([summary, bloodTypes]) => {
        if (!active || !summary) return;
        setLiveError(null);
        setHasLoadedSummary(true);
        const btMatch = summary.bloodTypeId
          ? bloodTypes.find((bt) => bt.id === summary.bloodTypeId)
          : undefined;
        const resolvedBloodType = btMatch
          ? (language === "ar" ? btMatch.nameAr || btMatch.nameEn : btMatch.nameEn || btMatch.nameAr) ||
            `#${summary.bloodTypeId}`
          : summary.bloodTypeId
          ? `#${summary.bloodTypeId}`
          : "Not recorded";
        setLivePatient((prev) => ({
          ...prev,
          id: summary.patientId ? String(summary.patientId) : patientIdQuery,
          name: summary.nameEn || summary.nameAr || `Patient ${patientIdQuery}`,
          nationalId: "Restricted",
          age: calcAge(summary.birthDate),
          gender:
            summary.genderTypeId === 2
              ? "Female"
              : summary.genderTypeId === 1
              ? "Male"
              : "Not recorded",
          bloodType: resolvedBloodType,
          bloodNote: "Loaded from PulseID backend",
          allergies:
            summary.allergies && summary.allergies.length > 0
              ? summary.allergies.map((a) => a.name).filter(Boolean).join(", ")
              : "None recorded",
          allergyNote:
            summary.allergies && summary.allergies.length > 0
              ? "Verify allergies before dispensing"
              : "No allergies recorded in patient chart",
          chronicDiseases:
            summary.chronicDiseases && summary.chronicDiseases.length > 0
              ? summary.chronicDiseases.map((c) => c.name).filter(Boolean).join(" | ")
              : "None recorded",
          currentMedications:
            summary.currentMedications && summary.currentMedications.length > 0
              ? summary.currentMedications.map((m) => ({
                  name: m.name || "Medication",
                  freq: [m.dosage, m.frequency].filter(Boolean).join(" • ") || "As prescribed",
                }))
              : [],
          medicalHistory: "Summary view (prescriptions & safety info)",
          surgeries: "Summary view (prescriptions & safety info)",
        }));
      })
      .catch((err) => {
        if (active) {
          setHasLoadedSummary(false);
          setLiveError(
            err instanceof Error ? err.message : dict.common.errors.unexpectedError
          );
        }
      });
    return () => {
      active = false;
    };
  }, [isDemo, patientIdQuery, dict.common.errors.unexpectedError, language]);

  useEffect(() => {
    if (isDemo || patientIdQuery || !querySearchParam.trim()) return;
    let active = true;
    PatientService.searchPatients(querySearchParam.trim(), 1, 10)
      .then((list) => {
        if (active) {
          setLiveSearchMatches(list);
          setPatientSearch(querySearchParam.trim());
          setChangePatientModalOpen(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isDemo, patientIdQuery, querySearchParam]);

  const patient = isDemo ? demoPatient : livePatient;
  const displayPatientValue = (value: string) => {
    const fallbacks: Record<string, string> = {
      "Select a Patient": t.selectPatientPrompt,
      "Not provided": t.notProvided,
      "Not recorded": t.notRecorded,
      "None recorded": t.noneRecorded,
      "Requires backend patient record": t.requiresPatientRecord,
      "No live allergy warnings loaded": t.noLiveAllergyWarnings,
      "Loaded from PulseID backend": t.backendLoaded,
      "No live medical history loaded.": t.noMedicalHistory,
      "No live surgical history loaded.": t.noSurgicalHistory,
      "Verified in shared medical record": t.sharedRecordVerified,
    };
    return fallbacks[value] || value;
  };
  const patientDisplayName = patient.name.startsWith("Patient ")
    ? t.patientNameWithId.replace("{id}", patient.id)
    : displayPatientValue(patient.name);

  const alternatePatients = isDemo
    ? [
        { id: "PT-10482", name: "Ahmed Hassan", nid: "••••••••••4821", age: "48 years", gender: "Male" },
        { id: "PT-10635", name: "Salma Adel", nid: "••••••••••3390", age: "42 years", gender: "Female" },
        { id: "PT-10819", name: "Tarek Ibrahim", nid: "••••••••••7721", age: "55 years", gender: "Male" },
        { id: "PT-10901", name: "Mona Selim", nid: "••••••••••1209", age: "39 years", gender: "Female" },
      ]
    : [];

  if (showHubView) {
    return (
      <PharmacistPatientHubView
        mode={tabParam === "my-patients" ? "my-patients" : "find"}
        initialQuery={querySearchParam}
      />
    );
  }

  return (
    <div
      className="min-h-screen bg-white dark:bg-[#01091e] text-[#41474f] dark:text-[#bacfd7] flex flex-col font-sans selection:bg-[#078bde]/30 selection:text-[#078bde]"
      dir={dir}
      data-node-id="609:10593"
      data-name="02 • Patient Medical Overview"
    >
      {/* 1. Unified Top Navigation matching Figma Node 609:10594 (Patients tab active) */}
      <PharmacistNavbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-[32px] py-[32px]">
        {/* Workflow body matching Figma Node 609:10636 */}
        <div
          className="content-stretch flex flex-col gap-[20px] items-start w-full max-w-[1216px] mx-auto"
          data-node-id="609:10636"
          data-name="Workflow body"
        >
          {/* Breadcrumb Navigation matching Figma Node 609:10637 */}
          <nav aria-label={t.breadcrumb} className="w-full">
            <p
              className="break-words font-['Inter'] font-semibold leading-[20px] text-[#01091e] dark:text-[#fbfeff] text-[14px] whitespace-pre-wrap"
              data-node-id="609:10637"
            >
              <Link href="/pharmacist" className="hover:text-[#078bde] transition-colors">
                {common.nav.home}
              </Link>
              {"  /  "}
              <Link href="/pharmacist/patient" className="hover:text-[#078bde] transition-colors">
                {t.findPatient}
              </Link>
              {"  /  "}
              <span>{patientDisplayName}</span>
            </p>
          </nav>

          {/* Heading matching Figma Node 609:10638 */}
          <h1
            className="break-words font-['Inter'] font-semibold leading-[36px] text-[#02307d] dark:text-[#7cc1f3] text-[28px]"
            data-node-id="609:10638"
          >
            {t.overviewTitle}
          </h1>

          {/* Subtitle matching Figma Node 609:10639 */}
          <p
            className="break-words font-['Inter'] font-normal leading-[20px] text-[#727272] dark:text-[#8b8b8b] text-[14px]"
            data-node-id="609:10639"
          >
            {patientDisplayName} • {patient.id}
          </p>

          {liveError && !isDemo && (
            <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-medium w-full">
              {liveError}
            </div>
          )}

          {/* Patient Result Card matching Figma Node 609:10640 */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col items-start p-[24px] relative rounded-[16px] shrink-0 w-full"
            data-node-id="609:10640"
            data-name="Patient result • Ahmed Hassan"
          >
            <div
              className="content-stretch flex flex-col lg:flex-row gap-[16px] items-start lg:items-center justify-between relative shrink-0 w-full"
              data-node-id="609:10641"
              data-name="Patient identity"
            >
              {/* Identity details with Avatar */}
              <div className="flex gap-[16px] items-center flex-1 min-w-0">
                <div
                  className="relative rounded-[12px] shrink-0 size-[56px] overflow-hidden bg-[#e0f2fe] dark:bg-[#078bde]/20 border border-[#d0deff] dark:border-[#292b2f] flex items-center justify-center"
                  data-node-id="463:1133"
                  data-name="Pulse / Patient avatar"
                >
                  {isDemo ? (
                    <Image
                      src="/assets/pharmacist/e36177f193c85b45ffc5c98695a3a33c15facbf4.png"
                      alt={patientDisplayName}
                      width={56}
                      height={56}
                      className="absolute inset-0 max-w-none object-cover pointer-events-none rounded-[12px] size-full"
                      priority
                    />
                  ) : (
                    <span className="font-bold text-base text-[#02307d] dark:text-[#7cc1f3] select-none">
                      {getInitials(patientDisplayName, "PT")}
                    </span>
                  )}
                </div>
                <div
                  className="break-words content-stretch flex flex-col gap-[4px] lg:gap-[6px] items-start min-w-px not-italic relative flex-1"
                  data-node-id="609:10643"
                  data-name="Identity details"
                >
                  <p
                    className="font-['Inter'] font-semibold leading-[26px] text-[#02307d] dark:text-[#7cc1f3] text-[18px] w-full"
                    data-node-id="609:10644"
                  >
                    {patientDisplayName}
                  </p>
                  <p
                    className="font-['Inter'] font-normal leading-[20px] text-[#727272] dark:text-[#8b8b8b] text-[12px] w-full whitespace-pre-wrap"
                    data-node-id="609:10645"
                  >
                    {`${t.patientId} ${patient.id}   •   ${t.nationalIdLabel} ${patient.nationalId}`}
                  </p>
                  <p
                    className="font-['Inter'] font-normal leading-[20px] text-[#41474f] dark:text-[#bacfd7] text-[12px] w-full"
                    data-node-id="609:10646"
                  >
                    {patient.gender} • {patient.age} {t.years} • {t.identityVerified}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap sm:flex-nowrap gap-[12px] items-center shrink-0 w-full lg:w-auto">
                <Link
                  href={`/pharmacist/otc?patientId=${encodeURIComponent(patient.id)}&patientName=${encodeURIComponent(patientDisplayName)}`}
                  className="bg-white dark:bg-[#2b2b2b] hover:bg-sky-50 border border-[#078bde] content-stretch flex h-[40px] items-center justify-center px-4 relative rounded-[8px] shrink-0 w-full sm:w-auto transition-colors"
                >
                  <span className="font-semibold text-[#078bde] text-[13px] whitespace-nowrap">
                    {isRtl ? "+ إضافة OTC" : "+ Add New OTC"}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setChangePatientModalOpen(true)}
                  className="bg-[#078bde] hover:bg-[#0074bc] content-stretch flex h-[40px] items-center justify-center relative rounded-[8px] shrink-0 w-full sm:w-[256px] cursor-pointer transition-colors shadow-2xs"
                  data-node-id="463:1183"
                  data-name="Pulse / Button / Primary"
                >
                  <p
                    className="break-words font-['Inter'] font-semibold leading-[20px] text-white text-[14px] whitespace-nowrap"
                    data-node-id="463:1184"
                  >
                    {t.changePatient}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setAiAssistantOpen(true)}
                  className="bg-[#078bde] hover:bg-[#0074bc] border border-[#078bde] content-stretch cursor-pointer flex items-center justify-center px-[16px] py-[10px] relative rounded-[4px] shrink-0 w-full sm:w-[260px] transition-colors shadow-2xs"
                  data-node-id="666:3406"
                  data-name="AI Medical Assistant"
                >
                  <p
                    className="break-words font-['Inter'] font-medium leading-[1.5] text-white text-[14px] text-left w-full sm:w-[228px]"
                    data-node-id="666:3407"
                  >
                    {t.assistant}
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Authorized pharmacy access Card matching Figma Node 609:10648 */}
          {(isDemo || hasLoadedSummary) && (
            <div
              className="break-words bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[4px] items-start leading-[20px] not-italic p-[24px] relative rounded-[16px] shrink-0 text-[14px] w-full"
              data-node-id="609:10648"
              data-name="Authorized pharmacy access"
            >
              <p
                className="font-['Inter'] font-semibold text-[#01091e] dark:text-[#fbfeff] w-full"
                data-node-id="609:10649"
              >
                {t.authorizedAccess}
              </p>
              <p
                className="font-['Inter'] font-normal text-[#41474f] dark:text-[#bacfd7] w-full"
                data-node-id="609:10650"
              >
                {t.consentSummary}
              </p>
            </div>
          )}

          {/* Clinical summary 3 columns matching Figma Node 609:10651 */}
          <div
            className="break-words content-stretch grid grid-cols-1 md:grid-cols-3 gap-[16px] items-stretch not-italic relative shrink-0 w-full"
            data-node-id="609:10651"
            data-name="Clinical summary"
          >
            {/* Basic Patient Information matching Figma Node 609:10652 */}
            <div
              className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[16px] items-start p-[24px] relative rounded-[16px] w-full"
              data-node-id="609:10652"
              data-name="Basic Patient Information"
            >
              <p
                className="font-['Inter'] font-semibold leading-[26px] text-[#02307d] dark:text-[#7cc1f3] text-[16px] w-full"
                data-node-id="609:10653"
              >
                {t.basicInformation}
              </p>
              <div
                className="font-['Inter'] font-normal text-[#41474f] dark:text-[#bacfd7] text-[14px] w-full space-y-0"
                data-node-id="609:10654"
              >
                <p className="leading-[20px] mb-0">{patientDisplayName}</p>
                <p className="leading-[20px] mb-0">{patient.gender} • {patient.age} {t.years}</p>
                <p className="leading-[20px]">{t.nationalIdLabel} {patient.nationalId}</p>
              </div>
            </div>

            {/* Blood Type matching Figma Node 609:10655 */}
            <div
              className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[16px] items-start p-[24px] relative rounded-[16px] w-full"
              data-node-id="609:10655"
              data-name="Blood Type"
            >
              <p
                className="font-['Inter'] font-semibold leading-[26px] text-[#02307d] dark:text-[#7cc1f3] text-[16px] w-full"
                data-node-id="609:10656"
              >
                {t.bloodType}
              </p>
              <div
                className="font-['Inter'] font-normal text-[#41474f] dark:text-[#bacfd7] text-[14px] w-full space-y-0"
                data-node-id="609:10657"
              >
                <p className="leading-[20px] mb-0">{displayPatientValue(patient.bloodType)}</p>
                <p className="leading-[20px]">{displayPatientValue(patient.bloodNote)}</p>
              </div>
            </div>

            {/* Known Allergies matching Figma Node 609:10658 */}
            <div
              className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[16px] items-start p-[24px] relative rounded-[16px] w-full"
              data-node-id="609:10658"
              data-name="Known Allergies"
            >
              <p
                className="font-['Inter'] font-semibold leading-[26px] text-[#02307d] dark:text-[#7cc1f3] text-[16px] w-full"
                data-node-id="609:10659"
              >
                {t.knownAllergies}
              </p>
              <div
                className="font-['Inter'] font-normal text-[#ef4444] dark:text-rose-400 text-[14px] w-full space-y-0"
                data-node-id="609:10660"
              >
                <p className="leading-[20px] mb-0">{displayPatientValue(patient.allergies)}</p>
                <p className="leading-[20px]">{displayPatientValue(patient.allergyNote)}</p>
              </div>
            </div>
          </div>

          {/* Shared medical information matching Figma Node 609:10661 */}
          <div
            className="break-words bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[16px] items-start not-italic p-[24px] relative rounded-[16px] shrink-0 w-full"
            data-node-id="609:10661"
            data-name="Shared medical information"
          >
            {/* Chronic Diseases */}
            <p
              className="font-['Inter'] font-semibold leading-[26px] text-[#02307d] dark:text-[#7cc1f3] text-[16px] w-full"
              data-node-id="609:10662"
            >
              {t.chronicDiseases}
            </p>
            <p
              className="font-['Inter'] font-normal leading-[20px] text-[#41474f] dark:text-[#bacfd7] text-[14px] w-full whitespace-pre-wrap"
              data-node-id="609:10663"
            >
              {displayPatientValue(patient.chronicDiseases)}
            </p>

            {/* Current Medications */}
            <p
              className="font-['Inter'] font-semibold leading-[26px] text-[#02307d] dark:text-[#7cc1f3] text-[16px] w-full"
              data-node-id="609:10664"
            >
              {t.currentMedications}
            </p>
            <div
              className="font-['Inter'] font-normal text-[#41474f] dark:text-[#bacfd7] text-[14px] w-full space-y-0"
              data-node-id="609:10665"
            >
              {patient.currentMedications.map((med, idx) => (
                <p key={idx} className={`leading-[20px] ${idx === 0 ? "mb-0" : ""}`}>
                  {med.name} • {med.freq}
                </p>
              ))}
            </div>

            {/* Previous Medical History */}
            <p
              className="font-['Inter'] font-semibold leading-[26px] text-[#02307d] dark:text-[#7cc1f3] text-[16px] w-full"
              data-node-id="609:10666"
            >
              {t.previousMedicalHistory}
            </p>
            <p
              className="font-['Inter'] font-normal leading-[20px] text-[#41474f] dark:text-[#bacfd7] text-[14px] w-full"
              data-node-id="609:10667"
            >
              {displayPatientValue(patient.medicalHistory)}
            </p>

            {/* Previous Surgeries */}
            <p
              className="font-['Inter'] font-semibold leading-[26px] text-[#02307d] dark:text-[#7cc1f3] text-[16px] w-full"
              data-node-id="609:10668"
            >
              {t.previousSurgeries}
            </p>
            <p
              className="font-['Inter'] font-normal leading-[20px] text-[#41474f] dark:text-[#bacfd7] text-[14px] w-full"
              data-node-id="609:10669"
            >
              {displayPatientValue(patient.surgeries)}
            </p>
          </div>

          {/* View Prescriptions Primary Button matching Figma Node 463:1183 */}
          <Link
            href={`/pharmacist/prescriptions?patient=${patient.id}`}
            className="bg-[#078bde] hover:bg-[#0074bc] content-stretch flex h-[40px] items-center justify-center relative rounded-[8px] shrink-0 w-[256px] transition-colors shadow-2xs cursor-pointer"
            data-node-id="463:1183"
            data-name="Pulse / Button / Primary"
          >
            <p
              className="break-words font-['Inter'] font-semibold leading-[20px] text-white text-[14px] whitespace-nowrap"
              data-node-id="463:1184"
            >
              {t.viewPrescriptions}
            </p>
          </Link>

          <p
            className="break-words font-['Inter'] font-normal leading-[20px] min-w-full not-italic relative shrink-0 text-[#727272] dark:text-[#8b8b8b] text-[12px] w-[min-content] whitespace-pre-wrap"
            data-node-id="609:10671"
          >
            {isDemo
              ? t.illustrativeData
              : t.liveView}
          </p>
        </div>
      </main>

      {/* Interactive Change Patient Modal */}
      {changePatientModalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#3f4042] rounded-[16px] p-6 max-w-lg w-full border border-[#dde7ff] dark:border-[#292b2f] shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#292b2f] pb-3">
              <h3 className="font-['Inter'] font-semibold text-[18px] text-[#02307d] dark:text-[#7cc1f3]">
                {t.selectPatient}
              </h3>
              <button
                type="button"
                onClick={() => setChangePatientModalOpen(false)}
                className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#bacfd7] text-lg cursor-pointer font-bold"
                aria-label={common.actions.close}
              >
                ✕
              </button>
            </div>
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
              className="w-full px-4 py-2.5 rounded-[8px] border bg-white dark:bg-[#2b2b2b] border-[#dde7ff] dark:border-[#292b2f] text-[14px] text-slate-800 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:border-[#078bde]"
            />
            <div className="space-y-2 max-h-60 overflow-y-auto">
                {!isDemo && alternatePatients.length === 0 ? (
                  <div className="p-4 border border-dashed border-[#dde7ff] dark:border-[#292b2f] rounded-xl text-center space-y-3">
                    <p className="text-xs text-slate-600 dark:text-[#bacfd7]">
                      {t.backendSearchHelp}
                    </p>
                    <button
                      type="button"
                      disabled={isSearchingLive || !patientSearch.trim()}
                      onClick={async () => {
                        setIsSearchingLive(true);
                        try {
                          const list = await PatientService.searchPatients(patientSearch.trim(), 1, 10);
                          setLiveSearchMatches(list);
                        } catch {
                          setLiveSearchMatches([]);
                        } finally {
                          setIsSearchingLive(false);
                        }
                      }}
                      className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#02307d] text-white text-xs font-bold hover:bg-[#01225a] disabled:opacity-50 cursor-pointer"
                    >
                      {isSearchingLive ? "..." : common.actions.search}
                    </button>
                    {liveSearchMatches.length > 0 && (
                      <div className="space-y-1.5 text-start pt-1">
                        {liveSearchMatches.map((m, i) => (
                          <Link
                            key={m.id || i}
                            href={`/pharmacist/patient?id=${encodeURIComponent(m.id || "")}`}
                            onClick={() => setChangePatientModalOpen(false)}
                            className="flex items-center justify-between p-2.5 rounded-lg hover:bg-sky-50 dark:hover:bg-[#078bde]/15 border border-slate-100 dark:border-[#292b2f]"
                          >
                            <div>
                              <p className="font-semibold text-xs text-[#02307d] dark:text-[#7cc1f3]">{m.nameEn || m.nameAr || m.id}</p>
                              <p className="text-[11px] font-mono text-slate-500">{m.id}</p>
                            </div>
                            <span className="text-xs font-semibold text-[#078bde]">{t.select}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                    {patientSearch.trim() && (
                      <Link
                        href={`/pharmacist/patient?id=${encodeURIComponent(patientSearch.trim())}`}
                        onClick={() => setChangePatientModalOpen(false)}
                        className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#078bde] text-white text-xs font-bold hover:bg-[#0074bc]"
                      >
                        {t.loadPatient.replace("{id}", patientSearch.trim())} {isRtl ? "←" : "→"}
                      </Link>
                    )}
                  </div>
                ) : alternatePatients
                .filter(
                  (p) =>
                    p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
                    p.id.toLowerCase().includes(patientSearch.toLowerCase()) ||
                    p.nid.includes(patientSearch)
                )
                .map((p) => (
                  <Link
                    key={p.id}
                    href={`/pharmacist/patient?id=${p.id}`}
                    onClick={() => setChangePatientModalOpen(false)}
                    className="flex items-center justify-between p-3 rounded-[10px] hover:bg-sky-50/60 dark:hover:bg-[#078bde]/15 border border-transparent hover:border-sky-100 transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-[14px] text-[#02307d] dark:text-[#7cc1f3]">{p.name}</p>
                      <p className="text-[12px] text-[#727272] dark:text-[#8b8b8b]">
                        {p.id} • {p.nid} • {p.gender}, {p.age.replace(/\s+years$/, ` ${t.years}`)}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#078bde]">{t.select} {isRtl ? "←" : "→"}</span>
                  </Link>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Slide-out AI Medical Assistant Drawer */}
      <AiMedicalAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        patientName={patient.name}
        patientId={patient.id}
      />

      <Footer />
    </div>
  );
}

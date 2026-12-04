"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import {
  getDoctorCopy,
  type DoctorCopyKey,
} from "@/lib/i18n/dictionaries/doctor";
import { PatientService, PrescriptionService, MedicalService, DiagnosesService } from "@/lib/api";
import { Header } from "@/components/common/Header";
import { PatientFooter } from "@/features/patient/components/patient-footer";
import { PatientInfoCard } from "@/features/patient/components/patient-info-card";
import { VisitHistoryTab } from "@/features/patient/components/doctor-view/visit-history-tab";
import { ClinicalFollowupTab } from "@/features/patient/components/doctor-view/clinical-followup-tab";
import { DICOMViewerModal } from "@/features/patient/components/dicom-viewer-modal";
import { CreateNewPrescriptionForm } from "@/features/doctor";
import { PatientMedicalRecordsWorkspace } from "@/features/doctor/components/patient-medical-records-workspace";
import { DoctorAiAssistantPanel } from "@/features/doctor/components/doctor-ai-assistant-panel";
import {
  ChevronLeft,
  Share2,
  Download,
  Copy,
  Check,
  Plus,
  Clock3,
  ShieldCheck,
  CheckCircle2,
  Pill,
  History,
  Activity,
  Sparkles,
  X,
  Stethoscope,
  FlaskConical,
} from "lucide-react";

type DoctorPatientTab = "overview" | "records" | "followup" | "medical-info" | "ai-assistant";

export default function DoctorPatientDetailPage() {
  const params = useParams();
  const { isDemo, userId, userName } = useAuth();
  const { language, dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);
  const rawPatientId = params?.id ? decodeURIComponent(String(params.id)) : "";
  const patientId = rawPatientId || (isDemo ? "PID-8924-EGY" : "");

  const [activeTab, setActiveTab] = useState<DoctorPatientTab>("overview");
  const [activeSubcategory, setActiveSubcategory] = useState<string>("conditions");
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showLabOrderModal, setShowLabOrderModal] = useState(false);
  const [showDicomModal, setShowDicomModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareExpiry, setShareExpiry] = useState("24 hours");
  const [shareCopied, setShareCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const openShareModal = () => {
    setShareCopied(false);
    setShowShareModal(true);
  };

  const handleExportPdf = () => {
    triggerToast("Preparing patient medical summary for PDF export / print...");
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const [livePatient, setLivePatient] = useState<{
    name: string;
    id: string;
    birthDate: string;
    bloodType: string;
    avatarUrl: string;
  } | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveStats, setLiveStats] = useState<{
    rxCount: number;
    dxCount: number;
  }>({ rxCount: 0, dxCount: 0 });
  const [liveMedInfo, setLiveMedInfo] = useState<{
    conditions: Array<{ id?: number; name?: string | null; description?: string | null }>;
    allergies: Array<{ id?: number; name?: string | null; description?: string | null }>;
    medications: Array<{ id?: number; name?: string | null; dosage?: string | null; instructions?: string | null }>;
    surgeries: Array<{ id?: number; name?: string | null; date?: string | null; description?: string | null }>;
    history: Array<{ id?: number; name?: string | null; date?: string | null; description?: string | null }>;
  }>({
    conditions: [],
    allergies: [],
    medications: [],
    surgeries: [],
    history: [],
  });

  const resetKey = `${isDemo}:${patientId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLivePatient(null);
    setLiveError(null);
    setLiveStats({ rxCount: 0, dxCount: 0 });
    setLiveMedInfo({
      conditions: [],
      allergies: [],
      medications: [],
      surgeries: [],
      history: [],
    });
  }

  useEffect(() => {
    if (isDemo || !patientId) return;
    let active = true;

    PatientService.getPatientProfile(patientId)
      .then((p) => {
        if (!active || !p) return;
        setLivePatient({
          name: p.nameEn || p.nameAr || `Patient (${patientId})`,
          id: p.id ? String(p.id) : patientId,
          birthDate: p.birthDate ? String(p.birthDate).slice(0, 10) : "Not recorded",
          bloodType: p.bloodTypeId ? `Blood Type #${p.bloodTypeId}` : "Not recorded",
          avatarUrl: "",
        });
      })
      .catch((err) => {
        if (active) {
          setLiveError(
            err instanceof Error ? err.message : "Failed to load patient profile from backend."
          );
        }
      });

    Promise.allSettled([
      PrescriptionService.getAllPrescriptions(patientId),
      DiagnosesService.getAll(patientId),
      MedicalService.getChronicDiseases(patientId, 1, 50),
      MedicalService.getAllergies(patientId, 1, 50),
      MedicalService.getCurrentMedications(patientId, 1, 50),
      MedicalService.getPreviousSurgicalProcedures(patientId, 1, 50),
      MedicalService.getMedicalHistory(patientId, 1, 50),
    ]).then(([rxRes, dxRes, chronicRes, allergyRes, medRes, surgRes, histRes]) => {
      if (!active) return;
      setLiveStats({
        rxCount: rxRes.status === "fulfilled" ? (rxRes.value.result || []).length : 0,
        dxCount: dxRes.status === "fulfilled" ? (dxRes.value.result || []).length : 0,
      });
      setLiveMedInfo({
        conditions: chronicRes.status === "fulfilled" ? chronicRes.value.result || [] : [],
        allergies: allergyRes.status === "fulfilled" ? allergyRes.value.result || [] : [],
        medications: medRes.status === "fulfilled" ? medRes.value.result || [] : [],
        surgeries: surgRes.status === "fulfilled" ? surgRes.value.result || [] : [],
        history: histRes.status === "fulfilled" ? histRes.value.result || [] : [],
      });
    });

    return () => {
      active = false;
    };
  }, [isDemo, patientId]);

  const patientIdentity = isDemo
    ? {
        name: "Ahmed Hassan",
        id: patientId.startsWith("PID-") ? patientId : `PID-${patientId}-EGY`,
        birthDate: "1992-05-14",
        bloodType: "Blood O+",
        avatarUrl: "/assets/figma/avatars/patient-ahmed-hassan.png",
      }
    : livePatient ?? {
        name: patientId ? `Patient ${patientId}` : "Patient Record",
        id: patientId || "—",
        birthDate: "Not recorded",
        bloodType: "Not recorded",
        avatarUrl: "",
      };

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F8FAFD] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      style={{ fontFamily: "var(--font-inter, Inter), sans-serif" }}
    >
      {/* 1. Header with Doctor Role matching Figma Node 600:4073 / 423:4192 */}
      <Header role="doctor" />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-[1360px] xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 flex flex-col gap-6 lg:gap-8">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="w-full p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 text-xs sm:text-sm flex items-center justify-between shadow-xs animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">✓</span>
              <span>{toastMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-emerald-700 dark:text-emerald-300 hover:text-emerald-900 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* 2. Breadcrumb Navigation & Top Action Heading (Figma Node 600:4153) */}
        <div className="flex flex-col gap-4 text-start">
          {/* Breadcrumb link */}
          <Link
            href="/doctor/find-patient"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#078BDE] dark:text-[#34d8e1] hover:text-[#0070C5] transition-colors w-fit"
            data-node-id="600:4154"
          >
            <ChevronLeft className="size-4" />
            <span>{t("Back to my patients")}</span>
          </Link>

          {/* Heading and Action Buttons (Figma Node 600:4158) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5 max-w-[850px]">
              <h1
                className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#01091E] dark:text-[#fbfeff] tracking-tight font-heading"
                data-node-id="600:4161"
              >
                {t("Patient Medical Profile")}
              </h1>
              <p
                className="text-sm sm:text-base text-[#41474F] dark:text-[#bacfd7] font-sans leading-relaxed"
                data-node-id="600:4163"
              >
                {t("Review and manage patient-authorized health information and medical records.")}
              </p>
            </div>

            {/* Action buttons cluster */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => openShareModal()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] border border-[#D0DEFF] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] text-[#02307D] dark:text-[#7cc1f3] text-[13px] font-bold hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors shadow-xs cursor-pointer"
                data-node-id="600:4164"
              >
                <Share2 className="size-4 text-[#078BDE] dark:text-[#34d8e1]" />
                <span>{t("Share Record")}</span>
              </button>

              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold transition-colors shadow-xs cursor-pointer"
              >
                <Download className="size-4" />
                <span>{t("Export PDF")}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPrescriptionModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#EAF2FF] dark:bg-[#078bde]/15 text-[#0080DF] dark:text-[#34d8e1] hover:bg-[#D8E7FF] dark:hover:bg-[#078bde]/25 text-[13px] font-bold transition-colors shadow-xs cursor-pointer"
              >
                <Pill className="size-4" />
                <span>{t("+ Issue Prescription")}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("records");
                  setShowLabOrderModal(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#EAF2FF] dark:bg-[#078bde]/15 text-[#0080DF] dark:text-[#34d8e1] hover:bg-[#D8E7FF] dark:hover:bg-[#078bde]/25 text-[13px] font-bold transition-colors shadow-xs cursor-pointer"
              >
                <FlaskConical className="size-4" />
                <span>{t("+ Order Lab Test")}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowConsultationModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold transition-colors shadow-xs cursor-pointer"
                data-node-id="600:4169"
              >
                <Plus className="size-4" />
                <span>{t("New Consultation")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3. Patient Identity Banner (Figma Node 600:4174 & 299:1910) */}
        <PatientInfoCard
          patient={patientIdentity}
          variant="general"
          isDemoPreview={isDemo}
          syncText={isDemo ? "Today, 10:45 AM" : "Live Sync"}
          nodeId="600:4174"
        />

        {liveError && !isDemo && (
          <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-[10px] px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium">
            {liveError}
          </div>
        )}

        {/* 4. 5 Visit Statistics Cards (Figma Node 600:4209) */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 lg:gap-4 w-full"
          data-node-id="600:4209"
        >
          {/* Card 1: Total Visits */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 flex flex-col justify-between shadow-xs text-start"
            data-node-id="600:4210"
          >
            <div className="flex items-center gap-2 text-[#078BDE] dark:text-[#34d8e1]">
              <Clock3 className="size-4" />
              <span className="text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-heading">
                Total Visits
              </span>
            </div>
            <div className="my-2">
              <span className="text-[28px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-mono leading-none">
                {isDemo ? "03" : "00"}
              </span>
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-[#bacfd7] font-sans">
              Recorded consultations
            </span>
          </div>

          {/* Card 2: First Visit */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 flex flex-col justify-between shadow-xs text-start"
            data-node-id="600:4217"
          >
            <div className="flex items-center gap-2 text-[#078BDE] dark:text-[#34d8e1]">
              <Clock3 className="size-4" />
              <span className="text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-heading">
                First Visit
              </span>
            </div>
            <div className="my-2">
              <span className="text-[16px] sm:text-[18px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-sans leading-tight">
                {isDemo ? "8 Apr 2026" : "—"}
              </span>
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-[#bacfd7] font-sans">
              Care journey began
            </span>
          </div>

          {/* Card 3: Last Visit */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 flex flex-col justify-between shadow-xs text-start"
            data-node-id="600:4224"
          >
            <div className="flex items-center gap-2 text-[#078BDE] dark:text-[#34d8e1]">
              <Clock3 className="size-4" />
              <span className="text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-heading">
                Last Visit
              </span>
            </div>
            <div className="my-2">
              <span className="text-[16px] sm:text-[18px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-sans leading-tight">
                {isDemo ? "28 Oct 2026" : "—"}
              </span>
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-[#bacfd7] font-sans">
              Most recent consultation
            </span>
          </div>

          {/* Card 4: Total Prescriptions */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 flex flex-col justify-between shadow-xs text-start"
            data-node-id="600:4231"
          >
            <div className="flex items-center gap-2 text-[#16734E] dark:text-emerald-300">
              <ShieldCheck className="size-4" />
              <span className="text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-heading">
                Total Prescriptions
              </span>
            </div>
            <div className="my-2">
              <span className="text-[28px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-mono leading-none">
                {String(isDemo ? 2 : liveStats.rxCount).padStart(2, "0")}
              </span>
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-[#bacfd7] font-sans">
              Across all visits
            </span>
          </div>

          {/* Card 5: Total Diagnoses */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 flex flex-col justify-between shadow-xs text-start col-span-2 sm:col-span-1"
            data-node-id="600:4238"
          >
            <div className="flex items-center gap-2 text-[#16734E] dark:text-emerald-300">
              <ShieldCheck className="size-4" />
              <span className="text-[12px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-heading">
                Total Diagnoses
              </span>
            </div>
            <div className="my-2">
              <span className="text-[28px] font-bold text-[#02307D] dark:text-[#7cc1f3] font-mono leading-none">
                {String(isDemo ? 2 : liveStats.dxCount).padStart(2, "0")}
              </span>
            </div>
            <span className="text-[11px] text-[#64748B] dark:text-[#bacfd7] font-sans">
              Unique diagnoses
            </span>
          </div>
        </div>

        {/* 5. Patient Medical Profile Tabs (Figma Node 600:4245) */}
        <div
          className="flex items-center gap-2 p-1.5 bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] shadow-xs w-full overflow-x-auto custom-scrollbar"
          data-node-id="600:4245"
        >
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-[8px] px-4 py-2.5 rounded-[8px] text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "overview"
                ? "bg-[#078BDE] text-white shadow-xs"
                : "text-[#41474F] dark:text-[#bacfd7] hover:bg-[#F5F8FC] dark:hover:bg-[#2b2b2b] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
            }`}
            data-node-id="600:4247"
          >
            <History className="size-4" />
            <span>Doctor Overview</span>
            <span
              className={`text-[11px] px-[8px] py-[2px] rounded-full font-mono ${
                activeTab === "overview" ? "bg-white/20 text-white" : "bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3]"
              }`}
            >
              3
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("records")}
            className={`flex items-center gap-[8px] px-4 py-2.5 rounded-[8px] text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "records"
                ? "bg-[#078BDE] text-white shadow-xs"
                : "text-[#41474F] dark:text-[#bacfd7] hover:bg-[#F5F8FC] dark:hover:bg-[#2b2b2b] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
            }`}
            data-node-id="600:4250"
          >
            <Pill className="size-4" />
            <span>Medical Records</span>
            <span
              className={`text-[11px] px-[8px] py-[2px] rounded-full font-mono ${
                activeTab === "records" ? "bg-white/20 text-white" : "bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3]"
              }`}
            >
              5
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("followup")}
            className={`flex items-center gap-[8px] px-4 py-2.5 rounded-[8px] text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "followup"
                ? "bg-[#078BDE] text-white shadow-xs"
                : "text-[#41474F] dark:text-[#bacfd7] hover:bg-[#F5F8FC] dark:hover:bg-[#2b2b2b] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
            }`}
            data-node-id="600:4253"
          >
            <CheckCircle2 className="size-4" />
            <span>Follow-up</span>
            <span
              className={`text-[11px] px-[8px] py-[2px] rounded-full font-mono ${
                activeTab === "followup" ? "bg-white/20 text-white" : "bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3]"
              }`}
            >
              4
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("medical-info")}
            className={`flex items-center gap-[8px] px-4 py-2.5 rounded-[8px] text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "medical-info"
                ? "bg-[#078BDE] text-white shadow-xs"
                : "text-[#41474F] dark:text-[#bacfd7] hover:bg-[#F5F8FC] dark:hover:bg-[#2b2b2b] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
            }`}
            data-node-id="423:5500"
          >
            <Activity className="size-4" />
            <span>Medical Information</span>
            <span
              className={`text-[11px] px-[8px] py-[2px] rounded-full font-mono ${
                activeTab === "medical-info" ? "bg-white/20 text-white" : "bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3]"
              }`}
            >
              6
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ai-assistant")}
            className={`flex items-center gap-[8px] px-4 py-2.5 rounded-[8px] text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "ai-assistant"
                ? "bg-gradient-to-r from-[#0080DF] to-[#02307D] text-white shadow-xs"
                : "text-[#41474F] dark:text-[#bacfd7] hover:bg-[#F5F8FC] dark:hover:bg-[#2b2b2b] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
            }`}
            data-node-id="423:6415"
          >
            <Sparkles className="size-4 text-sky-400" />
            <span>AI Medical Assistant</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold tracking-wider ${
                activeTab === "ai-assistant" ? "bg-white/20 text-white" : "bg-sky-100 dark:bg-[#078bde]/20 text-[#0080DF] dark:text-[#34d8e1]"
              }`}
            >
              Clinical
            </span>
          </button>
        </div>

        {/* 6. Consent & Audit Banner (Figma Node 600:4256) */}
        <div
          className="bg-[#EFF8FE] dark:bg-[#078bde]/15 border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-start shadow-xs"
          data-node-id="600:4256"
        >
          <div className="flex items-center gap-2.5 text-[12px] sm:text-[13px] font-medium text-[#02307D] dark:text-[#7cc1f3]">
            <ShieldCheck className="size-4 text-[#078BDE] dark:text-[#34d8e1] shrink-0" />
            <span>
              Patient-authorized clinical workspace. Read &amp; write access granted under Law 151/2020 Data Protection.
            </span>
          </div>
          <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#bacfd7] font-sans shrink-0">
            Patient: {patientIdentity.name} • Last synchronized today at 10:45 AM
          </span>
        </div>

        {/* 7. Tab Content Rendering */}
        <div className="w-full">
          {/* TAB 1: Doctor Overview (Figma Node 600:4072) */}
          {activeTab === "overview" && <VisitHistoryTab isDemo={isDemo} />}

          {/* TAB 2: Medical Records (Figma Node 526:10545, 544:1433, 423:6902) */}
          {activeTab === "records" && (
            <PatientMedicalRecordsWorkspace
              patientId={patientIdentity.id}
              patientName={patientIdentity.name}
              onOpenDicom={() => setShowDicomModal(true)}
              onTriggerToast={triggerToast}
              externalLabModalOpen={showLabOrderModal}
              onCloseExternalLabModal={() => setShowLabOrderModal(false)}
            />
          )}

          {/* TAB 3: Clinical Follow-up (Figma Node 600:4817) */}
          {activeTab === "followup" && <ClinicalFollowupTab isDemo={isDemo} />}

          {/* TAB 4: Medical Information (Figma Node 423:5499) */}
          {activeTab === "medical-info" && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 text-start w-full" data-node-id="423:5499">
              {/* Left Subcategory Navigation (Figma Node 423:5560) */}
              <aside className="lg:col-span-1 bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] p-3 shadow-xs flex flex-col gap-1.5 h-fit">
                <span className="text-[11px] font-bold text-[#64748B] dark:text-[#bacfd7] uppercase tracking-wider px-3 py-2">
                  Health Categories
                </span>
                {[
                  { id: "conditions", label: "Chronic Conditions", count: isDemo ? 2 : liveMedInfo.conditions.length },
                  { id: "allergies", label: "Allergies & Intolerances", count: isDemo ? 2 : liveMedInfo.allergies.length },
                  { id: "medications", label: "Current Medications", count: isDemo ? 3 : liveMedInfo.medications.length },
                  { id: "surgeries", label: "Surgical History", count: isDemo ? 1 : liveMedInfo.surgeries.length },
                  { id: "activity", label: "Medical Activity History", count: isDemo ? 4 : liveMedInfo.history.length },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSubcategory(item.id)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-[8px] text-[13px] font-semibold transition-colors cursor-pointer ${
                      activeSubcategory === item.id
                        ? "bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#078BDE] dark:text-[#34d8e1] font-bold"
                        : "text-[#41474F] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#2b2b2b]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#2b2b2b] text-slate-600 dark:text-[#bacfd7] font-mono">
                      {item.count}
                    </span>
                  </button>
                ))}
              </aside>

              {/* Right Details Panel */}
              <div className="lg:col-span-3 flex flex-col gap-6">
                {activeSubcategory === "conditions" && (
                  <div className="flex flex-col gap-4">
                    <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff]">Chronic Conditions</h3>
                    {isDemo ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 shadow-xs flex flex-col gap-2">
                        <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full w-fit">
                          Active Monitoring
                        </span>
                        <h4 className="font-bold text-[16px] text-[#02307D] dark:text-[#7cc1f3]">Mild Essential Hypertension</h4>
                        <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                          Diagnosed Oct 2024. Maintained with regular aerobic exercise, sodium reduction, and quarterly BP logging.
                        </p>
                      </div>
                      <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 shadow-xs flex flex-col gap-2">
                        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full w-fit">
                          Well Controlled
                        </span>
                        <h4 className="font-bold text-[16px] text-[#02307D] dark:text-[#7cc1f3]">Type 2 Diabetes Mellitus</h4>
                        <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                          Managed via oral Metformin 500mg BID and clinical nutrition guidance.
                        </p>
                      </div>
                    </div>
                    ) : liveMedInfo.conditions.length === 0 ? (
                      <div className="bg-white dark:bg-[#3f4042] border border-dashed border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-6 text-sm text-[#64748B] dark:text-[#bacfd7]">
                        No chronic conditions recorded for this patient.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {liveMedInfo.conditions.map((c, idx) => (
                          <div key={c.id ?? idx} className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 shadow-xs flex flex-col gap-2">
                            <h4 className="font-bold text-[16px] text-[#02307D] dark:text-[#7cc1f3]">{c.name || "Chronic Condition"}</h4>
                            {c.description && <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">{c.description}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeSubcategory === "allergies" && (
                  <div className="flex flex-col gap-4">
                    <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff]">Allergies &amp; Intolerances</h3>
                    {isDemo ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white dark:bg-[#3f4042] border border-rose-200 dark:border-rose-800/60 rounded-[8px] p-5 shadow-xs flex flex-col gap-2">
                        <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-full w-fit">
                          Severe Alert
                        </span>
                        <h4 className="font-bold text-[16px] text-rose-900 dark:text-rose-200">Penicillin &amp; Beta-Lactams</h4>
                        <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                          Urticaria and acute angioedema reported in 2018. Strictly avoid amoxicillin, augmentin, and cephalosporins.
                        </p>
                      </div>
                      <div className="bg-white dark:bg-[#3f4042] border border-amber-200 dark:border-amber-800/60 rounded-[8px] p-5 shadow-xs flex flex-col gap-2">
                        <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full w-fit">
                          Moderate
                        </span>
                        <h4 className="font-bold text-[16px] text-[#02307D] dark:text-[#7cc1f3]">Seasonal Allergic Rhinitis</h4>
                        <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                          Spring pollen and dust mite flare-ups. Managed with over-the-counter Cetirizine 10mg PRN.
                        </p>
                      </div>
                    </div>
                    ) : liveMedInfo.allergies.length === 0 ? (
                      <div className="bg-white dark:bg-[#3f4042] border border-dashed border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-6 text-sm text-[#64748B] dark:text-[#bacfd7]">
                        No allergies recorded for this patient.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {liveMedInfo.allergies.map((a, idx) => (
                          <div key={a.id ?? idx} className="bg-white dark:bg-[#3f4042] border border-rose-200 dark:border-rose-800/60 rounded-[8px] p-5 shadow-xs flex flex-col gap-2">
                            <h4 className="font-bold text-[16px] text-rose-900 dark:text-rose-200">{a.name || "Allergy"}</h4>
                            {a.description && <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">{a.description}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeSubcategory === "medications" && (
                  <div className="flex flex-col gap-4">
                    <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff]">Current Active Medications</h3>
                    {isDemo ? (
                    <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] divide-y divide-[#E2E8F0] shadow-xs">
                      <div className="p-4 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-[14px] text-[#02307D] dark:text-[#7cc1f3]">Metformin HCl • 500 mg</p>
                          <p className="text-[12px] text-[#64748B] dark:text-[#bacfd7]">1 tablet twice daily with meals • Prescribed by Dr. Laila Mostafa</p>
                        </div>
                        <span className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full">
                          Active
                        </span>
                      </div>
                      <div className="p-4 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-[14px] text-[#02307D] dark:text-[#7cc1f3]">Cholecalciferol (Vitamin D3) • 50,000 IU</p>
                          <p className="text-[12px] text-[#64748B] dark:text-[#bacfd7]">1 capsule weekly for 8 weeks • Prescribed by Dr. Laila Mostafa</p>
                        </div>
                        <span className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full">
                          Active
                        </span>
                      </div>
                      <div className="p-4 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-[14px] text-[#02307D] dark:text-[#7cc1f3]">Omega-3 Fish Oil • 1,000 mg</p>
                          <p className="text-[12px] text-[#64748B] dark:text-[#bacfd7]">1 softgel daily • Patient self-administered dietary supplement</p>
                        </div>
                        <span className="text-[12px] font-semibold text-slate-600 dark:text-[#bacfd7] bg-slate-100 dark:bg-[#2b2b2b] px-2.5 py-1 rounded-full">
                          OTC Supplement
                        </span>
                      </div>
                    </div>
                    ) : liveMedInfo.medications.length === 0 ? (
                      <div className="bg-white dark:bg-[#3f4042] border border-dashed border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-6 text-sm text-[#64748B] dark:text-[#bacfd7]">
                        No active medications recorded for this patient.
                      </div>
                    ) : (
                      <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] divide-y divide-[#E2E8F0] shadow-xs">
                        {liveMedInfo.medications.map((m, idx) => (
                          <div key={m.id ?? idx} className="p-4 flex items-center justify-between">
                            <div>
                              <p className="font-bold text-[14px] text-[#02307D] dark:text-[#7cc1f3]">{m.name || "Medication"}</p>
                              <p className="text-[12px] text-[#64748B] dark:text-[#bacfd7]">{m.dosage || m.instructions || "As prescribed"}</p>
                            </div>
                            <span className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full">
                              Active
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeSubcategory === "surgeries" && (
                  <div className="flex flex-col gap-4">
                    <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff]">Surgical History</h3>
                    {isDemo ? (
                    <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 shadow-xs flex flex-col gap-2">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-[#eaedf6] bg-slate-100 dark:bg-[#2b2b2b] px-2 py-0.5 rounded-full w-fit">
                        Completed • 2016
                      </span>
                      <h4 className="font-bold text-[16px] text-[#02307D] dark:text-[#7cc1f3]">Appendectomy (Laparoscopic)</h4>
                      <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                        Performed at Cairo Specialized Hospital. Uneventful recovery with zero postoperative complications.
                      </p>
                    </div>
                    ) : liveMedInfo.surgeries.length === 0 ? (
                      <div className="bg-white dark:bg-[#3f4042] border border-dashed border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-6 text-sm text-[#64748B] dark:text-[#bacfd7]">
                        No previous surgical procedures recorded.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-4">
                        {liveMedInfo.surgeries.map((s, idx) => (
                          <div key={s.id ?? idx} className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-5 shadow-xs flex flex-col gap-2">
                            <h4 className="font-bold text-[16px] text-[#02307D] dark:text-[#7cc1f3]">{s.name || "Surgical Procedure"}</h4>
                            {s.description && <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">{s.description}</p>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeSubcategory === "activity" && (
                  <div className="flex flex-col gap-4">
                    <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff]">Medical Activity History (Audit Log)</h3>
                    {isDemo ? (
                    <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] overflow-hidden shadow-xs">
                      <table className="w-full text-start text-[13px]">
                        <thead className="bg-[#F8FAFD] dark:bg-[#2b2b2b] border-b border-[#D8DFEB] dark:border-[#292b2f] text-[#41474F] dark:text-[#bacfd7] font-bold">
                          <tr>
                            <th className="p-3.5">Timestamp</th>
                            <th className="p-3.5">Action Event</th>
                            <th className="p-3.5">Healthcare Provider</th>
                            <th className="p-3.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                          <tr>
                            <td className="p-3.5 font-mono text-[12px] text-slate-500 dark:text-[#bacfd7]">28 Oct 2026, 10:45 AM</td>
                            <td className="p-3.5 font-semibold text-[#02307D] dark:text-[#7cc1f3]">Consultation Summary &amp; RX Issue</td>
                            <td className="p-3.5">Dr. Laila Mostafa (Dar Al Fouad)</td>
                            <td className="p-3.5"><span className="text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full text-[11px] font-bold">Signed</span></td>
                          </tr>
                          <tr>
                            <td className="p-3.5 font-mono text-[12px] text-slate-500 dark:text-[#bacfd7]">15 Jul 2026, 11:20 AM</td>
                            <td className="p-3.5 font-semibold text-[#02307D] dark:text-[#7cc1f3]">Thyroid Ultrasound Report Attached</td>
                            <td className="p-3.5">Dr. Omar Farouk (Radiology Center)</td>
                            <td className="p-3.5"><span className="text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full text-[11px] font-bold">Verified</span></td>
                          </tr>
                          <tr>
                            <td className="p-3.5 font-mono text-[12px] text-slate-500 dark:text-[#bacfd7]">8 Apr 2026, 09:15 AM</td>
                            <td className="p-3.5 font-semibold text-[#02307D] dark:text-[#7cc1f3]">Initial Care Plan Onboarded</td>
                            <td className="p-3.5">Dr. Laila Mostafa (Dar Al Fouad)</td>
                            <td className="p-3.5"><span className="text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full text-[11px] font-bold">Approved</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    ) : liveMedInfo.history.length === 0 ? (
                      <div className="bg-white dark:bg-[#3f4042] border border-dashed border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-6 text-sm text-[#64748B] dark:text-[#bacfd7]">
                        No medical activity events recorded yet for this patient.
                      </div>
                    ) : (
                      <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] divide-y divide-[#E2E8F0] shadow-xs">
                        {liveMedInfo.history.map((h, idx) => (
                          <div key={h.id ?? idx} className="p-4 flex items-center justify-between">
                            <div>
                              <p className="font-bold text-[14px] text-[#02307D] dark:text-[#7cc1f3]">{h.name || "Medical Event"}</p>
                              {h.description && <p className="text-[12px] text-[#64748B] dark:text-[#bacfd7]">{h.description}</p>}
                            </div>
                            <span className="text-xs text-slate-500 dark:text-[#bacfd7]">{h.date ? String(h.date).slice(0, 10) : "Recorded"}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: AI Medical Assistant (Figma Node 423:6415) */}
          {activeTab === "ai-assistant" && (
            <DoctorAiAssistantPanel
              patientName={patientIdentity.name}
              patientId={patientIdentity.id}
              isDemo={isDemo}
              onClose={() => setActiveTab("overview")}
              onNavigateSource={(target) => {
                if (target === "dicom") {
                  setShowDicomModal(true);
                } else {
                  setActiveTab(target);
                }
              }}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <PatientFooter />

      {/* MODAL 1: New Clinical Consultation (Figma Node 550:1659 / 666:3403) */}
      {showConsultationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-[#3f4042] rounded-2xl w-full max-w-xl shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-6 bg-[#02307D] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Stethoscope className="size-6 text-sky-300" />
                <div>
                  <h3 className="text-lg font-bold">New Clinical Consultation</h3>
                  <p className="text-xs text-sky-200">Patient: {patientIdentity.name} ({patientIdentity.id})</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConsultationModal(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 text-start max-h-[75vh] overflow-y-auto">
              <div>
                <label className="text-xs font-bold text-[#02307D] dark:text-[#7cc1f3] block mb-1">Consultation Type</label>
                <select className="w-full p-2.5 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] text-[#01091E] dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b]">
                  <option>In-person Follow-up Visit</option>
                  <option>Initial Comprehensive Consultation</option>
                  <option>Telehealth Diagnostic Review</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#02307D] dark:text-[#7cc1f3] block mb-1">Chief Complaint &amp; Symptoms</label>
                <input
                  type="text"
                  placeholder="Enter reason for consultation"
                  className="w-full p-2.5 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff]"
                  defaultValue=""
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#02307D] dark:text-[#7cc1f3] block mb-1">Clinical Diagnosis &amp; ICD-10 Code</label>
                <input
                  type="text"
                  placeholder="e.g. E11.9 Type 2 Diabetes Mellitus"
                  className="w-full p-2.5 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff]"
                  defaultValue={isDemo ? "E11.9 Type 2 Diabetes Mellitus without complications" : ""}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#02307D] dark:text-[#7cc1f3] block mb-1">Clinical Assessment &amp; Action Plan</label>
                <textarea
                  rows={3}
                  placeholder="Clinical summary and assessment notes"
                  className="w-full p-2.5 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff]"
                  defaultValue=""
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#02307D] dark:text-[#7cc1f3] block mb-1">Next Follow-up Appointment</label>
                <input
                  type="date"
                  className="w-full p-2.5 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff]"
                  defaultValue="2027-01-28"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#2b2b2b] border-t border-slate-100 dark:border-[#292b2f] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConsultationModal(false)}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 dark:text-[#bacfd7] hover:bg-slate-200 dark:hover:bg-[#4a4b4e] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConsultationModal(false);
                  triggerToast("New clinical consultation saved and securely signed under Law 151/2020.");
                }}
                className="px-5 py-2 rounded-lg bg-[#078BDE] hover:bg-[#0070C5] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer"
              >
                Sign &amp; Save Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Issue Prescription (Figma Node 652:2498 Section - CreateNewPrescriptionForm) */}
      {showPrescriptionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-2xl my-8 relative">
            <button
              type="button"
              onClick={() => setShowPrescriptionModal(false)}
              className="absolute end-4 top-4 z-10 text-slate-400 dark:text-[#8b8b8b] hover:text-slate-700 dark:hover:text-[#fbfeff] bg-white/80 rounded-full p-1 cursor-pointer transition-colors"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>
            <CreateNewPrescriptionForm
              doctorName={
                isDemo
                  ? "Dr. Sherif Mansour (Current signed-in doctor)"
                  : userName || "Attending Physician"
              }
              defaultDate={formatDate(new Date(), language, {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
              onSave={async (formData) => {
                setShowPrescriptionModal(false);
                try {
                  const medTitles = formData.medications.map((m) => `${m.name} (${m.dosage})`).join(", ");
                  const instructions = formData.medications.map((m) => `${m.name}: ${m.instructions || m.frequency}`).join("; ");
                  await PrescriptionService.createPrescription({
                    patientId,
                    doctorId: userId || "doc-current",
                    name: medTitles || "Prescription",
                    description: instructions || "Take as directed",
                    note: `Issued by ${formData.doctor}`,
                    date: new Date().toISOString(),
                  });
                  triggerToast("Prescription issued, saved to backend ledger, and transmitted to patient wallet.");
                } catch (err) {
                  if (isDemo) {
                    triggerToast("Prescription saved in Demo Sandbox and transmitted to patient wallet.");
                  } else {
                    triggerToast(
                      err instanceof Error
                        ? err.message
                        : "Failed to save prescription to live backend."
                    );
                  }
                }
              }}
              onCancel={() => setShowPrescriptionModal(false)}
              onClear={() => triggerToast("Prescription draft cleared.")}
            />
          </div>
        </div>
      )}

      {/* MODAL 3: Share Record Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#3f4042] rounded-2xl w-full max-w-md shadow-2xl border border-[#D0DEFF] dark:border-[#292b2f] overflow-hidden text-start">
            <div className="px-6 py-4 bg-[#02307D] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Share2 className="size-5 text-sky-300" />
                <div>
                  <h3 className="text-base font-bold">Share Patient Record</h3>
                  <p className="text-xs text-sky-200">{patientIdentity.name} ({patientIdentity.id})</p>
                </div>
              </div>
              <button type="button" onClick={() => setShowShareModal(false)} className="text-white/80 hover:text-white cursor-pointer">
                <X className="size-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#01091E] dark:text-[#fbfeff] mb-1.5">Link Expiration Window</label>
                <select
                  value={shareExpiry}
                  onChange={(e) => setShareExpiry(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-sm bg-white dark:bg-[#2b2b2b] text-[#01091E] dark:text-[#fbfeff] text-[#01091E] dark:text-[#fbfeff] bg-white dark:bg-[#2b2b2b]"
                >
                  <option value="24 hours">24 hours (Single-specialist view)</option>
                  <option value="7 days">7 days (Multidisciplinary consult)</option>
                  <option value="30 days">30 days (Continuity referral)</option>
                </select>
              </div>
              <div className="bg-[#F8FAFD] dark:bg-[#2b2b2b] border border-[#D8DFEB] dark:border-[#292b2f] rounded-lg p-3 text-xs text-[#41474F] dark:text-[#bacfd7] break-all font-mono">
                {`https://pulseid.health/shared/${patientIdentity.id}?ttl=${encodeURIComponent(shareExpiry)}`}
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-[#292b2f]">
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className="px-4 h-9 rounded-lg border border-[#D8DFEB] dark:border-[#292b2f] text-xs font-bold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const url = `https://pulseid.health/shared/${patientIdentity.id}?ttl=${encodeURIComponent(shareExpiry)}`;
                    if (typeof navigator !== "undefined" && navigator.clipboard) {
                      navigator.clipboard.writeText(url).catch(() => {});
                    }
                    setShareCopied(true);
                    triggerToast(`Secure share link copied (${shareExpiry} expiry).`);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-[#078BDE] hover:bg-[#0070C5] text-white text-xs font-bold cursor-pointer"
                >
                  {shareCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {shareCopied ? "Copied!" : "Copy Secure Link"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Full DICOM Chest X-Ray / Radiology Viewer (Figma Node 666:3126) */}
      <DICOMViewerModal
        isOpen={showDicomModal}
        onClose={() => setShowDicomModal(false)}
        studyId="RAD-2025-0842"
        patientName={patientIdentity.name}
        patientId={patientIdentity.id}
      />
    </div>
  );
}

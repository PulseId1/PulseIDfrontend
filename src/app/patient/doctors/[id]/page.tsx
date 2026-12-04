"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { PatientNavbar } from "@/features/patient/components/patient-navbar";
import { PatientFooter } from "@/features/patient/components/patient-footer";
import {
  DoctorProfileHeader,
  DoctorProfileData,
  DEFAULT_DOCTOR_DATA,
} from "@/features/patient/components/doctor-view/doctor-profile-header";
import { VisitHistoryTab } from "@/features/patient/components/doctor-view/visit-history-tab";
import { PrescriptionsTestsTab } from "@/features/patient/components/doctor-view/prescriptions-tests-tab";
import { ClinicalFollowupTab } from "@/features/patient/components/doctor-view/clinical-followup-tab";
import { useAuth } from "@/lib/auth/auth-context";
import { DoctorService } from "@/lib/api";
import { ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate, getLocalizedName } from "@/lib/i18n/formatters";

type DoctorTabKey = "visits" | "prescriptions" | "followup";

const EMPTY_DOCTOR_DATA: DoctorProfileData = {
  id: "",
  name: "Attending Doctor",
  specialty: "Registered Physician",
  department: "Clinical Care",
  hospital: "PulseID Clinical Network",
  avatarUrl: "",
  licenseNumber: "Pending verification",
  clinicAddress: "Not listed",
  clinicPhone: "Not listed",
  firstVisitDate: "—",
  lastVisitDate: "—",
  totalVisits: 0,
  totalPrescriptions: 0,
  totalDiagnoses: 0,
  activePermissionsCount: 0,
};

export default function PatientDoctorProfilePage() {
  const params = useParams<{ id: string }>();
  const { isDemo, userId, userName } = useAuth();
  const { language, dict } = useLanguage();
  const [activeTab, setActiveTab] = useState<DoctorTabKey>("visits");
  const [doctorHeader, setDoctorHeader] = useState<DoctorProfileData>(() =>
    isDemo ? DEFAULT_DOCTOR_DATA : EMPTY_DOCTOR_DATA
  );
  const [liveError, setLiveError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${params?.id ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLiveError(null);
    setDoctorHeader(isDemo ? DEFAULT_DOCTOR_DATA : EMPTY_DOCTOR_DATA);
  }

  useEffect(() => {
    if (isDemo || !params?.id) return;
    let active = true;
    DoctorService.getDoctorById(params.id)
      .then((doc) => {
        if (!active || !doc) return;
        setDoctorHeader({
          ...EMPTY_DOCTOR_DATA,
          id: doc.id || params.id,
          name: getLocalizedName(doc, language, dict.patient.messages["Attending Doctor"]),
          specialty: dict.patient.messages["Registered Physician"],
          hospital: doc.address || "PulseID Clinical Network",
          clinicAddress: doc.address || dict.patient.messages["Not listed"],
          clinicPhone: doc.phone || dict.patient.messages["Not listed"],
          licenseNumber: doc.medicalLicenseName || "Registered",
        });
      })
      .catch((err) => {
        if (active) {
          setLiveError(err instanceof Error ? err.message : dict.patient.messages["Failed to load doctor profile."]);
        }
      });
    return () => {
      active = false;
    };
  }, [dict.patient.messages, isDemo, language, params?.id]);

  const tabs = [
    {
      key: "visits" as const,
      label: dict.patient.messages["Doctor Overview"],
      nodeId: "583:5622",
    },
    {
      key: "prescriptions" as const,
      label: dict.patient.messages["Medical Records tab"],
      nodeId: "583:5851",
    },
    {
      key: "followup" as const,
      label: dict.patient.messages["Follow-up"],
      nodeId: "583:6176",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFD] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#0A7DC5]/30 selection:text-[#0A7DC5] transition-colors">
      <PatientNavbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 flex flex-col gap-6">
        {/* Profile Header & 5 Stat Cards (Figma Node 583:5555) */}
        <DoctorProfileHeader
          doctor={isDemo ? DEFAULT_DOCTOR_DATA : doctorHeader}
        />

        {liveError && !isDemo && (
          <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-[10px] px-4 py-3 text-xs text-rose-700 dark:text-rose-300 font-medium">
            {liveError}
          </div>
        )}

        {/* Tab Selection Navigation Bar (Figma Node 583:5621) */}
        <div
          className="grid grid-cols-3 gap-1 p-1 bg-white dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] rounded-[10px] shadow-xs w-full max-w-[740px]"
          data-node-id="583:5621"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center justify-center px-4 py-2.5 rounded-[8px] text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-[#078BDE] text-white shadow-xs"
                    : "text-[#01091E] dark:text-[#bacfd7] hover:bg-[#F5F8FC] dark:hover:bg-[#2b2b2b] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
                }`}
                data-node-id={tab.nodeId}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Read-Only Security Notice Banner (Figma Node 583:5632) */}
        <div className="flex flex-col gap-2.5 text-start" data-node-id="583:5632">
          <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 border border-[#BFDFFF] dark:border-[#078bde]/30 rounded-[10px] px-4 py-3.5 flex items-start gap-3">
            <ShieldCheck className="size-[18px] text-[#16734E] dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <p className="text-[13px] font-bold text-[#02307D] dark:text-[#fbfeff]">
                {dict.patient.messages["Your medical journey, securely recorded."]}
              </p>
              <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
                {dict.patient.messages["Read-only records from your authorized clinical system. Only your care team can change clinical information."]}
              </p>
            </div>
          </div>
          <p className="text-[12px] text-[#667085] dark:text-[#8b8b8b]" data-node-id="583:5638">
            {isDemo
              ? interpolate(
                  dict.patient.messages["Sample clinical data • Patient: {patient} • Records through {date}"],
                  {
                    patient: language === "ar" ? "أحمد حسن" : "Ahmed Hassan",
                    date: formatDate("2026-11-03", language),
                  }
                )
              : interpolate(
                  dict.patient.messages["Live session • Patient: {patient}"],
                  { patient: userName || dict.patient.messages["Authenticated Patient"] }
                )}
          </p>
        </div>

        {/* Dynamic Tab Body */}
        <div className="w-full">
          {activeTab === "visits" && <VisitHistoryTab isDemo={isDemo} />}
          {activeTab === "prescriptions" && (
            <PrescriptionsTestsTab isDemo={isDemo} patientId={userId || undefined} />
          )}
          {activeTab === "followup" && <ClinicalFollowupTab isDemo={isDemo} />}
        </div>
      </main>

      <PatientFooter />
    </div>
  );
}

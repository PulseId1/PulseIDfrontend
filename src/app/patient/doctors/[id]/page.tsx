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
import { ClinicalFollowupTab } from "@/features/patient/components/doctor-view/clinical-followup-tab";
import type { DoctorVisitItem } from "@/features/patient/components/doctor-view/visit-details-modal";
import { useAuth } from "@/lib/auth/auth-context";
import {
  DoctorService,
  PatientService,
} from "@/lib/api";
import type { PatientDoctorVisitDTO } from "@/lib/api/types";
import { DemoService } from "@/lib/demo/demo-service";
import { ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate, getLocalizedName, isMeaningfulText, pickLocalizedText } from "@/lib/i18n/formatters";

type DoctorTabKey = "visits" | "followup";

const EMPTY_DOCTOR_DATA: DoctorProfileData = {
  id: "",
  name: "Attending Doctor",
  specialty: "Registered Physician",
  department: "Clinical Care",
  hospital: "Authorized Clinical Network",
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
  isCurrentlyAssociated: false,
};

function mapLiveVisitDto(
  dto: PatientDoctorVisitDTO & Record<string, unknown>,
  idx: number,
  fallbackDoctor: { name: string; title: string; specialty: string; hospital: string },
  language: "en" | "ar"
): DoctorVisitItem {
  const rawDate = dto.visitDate || dto.date || "";
  const formattedDate = rawDate ? formatDate(rawDate, language) : "—";
  const dateTime =
    dto.time && formattedDate !== "—"
      ? `${formattedDate} • ${dto.time}`
      : formattedDate;

  const cleanNotes = [dto.clinicalNotes, dto.notes, dto.note]
    .find((v) => isMeaningfulText(typeof v === "string" ? v : null))
    ?.toString()
    .trim() || "";

  const resolvedDoctorName = pickLocalizedText(
    typeof dto.doctorNameEn === "string" ? dto.doctorNameEn : dto.doctorName,
    typeof dto.doctorNameAr === "string" ? dto.doctorNameAr : dto.doctorName,
    language,
    fallbackDoctor.name
  );

  const resolvedSpecialty =
    [dto.specialty, dto.specialization]
      .find((v) => isMeaningfulText(typeof v === "string" ? v : null))
      ?.toString()
      .trim() || fallbackDoctor.specialty;

  const resolvedHospital =
    [dto.hospital, dto.clinic_Hospital]
      .find((v) => isMeaningfulText(typeof v === "string" ? v : null))
      ?.toString()
      .trim() || fallbackDoctor.hospital;

  return {
    id: String(dto.id ?? dto.visitCode ?? idx + 1),
    visitCode: dto.visitCode || `VIS-${dto.id ?? idx + 1}`,
    doctorId: dto.doctorId || "",
    doctorName: resolvedDoctorName,
    doctorTitle: dto.doctorTitle || fallbackDoctor.title,
    specialty: resolvedSpecialty,
    hospital: resolvedHospital,
    dateTime,
    visitType: dto.visitType || "In-person follow-up",
    symptoms: dto.recordedSymptoms || dto.symptoms || "",
    diagnosis: dto.diagnosis || "",
    clinicalNotes: cleanNotes,
    treatmentPlan: dto.treatmentPlan || "",
    followUpRecommendations: dto.followUpRecommendations || dto.recommendations || "",
    nextAppointment: dto.nextAppointment ? formatDate(dto.nextAppointment, language) : "",
    requestedActionsSummary: dto.requestedActions || "",
    medications: Array.isArray(dto.medications) ? dto.medications : [],
  };
}

function readCountField(obj: Record<string, unknown> | null, keys: string[]): number | undefined {
  if (!obj) return undefined;
  for (const k of keys) {
    const val = obj[k];
    if (typeof val === "number" && !Number.isNaN(val)) return val;
  }
  return undefined;
}

function readDateField(obj: Record<string, unknown> | null, keys: string[]): string | undefined {
  if (!obj) return undefined;
  for (const k of keys) {
    const val = obj[k];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return undefined;
}

export default function PatientDoctorProfilePage() {
  const params = useParams<{ id: string }>();
  const { isDemo, userId, userName } = useAuth();
  const { language, dict } = useLanguage();
  const [activeTab, setActiveTab] = useState<DoctorTabKey>("visits");
  const [doctorHeader, setDoctorHeader] = useState<DoctorProfileData>(() =>
    isDemo ? DEFAULT_DOCTOR_DATA : EMPTY_DOCTOR_DATA
  );
  const [visits, setVisits] = useState<DoctorVisitItem[]>([]);
  const [isLoadingVisits, setIsLoadingVisits] = useState<boolean>(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  const resetKey = `${isDemo}:${params?.id ?? ""}:${userId ?? ""}:${language}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setLiveError(null);
    setDoctorHeader(isDemo ? DEFAULT_DOCTOR_DATA : EMPTY_DOCTOR_DATA);
    setVisits([]);
  }

  useEffect(() => {
    if (isDemo) {
      const demoDoc = DemoService.getDoctorByIdForPatient(params?.id);
      const demoVisits = DemoService.getDoctorVisits(demoDoc.id);
      const demoReqs = DemoService.getAccessRequests();
      const reqMatch = demoReqs.find(
        (r) =>
          r.doctorId?.toLowerCase() === demoDoc.id.toLowerCase() ||
          r.doctorName.toLowerCase() === demoDoc.name.toLowerCase()
      );
      const isAssociated = reqMatch ? reqMatch.status === "approved" : demoDoc.isCurrentlyAssociated;

      const localizedName = language === "ar" ? demoDoc.nameAr : demoDoc.name;
      const localizedTitle = language === "ar" ? demoDoc.titleAr : demoDoc.title;
      const localizedSpec = language === "ar" ? demoDoc.specialtyAr : demoDoc.specialty;
      const localizedHospital = language === "ar" ? demoDoc.hospitalAr : demoDoc.hospital;

      const mappedVisits: DoctorVisitItem[] = demoVisits.map((v) => ({
        id: v.id,
        visitCode: v.visitCode,
        doctorId: v.doctorId,
        doctorName: localizedName,
        doctorTitle: localizedTitle,
        specialty: localizedSpec,
        hospital: localizedHospital,
        dateTime: v.dateTime,
        visitType: v.visitType,
        symptoms: v.symptoms,
        diagnosis: v.diagnosis,
        clinicalNotes: v.clinicalNotes,
        treatmentPlan: v.treatmentPlan,
        followUpRecommendations: v.followUpRecommendations,
        nextAppointment: v.nextAppointment,
        requestedActionsSummary: v.requestedActionsSummary,
        medications: v.medications,
      }));

      const timer = setTimeout(() => {
        setDoctorHeader({
          id: demoDoc.id,
          name: localizedName,
          specialty: localizedTitle,
          department: localizedSpec,
          hospital: localizedHospital,
          avatarUrl: demoDoc.avatarUrl,
          licenseNumber: demoDoc.licenseNumber,
          clinicAddress: demoDoc.clinicAddress,
          clinicPhone: demoDoc.clinicPhone,
          firstVisitDate: demoDoc.firstVisitDate,
          lastVisitDate: demoDoc.lastVisitDate,
          totalVisits: demoDoc.totalVisits,
          totalPrescriptions: demoDoc.totalPrescriptions,
          totalDiagnoses: demoDoc.totalDiagnoses,
          activePermissionsCount: reqMatch?.permissions.length ?? 0,
          isCurrentlyAssociated: isAssociated,
        });
        setVisits(mappedVisits);
        setIsLoadingVisits(false);
      }, 0);
      return () => clearTimeout(timer);
    }

    if (!params?.id) return;
    const doctorId = params.id;
    let active = true;

    async function loadLiveDoctor() {
      setIsLoadingVisits(true);
      try {
        const [docRes, visitsRes, visitsCountRes, reqsRes] =
          await Promise.allSettled([
            DoctorService.getDoctorById(doctorId),
            userId
              ? PatientService.getPatientDoctorVisits(userId, doctorId)
              : Promise.resolve([] as PatientDoctorVisitDTO[]),
            userId
              ? PatientService.getPatientDoctorVisitsCount(userId, doctorId)
              : Promise.resolve(null),
            userId
              ? PatientService.getPatientRequestsAll(userId)
              : Promise.resolve([]),
          ]);

        if (!active) return;

        if (docRes.status === "rejected" && visitsRes.status === "rejected") {
          setLiveError(dict.patient.messages["Failed to load doctor profile."]);
        }

        const doc = docRes.status === "fulfilled" ? docRes.value : null;
        const rawVisits =
          visitsRes.status === "fulfilled" && Array.isArray(visitsRes.value)
            ? visitsRes.value
            : [];
        const visitsCountObj =
          visitsCountRes.status === "fulfilled" ? visitsCountRes.value : null;

        const requestsList =
          reqsRes.status === "fulfilled" && Array.isArray(reqsRes.value)
            ? reqsRes.value
            : [];
        const matchedReq = requestsList.find(
          (r) =>
            typeof r.doctorId === "string" &&
            r.doctorId.toLowerCase() === doctorId.toLowerCase()
        );
        const docName = doc
          ? getLocalizedName(doc, language, dict.patient.messages["Attending Doctor"])
          : matchedReq
          ? pickLocalizedText(
              typeof matchedReq.doctorNameEn === "string" ? matchedReq.doctorNameEn : null,
              typeof matchedReq.doctorNameAr === "string" ? matchedReq.doctorNameAr : null,
              language,
              dict.patient.messages["Attending Doctor"]
            )
          : dict.patient.messages["Attending Doctor"];
        const docSpecialty = dict.patient.messages["Registered Physician"];
        const docDepartment =
          (matchedReq && isMeaningfulText(typeof matchedReq.specialization === "string" ? matchedReq.specialization : null)
            ? String(matchedReq.specialization).trim()
            : "") || dict.patient.messages["Clinical Care"];
        const docHospital =
          (matchedReq && isMeaningfulText(typeof matchedReq.clinic_Hospital === "string" ? matchedReq.clinic_Hospital : null)
            ? String(matchedReq.clinic_Hospital).trim()
            : "") ||
          doc?.address ||
          dict.patient.messages["Authorized Clinical Network"];

        const mappedVisits = rawVisits.map((v, idx) =>
          mapLiveVisitDto(
            v as PatientDoctorVisitDTO & Record<string, unknown>,
            idx,
            {
              name: docName,
              title: docSpecialty,
              specialty: docDepartment,
              hospital: docHospital,
            },
            language
          )
        );
        setVisits(mappedVisits);

        const isAssociated = requestsList.some(
          (r) =>
            typeof r.doctorId === "string" &&
            r.doctorId.toLowerCase() === doctorId.toLowerCase() &&
            r.statusId === 2
        );

        const totalVisits =
          readCountField(visitsCountObj, ["totalVisits", "visitsCount", "count", "total"]) ??
          mappedVisits.length;

        const sortedVisitDates = rawVisits
          .map((v) => v.visitDate || v.date)
          .filter((d): d is string => Boolean(d))
          .sort();

        const firstVisitDate =
          readDateField(visitsCountObj, ["firstVisitDate", "firstVisit"]) ??
          sortedVisitDates[0] ??
          "—";
        const lastVisitDate =
          readDateField(visitsCountObj, ["lastVisitDate", "lastVisit"]) ??
          sortedVisitDates[sortedVisitDates.length - 1] ??
          "—";

        const totalPrescriptions =
          readCountField(visitsCountObj, ["totalPrescriptions", "prescriptionsCount"]) ??
          mappedVisits.reduce((acc, v) => acc + v.medications.length, 0);

        const uniqueVisitDiagnoses = new Set(
          mappedVisits.map((v) => v.diagnosis).filter((d) => d && d !== "—")
        ).size;
        const totalDiagnoses =
          readCountField(visitsCountObj, ["totalDiagnoses", "diagnosesCount"]) ??
          uniqueVisitDiagnoses;

        setDoctorHeader({
          ...EMPTY_DOCTOR_DATA,
          id: doc?.id || doctorId,
          name: docName,
          specialty: docSpecialty,
          department: docDepartment,
          hospital: docHospital,
          clinicAddress: doc?.address || dict.patient.messages["Not listed"],
          clinicPhone: doc?.phone || dict.patient.messages["Not listed"],
          licenseNumber:
            doc?.medicalLicenseName ||
            doc?.license ||
            dict.patient.messages["Pending verification"],
          firstVisitDate,
          lastVisitDate,
          totalVisits,
          totalPrescriptions,
          totalDiagnoses,
          isCurrentlyAssociated: isAssociated,
        });
      } catch (err) {
        if (active) {
          setLiveError(
            err instanceof Error
              ? err.message
              : dict.patient.messages["Failed to load doctor profile."]
          );
        }
      } finally {
        if (active) setIsLoadingVisits(false);
      }
    }

    loadLiveDoctor();
    return () => {
      active = false;
    };
  }, [dict.patient.messages, isDemo, language, params?.id, userId]);

  const tabs = [
    {
      key: "visits" as const,
      label: dict.patient.messages["Doctor Overview"],
      nodeId: "999:14141",
    },
    {
      key: "followup" as const,
      label: dict.patient.messages["Follow-up"],
      nodeId: "999:14144",
    },
  ];

  const activeDoctor = doctorHeader;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFD] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#0A7DC5]/30 selection:text-[#0A7DC5] transition-colors">
      <PatientNavbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 flex flex-col gap-6">
        {/* Profile Header & 5 Stat Cards (Figma Node 999:14074) */}
        <DoctorProfileHeader doctor={activeDoctor} backHref="/patient/doctors" />

        {liveError && !isDemo && (
          <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-[10px] px-4 py-3 text-xs text-rose-700 dark:text-rose-300 font-medium">
            {liveError}
          </div>
        )}

        {/* Tab Selection Navigation Bar (Figma Node 999:14140) */}
        <div
          role="tablist"
          className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] flex flex-wrap sm:flex-nowrap gap-[4px] p-[6px] rounded-[8px] shadow-xs w-full"
          data-node-id="999:14140"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;

            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center justify-center h-[48px] px-4 sm:px-6 min-w-[140px] flex-1 sm:max-w-[250px] rounded-[4px] text-[14px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-[#078BDE] text-white"
                    : "bg-white dark:bg-[#2b2b2b] border-[0.5px] border-[#E9EFFD] dark:border-[#292b2f] text-[#41474F] dark:text-[#bacfd7] hover:text-[#02307D] dark:hover:text-[#fbfeff]"
                }`}
                data-node-id={tab.nodeId}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Read-Only Security Notice Banner (Figma Node 999:14148) */}
        <div className="flex flex-col gap-2.5 text-start" data-node-id="999:14148">
          <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 border border-[#BFDFFF] dark:border-[#078bde]/30 rounded-[8px] px-4 py-4 flex items-start gap-3">
            <ShieldCheck className="size-[22px] text-[#16734E] dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <p className="text-[14px] font-semibold text-[#02307D] dark:text-[#fbfeff]">
                {dict.patient.messages["Your medical journey, securely recorded."]}
              </p>
              <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7]">
                {dict.patient.messages["Read-only records from your authorized clinical system. Only your care team can change clinical information."]}
              </p>
            </div>
          </div>
          <p className="text-[12px] text-[#41474F] dark:text-[#8b8b8b]" data-node-id="999:14154">
            {isDemo
              ? interpolate(
                  dict.patient.messages["Sample clinical data • Patient: {patient} • Records through {date}"],
                  {
                    patient: language === "ar" ? "أحمد حسن" : "Ahmed Hassan",
                    date: formatDate(new Date(), language),
                  }
                )
              : interpolate(dict.patient.messages["Live session • Patient: {patient}"], {
                  patient: userName || dict.patient.messages["Authenticated Patient"],
                })}
          </p>
        </div>

        {/* Dynamic Tab Body */}
        <div className="w-full">
          {activeTab === "visits" && (
            <VisitHistoryTab
              isDemo={isDemo}
              visits={visits}
              isLoading={isLoadingVisits}
            />
          )}
          {activeTab === "followup" && (
            <ClinicalFollowupTab
              isDemo={isDemo}
              visits={visits}
              doctorName={activeDoctor.name}
              hospital={activeDoctor.hospital}
              clinicPhone={activeDoctor.clinicPhone}
            />
          )}
        </div>
      </main>

      <PatientFooter />
    </div>
  );
}

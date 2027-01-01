"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import { DemoService } from "@/lib/demo/demo-service";
import {
  ConsultationService,
  DashboardService,
  PatientService,
  RequestsService,
  formatClinicianDisplayName,
  formatPatientDisplayName,
  resolveClinicianMap,
  resolvePatientProfile,
} from "@/lib/api";
import type { PatientDoctorVisitDTO } from "@/lib/api/types";
import type { DoctorVisitItem } from "@/features/patient/components/doctor-view/visit-details-modal";
import type { AuditLogEntry } from "../components/patient-chart/medical-activity-audit-panel";

export type DoctorPatientTab = "medical-info" | "records" | "visits" | "activity";

const DEMO_INITIAL_AUDIT_LOG: AuditLogEntry[] = [
  {
    id: "aud-1",
    category: "diagnoses",
    entryTitle: "Diagnosis & follow-up",
    entrySubtitle: "Mild Hypertension",
    doctor: "Dr. Sherif Mansour",
    doctorNote: "Primary physician; clinical chart verified",
    recordedAt: "Jan 2025",
    recordedNote: "Exact date, time and timezone recorded in visit ledger",
    currentVal: "Current: Mild Hypertension",
    previousVal: "Previous value: Not recorded",
  },
  {
    id: "aud-2",
    category: "visits",
    entryTitle: "Previous doctor visit",
    entrySubtitle: "Asthma consultation",
    doctor: "Doctor not recorded",
    doctorNote: "Historical imported record",
    recordedAt: "Nov 2024",
    recordedNote: "Exact date, time and timezone not recorded",
    currentVal: "Documented: Mild intermittent asthma",
    previousVal: "Previous clinical version: Not recorded",
  },
];

function parseRequestScope(note?: string | null): {
  permission: "View" | "Edit";
  categories: string;
  explicitViewOnly: boolean;
} {
  if (!note) {
    return {
      permission: "View",
      categories: "Lab Tests · Radiology",
      explicitViewOnly: false,
    };
  }
  const permMatch = note.match(/\[Permission:\s*(View|Edit)\]/i);
  const catMatch = note.match(/Categories:\s*([^|]+)/i);
  const perm = permMatch?.[1]?.toLowerCase() === "edit" ? "Edit" : "View";
  return {
    permission: perm,
    categories: catMatch?.[1]?.trim() || "Authorized patient records",
    explicitViewOnly: permMatch?.[1]?.toLowerCase() === "view",
  };
}

function strField(obj: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim()) return val.trim();
  }
  return "";
}

function mapDoctorVisitDto(
  dto: PatientDoctorVisitDTO & Record<string, unknown>,
  idx: number,
  doctorNameFallback: string,
  language: "en" | "ar"
): DoctorVisitItem {
  const rawDate = strField(dto, "date", "visitDate", "createdAt");
  const formattedDate = rawDate ? formatDate(rawDate, language) : "—";
  const dateTime =
    dto.time && formattedDate !== "—" ? `${formattedDate} • ${dto.time}` : formattedDate;
  const nextApptRaw = strField(dto, "nextAppointment");
  return {
    id: String(dto.id ?? dto.visitCode ?? idx + 1),
    visitCode: dto.visitCode || `VIS-${dto.id ?? idx + 1}`,
    doctorId: dto.doctorId || "",
    doctorName: strField(dto, "doctorNameEn", "doctorName") || doctorNameFallback,
    doctorTitle: strField(dto, "doctorTitle") || "Registered Physician",
    specialty: strField(dto, "specialty", "specialization") || "Clinical Care",
    hospital: strField(dto, "hospital", "clinic_Hospital") || "Authorized Clinical Network",
    dateTime,
    visitType: strField(dto, "visitType") || "In-person follow-up",
    symptoms: strField(dto, "recordedSymptoms", "symptoms"),
    diagnosis: strField(dto, "diagnosis"),
    clinicalNotes: strField(dto, "clinicalNotes", "notes", "note"),
    treatmentPlan: strField(dto, "treatmentPlan"),
    followUpRecommendations: strField(dto, "followUpRecommendations", "recommendations"),
    nextAppointment: nextApptRaw ? formatDate(nextApptRaw, language) : "",
    requestedActionsSummary: strField(dto, "requestedActions"),
    medications: Array.isArray(dto.medications) ? dto.medications : [],
  };
}

export function useDoctorPatientChart(rawPatientId: string) {
  const { isDemo, userId, userName } = useAuth();
  const { language } = useLanguage();
  const visitSeqRef = useRef(2100);

  const patientId = rawPatientId || (isDemo ? "PID-8924-EGY" : "");
  const [activeTab, setActiveTab] = useState<DoctorPatientTab>("medical-info");
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(!isDemo);
  const [isAuthorized, setIsAuthorized] = useState<boolean>(isDemo);
  const [pendingRequest, setPendingRequest] = useState<{
    id: number | string;
    categories: string;
  } | null>(null);
  const [grantedScope, setGrantedScope] = useState<{
    permission: "View" | "Edit";
    categories: string;
    explicitViewOnly?: boolean;
  } | null>(
    isDemo
      ? {
          permission: "Edit",
          categories: "Lab Tests · Radiology · Diagnoses · Prescriptions",
          explicitViewOnly: false,
        }
      : null
  );
  const [authRefreshNonce, setAuthRefreshNonce] = useState(0);
  const [isCancellingReq, setIsCancellingReq] = useState(false);

  const [livePatient, setLivePatient] = useState<{
    name: string;
    id: string;
    birthDate: string;
    bloodType: string;
    avatarUrl: string;
  } | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveVisits, setLiveVisits] = useState<DoctorVisitItem[]>([]);
  const [liveVisitCount, setLiveVisitCount] = useState<number | null>(null);
  const [isLoadingVisits, setIsLoadingVisits] = useState(false);
  const [liveStats, setLiveStats] = useState<{
    rxCount: number;
    dxCount: number;
    medInfoCount: number;
  }>({ rxCount: 0, dxCount: 0, medInfoCount: 0 });
  const [addedDemoVisits, setAddedDemoVisits] = useState<DoctorVisitItem[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditLogEntry[]>(() =>
    isDemo ? DEMO_INITIAL_AUDIT_LOG : []
  );

  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showLabOrderModal, setShowLabOrderModal] = useState(false);
  const [showDicomModal, setShowDicomModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);

  const resetKey = `${isDemo}:${patientId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setAiAssistantOpen(false);
    setIsCheckingAuth(!isDemo);
    setIsAuthorized(isDemo);
    setPendingRequest(null);
    setGrantedScope(
      isDemo
        ? {
            permission: "Edit",
            categories: "Lab Tests · Radiology · Diagnoses · Prescriptions",
            explicitViewOnly: false,
          }
        : null
    );
    setLivePatient(null);
    setLiveError(null);
    setLiveVisits([]);
    setLiveVisitCount(null);
    setLiveStats({ rxCount: 0, dxCount: 0, medInfoCount: 0 });
    setAuditEntries(isDemo ? DEMO_INITIAL_AUDIT_LOG : []);
  }

  const triggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }, []);

  const demoBaseVisits = useMemo<DoctorVisitItem[]>(() => {
    if (!isDemo) return [];
    return DemoService.getDoctorVisits("doc-sherif-mansour").map((v) => ({
      id: v.id,
      visitCode: v.visitCode,
      doctorId: v.doctorId,
      doctorName: language === "ar" ? "د. شريف منصور" : "Dr. Sherif Mansour",
      doctorTitle:
        language === "ar"
          ? "استشاري الطب الباطني والقلب"
          : "Senior Consultant, Internal Medicine",
      specialty: language === "ar" ? "الطب الباطني" : "Internal Medicine",
      hospital:
        language === "ar" ? "مركز نبض القاهرة التخصصي" : "Cairo Pulse Medical Center",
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
  }, [isDemo, language]);

  useEffect(() => {
    if (isDemo || !patientId) return;
    let active = true;

    async function loadChart() {
      setIsCheckingAuth(true);
      setLiveError(null);

      // SECURITY: Verify doctor-patient authorization BEFORE fetching Patient/getById PHI!
      const [linkedPatientsRes, doctorReqsRes] = await Promise.allSettled([
        userId ? DashboardService.getDoctorsPatients(userId) : Promise.resolve([]),
        userId ? DashboardService.getDoctorsPatientsRequests(userId) : Promise.resolve([]),
      ]);

      if (!active) return;

      const linkedList =
        linkedPatientsRes.status === "fulfilled" ? linkedPatientsRes.value : [];
      const reqList = doctorReqsRes.status === "fulfilled" ? doctorReqsRes.value : [];

      const normalizedTargetId = String(patientId || "").toLowerCase();
      const getLinkedPatientId = (lp: Record<string, unknown>): string =>
        String(lp.patientId ?? lp.id ?? "").toLowerCase();

      const isLinked = linkedList.some(
        (lp) => getLinkedPatientId(lp as Record<string, unknown>) === normalizedTargetId
      );
      const matchingReqs = reqList.filter(
        (r) => String(r.patientId ?? "").toLowerCase() === normalizedTargetId
      );
      const approvedReq = matchingReqs.find((r) => r.statusId === 2);
      const pendingReq = matchingReqs.find(
        (r) => r.statusId === 1 || r.statusId === undefined
      );

      const authorized = Boolean(isLinked || approvedReq);
      setIsAuthorized(authorized);
      setPendingRequest(
        !authorized && pendingReq
          ? {
              id: pendingReq.id ?? "",
              categories:
                pendingReq.categories || parseRequestScope(pendingReq.note).categories,
            }
          : null
      );
      setGrantedScope(
        authorized
          ? approvedReq
            ? {
                permission:
                  approvedReq.permissionLevel?.toLowerCase().includes("write") ||
                  approvedReq.permissionLevel?.toLowerCase() === "edit"
                    ? "Edit"
                    : parseRequestScope(approvedReq.note).permission,
                categories:
                  approvedReq.categories ||
                  parseRequestScope(approvedReq.note).categories,
                explicitViewOnly:
                  approvedReq.permissionLevel?.toLowerCase() === "read" ||
                  parseRequestScope(approvedReq.note).explicitViewOnly,
              }
            : {
                permission: "View",
                categories: "Authorized patient records",
                explicitViewOnly: false,
              }
          : null
      );

      if (!authorized) {
        const matchedStub = linkedList.find(
          (lp) => getLinkedPatientId(lp as Record<string, unknown>) === normalizedTargetId
        ) || matchingReqs[0];
        const resolvedStub = await resolvePatientProfile(patientId);
        if (!active) return;
        const stubEn =
          (matchedStub as { patientNameEn?: string; nameEn?: string } | undefined)?.patientNameEn ||
          (matchedStub as { nameEn?: string } | undefined)?.nameEn;
        const stubAr =
          (matchedStub as { patientNameAr?: string; nameAr?: string } | undefined)?.patientNameAr ||
          (matchedStub as { nameAr?: string } | undefined)?.nameAr;
        setLivePatient({
          name: formatPatientDisplayName(resolvedStub, language, {
            inlineNameEn: stubEn,
            inlineNameAr: stubAr,
            fallbackLabel: language === "ar" ? "ملف المريض" : "Patient Record",
          }),
          id: patientId,
          birthDate: "Restricted until approved",
          bloodType: "Restricted",
          avatarUrl: resolvedStub?.avatarUrl || "",
        });
        setIsCheckingAuth(false);
        return;
      }

      // Authorized: now safely load Patient profile, visits, consultations, and activity audit
      setIsLoadingVisits(true);
      const [
        profileRes,
        visitsRes,
        consultsRes,
        visitCountRes,
        activityRes,
      ] = await Promise.allSettled([
        PatientService.getPatientProfile(patientId),
        userId ? PatientService.getPatientDoctorVisits(patientId, userId) : Promise.resolve([]),
        ConsultationService.getAll(patientId, userId || undefined, 1, 50),
        userId
          ? PatientService.getPatientDoctorVisitsCount(patientId, userId)
          : Promise.resolve(null),
        PatientService.getMedicalActivityDashboard(patientId, 20),
      ]);

      if (!active) return;

      if (profileRes.status === "fulfilled" && profileRes.value) {
        const p = profileRes.value;
        setLivePatient({
          name: formatPatientDisplayName(null, language, {
            inlineNameEn: p.nameEn,
            inlineNameAr: p.nameAr,
            fallbackLabel: language === "ar" ? "ملف المريض" : "Patient Record",
          }),
          id: p.id ? String(p.id) : patientId,
          birthDate: p.birthDate ? String(p.birthDate).slice(0, 10) : "Not recorded",
          bloodType:
            (language === "ar" ? p.bloodTypeNameAr : p.bloodTypeNameEn) ||
            (p.bloodTypeId ? `#${p.bloodTypeId}` : "Not recorded"),
          avatarUrl: p.profileImageUrl || "",
        });
      }
      setIsCheckingAuth(false);

      const rawConsults =
        consultsRes.status === "fulfilled" ? consultsRes.value.result || [] : [];
      const consultDocMap = await resolveClinicianMap(
        rawConsults
          .filter((c) => !c.doctorNameEn?.trim() && !c.doctorNameAr?.trim())
          .map((c) => c.doctorId)
      );
      if (!active) return;

      const mappedConsults: DoctorVisitItem[] = rawConsults.map((c, idx) => {
        const docInfo = c.doctorId?.trim()
          ? consultDocMap[c.doctorId.trim().toLowerCase()]
          : undefined;
        const isCurrentUserAuthor =
          Boolean(userId && c.doctorId && c.doctorId.toLowerCase() === userId.toLowerCase());
        return {
          id: `consult-${c.id ?? idx + 1}`,
          visitCode: `CON-${c.id ?? idx + 1}`,
          doctorId: c.doctorId || "",
          doctorName:
            formatClinicianDisplayName(docInfo, language, {
              inlineNameEn: c.doctorNameEn,
              inlineNameAr: c.doctorNameAr,
              roleHint: "doctor",
            }) ||
            (isCurrentUserAuthor ? userName : undefined) ||
            (language === "ar" ? "الطبيب المعالج" : "Attending Physician"),
          doctorTitle: "Attending Physician",
          specialty: docInfo?.specialization || "Consultation",
          hospital: docInfo?.clinicHospital || "Authorized Clinical Network",
          dateTime: c.visitDate ? formatDate(c.visitDate, language) : "—",
          visitType: "Clinical Consultation",
          symptoms: c.symptoms || "",
          diagnosis: c.assessment || "",
          clinicalNotes: c.notes || "",
          treatmentPlan: c.plan || "",
          followUpRecommendations: c.notes || "",
          nextAppointment: c.followUpDate ? formatDate(c.followUpDate, language) : "",
          requestedActionsSummary: c.plan || "Consultation logged",
          medications: [],
        };
      });

      const rawVisits =
        visitsRes.status === "fulfilled" && Array.isArray(visitsRes.value)
          ? visitsRes.value
          : [];
      const mappedVisits = rawVisits.map((v, idx) =>
        mapDoctorVisitDto(
          v as PatientDoctorVisitDTO & Record<string, unknown>,
          idx,
          userName || "Attending Physician",
          language
        )
      );
      setLiveVisits([...mappedConsults, ...mappedVisits]);

      if (activityRes.status === "fulfilled" && activityRes.value) {
        const recent = (activityRes.value as { recentActivity?: Array<Record<string, unknown>> }).recentActivity;
        if (Array.isArray(recent)) {
          setAuditEntries(
            recent.map((item, idx) => {
              const rt = String(item.recordType || "records").toLowerCase();
              const cat: AuditLogEntry["category"] = rt.includes("diag")
                ? "diagnoses"
                : rt.includes("consult") || rt.includes("visit")
                ? "visits"
                : rt.includes("update")
                ? "updates"
                : rt.includes("modif")
                ? "modifications"
                : "records";
              return {
                id: `aud-live-${item.id ?? idx}`,
                category: cat,
                entryTitle: String(item.recordType || "Clinical Record"),
                entrySubtitle: String(item.name || item.description || "Record entry"),
                doctor: String(
                  (language === "ar"
                    ? item.doctorNameAr || item.doctorNameEn
                    : item.doctorNameEn || item.doctorNameAr) ||
                    item.providerName ||
                    "PulseID Clinician"
                ),
                doctorNote: String(item.providerName || "Authenticated clinical record"),
                recordedAt: item.date ? formatDate(String(item.date), language) : "—",
                recordedNote: "Loaded from PulseID backend activity ledger",
                currentVal: String(
                  item.results || item.note || item.description || item.name || "Recorded"
                ),
                previousVal: "—",
              };
            })
          );
        }
      }

      const vc =
        visitCountRes.status === "fulfilled" && visitCountRes.value
          ? (visitCountRes.value as Record<string, unknown>)
          : null;
      const numericCount =
        vc && typeof vc.totalVisits === "number"
          ? vc.totalVisits
          : vc && typeof vc.visitCount === "number"
          ? vc.visitCount
          : vc && typeof vc.count === "number"
          ? vc.count
          : null;
      setLiveVisitCount(numericCount);
      setIsLoadingVisits(false);
    }

    loadChart().catch((err) => {
      if (active) {
        setIsCheckingAuth(false);
        setIsLoadingVisits(false);
        setLiveError(
          err instanceof Error
            ? err.message
            : "Failed to verify authorization for patient chart."
        );
      }
    });

    return () => {
      active = false;
    };
  }, [isDemo, patientId, userId, userName, language, authRefreshNonce]);

  const visits = useMemo(
    () => (isDemo ? [...addedDemoVisits, ...demoBaseVisits] : liveVisits),
    [isDemo, addedDemoVisits, demoBaseVisits, liveVisits]
  );

  const canEditMedicalInfo = isDemo || (isAuthorized && !grantedScope?.explicitViewOnly);

  const patientIdentity = isDemo
    ? {
        name: language === "ar" ? "أحمد حسن" : "Ahmed Hassan",
        id: "PID-8924-EGY",
        birthDate: language === "ar" ? "15 مارس 1992" : "15 March 1992",
        bloodType: "Blood O+",
        avatarUrl: "/assets/figma/avatars/patient-ahmed-hassan.png",
      }
    : livePatient ?? {
        name: language === "ar" ? "ملف المريض" : "Patient Record",
        id: patientId || "—",
        birthDate: "Not recorded",
        bloodType: "Not recorded",
        avatarUrl: "",
      };

  const handleCancelPendingRequest = async () => {
    const reqNumId = Number(pendingRequest?.id);
    if (!pendingRequest?.id || Number.isNaN(reqNumId)) return;
    setIsCancellingReq(true);
    try {
      const ok = await RequestsService.delete(reqNumId);
      if (!ok) {
        triggerToast("Failed to cancel pending request.");
        return;
      }
      triggerToast("Pending access request cancelled.");
      setAuthRefreshNonce((n) => n + 1);
    } catch (err) {
      triggerToast(err instanceof Error ? err.message : "Failed to cancel pending request.");
    } finally {
      setIsCancellingReq(false);
    }
  };

  const handleCreateDemoConsultation = async (payload: {
    consultType: string;
    symptoms: string;
    diagnosis: string;
    notes: string;
    followUpDate: string;
  }) => {
    if (!isDemo) {
      const res = await ConsultationService.create({
        patientId,
        doctorId: userId || undefined,
        visitDate: new Date().toISOString(),
        symptoms: payload.symptoms.trim() || undefined,
        assessment: payload.diagnosis.trim() || undefined,
        plan: payload.consultType || undefined,
        notes: payload.notes.trim() || undefined,
        followUpDate: payload.followUpDate
          ? new Date(payload.followUpDate).toISOString()
          : undefined,
      });
      if (!res.success) {
        triggerToast(res.error || "Failed to save clinical consultation.");
        return;
      }
      setShowConsultationModal(false);
      triggerToast("Clinical consultation saved to patient chart.");
      setAuthRefreshNonce((n) => n + 1);
      return;
    }
    visitSeqRef.current += 1;
    const newVisit: DoctorVisitItem = {
      id: `vis-${visitSeqRef.current}`,
      visitCode: `VIS-${visitSeqRef.current}`,
      doctorId: "doc-sherif-mansour",
      doctorName: language === "ar" ? "د. شريف منصور" : "Dr. Sherif Mansour",
      doctorTitle: "Senior Consultant, Internal Medicine",
      specialty: "Internal Medicine",
      hospital: "Cairo Pulse Medical Center",
      dateTime: `${formatDate(new Date(), language)} • ${
        payload.followUpDate ? "Follow-up scheduled" : "Today"
      }`,
      visitType: payload.consultType,
      symptoms: payload.symptoms.trim() || "Routine clinical review",
      diagnosis: payload.diagnosis.trim() || "Clinical assessment",
      clinicalNotes: payload.notes.trim() || "Documented during consultation.",
      treatmentPlan: payload.notes.trim() || "Continue care plan",
      followUpRecommendations: "Monitor blood pressure and follow up as scheduled.",
      nextAppointment: payload.followUpDate || "—",
      requestedActionsSummary: "Consultation logged",
      medications: [],
    };
    setAddedDemoVisits((prev) => [newVisit, ...prev]);
    setAuditEntries((prev) => [
      {
        id: `aud-${visitSeqRef.current}`,
        category: "visits",
        entryTitle: "New consultation recorded",
        entrySubtitle: newVisit.diagnosis || "Consultation",
        doctor: newVisit.doctorName,
        doctorNote: "Signed-in clinician",
        recordedAt: formatDate(new Date(), language),
        recordedNote: "Session change logged",
        currentVal: newVisit.clinicalNotes,
        previousVal: "Initial visit entry",
      },
      ...prev,
    ]);
    setShowConsultationModal(false);
    triggerToast("New clinical consultation added to visit timeline.");
  };

  const handleSubmitConsentRequest = async (payload: {
    permission: "View" | "Edit";
    categories: string[];
    reason: string;
  }) => {
    if (payload.categories.length === 0) {
      triggerToast("Select at least one medical record category.");
      return;
    }
    const categoryText = payload.categories.join(" · ");
    if (!isDemo) {
      const res = await RequestsService.create({
        doctorId: userId || "",
        patientId,
        statusId: 1,
        permissionLevel: payload.permission === "Edit" ? "ReadWrite" : "Read",
        categories: payload.categories.join(","),
        reason: payload.reason.trim() || undefined,
        note: `[Permission: ${payload.permission}] Categories: ${categoryText}${
          payload.reason.trim() ? ` | Reason: ${payload.reason.trim()}` : ""
        }`,
      });
      if (!res.success) {
        triggerToast(res.error || "Failed to send access request.");
        return;
      }
    }
    setShowRequestModal(false);
    triggerToast(`Access request sent to ${patientIdentity.name} (${categoryText}).`);
    setAuthRefreshNonce((n) => n + 1);
  };

  return {
    isDemo,
    patientId,
    patientIdentity,
    activeTab,
    setActiveTab,
    aiAssistantOpen,
    setAiAssistantOpen,
    toastMessage,
    setToastMessage,
    triggerToast,
    isCheckingAuth,
    isAuthorized,
    pendingRequest,
    grantedScope,
    canEditMedicalInfo,
    liveError,
    visits,
    liveVisitCount,
    isLoadingVisits,
    liveStats,
    auditEntries,
    appendAudit: (entry: AuditLogEntry) => setAuditEntries((prev) => [entry, ...prev]),
    resetDemoAudit: () => setAuditEntries(DEMO_INITIAL_AUDIT_LOG),
    isCancellingReq,
    handleCancelPendingRequest,
    handleCreateDemoConsultation,
    handleSubmitConsentRequest,
    refreshAuth: () => setAuthRefreshNonce((n) => n + 1),
    showConsultationModal,
    setShowConsultationModal,
    showPrescriptionModal,
    setShowPrescriptionModal,
    showLabOrderModal,
    setShowLabOrderModal,
    showDicomModal,
    setShowDicomModal,
    showShareModal,
    setShowShareModal,
    showRequestModal,
    setShowRequestModal,
  };
}

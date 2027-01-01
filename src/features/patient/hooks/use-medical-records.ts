"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PatientService } from "@/lib/api/patient-service";
import { MedicalService } from "@/lib/api/medical-service";
import { MedicalRecordItem, UIPatientProfile } from "@/lib/api/patient-types";
import { useAuth } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
import {
  PrescriptionService,
  LabTestsService,
  RadiologyTestsService,
  DiagnosesService,
  OTCService,
  formatClinicianDisplayName,
  resolveClinicianMap,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate } from "@/lib/i18n/formatters";
import { normalizeRecordTab } from "../utils/record-tabs";

export type RecordCategory =
  | "labs"
  | "radiology"
  | "history"
  | "diagnoses"
  | "prescriptions"
  | "otc";

async function copyUrlToClipboard(): Promise<void> {
  if (typeof window === "undefined") return;
  const url = window.location.href;
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = url;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  } catch {
    // Ignore if clipboard is completely blocked
  }
}

export function useMedicalRecords(options?: {
  targetPatientId?: string | null;
  skipFetch?: boolean;
  initialTab?: RecordCategory;
  syncUrl?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const syncUrl = options?.syncUrl ?? true;
  const fallbackTab: RecordCategory = options?.initialTab ?? "history";
  const urlTabParam = syncUrl ? searchParams.get("tab") : null;
  const urlResolvedTab = normalizeRecordTab(urlTabParam, fallbackTab);

  const { isDemo, userId } = useAuth();
  const { language, dict } = useLanguage();
  const effectivePatientId = options?.targetPatientId || userId;
  const skipFetch = Boolean(options?.skipFetch);
  const [localTab, setLocalTab] = useState<RecordCategory>(() => urlResolvedTab);
  const activeTab: RecordCategory = syncUrl ? urlResolvedTab : localTab;

  const setActiveTab = useCallback(
    (nextTab: RecordCategory) => {
      setLocalTab(nextTab);
      if (!syncUrl) return;
      const params = new URLSearchParams(searchParams.toString());
      if (params.get("tab") === nextTab) return;
      params.set("tab", nextTab);
      const nextUrl = `${pathname}?${params.toString()}`;
      router.push(nextUrl, { scroll: false });
    },
    [pathname, router, searchParams, syncUrl],
  );
  const [dicomModalItem, setDicomModalItem] = useState<MedicalRecordItem | null>(null);
  const [pdfPreviewItem, setPdfPreviewItem] = useState<MedicalRecordItem | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [addLabModalOpen, setAddLabModalOpen] = useState(false);
  const [addRadiologyModalOpen, setAddRadiologyModalOpen] = useState(false);
  const [addDiagnosisModalOpen, setAddDiagnosisModalOpen] = useState(false);
  const [createPrescriptionModalOpen, setCreatePrescriptionModalOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [recordSearch, setRecordSearch] = useState("");
  const [records, setRecords] = useState<MedicalRecordItem[]>([]);
  const [profile, setProfile] = useState<UIPatientProfile | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [reloadTick, setReloadTick] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncingRef = useRef(false);

  const resetKey = `${isDemo}:${effectivePatientId ?? ""}:${skipFetch}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setProfile(null);
    setRecords([]);
    setLiveError(null);
    setSyncError(null);
    setLastSyncedAt(null);
    setDicomModalItem(null);
    setPdfPreviewItem(null);
    setActionNotice(null);
    setIsLoading(!isDemo && !skipFetch && Boolean(effectivePatientId));
  }

  const syncRecords = useCallback(async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    setIsSyncing(true);
    setSyncError(null);

    try {
      if (isDemo) {
        setProfile(DemoService.getPatientProfile());
        setRecords(DemoService.getMedicalRecords());
        setLastSyncedAt(new Date());
        return;
      }

      if (skipFetch) {
        return;
      }

      const pid = effectivePatientId || undefined;
      if (!pid) {
        setLastSyncedAt(new Date());
        return;
      }

      setReloadTick((t) => t + 1);
      setLastSyncedAt(new Date());
    } catch (err) {
      setSyncError(
        err instanceof Error && err.message
          ? err.message
          : dict.patient.messages["Sync failed. Showing previously loaded data."]
      );
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [isDemo, effectivePatientId, skipFetch, dict.patient.messages]);

  const refreshRecords = useCallback(() => {
    if (isDemo) {
      setRecords(DemoService.getMedicalRecords());
      return;
    }
    setReloadTick((t) => t + 1);
  }, [isDemo]);

  const showNotice = useCallback((msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 5000);
  }, []);

  useEffect(() => {
    if (!isDemo && skipFetch) {
      return;
    }
    let cancelled = false;

    async function loadProfile() {
      try {
        const p = await PatientService.getPatientProfile(options?.targetPatientId || undefined);
        if (!cancelled && p) setProfile(p);
      } catch (err: unknown) {
        if (!cancelled && isDemo) {
          setProfile(DemoService.getPatientProfile());
        } else if (!cancelled && err instanceof Error) {
          setLiveError(err.message);
        }
      }
    }
    loadProfile();

    if (isDemo) {
      const timer = setTimeout(() => {
        if (!cancelled) {
          setRecords(DemoService.getMedicalRecords());
          setLiveError(null);
          setLastSyncedAt(new Date());
          setIsLoading(false);
        }
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }

    async function loadLiveRecords() {
      const pid = effectivePatientId || undefined;
      if (!pid) {
        setIsLoading(false);
        return;
      }

      const [rxRes, labRes, radRes, diagRes, otcRes, histRes, pastHistRes] =
        await Promise.allSettled([
          PrescriptionService.getAllPrescriptions(pid),
          LabTestsService.getAll(pid),
          RadiologyTestsService.getAll(pid),
          DiagnosesService.getAll(pid),
          OTCService.getAll(pid),
          MedicalService.getMedicalHistory(pid),
          MedicalService.getPastMedicalHistory(pid),
        ]);

      if (cancelled) return;

      const clinicianIdsToResolve: Array<string | null | undefined> = [];
      if (rxRes.status === "fulfilled") {
        (rxRes.value.result || []).forEach((rx) => {
          clinicianIdsToResolve.push(rx.doctorId, rx.pharmacistId);
        });
      }
      if (labRes.status === "fulfilled") {
        (labRes.value.result || []).forEach((lab) => {
          if (!lab.labDoctorName?.trim()) clinicianIdsToResolve.push(lab.doctorId);
        });
      }
      if (radRes.status === "fulfilled") {
        (radRes.value.result || []).forEach((rad) => {
          if (!rad.radiologyDoctorName?.trim()) clinicianIdsToResolve.push(rad.doctorId);
        });
      }
      if (diagRes.status === "fulfilled") {
        (diagRes.value.result || []).forEach((diag) => {
          clinicianIdsToResolve.push(diag.doctorId);
        });
      }
      if (otcRes.status === "fulfilled") {
        (otcRes.value.result || []).forEach((otc) => {
          if (!otc.pharmacyDoctorName?.trim()) clinicianIdsToResolve.push(otc.doctorId);
        });
      }
      if (histRes.status === "fulfilled") {
        (histRes.value.result || []).forEach((h) => {
          clinicianIdsToResolve.push(h.doctorId);
        });
      }

      const clinicianMap = await resolveClinicianMap(clinicianIdsToResolve);
      if (cancelled) return;

      const lookupClinician = (id?: string | null) =>
        id?.trim() ? clinicianMap[id.trim().toLowerCase()] : undefined;

      const liveItems: MedicalRecordItem[] = [];
      const errors: string[] = [];

      if (rxRes.status === "fulfilled") {
        (rxRes.value.result || []).forEach((rx) => {
          const rawRx = rx as Record<string, unknown>;
          const docInfo = lookupClinician(rx.doctorId);
          const pharmInfo = lookupClinician(rx.pharmacistId);
          const resolvedDoctor = rx.doctorId
            ? formatClinicianDisplayName(docInfo, language, {
                inlineNameEn:
                  typeof rawRx.doctorNameEn === "string"
                    ? rawRx.doctorNameEn
                    : typeof rawRx.doctorName === "string"
                    ? rawRx.doctorName
                    : null,
                inlineNameAr:
                  typeof rawRx.doctorNameAr === "string" ? rawRx.doctorNameAr : null,
                roleHint: "doctor",
                includeSpecialty: true,
                fallbackLabel: dict.patient.messages["Attending Doctor"],
              })
            : undefined;
          const resolvedPharmacist =
            rx.pharmacyDoctorName?.trim() ||
            (rx.pharmacistId
              ? formatClinicianDisplayName(pharmInfo, language, {
                  roleHint: "pharmacist",
                })
              : undefined);
          const resolvedPharmacyName =
            rx.pharmacyName?.trim() || pharmInfo?.pharmacyName || undefined;

          liveItems.push({
            id: `rx-${rx.id ?? Math.random()}`,
            recordId: typeof rx.id === "number" ? rx.id : undefined,
            recordType: "Prescription",
            category: "prescriptions",
            title: rx.name || dict.patient.messages.Prescription,
            subtitle: rx.description || dict.patient.messages["Active prescription"],
            description: rx.description || undefined,
            date: rx.date ? formatDate(rx.date, language) : dict.patient.messages.Recent,
            rawDate: rx.date || undefined,
            facility:
              resolvedPharmacyName ||
              docInfo?.clinicHospital ||
              "PulseID Certified Clinic",
            doctor: resolvedDoctor,
            doctorId: rx.doctorId || undefined,
            statusId: rx.statusId,
            pharmacyName: resolvedPharmacyName,
            pharmacistName: resolvedPharmacist,
            pharmacistId: rx.pharmacistId || undefined,
            dispensedDate: rx.dispensedDate || undefined,
            receiptNumber: rx.receiptNumber || undefined,
            dispensingNotes: rx.dispensingNotes || undefined,
            statusBadge: {
              label:
                rx.statusId === 2
                  ? dict.common.status.completed
                  : rx.statusId === 4
                  ? dict.common.status.partiallyDispensed
                  : rx.statusId === 3
                  ? dict.common.status.expired
                  : dict.patient.messages.Active,
              variant: rx.statusId === 2 ? "normal" : "active",
            },
            findings: [rx.note, rx.results].filter(Boolean).join(" • ") || "Take as directed by doctor.",
          });
        });
      } else {
        errors.push(dict.patient.messages.Prescriptions);
      }

      if (labRes.status === "fulfilled") {
        (labRes.value.result || []).forEach((lab) => {
          const docInfo = lookupClinician(lab.doctorId);
          const resolvedLabDoc =
            lab.labDoctorName?.trim() ||
            (lab.doctorId
              ? formatClinicianDisplayName(docInfo, language, { roleHint: "doctor" })
              : undefined);
          liveItems.push({
            id: `lab-${lab.id ?? Math.random()}`,
            recordId: typeof lab.id === "number" ? lab.id : undefined,
            recordType: "LabTests",
            category: "labs",
            title: lab.name || dict.patient.messages["Laboratory Test"],
            subtitle: lab.labName || "Diagnostic Panel",
            date: lab.date ? formatDate(lab.date, language) : dict.patient.messages.Recent,
            rawDate: lab.date || undefined,
            facility: lab.labName || "Diagnostic Laboratory",
            laboratory: lab.labName || "Diagnostic Laboratory",
            doctor: resolvedLabDoc,
            requestedBy: resolvedLabDoc,
            performedBy: lab.labDescription || undefined,
            doctorId: lab.doctorId || undefined,
            statusBadge: {
              label: lab.statusId === 2 ? dict.patient.messages.Final : dict.patient.messages.Active,
              variant: "final",
            },
            findings: lab.results || lab.note || "Specimen processed.",
            instructions:
              lab.note && lab.note !== lab.results ? lab.note : undefined,
          });
        });
      } else {
        errors.push(dict.patient.messages["Lab Tests"]);
      }

      if (radRes.status === "fulfilled") {
        (radRes.value.result || []).forEach((rad) => {
          const docInfo = lookupClinician(rad.doctorId);
          const resolvedRadDoc =
            rad.radiologyDoctorName?.trim() ||
            (rad.doctorId
              ? formatClinicianDisplayName(docInfo, language, { roleHint: "doctor" })
              : undefined);
          liveItems.push({
            id: `rad-${rad.id ?? Math.random()}`,
            recordId: typeof rad.id === "number" ? rad.id : undefined,
            recordType: "RadiologyTests",
            category: "radiology",
            title: rad.name || dict.patient.messages["Radiology Imaging"],
            subtitle: rad.radiologyCenterName || "Imaging Center",
            date: rad.date ? formatDate(rad.date, language) : dict.patient.messages.Recent,
            rawDate: rad.date || undefined,
            facility: rad.radiologyCenterName || "Radiology Center",
            bodyPart: rad.radiologyDescription || undefined,
            doctor: resolvedRadDoc,
            performedBy: rad.radiologyDoctorName?.trim() || resolvedRadDoc,
            doctorId: rad.doctorId || undefined,
            studyCode: rad.id ? `RAD-${rad.id}` : undefined,
            dicomViewerUrl: "#dicom",
            statusBadge: { label: dict.patient.messages.Final, variant: "final" },
            findings: rad.results || rad.note || "Radiology report recorded.",
            description:
              rad.description && rad.description !== rad.name
                ? rad.description
                : undefined,
            instructions:
              rad.note && rad.note !== rad.results ? rad.note : undefined,
          });
        });
      } else {
        errors.push(dict.patient.messages["Radiology & X-rays"]);
      }

      if (diagRes.status === "fulfilled") {
        (diagRes.value.result || []).forEach((diag) => {
          const docInfo = lookupClinician(diag.doctorId);
          const resolvedDiagDoc = diag.doctorId
            ? formatClinicianDisplayName(docInfo, language, {
                roleHint: "doctor",
                fallbackLabel: dict.patient.messages["Attending Doctor"],
              })
            : undefined;
          liveItems.push({
            id: `diag-${diag.id ?? Math.random()}`,
            recordId: typeof diag.id === "number" ? diag.id : undefined,
            recordType: "MedicalDiagnoses",
            category: "diagnoses",
            title: diag.name || dict.patient.messages["Clinical Diagnosis"],
            subtitle: diag.description || "Medical finding",
            date: diag.date ? formatDate(diag.date, language) : dict.patient.messages.Recent,
            rawDate: diag.date || undefined,
            facility:
              diag.clinicName ||
              docInfo?.clinicHospital ||
              "PulseID Healthcare Network",
            doctor: resolvedDiagDoc,
            doctorId: diag.doctorId || undefined,
            severity: diag.severity || undefined,
            followUp: diag.followUpDate ? formatDate(diag.followUpDate, language) : undefined,
            description: diag.description || undefined,
            statusId: diag.statusId,
            statusBadge: {
              label: diag.statusId === 2 ? dict.patient.messages.Resolved : dict.patient.messages.Active,
              variant: diag.statusId === 2 ? "resolved" : "active",
            },
            findings: [diag.note, diag.results].filter(Boolean).join(" • ") || "Clinical impression noted.",
          });
        });
      } else {
        errors.push(dict.patient.messages["Medical Diagnoses"]);
      }

      if (otcRes.status === "fulfilled") {
        (otcRes.value.result || []).forEach((otc) => {
          const pharmInfo = lookupClinician(otc.doctorId);
          const resolvedOtcPharm =
            otc.pharmacyDoctorName?.trim() ||
            (otc.doctorId
              ? formatClinicianDisplayName(pharmInfo, language, {
                  roleHint: "pharmacist",
                })
              : undefined);
          liveItems.push({
            id: `otc-${otc.id ?? Math.random()}`,
            recordId: typeof otc.id === "number" ? otc.id : undefined,
            recordType: "OTC",
            category: "otc",
            title: otc.name || dict.patient.messages["OTC Dispensation"],
            subtitle: otc.pharmacyName || pharmInfo?.pharmacyName || "Pharmacy Record",
            date: otc.date ? formatDate(otc.date, language) : dict.patient.messages.Recent,
            rawDate: otc.date || undefined,
            facility: otc.pharmacyName || pharmInfo?.pharmacyName || "Community Pharmacy",
            doctor: resolvedOtcPharm,
            pharmacistName: resolvedOtcPharm,
            doctorId: otc.doctorId || undefined,
            pharmacistId: otc.doctorId || undefined,
            pharmacyName: otc.pharmacyName || pharmInfo?.pharmacyName || undefined,
            statusBadge: { label: dict.patient.messages.Active, variant: "active" },
            findings: otc.note || otc.description || "Over-the-counter dispensation logged.",
          });
        });
      } else {
        errors.push(dict.patient.messages["OTC Dispensing"]);
      }

      if (histRes.status === "fulfilled") {
        (histRes.value.result || []).forEach((h) => {
          const docInfo = lookupClinician(h.doctorId);
          const resolvedHistDoc = h.doctorId
            ? formatClinicianDisplayName(docInfo, language, { roleHint: "doctor" })
            : undefined;
          liveItems.push({
            id: `mh-${h.id ?? Math.random()}`,
            recordId: typeof h.id === "number" ? h.id : undefined,
            recordType: "MedicalHistory",
            category: "history",
            title: h.name || "Medical History Entry",
            subtitle: h.description || "Clinical event",
            date: h.date ? formatDate(h.date, language) : dict.patient.messages.Recent,
            rawDate: h.date || undefined,
            facility: docInfo?.clinicHospital || "PulseID Healthcare Network",
            doctor: resolvedHistDoc,
            doctorId: h.doctorId || undefined,
            statusBadge: { label: dict.patient.messages.Resolved, variant: "resolved" },
            findings: h.note || h.results || "Recorded medical history.",
          });
        });
      }

      if (pastHistRes.status === "fulfilled") {
        (pastHistRes.value.result || []).forEach((ph) => {
          liveItems.push({
            id: `pmh-${ph.id ?? Math.random()}`,
            recordId: typeof ph.id === "number" ? ph.id : undefined,
            recordType: "PastMedicalHistory",
            category: "history",
            title: ph.name || "Past Medical Condition",
            subtitle: ph.clinicalStatus || "Historical health entry",
            date: ph.date ? formatDate(ph.date, language) : dict.patient.messages["Recorded"],
            rawDate: ph.date || undefined,
            facility: "Patient Medical History",
            statusBadge: { label: ph.clinicalStatus || dict.patient.messages.Resolved, variant: "resolved" },
            findings: ph.notes || undefined,
          });
        });
      }

      if (errors.length > 0 && liveItems.length === 0) {
        setLiveError(
          interpolate(
            dict.patient.messages["Failed to load live medical records ({categories})."],
            { categories: errors.join(", ") },
          ),
        );
      }

      // Live mode NEVER mixes hardcoded demo records
      setRecords(liveItems);
      if (errors.length === 0 || liveItems.length > 0) {
        setLastSyncedAt(new Date());
      }
      setIsLoading(false);
    }

    loadLiveRecords();
    return () => {
      cancelled = true;
    };
  }, [
    dict.common.status.completed,
    dict.common.status.expired,
    dict.common.status.partiallyDispensed,
    dict.patient.messages,
    isDemo,
    language,
    effectivePatientId,
    skipFetch,
    options?.targetPatientId,
    reloadTick,
  ]);

  const displayedRecords = records.filter((r) => {
    const matchesCat = r.category === activeTab;
    if (!recordSearch.trim()) return matchesCat;
    const q = recordSearch.toLowerCase();
    return (
      matchesCat &&
      (r.title.toLowerCase().includes(q) ||
        r.facility.toLowerCase().includes(q) ||
        (r.doctor ? r.doctor.toLowerCase().includes(q) : false) ||
        (r.requestedBy ? r.requestedBy.toLowerCase().includes(q) : false) ||
        (r.performedBy ? r.performedBy.toLowerCase().includes(q) : false) ||
        (r.laboratory ? r.laboratory.toLowerCase().includes(q) : false) ||
        (r.description ? r.description.toLowerCase().includes(q) : false) ||
        (r.findings ? r.findings.toLowerCase().includes(q) : false))
    );
  });

  const categoryCounts: Record<RecordCategory, number> = {
    history: records.filter((r) => r.category === "history").length,
    labs: records.filter((r) => r.category === "labs").length,
    radiology: records.filter((r) => r.category === "radiology").length,
    diagnoses: records.filter((r) => r.category === "diagnoses").length,
    prescriptions: records.filter((r) => r.category === "prescriptions").length,
    otc: records.filter((r) => r.category === "otc").length,
  };

  const handleShare = async () => {
    await copyUrlToClipboard();
    setShareToast(true);
    setTimeout(() => setShareToast(false), 3000);
  };

  const handleOpenAddForTab = () => {
    if (activeTab === "labs") {
      setAddLabModalOpen(true);
    } else if (activeTab === "radiology") {
      setAddRadiologyModalOpen(true);
    } else if (activeTab === "diagnoses") {
      setAddDiagnosisModalOpen(true);
    } else if (activeTab === "prescriptions") {
      setCreatePrescriptionModalOpen(true);
    } else {
      setUploadModalOpen(true);
    }
  };

  return {
    isDemo,
    userId,
    isLoading,
    liveError,
    activeTab,
    setActiveTab,
    dicomModalItem,
    setDicomModalItem,
    pdfPreviewItem,
    setPdfPreviewItem,
    uploadModalOpen,
    setUploadModalOpen,
    addLabModalOpen,
    setAddLabModalOpen,
    addRadiologyModalOpen,
    setAddRadiologyModalOpen,
    addDiagnosisModalOpen,
    setAddDiagnosisModalOpen,
    createPrescriptionModalOpen,
    setCreatePrescriptionModalOpen,
    shareToast,
    setShareToast,
    actionNotice,
    setActionNotice,
    showNotice,
    recordSearch,
    setRecordSearch,
    records,
    setRecords,
    categoryCounts,
    profile,
    displayedRecords,
    handleShare,
    handleOpenAddForTab,
    refreshRecords,
    syncRecords,
    lastSyncedAt,
    isSyncing,
    syncError,
  };
}

"use client";

import { useState, useEffect } from "react";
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
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate } from "@/lib/i18n/formatters";

export type RecordCategory =
  | "labs"
  | "radiology"
  | "history"
  | "diagnoses"
  | "prescriptions"
  | "otc";

export function useMedicalRecords() {
  const { isDemo, userId } = useAuth();
  const { language, dict } = useLanguage();
  const [activeTab, setActiveTab] = useState<RecordCategory>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as RecordCategory;
      if (
        tabParam &&
        ["labs", "radiology", "history", "diagnoses", "prescriptions", "otc"].includes(tabParam)
      ) {
        return tabParam;
      }
    }
    return "history";
  });
  const [dicomModalItem, setDicomModalItem] = useState<MedicalRecordItem | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const [recordSearch, setRecordSearch] = useState("");
  const [records, setRecords] = useState<MedicalRecordItem[]>([]);
  const [profile, setProfile] = useState<UIPatientProfile | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setProfile(null);
    setRecords([]);
    setLiveError(null);
    setDicomModalItem(null);
    setIsLoading(!isDemo && Boolean(userId));
  }

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const p = await PatientService.getPatientProfile();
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
          setIsLoading(false);
        }
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }

    async function loadLiveRecords() {
      const pid = userId || undefined;
      if (!pid) {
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

      const liveItems: MedicalRecordItem[] = [];
      const errors: string[] = [];

      if (rxRes.status === "fulfilled") {
        (rxRes.value.result || []).forEach((rx) => {
          liveItems.push({
            id: `rx-${rx.id ?? Math.random()}`,
            category: "prescriptions",
            title: rx.name || dict.patient.messages.Prescription,
            subtitle: rx.description || dict.patient.messages["Active prescription"],
            date: rx.date ? formatDate(rx.date, language) : dict.patient.messages.Recent,
            facility: "PulseID Certified Clinic",
            doctor: rx.doctorId ? `Doctor #${rx.doctorId.slice(0, 8)}` : undefined,
            statusBadge: { label: dict.patient.messages.Active, variant: "active" },
            findings: rx.note || rx.results || "Take as directed by doctor.",
          });
        });
      } else {
        errors.push(dict.patient.messages.Prescriptions);
      }

      if (labRes.status === "fulfilled") {
        (labRes.value.result || []).forEach((lab) => {
          liveItems.push({
            id: `lab-${lab.id ?? Math.random()}`,
            category: "labs",
            title: lab.name || dict.patient.messages["Laboratory Test"],
            subtitle: lab.labName || "Diagnostic Panel",
            date: lab.date ? formatDate(lab.date, language) : dict.patient.messages.Recent,
            facility: lab.labName || "Diagnostic Laboratory",
            doctor: lab.labDoctorName || undefined,
            statusBadge: {
              label: lab.statusId === 2 ? dict.patient.messages.Final : dict.patient.messages.Active,
              variant: "final",
            },
            findings: lab.results || lab.note || "Specimen processed.",
          });
        });
      } else {
        errors.push(dict.patient.messages["Lab Tests"]);
      }

      if (radRes.status === "fulfilled") {
        (radRes.value.result || []).forEach((rad) => {
          liveItems.push({
            id: `rad-${rad.id ?? Math.random()}`,
            category: "radiology",
            title: rad.name || dict.patient.messages["Radiology Imaging"],
            subtitle: rad.radiologyCenterName || "Imaging Center",
            date: rad.date ? formatDate(rad.date, language) : dict.patient.messages.Recent,
            facility: rad.radiologyCenterName || "Radiology Center",
            doctor: rad.radiologyDoctorName || undefined,
            statusBadge: { label: dict.patient.messages.Final, variant: "final" },
            findings: rad.results || rad.note || "Radiology report recorded.",
          });
        });
      } else {
        errors.push(dict.patient.messages["Radiology & X-rays"]);
      }

      if (diagRes.status === "fulfilled") {
        (diagRes.value.result || []).forEach((diag) => {
          liveItems.push({
            id: `diag-${diag.id ?? Math.random()}`,
            category: "diagnoses",
            title: diag.name || dict.patient.messages["Clinical Diagnosis"],
            subtitle: diag.description || "Medical finding",
            date: diag.date ? formatDate(diag.date, language) : dict.patient.messages.Recent,
            facility: "PulseID Healthcare Network",
            statusBadge: { label: dict.patient.messages.Active, variant: "active" },
            findings: diag.note || diag.results || "Clinical impression noted.",
          });
        });
      } else {
        errors.push(dict.patient.messages["Medical Diagnoses"]);
      }

      if (otcRes.status === "fulfilled") {
        (otcRes.value.result || []).forEach((otc) => {
          liveItems.push({
            id: `otc-${otc.id ?? Math.random()}`,
            category: "otc",
            title: otc.name || dict.patient.messages["OTC Dispensation"],
            subtitle: otc.pharmacyName || "Pharmacy Record",
            date: otc.date ? formatDate(otc.date, language) : dict.patient.messages.Recent,
            facility: otc.pharmacyName || "Community Pharmacy",
            doctor: otc.pharmacyDoctorName || undefined,
            statusBadge: { label: dict.patient.messages.Active, variant: "active" },
            findings: otc.note || otc.description || "Over-the-counter dispensation logged.",
          });
        });
      } else {
        errors.push(dict.patient.messages["OTC Dispensing"]);
      }

      if (histRes.status === "fulfilled") {
        (histRes.value.result || []).forEach((h) => {
          liveItems.push({
            id: `mh-${h.id ?? Math.random()}`,
            category: "history",
            title: h.name || "Medical History Entry",
            subtitle: h.description || "Clinical event",
            date: h.date ? formatDate(h.date, language) : dict.patient.messages.Recent,
            facility: "PulseID Healthcare Network",
            statusBadge: { label: dict.patient.messages.Resolved, variant: "resolved" },
            findings: h.note || h.results || "Recorded medical history.",
          });
        });
      }

      if (pastHistRes.status === "fulfilled") {
        (pastHistRes.value.result || []).forEach((ph) => {
          liveItems.push({
            id: `pmh-${ph.id ?? Math.random()}`,
            category: "history",
            title: ph.name || "Past Medical Condition",
            subtitle: "Historical health entry",
            date: ph.date ? formatDate(ph.date, language) : dict.patient.messages["Recorded"],
            facility: "Patient Medical History",
            statusBadge: { label: dict.patient.messages.Resolved, variant: "resolved" },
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
      setIsLoading(false);
    }

    loadLiveRecords();
    return () => {
      cancelled = true;
    };
  }, [dict.patient.messages, isDemo, language, userId]);

  const displayedRecords = records.filter((r) => {
    const matchesCat = r.category === activeTab;
    if (!recordSearch.trim()) return matchesCat;
    const q = recordSearch.toLowerCase();
    return (
      matchesCat &&
      (r.title.toLowerCase().includes(q) ||
        r.facility.toLowerCase().includes(q) ||
        (r.doctor ? r.doctor.toLowerCase().includes(q) : false) ||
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

  const handleShare = () => {
    setShareToast(true);
    setTimeout(() => setShareToast(false), 3000);
  };

  return {
    isDemo,
    isLoading,
    liveError,
    activeTab,
    setActiveTab,
    dicomModalItem,
    setDicomModalItem,
    uploadModalOpen,
    setUploadModalOpen,
    shareToast,
    setShareToast,
    recordSearch,
    setRecordSearch,
    records,
    setRecords,
    categoryCounts,
    profile,
    displayedRecords,
    handleShare,
  };
}

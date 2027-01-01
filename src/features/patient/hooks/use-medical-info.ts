"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { UIPatientProfile } from "@/lib/api/patient-types";
import { PatientService, EMPTY_PATIENT_PROFILE } from "@/lib/api/patient-service";
import { MedicalService } from "@/lib/api/medical-service";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { normalizeMedicalInfoTab } from "../utils/medical-info-tabs";

export type HealthSubcategory = "chronic" | "allergies" | "medications" | "surgeries";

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
    // Ignore if clipboard is blocked
  }
}

export function useMedicalInfo(options?: {
  targetPatientId?: string | null;
  skipFetch?: boolean;
  syncUrl?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isDemo, userId, userRole } = useAuth();
  const { dict } = useLanguage();
  const loginExpiredPath =
    userRole === "doctor"
      ? "/auth/login?role=doctor&expired=true"
      : userRole === "pharmacist"
      ? "/auth/login?role=pharmacist&expired=true"
      : "/auth/login?role=patient&expired=true";
  const effectivePatientId = options?.targetPatientId || userId;
  const skipFetch = Boolean(options?.skipFetch);
  const syncUrl = options?.syncUrl ?? true;

  const urlTabParam = searchParams.get("tab");
  const [localTab, setLocalTab] = useState<HealthSubcategory>(() =>
    normalizeMedicalInfoTab(urlTabParam, "chronic"),
  );
  const activeTab: HealthSubcategory = syncUrl
    ? normalizeMedicalInfoTab(urlTabParam, "chronic")
    : localTab;

  const setActiveTab = useCallback(
    (nextTab: HealthSubcategory) => {
      if (!syncUrl) {
        setLocalTab(nextTab);
        return;
      }
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.set("tab", nextTab);
      const query = nextParams.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams, syncUrl],
  );
  const [profile, setProfile] = useState<UIPatientProfile>(EMPTY_PATIENT_PROFILE);
  const [shareToast, setShareToast] = useState(false);
  const [healthInfoToast, setHealthInfoToast] = useState(false);
  const [medicalError, setMedicalError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<HealthSubcategory | null>(null);
  const [newItemName, setNewItemName] = useState("");
  const [newItemDetail, setNewItemDetail] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncingRef = useRef(false);

  const resetKey = `${isDemo}:${effectivePatientId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setMedicalError(null);
    setSyncError(null);
    setLastSyncedAt(null);
    setProfile(EMPTY_PATIENT_PROFILE);
  }

  const fetchLiveMedicalBundle = useCallback(async () => {
    const p = await PatientService.getPatientProfile(options?.targetPatientId || undefined);
    const pid = options?.targetPatientId || p.id || userId;
    if (!pid) {
      return { profile: p, allCollectionsFailed: false };
    }

    const [chronicRes, allergyRes, medRes, surgRes, histRes] = await Promise.allSettled([
      MedicalService.getChronicDiseases(pid, 1, 50),
      MedicalService.getAllergies(pid, 1, 50),
      MedicalService.getCurrentMedications(pid, 1, 50),
      MedicalService.getPreviousSurgicalProcedures(pid, 1, 50),
      MedicalService.getMedicalHistory(pid, 1, 50),
    ]);

    const failedCount = [chronicRes, allergyRes, medRes, surgRes, histRes].filter(
      (r) => r.status === "rejected"
    ).length;

    return {
      allCollectionsFailed: failedCount === 5,
      profile: {
        ...p,
        chronicDiseases:
          chronicRes.status === "fulfilled"
            ? chronicRes.value.result
            : p.chronicDiseases || [],
        allergyMenu:
          allergyRes.status === "fulfilled"
            ? allergyRes.value.result
            : p.allergyMenu || [],
        currentMedications:
          medRes.status === "fulfilled"
            ? medRes.value.result
            : p.currentMedications || [],
        previousSurgicalProcedures:
          surgRes.status === "fulfilled"
            ? surgRes.value.result
            : p.previousSurgicalProcedures || [],
        medicalHistory:
          histRes.status === "fulfilled"
            ? histRes.value.result
            : p.medicalHistory || [],
      },
    };
  }, [options?.targetPatientId, userId]);

  useEffect(() => {
    if (isDemo) {
      const timer = setTimeout(() => {
        setProfile(DemoService.getPatientProfile());
        setLastSyncedAt(new Date());
      }, 0);
      return () => clearTimeout(timer);
    }

    if (skipFetch) {
      return;
    }

    let cancelled = false;

    async function loadLiveMedicalInfo() {
      try {
        const res = await fetchLiveMedicalBundle();
        if (cancelled) return;
        if (res.allCollectionsFailed) {
          setMedicalError("Failed to load medical information from PulseID backend.");
        } else {
          setLastSyncedAt(new Date());
        }
        setProfile(res.profile);
      } catch (err: unknown) {
        const apiErr = err as { kind?: string; statusCode?: number; message?: string };
        if (apiErr?.kind === "UNAUTHENTICATED" || apiErr?.statusCode === 401) {
          router.replace(loginExpiredPath);
        } else if (!cancelled && apiErr?.message) {
          setMedicalError(apiErr.message);
        }
      }
    }

    loadLiveMedicalInfo();
    return () => {
      cancelled = true;
    };
  }, [router, loginExpiredPath, isDemo, effectivePatientId, skipFetch, reloadTick, fetchLiveMedicalBundle]);

  const refreshMedicalInfo = useCallback(() => {
    if (isDemo) {
      setProfile(DemoService.getPatientProfile());
      setLastSyncedAt(new Date());
      return;
    }
    setReloadTick((t) => t + 1);
  }, [isDemo]);

  const syncMedicalInfo = useCallback(async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    setIsSyncing(true);
    setSyncError(null);

    try {
      if (isDemo) {
        setProfile(DemoService.getPatientProfile());
        setLastSyncedAt(new Date());
        return;
      }
      const res = await fetchLiveMedicalBundle();
      if (res.allCollectionsFailed) {
        setSyncError(dict.patient.messages["Sync failed. Showing previously loaded data."]);
        return;
      }
      setProfile(res.profile);
      setMedicalError(null);
      setLastSyncedAt(new Date());
    } catch (err: unknown) {
      const apiErr = err as { kind?: string; statusCode?: number; message?: string };
      if (apiErr?.kind === "UNAUTHENTICATED" || apiErr?.statusCode === 401) {
        router.replace(loginExpiredPath);
        return;
      }
      setSyncError(
        apiErr?.message || dict.patient.messages["Sync failed. Showing previously loaded data."]
      );
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [isDemo, fetchLiveMedicalBundle, router, loginExpiredPath, dict.patient.messages]);

  const handleShare = async () => {
    await copyUrlToClipboard();
    setShareToast(true);
    setTimeout(() => setShareToast(false), 3000);
  };

  const triggerHealthInfoSavedToast = () => {
    setHealthInfoToast(true);
    setTimeout(() => setHealthInfoToast(false), 3500);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    setMedicalError(null);
    const trimmedName = newItemName.trim();

    if (isDemo) {
      if (activeModal === "chronic") {
        setProfile(DemoService.addChronicCondition(trimmedName, newItemDetail));
      } else if (activeModal === "allergies") {
        setProfile(DemoService.addAllergy(trimmedName, "Moderate", newItemDetail));
      } else if (activeModal === "medications") {
        setProfile(DemoService.addMedication(trimmedName, newItemDetail || "Standard"));
      } else if (activeModal === "surgeries") {
        setProfile(DemoService.addSurgery(trimmedName, newItemDetail));
      }
      setNewItemName("");
      setNewItemDetail("");
      setActiveModal(null);
      return;
    }

    const pid = options?.targetPatientId || profile.id || userId;
    if (!pid) {
      setMedicalError("Authenticated patient ID is required to add medical records.");
      return;
    }

    try {
      const now = new Date().toISOString();
      if (activeModal === "chronic") {
        const created = await MedicalService.createChronicDisease({
          name: trimmedName,
          patientId: pid,
          date: now,
          notes: newItemDetail || undefined,
        });
        setProfile((prev) => ({
          ...prev,
          chronicDiseases: [
            ...(prev.chronicDiseases || []),
            { ...created, notes: created.notes || newItemDetail },
          ],
        }));
      } else if (activeModal === "allergies") {
        const created = await MedicalService.createAllergy({
          name: trimmedName,
          patientId: pid,
          date: now,
          reaction: newItemDetail || undefined,
        });
        setProfile((prev) => ({
          ...prev,
          allergyMenu: [
            ...(prev.allergyMenu || []),
            {
              ...created,
              reactionType: created.reaction || newItemDetail,
            },
          ],
        }));
      } else if (activeModal === "medications") {
        const created = await MedicalService.createCurrentMedication({
          name: trimmedName,
          patientId: pid,
          date: now,
          dosage: newItemDetail || "Standard",
        });
        setProfile((prev) => ({
          ...prev,
          currentMedications: [
            ...(prev.currentMedications || []),
            { ...created, dosage: created.dosage || newItemDetail || "Standard" },
          ],
        }));
      } else if (activeModal === "surgeries") {
        const created = await MedicalService.createPreviousSurgicalProcedure({
          name: trimmedName,
          patientId: pid,
          date: now,
          notes: newItemDetail || undefined,
        });
        setProfile((prev) => ({
          ...prev,
          previousSurgicalProcedures: [
            ...(prev.previousSurgicalProcedures || []),
            { ...created, followUpNotes: created.notes || newItemDetail },
          ],
        }));
      }
      setNewItemName("");
      setNewItemDetail("");
      setActiveModal(null);
    } catch (err) {
      setMedicalError(
        err instanceof Error ? err.message : "Failed to save medical item to backend."
      );
    }
  };

  const handleUpdateDemoItem = (
    type: HealthSubcategory,
    id: number,
    name: string,
    detail: string,
  ) => {
    if (!isDemo) return;
    setProfile(DemoService.updateMedicalInfoItem(type, id, name, detail));
    triggerHealthInfoSavedToast();
  };

  return {
    isDemo,
    profile,
    setProfile,
    medicalError,
    setMedicalError,
    activeTab,
    setActiveTab,
    shareToast,
    setShareToast,
    healthInfoToast,
    setHealthInfoToast,
    triggerHealthInfoSavedToast,
    activeModal,
    setActiveModal,
    newItemName,
    setNewItemName,
    newItemDetail,
    setNewItemDetail,
    handleShare,
    handleAddItem,
    handleUpdateDemoItem,
    refreshMedicalInfo,
    syncMedicalInfo,
    lastSyncedAt,
    isSyncing,
    syncError,
  };
}

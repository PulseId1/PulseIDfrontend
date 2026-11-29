"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UIPatientProfile } from "@/lib/api/patient-types";
import { PatientService, EMPTY_PATIENT_PROFILE } from "@/lib/api/patient-service";
import { MedicalService } from "@/lib/api/medical-service";
import { DemoService } from "@/lib/demo/demo-service";
import { useAuth } from "@/lib/auth/auth-context";

export type HealthSubcategory = "chronic" | "allergies" | "medications" | "surgeries";

export function useMedicalInfo() {
  const router = useRouter();
  const { isDemo, userId } = useAuth();
  const [activeTab, setActiveTab] = useState<HealthSubcategory>("chronic");
  const [profile, setProfile] = useState<UIPatientProfile>(EMPTY_PATIENT_PROFILE);
  const [shareToast, setShareToast] = useState(false);
  const [medicalError, setMedicalError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<HealthSubcategory | null>(null);
  const [newItemName, setNewItemName] = useState("");
  const [newItemDetail, setNewItemDetail] = useState("");

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setMedicalError(null);
    setProfile(EMPTY_PATIENT_PROFILE);
  }

  useEffect(() => {
    if (isDemo) {
      const timer = setTimeout(() => {
        setProfile(DemoService.getPatientProfile());
      }, 0);
      return () => clearTimeout(timer);
    }

    let cancelled = false;

    async function loadLiveMedicalInfo() {
      try {
        const p = await PatientService.getPatientProfile();
        if (cancelled) return;
        const pid = p.id || userId;
        if (!pid) {
          setProfile(p);
          return;
        }

        const [chronicRes, allergyRes, medRes, surgRes] = await Promise.allSettled([
          MedicalService.getChronicDiseases(pid, 1, 50),
          MedicalService.getAllergies(pid, 1, 50),
          MedicalService.getCurrentMedications(pid, 1, 50),
          MedicalService.getPreviousSurgicalProcedures(pid, 1, 50),
        ]);

        if (cancelled) return;

        const failedCount = [chronicRes, allergyRes, medRes, surgRes].filter(
          (r) => r.status === "rejected"
        ).length;
        if (failedCount === 4) {
          setMedicalError("Failed to load medical information from PulseID backend.");
        }

        setProfile({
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
        });
      } catch (err: unknown) {
        const apiErr = err as { kind?: string; statusCode?: number; message?: string };
        if (apiErr?.kind === "UNAUTHENTICATED" || apiErr?.statusCode === 401) {
          router.replace("/auth/login?role=patient&expired=true");
        } else if (!cancelled && apiErr?.message) {
          setMedicalError(apiErr.message);
        }
      }
    }

    loadLiveMedicalInfo();
    return () => {
      cancelled = true;
    };
  }, [router, isDemo, userId]);

  const handleShare = () => {
    setShareToast(true);
    setTimeout(() => setShareToast(false), 3000);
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
        setProfile((prev) => ({
          ...prev,
          previousSurgicalProcedures: [
            ...(prev.previousSurgicalProcedures || []),
            {
              id: Date.now(),
              name: trimmedName,
              date: "Recent",
              recoveryStatus: "Complete",
              followUpNotes: newItemDetail,
            },
          ],
        }));
      }
      setNewItemName("");
      setNewItemDetail("");
      setActiveModal(null);
      return;
    }

    const pid = profile.id || userId;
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
        });
        setProfile((prev) => ({
          ...prev,
          chronicDiseases: [...(prev.chronicDiseases || []), { ...created, notes: newItemDetail }],
        }));
      } else if (activeModal === "allergies") {
        const created = await MedicalService.createAllergy({
          name: trimmedName,
          patientId: pid,
          date: now,
        });
        setProfile((prev) => ({
          ...prev,
          allergyMenu: [...(prev.allergyMenu || []), { ...created, reactionType: newItemDetail }],
        }));
      } else if (activeModal === "medications") {
        const created = await MedicalService.createCurrentMedication({
          name: trimmedName,
          patientId: pid,
          date: now,
        });
        setProfile((prev) => ({
          ...prev,
          currentMedications: [
            ...(prev.currentMedications || []),
            { ...created, dosage: newItemDetail || "Standard" },
          ],
        }));
      } else if (activeModal === "surgeries") {
        const created = await MedicalService.createPreviousSurgicalProcedure({
          name: trimmedName,
          patientId: pid,
          date: now,
        });
        setProfile((prev) => ({
          ...prev,
          previousSurgicalProcedures: [
            ...(prev.previousSurgicalProcedures || []),
            { ...created, followUpNotes: newItemDetail },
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

  return {
    isDemo,
    profile,
    setProfile,
    medicalError,
    activeTab,
    setActiveTab,
    shareToast,
    setShareToast,
    activeModal,
    setActiveModal,
    newItemName,
    setNewItemName,
    newItemDetail,
    setNewItemDetail,
    handleShare,
    handleAddItem,
  };
}

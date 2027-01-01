"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { PatientService, EMPTY_PATIENT_PROFILE } from "@/lib/api/patient-service";
import { EmergencyContactService } from "@/lib/api/emergency-contact-service";
import { MedicalService } from "@/lib/api/medical-service";
import { AccountService } from "@/lib/api/account-service";
import { UIPatientProfile, EmergencyContactDTO } from "@/lib/api/patient-types";
import { useAuth } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
import { useLanguage } from "@/lib/i18n/language-context";
import { showAppToast } from "@/components/ui/app-toast";
import { formatDate } from "@/lib/i18n/formatters";
import type { Language } from "@/lib/i18n/types";

const ALLOWED_AVATAR_TYPES = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp"]);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export interface AvatarUploadStatus {
  type: "success" | "error" | "blocked";
  message: string;
}

export function formatDateOfBirth(
  dateStr?: string | null,
  language: Language = "en"
): string {
  if (!dateStr) return "Not recorded";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return formatDate(d, language, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function usePatientProfile() {
  const router = useRouter();
  const { isDemo, userId, logout } = useAuth();
  const { dict } = useLanguage();
  const [profile, setProfile] = useState<UIPatientProfile>(EMPTY_PATIENT_PROFILE);
  const [isLoading, setIsLoading] = useState<boolean>(!isDemo);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const syncingRef = useRef(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarStatus, setAvatarStatus] = useState<AvatarUploadStatus | null>(null);
  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContactDTO | null>(null);
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null);
  const [newContact, setNewContact] = useState<EmergencyContactDTO>({
    fullName: "",
    phone: "",
    relationship: "Father",
  });

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setIsLoading(!isDemo);
    setProfileLoadError(null);
    setContactError(null);
    setSyncError(null);
    setLastSyncedAt(null);
    setAvatarStatus(null);
    setIsDeleteAccountModalOpen(false);
    setIsDeletingAccount(false);
    setDeleteAccountError(null);
    setProfile(EMPTY_PATIENT_PROFILE);
  }

  const fetchLiveProfileData = useCallback(async () => {
    const p = await PatientService.getPatientProfile(userId || undefined);
    const pid = p.id || userId;
    let contacts = p.emergencyContacts || [];
    let medicalHistory = p.medicalHistory || [];
    let pastMedicalHistory = p.pastMedicalHistory || [];
    let allergyMenu = p.allergyMenu || [];
    let chronicDiseases = p.chronicDiseases || [];
    let currentMedications = p.currentMedications || [];

    if (pid) {
      const [ecRes, mhRes, pmhRes, alRes, chRes, cmRes] = await Promise.allSettled([
        EmergencyContactService.getAll(pid, 1, 50),
        MedicalService.getMedicalHistory(pid, 1, 50),
        MedicalService.getPastMedicalHistory(pid, 1, 50),
        allergyMenu.length === 0 ? MedicalService.getAllergies(pid, 1, 50) : Promise.resolve(null),
        chronicDiseases.length === 0 ? MedicalService.getChronicDiseases(pid, 1, 50) : Promise.resolve(null),
        currentMedications.length === 0 ? MedicalService.getCurrentMedications(pid, 1, 50) : Promise.resolve(null),
      ]);
      if (ecRes.status === "fulfilled") {
        contacts = (ecRes.value.result || []).map((c) => ({
          ...c,
          fullName: c.name || c.fullName || "Contact",
          phone: c.phoneNumber || c.phone || "",
          relationship: c.relationShip || c.relationship || "Emergency Contact",
        }));
      }
      if (mhRes.status === "fulfilled" && mhRes.value.result.length > 0) {
        medicalHistory = mhRes.value.result;
      }
      if (pmhRes.status === "fulfilled" && pmhRes.value.result.length > 0) {
        pastMedicalHistory = pmhRes.value.result;
      }
      if (alRes.status === "fulfilled" && alRes.value?.result) {
        allergyMenu = alRes.value.result;
      }
      if (chRes.status === "fulfilled" && chRes.value?.result) {
        chronicDiseases = chRes.value.result;
      }
      if (cmRes.status === "fulfilled" && cmRes.value?.result) {
        currentMedications = cmRes.value.result;
      }
    }

    return {
      ...p,
      emergencyContacts: contacts,
      medicalHistory,
      pastMedicalHistory,
      allergyMenu,
      chronicDiseases,
      currentMedications,
    };
  }, [userId]);

  useEffect(() => {
    if (isDemo) {
      const timer = setTimeout(() => {
        setProfile(DemoService.getPatientProfile());
        setIsLoading(false);
        setProfileLoadError(null);
        setLastSyncedAt(new Date());
      }, 0);
      return () => clearTimeout(timer);
    }

    let cancelled = false;

    fetchLiveProfileData()
      .then((loaded) => {
        if (cancelled) return;
        setProfile(loaded);
        setLastSyncedAt(new Date());
      })
      .catch((err: unknown) => {
        const apiErr = err as { kind?: string; statusCode?: number; message?: string };
        if (apiErr?.kind === "UNAUTHENTICATED" || apiErr?.statusCode === 401) {
          router.replace("/auth/login?role=patient&expired=true");
        } else if (!cancelled) {
          setProfileLoadError(
            apiErr?.message || dict.patient.messages["Unable to verify profile status. Please retry."]
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [router, isDemo, userId, fetchLiveProfileData, dict.patient.messages]);

  const refreshProfile = useCallback(async () => {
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
      const loaded = await fetchLiveProfileData();
      setProfile(loaded);
      setProfileLoadError(null);
      setLastSyncedAt(new Date());
    } catch (err: unknown) {
      const apiErr = err as { kind?: string; statusCode?: number; message?: string };
      if (apiErr?.kind === "UNAUTHENTICATED" || apiErr?.statusCode === 401) {
        router.replace("/auth/login?role=patient&expired=true");
        return;
      }
      setSyncError(
        apiErr?.message || dict.patient.messages["Sync failed. Showing previously loaded data."]
      );
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [isDemo, fetchLiveProfileData, router, dict.patient.messages]);

  const handleAddEmergencyContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.fullName || !newContact.phone) return;
    setContactError(null);

    if (isDemo) {
      const updated = DemoService.addEmergencyContact(newContact);
      setProfile(updated);
      setIsAddContactModalOpen(false);
      setNewContact({ fullName: "", phone: "", relationship: "Father" });
      showAppToast(dict.patient.messages["Save Contact"]);
      return;
    }

    const patientId = profile.id || userId;
    if (!patientId) {
      setContactError("Authenticated patient ID is required to save emergency contacts.");
      return;
    }

    const res = await EmergencyContactService.create({
      patientId,
      name: newContact.fullName,
      phoneNumber: newContact.phone,
      relationShip: newContact.relationship || "Emergency Contact",
      date: new Date().toISOString(),
    });

    if (!res.success || !res.data) {
      setContactError(res.error || "Failed to add emergency contact on backend.");
      return;
    }

    const saved = res.data;
    if (typeof saved.id === "number" && saved.id > 0) {
      const normalized: EmergencyContactDTO = {
        ...saved,
        id: saved.id,
        fullName: saved.name || newContact.fullName,
        phone: saved.phoneNumber || newContact.phone,
        relationship: saved.relationShip || newContact.relationship,
      };
      setProfile((prev) => ({
        ...prev,
        emergencyContacts: [...(prev.emergencyContacts || []), normalized],
      }));
    } else {
      // Avoid fake Date.now() IDs that break int32 Update/delete
      try {
        const refreshed = await EmergencyContactService.getAll(patientId, 1, 50);
        setProfile((prev) => ({
          ...prev,
          emergencyContacts: (refreshed.result || []).map((c) => ({
            ...c,
            fullName: c.name || c.fullName || "Contact",
            phone: c.phoneNumber || c.phone || "",
            relationship: c.relationShip || c.relationship || "Emergency Contact",
          })),
        }));
      } catch {
        // Ignore refresh failure; save already succeeded
      }
    }
    setIsAddContactModalOpen(false);
    setNewContact({ fullName: "", phone: "", relationship: "Father" });
    showAppToast(dict.patient.messages["Save Contact"]);
  };

  const handleUpdateEmergencyContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContact || !editingContact.fullName || !editingContact.phone) return;
    setContactError(null);

    if (isDemo) {
      const current = DemoService.getPatientProfile();
      const updatedContacts = (current.emergencyContacts || []).map((c) =>
        c.id === editingContact.id ? editingContact : c
      );
      const updated = DemoService.updatePatientProfile({ emergencyContacts: updatedContacts });
      setProfile(updated);
      setEditingContact(null);
      return;
    }

    const patientId = profile.id || userId;
    const numericId = Number(editingContact.id);
    if (!patientId || isNaN(numericId)) {
      setContactError("Valid contact record ID is required to update on backend.");
      return;
    }

    const res = await EmergencyContactService.update({
      id: numericId,
      patientId,
      name: editingContact.fullName,
      phoneNumber: editingContact.phone,
      relationShip: editingContact.relationship || editingContact.relationShip || "Emergency Contact",
      date: new Date().toISOString(),
    });

    if (!res.success) {
      setContactError(res.error || "Failed to update emergency contact on backend.");
      return;
    }

    setProfile((prev) => ({
      ...prev,
      emergencyContacts: (prev.emergencyContacts || []).map((c) =>
        String(c.id) === String(editingContact.id) ? editingContact : c
      ),
    }));
    setEditingContact(null);
  };

  const handleDeleteEmergencyContact = async (id?: string | number) => {
    if (!id) return;
    setContactError(null);

    if (isDemo) {
      const updated = DemoService.removeEmergencyContact(String(id));
      setProfile(updated);
      return;
    }

    const numericId = Number(id);
    if (isNaN(numericId)) {
      setContactError("Invalid backend emergency contact ID.");
      return;
    }

    const ok = await EmergencyContactService.delete(numericId);
    if (!ok) {
      setContactError("Failed to delete emergency contact on backend.");
      return;
    }

    setProfile((prev) => ({
      ...prev,
      emergencyContacts: (prev.emergencyContacts || []).filter((c) => String(c.id) !== String(id)),
    }));
  };

  const handleAvatarSelect = async (file: File) => {
    setAvatarStatus(null);

    if (!ALLOWED_AVATAR_TYPES.has(file.type) || file.size > MAX_AVATAR_BYTES) {
      setAvatarStatus({
        type: "error",
        message: dict.patient.messages["Please choose a PNG, JPG, or WebP image under 5 MB."],
      });
      return;
    }

    if (!isDemo) {
      setIsUploadingAvatar(true);
      try {
        const res = await AccountService.uploadProfileImage(file);
        if (!res.success) {
          setAvatarStatus({
            type: "error",
            message: res.error || "Failed to upload profile photo.",
          });
          return;
        }
        setProfile((prev) => ({
          ...prev,
          profileImageUrl: res.url || prev.profileImageUrl,
          profileImageName: res.url || prev.profileImageName,
        }));
        setAvatarStatus({
          type: "success",
          message: dict.patient.messages["Profile photo updated successfully."],
        });
      } finally {
        setIsUploadingAvatar(false);
      }
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string" && reader.result.length > 0) {
            resolve(reader.result);
          } else {
            reject(new Error("Invalid image data"));
          }
        };
        reader.onerror = () => reject(new Error("Failed to read image file"));
        reader.readAsDataURL(file);
      });

      const updated = DemoService.updatePatientAvatar(dataUrl);
      setProfile(updated);
      setAvatarStatus({
        type: "success",
        message: dict.patient.messages["Profile photo updated successfully."],
      });
    } catch {
      setAvatarStatus({
        type: "error",
        message: dict.patient.messages["Please choose a PNG, JPG, or WebP image under 5 MB."],
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const openDeleteAccountModal = () => {
    setDeleteAccountError(null);
    setIsDeleteAccountModalOpen(true);
  };

  const closeDeleteAccountModal = () => {
    if (isDeletingAccount) return;
    setIsDeleteAccountModalOpen(false);
  };

  const handleDeleteAccount = async () => {
    setDeleteAccountError(null);

    if (isDemo) {
      setIsDeleteAccountModalOpen(false);
      logout("/auth/login?role=patient&deleted=true");
      return;
    }

    const targetId = (profile.id || userId || "").trim();
    if (!targetId) {
      setDeleteAccountError(
        dict.patient.messages["Authenticated patient ID is required to delete your account."]
      );
      return;
    }

    setIsDeletingAccount(true);
    try {
      const ok = await PatientService.deletePatient(targetId);
      if (!ok) {
        setDeleteAccountError(
          dict.patient.messages["Unable to delete your patient account right now. Please try again."]
        );
        return;
      }
      setIsDeleteAccountModalOpen(false);
      logout("/auth/login?role=patient&deleted=true");
    } catch (err: unknown) {
      const apiErr = err as { kind?: string; statusCode?: number; message?: string };
      if (apiErr?.kind === "UNAUTHENTICATED" || apiErr?.statusCode === 401) {
        setIsDeleteAccountModalOpen(false);
        logout("/auth/login?role=patient&expired=true");
        return;
      }
      setDeleteAccountError(
        typeof apiErr?.message === "string" && apiErr.message.trim().length > 0
          ? apiErr.message
          : err instanceof Error && err.message.trim().length > 0
          ? err.message
          : dict.patient.messages[
              "Unable to delete your patient account right now. Please try again."
            ]
      );
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return {
    isDemo,
    userId,
    profile,
    isLoading,
    profileLoadError,
    refreshProfile,
    lastSyncedAt,
    isSyncing,
    syncError,
    contactError,
    isUploadingAvatar,
    avatarStatus,
    handleAvatarSelect,
    isAddContactModalOpen,
    setIsAddContactModalOpen,
    editingContact,
    setEditingContact,
    newContact,
    setNewContact,
    handleAddEmergencyContact,
    handleUpdateEmergencyContact,
    handleDeleteEmergencyContact,
    isDeleteAccountModalOpen,
    openDeleteAccountModal,
    closeDeleteAccountModal,
    isDeletingAccount,
    deleteAccountError,
    handleDeleteAccount,
  };
}

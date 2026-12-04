"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PatientService, EMPTY_PATIENT_PROFILE } from "@/lib/api/patient-service";
import { EmergencyContactService } from "@/lib/api/emergency-contact-service";
import { UIPatientProfile, EmergencyContactDTO } from "@/lib/api/patient-types";
import { useAuth } from "@/lib/auth/auth-context";
import { DemoService } from "@/lib/demo/demo-service";
import { formatDate } from "@/lib/i18n/formatters";
import type { Language } from "@/lib/i18n/types";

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
  const { isDemo, userId } = useAuth();
  const [profile, setProfile] = useState<UIPatientProfile>(EMPTY_PATIENT_PROFILE);
  const [contactError, setContactError] = useState<string | null>(null);
  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContactDTO | null>(null);
  const [newContact, setNewContact] = useState<EmergencyContactDTO>({
    fullName: "",
    phone: "",
    relationship: "Father",
  });

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setContactError(null);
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

    async function loadLiveProfile() {
      try {
        const p = await PatientService.getPatientProfile();
        if (cancelled) return;
        let contacts = p.emergencyContacts || [];
        const pid = p.id || userId;
        if (pid) {
          try {
            const ecRes = await EmergencyContactService.getAll(pid, 1, 50);
            contacts = (ecRes.result || []).map((c) => ({
              ...c,
              fullName: c.name || c.fullName || "Contact",
              phone: c.phoneNumber || c.phone || "",
              relationship: c.relationShip || c.relationship || "Emergency Contact",
            }));
          } catch {
            // Preserve profile load even if EmergencyContact/GetAll fails
          }
        }
        if (!cancelled) {
          setProfile({ ...p, emergencyContacts: contacts });
        }
      } catch (err: unknown) {
        const apiErr = err as { kind?: string; statusCode?: number; message?: string };
        if (apiErr?.kind === "UNAUTHENTICATED" || apiErr?.statusCode === 401) {
          router.replace("/auth/login?role=patient&expired=true");
        } else if (!cancelled && apiErr?.message) {
          setContactError(apiErr.message);
        }
      }
    }

    loadLiveProfile();
    return () => {
      cancelled = true;
    };
  }, [router, isDemo, userId]);

  const handleAddEmergencyContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContact.fullName || !newContact.phone) return;
    setContactError(null);

    if (isDemo) {
      const updated = DemoService.addEmergencyContact(newContact);
      setProfile(updated);
      setIsAddContactModalOpen(false);
      setNewContact({ fullName: "", phone: "", relationship: "Father" });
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
    const normalized: EmergencyContactDTO = {
      ...saved,
      id: saved.id || Date.now(),
      fullName: saved.name || newContact.fullName,
      phone: saved.phoneNumber || newContact.phone,
      relationship: saved.relationShip || newContact.relationship,
    };

    setProfile((prev) => ({
      ...prev,
      emergencyContacts: [...(prev.emergencyContacts || []), normalized],
    }));
    setIsAddContactModalOpen(false);
    setNewContact({ fullName: "", phone: "", relationship: "Father" });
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

  return {
    isDemo,
    profile,
    contactError,
    isAddContactModalOpen,
    setIsAddContactModalOpen,
    editingContact,
    setEditingContact,
    newContact,
    setNewContact,
    handleAddEmergencyContact,
    handleUpdateEmergencyContact,
    handleDeleteEmergencyContact,
  };
}

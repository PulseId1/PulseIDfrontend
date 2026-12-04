"use client";

import React, { useEffect, useState } from "react";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { AiMedicalAssistantDrawer } from "@/features/pharmacist/ai-medical-assistant-drawer";
import { Footer } from "@/components/common";
import { useAuth } from "@/lib/auth/auth-context";
import { PharmacistService } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  ProfileHeading,
  ProfileOverviewBanner,
  PersonalContactInfoCards,
  ProfessionalInfoCard,
  PharmacistJoinRequestsSection,
  AccountSettingsCard,
} from "@/features/pharmacist";

export default function PharmacistProfilePage() {
  const { dict, dir } = useLanguage();
  const t = dict.pharmacist.profile;
  const { isDemo, userId, userName } = useAuth();
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [liveProfile, setLiveProfile] = useState<{
    fullName?: string;
    phone?: string;
    email?: string;
    address?: string;
    license?: string;
    pulseId?: string;
  } | null>(null);

  const resetKey = `${isDemo}:${userId ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setProfileError(null);
    setLiveProfile(null);
  }

  useEffect(() => {
    if (isDemo || !userId) return;
    let active = true;
    PharmacistService.getPharmacistById(userId)
      .then((phm) => {
        if (!active || !phm) return;
        setProfileError(null);
        setLiveProfile({
          fullName: phm.nameEn || phm.nameAr || userName || t.signedInPharmacist,
          phone: phm.phone || undefined,
          email: phm.email || undefined,
          address: phm.address || undefined,
          license: phm.medicalLicenseName || undefined,
          pulseId: phm.id ? String(phm.id) : userId,
        });
      })
      .catch(() => {
        if (active) {
          setProfileError(t.profileLoadFailure);
        }
      });
    return () => {
      active = false;
    };
  }, [isDemo, userId, userName, t.profileLoadFailure, t.signedInPharmacist]);

  const resolvedName = isDemo
    ? "Dr. Ahmed Hassan"
    : liveProfile?.fullName || userName || t.signedInPharmacist;

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e] text-[#41474F] dark:text-[#bacfd7] flex flex-col font-sans selection:bg-[#078BDE]/30 selection:text-[#078BDE]"
      data-node-id="609:12249"
      data-name="Pharmacist Information"
    >
      <PharmacistNavbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />

      <main
        className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-[40px] flex flex-col gap-[44px]"
        data-node-id="609:12290"
        data-name="Profile content"
      >
        {/* Node 609:12291: Page heading */}
        <ProfileHeading />

        {profileError && !isDemo && (
          <div role="alert" aria-live="assertive" className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-medium">
            {profileError}
          </div>
        )}

        {/* Node 609:12294: Doctor/Pharmacist overview banner */}
        <ProfileOverviewBanner
          fullName={resolvedName}
          roleLabel={isDemo ? t.pharmacySuperAdmin : t.registeredPharmacist}
          pulseId={isDemo ? "PID-8924-EGY" : liveProfile?.pulseId || userId || "—"}
          facilityName={isDemo ? "Al-Shifa Clinical Pharmacy Network" : t.pharmacyNetworkName}
        />

        {/* Node 609:12314: Personal and contact information */}
        <PersonalContactInfoCards
          key={`personal-${isDemo}-${resolvedName}-${liveProfile?.phone || ""}`}
          isDemo={isDemo}
          initialPersonal={{
            fullName: resolvedName,
            address: liveProfile?.address,
          }}
          initialContact={{
            phone: liveProfile?.phone,
            email: liveProfile?.email,
          }}
          onSaveLive={async (updated) => {
            if (!userId) return;
            await PharmacistService.updatePharmacist({
              id: userId,
              nameAr: updated.fullName || resolvedName,
              nameEn: updated.fullName || resolvedName,
              address: updated.address,
              phone: updated.phone,
              email: updated.email,
              typeId: 3,
            });
          }}
        />

        {/* Node 609:12364: Professional Information */}
        <ProfessionalInfoCard
          key={`prof-${isDemo}-${liveProfile?.license || ""}-${liveProfile?.address || ""}`}
          isDemo={isDemo}
          initialInfo={{
            licenseNumber: liveProfile?.license,
            registrationId: liveProfile?.pulseId || userId || undefined,
            address: liveProfile?.address,
          }}
        />

        {/* Node 609:12396: Section - PharmacistJoinRequests */}
        <PharmacistJoinRequestsSection />

        {/* Node 609:12490: Account Settings */}
        <AccountSettingsCard />
      </main>

      {/* Slide-out AI Assistant */}
      <AiMedicalAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        patientName={isDemo ? "Ahmed Hassan" : dict.pharmacist.dispense.selectedPatient}
        patientId={isDemo ? "PT-10482" : dict.pharmacist.dispense.livePatientId}
      />

      <Footer />
    </div>
  );
}

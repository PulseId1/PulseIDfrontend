"use client";

import React, { useEffect, useRef, useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { useRouter, useSearchParams } from "next/navigation";
import {
  PatientNavbar,
  PatientFooter,
  MobilePatientHeader,
  isPatientHealthProfileIncomplete,
} from "@/features/patient";
import { PatientService, EMPTY_PATIENT_PROFILE } from "@/lib/api/patient-service";
import { MedicalService } from "@/lib/api/medical-service";
import { ReferenceService } from "@/lib/api/reference-service";
import { UIPatientProfile, BloodTypeDTO, PastMedicalHistoryDTO } from "@/lib/api/patient-types";
import { syncPatientMedicalInfo, MedicalCollectionBaseline } from "@/features/patient/utils/sync-medical-profile";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { getLocalizedName } from "@/lib/i18n/formatters";

function PatientHealthInfoEditContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<UIPatientProfile>(EMPTY_PATIENT_PROFILE);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const { isDemo, userId } = useAuth();
  const { language, dict } = useLanguage();
  const [bloodTypes, setBloodTypes] = useState<BloodTypeDTO[]>([]);
  const [isLoadingBloodTypes, setIsLoadingBloodTypes] = useState(!isDemo);
  const [bloodTypesError, setBloodTypesError] = useState<string | null>(null);
  const activeBloodTypes = isDemo
    ? ReferenceService.PRESENTATION_ONLY_BLOOD_TYPES
    : bloodTypes;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const redirectTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const isFirstTimeQuery = searchParams.get("first_time") === "true";
  const isFirstTime =
    (isFirstTimeQuery ||
      (!isDemo && profileLoaded && isPatientHealthProfileIncomplete(profile))) &&
    !profileSaved;

  // Individual tag input fields
  const [chronicInput, setChronicInput] = useState("");
  const [allergyInput, setAllergyInput] = useState("");
  const [medicationInput, setMedicationInput] = useState("");
  const [medicalHistoryText, setMedicalHistoryText] = useState("");

  const tempIdRef = useRef(-1);
  const nextTempId = () => {
    const val = tempIdRef.current;
    tempIdRef.current -= 1;
    return val;
  };

  const baselineRef = useRef<MedicalCollectionBaseline>({
    allergyIds: [],
    chronicIds: [],
    medicationIds: [],
    pastMedicalHistory: [],
  });

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const data = await PatientService.getPatientProfile();
        if (!active) return;

        let loadedHistory: PastMedicalHistoryDTO[] = data.pastMedicalHistory || [];
        const pid = (data.id || userId || "").trim();
        if (!isDemo && pid) {
          const [pmhRes, alRes, chRes, cmRes] = await Promise.allSettled([
            MedicalService.getPastMedicalHistory(pid, 1, 50),
            (!data.allergyMenu || data.allergyMenu.length === 0)
              ? MedicalService.getAllergies(pid, 1, 50)
              : Promise.resolve(null),
            (!data.chronicDiseases || data.chronicDiseases.length === 0)
              ? MedicalService.getChronicDiseases(pid, 1, 50)
              : Promise.resolve(null),
            (!data.currentMedications || data.currentMedications.length === 0)
              ? MedicalService.getCurrentMedications(pid, 1, 50)
              : Promise.resolve(null),
          ]);
          if (pmhRes.status === "fulfilled" && pmhRes.value.result.length > 0) {
            loadedHistory = pmhRes.value.result;
          }
          if (alRes.status === "fulfilled" && alRes.value?.result) {
            data.allergyMenu = alRes.value.result;
          }
          if (chRes.status === "fulfilled" && chRes.value?.result) {
            data.chronicDiseases = chRes.value.result;
          }
          if (cmRes.status === "fulfilled" && cmRes.value?.result) {
            data.currentMedications = cmRes.value.result;
          }
        }

        if (!active) return;

        setProfile({ ...data, pastMedicalHistory: loadedHistory });
        baselineRef.current = {
          allergyIds: (data.allergyMenu || [])
            .map((a) => a.id)
            .filter((id): id is number => typeof id === "number" && id > 0),
          chronicIds: (data.chronicDiseases || [])
            .map((c) => c.id)
            .filter((id): id is number => typeof id === "number" && id > 0),
          medicationIds: (data.currentMedications || [])
            .map((m) => m.id)
            .filter((id): id is number => typeof id === "number" && id > 0),
          pastMedicalHistory: loadedHistory,
        };

        if (isDemo && data.pastMedicalHistory && data.pastMedicalHistory.length > 0) {
          setMedicalHistoryText(
            data.pastMedicalHistory
              .map((h) => h.name || h.conditionDescription)
              .filter(Boolean)
              .join("\n")
          );
        } else if (loadedHistory.length > 0) {
          setMedicalHistoryText(
            loadedHistory
              .map((h) => h.name || h.notes)
              .filter(Boolean)
              .join("\n")
          );
        } else {
          setMedicalHistoryText("");
        }
        setProfileLoaded(true);
      } catch (err: unknown) {
        if (!active) return;
        const apiErr = err as { kind?: string; statusCode?: number; message?: string };
        if (apiErr?.kind === "UNAUTHENTICATED" || apiErr?.statusCode === 401) {
          router.replace("/auth/login?role=patient&expired=true");
        } else if (!isDemo && err instanceof Error) {
          setSaveError(err.message);
        }
      }
    }

    void loadInitial();

    if (!isDemo) {
      ReferenceService.getBloodTypesWithStatus({ allowDemoFallback: false })
        .then((res) => {
          if (!active) return;
          setBloodTypes(res.items);
          setBloodTypesError(res.error ?? null);
        })
        .catch((err) => {
          if (!active) return;
          setBloodTypes([]);
          setBloodTypesError(
            err instanceof Error
              ? err.message
              : dict.patient.messages["Blood types unavailable from server"]
          );
        })
        .finally(() => {
          if (active) setIsLoadingBloodTypes(false);
        });
    }

    return () => {
      active = false;
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, [isDemo, userId, router, dict.patient.messages]);

  const handleAddChronic = () => {
    const val = chronicInput.trim();
    if (!val) return;
    const current = profile.chronicDiseases || [];
    if (current.some((c) => (c.name || "").trim().toLowerCase() === val.toLowerCase())) {
      setChronicInput("");
      return;
    }
    setProfile({
      ...profile,
      chronicDiseases: [
        ...current,
        { id: nextTempId(), name: val, date: new Date().toISOString() },
      ],
    });
    setChronicInput("");
  };

  const handleRemoveChronic = (id?: number, name?: string | null) => {
    setProfile({
      ...profile,
      chronicDiseases: (profile.chronicDiseases || []).filter((c) =>
        typeof id === "number" ? c.id !== id : c.name !== name
      ),
    });
  };

  const handleAddAllergy = () => {
    const val = allergyInput.trim();
    if (!val) return;
    const current = profile.allergyMenu || [];
    if (current.some((a) => (a.name || "").trim().toLowerCase() === val.toLowerCase())) {
      setAllergyInput("");
      return;
    }
    setProfile({
      ...profile,
      allergyMenu: [
        ...current,
        { id: nextTempId(), name: val, date: new Date().toISOString() },
      ],
    });
    setAllergyInput("");
  };

  const handleRemoveAllergy = (id?: number, name?: string | null) => {
    setProfile({
      ...profile,
      allergyMenu: (profile.allergyMenu || []).filter((a) =>
        typeof id === "number" ? a.id !== id : a.name !== name
      ),
    });
  };

  const handleAddMedication = () => {
    const val = medicationInput.trim();
    if (!val) return;
    const current = profile.currentMedications || [];
    if (current.some((m) => (m.name || "").trim().toLowerCase() === val.toLowerCase())) {
      setMedicationInput("");
      return;
    }
    setProfile({
      ...profile,
      currentMedications: [
        ...current,
        { id: nextTempId(), name: val, date: new Date().toISOString() },
      ],
    });
    setMedicationInput("");
  };

  const handleRemoveMedication = (id?: number, name?: string | null) => {
    setProfile({
      ...profile,
      currentMedications: (profile.currentMedications || []).filter((m) =>
        typeof id === "number" ? m.id !== id : m.name !== name
      ),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSaveSuccess(false);
    setSaveError(null);

    if (profile.birthDate) {
      const birthDateObj = new Date(profile.birthDate.split("T")[0]);
      if (isNaN(birthDateObj.getTime()) || birthDateObj >= new Date()) {
        setSaveError(dict.patient.messages["Please select a valid date of birth in the past."]);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const result = await syncPatientMedicalInfo({
        isDemo,
        patientId: userId || profile.id || "",
        profile,
        medicalHistoryText,
        baseline: baselineRef.current,
      });

      if (result.updatedProfile) {
        const refreshed = result.updatedProfile;
        const refreshedHistory =
          result.updatedPastMedicalHistory || refreshed.pastMedicalHistory || [];
        setProfile({ ...refreshed, pastMedicalHistory: refreshedHistory });
        baselineRef.current = {
          allergyIds: (refreshed.allergyMenu || [])
            .map((a) => a.id)
            .filter((id): id is number => typeof id === "number" && id > 0),
          chronicIds: (refreshed.chronicDiseases || [])
            .map((c) => c.id)
            .filter((id): id is number => typeof id === "number" && id > 0),
          medicationIds: (refreshed.currentMedications || [])
            .map((m) => m.id)
            .filter((id): id is number => typeof id === "number" && id > 0),
          pastMedicalHistory: refreshedHistory,
        };
      }

      if (!result.success) {
        setSaveError(result.errors[0] || dict.patient.messages["Failed to save health information."]);
        return;
      }

      setSaveSuccess(true);
      setProfileSaved(true);
      if (!isDemo) {
        void PatientService.completeProfile();
      }

      redirectTimerRef.current = setTimeout(() => {
        router.push("/patient/profile");
      }, 1200);
    } catch (err) {
      setSaveError(
        !isDemo && err instanceof Error && err.message
          ? err.message
          : dict.patient.messages["Failed to save health information."]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#0080DF]/30 selection:text-[#0080DF] pb-16 lg:pb-0 transition-colors">
      <div className="hidden lg:block sticky top-0 z-50">
        <PatientNavbar />
      </div>

      <MobilePatientHeader />

      <main className="flex-1 w-full max-w-[974px] mx-auto px-4 sm:px-6 py-6 lg:py-14 flex flex-col gap-6">
        {/* First time profile completion banner */}
        {isFirstTime && (
          <div className="p-5 rounded-2xl bg-[#EBF5FF] dark:bg-[#078bde]/15 border border-[#078BDE]/40 text-[#02307D] dark:text-[#fbfeff] shadow-sm flex items-start gap-3.5 animate-in fade-in">
            <span className="text-2xl mt-0.5">🔔</span>
            <div className="flex-1">
              <h3 className="font-heading font-bold text-[16px] text-[#02307D] dark:text-[#fbfeff]">
                {dict.patient.messages["Complete Your Profile to Unlock Your Account"]}
              </h3>
              <p className="mt-1 font-sans text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
                {dict.patient.messages["Welcome to PulseID! Before viewing or sharing your health records and accessing the full portal features, please review and save your clinical information below."]}
              </p>
            </div>
          </div>
        )}

        {/* Page Introduction matching Figma Node 299:5299 */}
        <div className="flex flex-col gap-1.5 text-start">
          <h1 className="text-2xl sm:text-3xl lg:text-[36px] font-bold text-[#01091E] dark:text-[#fbfeff] tracking-tight font-heading">
            {dict.patient.messages["Patient Health Information"]}
          </h1>
          <p className="text-sm sm:text-base text-[#41474F] dark:text-[#bacfd7] leading-normal font-sans">
            {dict.patient.messages["Update and manage your medical details easily."]}
          </p>
        </div>

        {saveError && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-sm font-semibold animate-in fade-in">
            {saveError}
          </div>
        )}

        {/* Save confirmation toast */}
        {saveSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-sm font-semibold flex items-center gap-3 animate-in fade-in">
            <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span>{dict.patient.messages["Your health information has been updated and synchronized successfully!"]}</span>
          </div>
        )}

        {/* Main Form Container matching Figma Node 299:5306 */}
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-[#3f4042] rounded-[24px] p-6 sm:p-10 border border-[#E9EFFD] dark:border-[#292b2f] shadow-[0px_1px_3px_rgba(0,0,0,0.05)] flex flex-col gap-7"
          data-node-id="299:5306"
        >
          {/* Section 1: Personal & Contact Information */}
          <div id="personal-info" className="flex flex-col gap-5 pb-6 border-b border-[#F0F4FA] dark:border-[#292b2f]">
            <h2 className="text-[18px] font-bold text-[#02307D] dark:text-[#fbfeff] font-heading">
              {dict.patient.messages["Personal & Contact Information"]}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
              {/* Full Name (English) */}
              <div className="flex flex-col gap-2">
                <label htmlFor="edit-name-en" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {dict.patient.messages["Full Name (English)"]}
                </label>
                <input
                  id="edit-name-en"
                  type="text"
                  value={profile.nameEn || ""}
                  onChange={(e) => setProfile({ ...profile, nameEn: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-sans"
                />
              </div>

              {/* Full Name (Arabic) */}
              <div className="flex flex-col gap-2">
                <label htmlFor="edit-name-ar" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {dict.patient.messages["Full Name (Arabic)"]}
                </label>
                <input
                  id="edit-name-ar"
                  type="text"
                  dir="rtl"
                  value={profile.nameAr || ""}
                  onChange={(e) => setProfile({ ...profile, nameAr: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-sans"
                />
              </div>

              {/* Gender */}
              <div className="flex flex-col gap-2">
                <label htmlFor="edit-gender" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {dict.patient.messages.Gender}
                </label>
                <select
                  id="edit-gender"
                  value={profile.genderTypeId || 1}
                  onChange={(e) => setProfile({ ...profile, genderTypeId: Number(e.target.value) })}
                  className="w-full px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-sans cursor-pointer"
                >
                  <option value={1}>{dict.patient.messages.Male}</option>
                  <option value={2}>{dict.patient.messages.Female}</option>
                </select>
              </div>

              {/* National ID */}
              <div className="flex flex-col gap-2">
                <label htmlFor="edit-national-id" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {dict.patient.messages["National ID"]}
                </label>
                <input
                  id="edit-national-id"
                  type="text"
                  dir="ltr"
                  maxLength={14}
                  value={profile.nationalId || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, nationalId: e.target.value.replace(/\D/g, "") })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-mono text-start"
                />
              </div>

              {/* Phone Number */}
              <div id="contact-info" className="flex flex-col gap-2">
                <label htmlFor="edit-phone" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {dict.patient.messages["Phone Number"]}
                </label>
                <input
                  id="edit-phone"
                  type="tel"
                  dir="ltr"
                  value={profile.phone || ""}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-mono text-start"
                />
              </div>

              {/* Email Address */}
              <div className="flex flex-col gap-2">
                <label htmlFor="edit-email" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                  {dict.patient.messages["Email Address"]}
                </label>
                <input
                  id="edit-email"
                  type="email"
                  dir="ltr"
                  value={profile.email || ""}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-sans text-start"
                />
              </div>
            </div>

            {/* Address */}
            <div className="flex flex-col gap-2">
              <label htmlFor="edit-address" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {dict.patient.messages.Address}
              </label>
              <input
                id="edit-address"
                type="text"
                value={profile.address || ""}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-sans"
              />
            </div>
          </div>

          {/* Section 2: Health Information */}
          <h2 className="text-[18px] font-bold text-[#02307D] dark:text-[#fbfeff] font-heading -mb-2">
            {dict.patient.messages["Health Information"]}
          </h2>

          {/* Row 1: Date of Birth & Blood Type matching Node 299:5309 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
            {/* Date of Birth */}
            <div className="flex flex-col gap-2">
              <label htmlFor="edit-birth-date" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">{dict.patient.messages["Date of Birth"]}</label>
              <DatePicker
                id="edit-birth-date"
                value={profile.birthDate ? profile.birthDate.split("T")[0] : ""}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(val) => setProfile({ ...profile, birthDate: val })}
                className="w-full h-[46px] px-4 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#0080DF] focus:border-transparent font-sans"
              />
            </div>

            {/* Blood Type */}
            <div className="flex flex-col gap-2">
              <label htmlFor="edit-blood-type" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {dict.patient.messages["Blood Type"]}
              </label>
              <select
                id="edit-blood-type"
                value={profile.bloodTypeId || ""}
                disabled={!isDemo && (isLoadingBloodTypes || activeBloodTypes.length === 0)}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  setProfile({ ...profile, bloodTypeId: val });
                }}
                className="w-full px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] text-[14px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2 focus:ring-[#0080DF] focus:border-transparent bg-white dark:bg-[#2b2b2b] font-sans cursor-pointer disabled:bg-slate-50 dark:disabled:bg-[#2b2b2b]/60 disabled:text-slate-400 dark:disabled:text-[#8b8b8b]"
              >
                {!isDemo && isLoadingBloodTypes ? (
                  <option value="">{dict.patient.messages["Loading blood types..."]}</option>
                ) : activeBloodTypes.length === 0 ? (
                  <option value="">{dict.patient.messages["Blood types unavailable from server"]}</option>
                ) : (
                  <>
                    <option value="">{dict.common.referenceData.selectBloodType}</option>
                    {activeBloodTypes.map((bt) => (
                      <option key={bt.id} value={bt.id}>
                        {getLocalizedName(bt, language, `Blood Group #${bt.id}`)}
                      </option>
                    ))}
                  </>
                )}
              </select>
              {bloodTypesError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{bloodTypesError}</p>
              )}
            </div>
          </div>

          {/* Row 2: Chronic Conditions matching Node 299:5321 */}
          <div className="flex flex-col gap-2.5">
            <label htmlFor="edit-chronic-input" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">{dict.patient.messages["Chronic Conditions"]}</label>
            <div className="flex items-center gap-3">
              <input
                id="edit-chronic-input"
                type="text"
                placeholder={dict.patient.messages["Enter a condition"]}
                value={chronicInput}
                onChange={(e) => setChronicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddChronic();
                  }
                }}
                className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-sans"
              />
              <button
                type="button"
                onClick={handleAddChronic}
                className="px-6 py-3 rounded-xl bg-[#EAF2FF] dark:bg-[#078bde]/20 hover:bg-[#D8E7FF] dark:hover:bg-[#078bde]/30 text-[#0080DF] dark:text-[#7cc1f3] text-[14px] font-bold transition-colors cursor-pointer shrink-0"
              >
                {dict.patient.messages["+Add"]}
              </button>
            </div>

            {/* Tags list */}
            <div className="flex flex-wrap gap-2 pt-1">
              {(profile.chronicDiseases || []).map((c) => (
                <span
                  key={c.id || c.name}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#EBF1F9] dark:bg-[#2b2b2b] dark:border dark:border-[#292b2f] text-[#02307D] dark:text-[#fbfeff] text-[13px] font-medium"
                >
                  <span>{c.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveChronic(c.id, c.name)}
                    className="text-slate-400 dark:text-[#8b8b8b] hover:text-red-500 dark:hover:text-rose-400 font-bold transition-colors cursor-pointer"
                    aria-label={`${dict.patient.messages.Remove} ${c.name}`}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Row 3: Allergies matching Node 299:5337 */}
          <div className="flex flex-col gap-2.5">
            <label htmlFor="edit-allergy-input" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">{dict.patient.messages.Allergies}</label>
            <div className="flex items-center gap-3">
              <input
                id="edit-allergy-input"
                type="text"
                placeholder={dict.patient.messages["Enter an allergy"]}
                value={allergyInput}
                onChange={(e) => setAllergyInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddAllergy();
                  }
                }}
                className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-sans"
              />
              <button
                type="button"
                onClick={handleAddAllergy}
                className="px-6 py-3 rounded-xl bg-[#EAF2FF] dark:bg-[#078bde]/20 hover:bg-[#D8E7FF] dark:hover:bg-[#078bde]/30 text-[#0080DF] dark:text-[#7cc1f3] text-[14px] font-bold transition-colors cursor-pointer shrink-0"
              >
                {dict.patient.messages["+Add"]}
              </button>
            </div>

            {/* Tags list */}
            <div className="flex flex-wrap gap-2 pt-1">
              {(profile.allergyMenu || []).map((a) => (
                <span
                  key={a.id || a.name}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#EBF1F9] dark:bg-[#2b2b2b] dark:border dark:border-[#292b2f] text-[#02307D] dark:text-[#fbfeff] text-[13px] font-medium"
                >
                  <span>{a.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAllergy(a.id, a.name)}
                    className="text-slate-400 dark:text-[#8b8b8b] hover:text-red-500 dark:hover:text-rose-400 font-bold transition-colors cursor-pointer"
                    aria-label={`${dict.patient.messages.Remove} ${a.name}`}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Row 4: Current Medications matching Node 299:5353 */}
          <div className="flex flex-col gap-2.5">
            <label htmlFor="edit-med-input" className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">{dict.patient.messages["Current Medications"]}</label>
            <div className="flex items-center gap-3">
              <input
                id="edit-med-input"
                type="text"
                placeholder={dict.patient.messages["Enter a medication"]}
                value={medicationInput}
                onChange={(e) => setMedicationInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddMedication();
                  }
                }}
                className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-sans"
              />
              <button
                type="button"
                onClick={handleAddMedication}
                className="px-6 py-3 rounded-xl bg-[#EAF2FF] dark:bg-[#078bde]/20 hover:bg-[#D8E7FF] dark:hover:bg-[#078bde]/30 text-[#0080DF] dark:text-[#7cc1f3] text-[14px] font-bold transition-colors cursor-pointer shrink-0"
              >
                {dict.patient.messages["+Add"]}
              </button>
            </div>

            {/* Tags list */}
            <div className="flex flex-wrap gap-2 pt-1">
              {(profile.currentMedications || []).map((m) => (
                <span
                  key={m.id || m.name}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#EBF1F9] dark:bg-[#2b2b2b] dark:border dark:border-[#292b2f] text-[#02307D] dark:text-[#fbfeff] text-[13px] font-medium"
                >
                  <span>{m.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveMedication(m.id, m.name)}
                    className="text-slate-400 dark:text-[#8b8b8b] hover:text-red-500 dark:hover:text-rose-400 font-bold transition-colors cursor-pointer"
                    aria-label={`${dict.patient.messages.Remove} ${m.name}`}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Row 5: Previous Medical History matching Node 299:5369 */}
          <div className="flex flex-col gap-2">
            <label className="text-[14px] font-semibold text-[#01091E] dark:text-[#fbfeff]">{dict.patient.messages["Previous Medical History"]}</label>
            <textarea
              rows={4}
              placeholder={dict.patient.messages["Enter previous medical conditions or relevant history."]}
              value={medicalHistoryText}
              onChange={(e) => setMedicalHistoryText(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-[#DCE4F0] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[14px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#0080DF] font-sans leading-relaxed resize-y"
            />
          </div>

          {/* Action Buttons matching Node 299:5373 */}
          <div className="flex items-center justify-end gap-4 pt-4 border-t border-[#F0F4FA] dark:border-[#292b2f]">
            <button
              type="button"
              onClick={() => router.push("/patient/profile")}
              className="px-6 py-2.5 rounded-xl border border-[#0080DF] text-[#0080DF] dark:text-[#7cc1f3] text-[14px] font-semibold hover:bg-sky-50 dark:hover:bg-[#078bde]/15 transition-colors cursor-pointer"
            >
              {dict.patient.messages.Cancel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0080DF] hover:bg-[#0070C5] text-white text-[14px] font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-60"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{isSubmitting ? dict.patient.messages["Saving..."] : dict.patient.messages["Save Information"]}</span>
            </button>
          </div>
        </form>
      </main>

      <PatientFooter />
    </div>
  );
}

export default function PatientHealthInfoEditPage() {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#FBFEFF] dark:bg-[#01091e]" />}>
      <PatientHealthInfoEditContent />
    </React.Suspense>
  );
}

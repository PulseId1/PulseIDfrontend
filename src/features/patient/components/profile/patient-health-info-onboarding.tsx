"use client";

import React, { useEffect, useRef, useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BloodTypeDTO, PastMedicalHistoryDTO, UIPatientProfile } from "@/lib/api/patient-types";
import { ReferenceService } from "@/lib/api/reference-service";
import { PatientService } from "@/lib/api/patient-service";
import { syncPatientMedicalInfo } from "@/features/patient/utils/sync-medical-profile";
import { useLanguage } from "@/lib/i18n/language-context";
import { getLocalizedName, interpolate } from "@/lib/i18n/formatters";
import { ChevronDown, CheckCircle2, Loader2, X } from "lucide-react";

interface PatientHealthInfoOnboardingProps {
  readonly profile: UIPatientProfile;
  readonly isDemo: boolean;
  readonly userId?: string | null;
  readonly onCompleted: () => Promise<void> | void;
}

/**
 * First-time Patient Health Information Completion screen matching Figma Node 299:5297.
 * Shown when the loaded backend Patient/getById profile lacks core completion fields
 * (date of birth and blood type). Never relies on localStorage as completion truth.
 */
export function PatientHealthInfoOnboarding({
  profile: initialProfile,
  isDemo,
  userId,
  onCompleted,
}: PatientHealthInfoOnboardingProps) {
  const router = useRouter();
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  const [formProfile, setFormProfile] = useState<UIPatientProfile>(initialProfile);
  const [bloodTypes, setBloodTypes] = useState<BloodTypeDTO[]>([]);
  const [isLoadingBloodTypes, setIsLoadingBloodTypes] = useState(!isDemo);
  const [bloodTypesError, setBloodTypesError] = useState<string | null>(null);
  const activeBloodTypes = isDemo
    ? ReferenceService.PRESENTATION_ONLY_BLOOD_TYPES
    : bloodTypes;

  const [chronicInput, setChronicInput] = useState("");
  const [allergyInput, setAllergyInput] = useState("");
  const [medicationInput, setMedicationInput] = useState("");
  const [medicalHistoryText, setMedicalHistoryText] = useState(() =>
    (initialProfile.pastMedicalHistory || [])
      .map((h) => h.name || h.notes)
      .filter(Boolean)
      .join("\n")
  );

  const tempIdRef = useRef(-1);
  const errorBannerRef = useRef<HTMLDivElement>(null);
  const nextTempId = () => {
    const val = tempIdRef.current;
    tempIdRef.current -= 1;
    return val;
  };

  const [baseline, setBaseline] = useState<{
    allergyIds: number[];
    chronicIds: number[];
    medicationIds: number[];
    pastMedicalHistory: PastMedicalHistoryDTO[];
  }>(() => ({
    allergyIds: (initialProfile.allergyMenu || [])
      .map((a) => a.id)
      .filter((id): id is number => typeof id === "number" && id > 0),
    chronicIds: (initialProfile.chronicDiseases || [])
      .map((c) => c.id)
      .filter((id): id is number => typeof id === "number" && id > 0),
    medicationIds: (initialProfile.currentMedications || [])
      .map((m) => m.id)
      .filter((id): id is number => typeof id === "number" && id > 0),
    pastMedicalHistory: initialProfile.pastMedicalHistory || [],
  }));

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    birthDate?: string;
    bloodTypeId?: string;
  }>({});

  const showFormError = (message: string) => {
    setFormError(message);
    requestAnimationFrame(() => {
      errorBannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  useEffect(() => {
    if (isDemo) return;

    let cancelled = false;
    ReferenceService.getBloodTypesWithStatus({ allowDemoFallback: false })
      .then((res) => {
        if (cancelled) return;
        setBloodTypes(res.items);
        setBloodTypesError(res.error ?? null);
      })
      .catch((err) => {
        if (cancelled) return;
        setBloodTypes([]);
        setBloodTypesError(
          err instanceof Error ? err.message : messages["Blood types unavailable from server"]
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingBloodTypes(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isDemo, messages]);

  const handleAddChronic = () => {
    const val = chronicInput.trim();
    if (!val) return;
    if (
      (formProfile.chronicDiseases || []).some(
        (c) => (c.name || "").trim().toLowerCase() === val.toLowerCase()
      )
    ) {
      setChronicInput("");
      return;
    }
    setFormProfile((prev) => ({
      ...prev,
      chronicDiseases: [
        ...(prev.chronicDiseases || []),
        { id: nextTempId(), name: val, date: new Date().toISOString() },
      ],
    }));
    setChronicInput("");
  };

  const handleRemoveChronic = (id?: number, name?: string | null) => {
    setFormProfile((prev) => ({
      ...prev,
      chronicDiseases: (prev.chronicDiseases || []).filter((c) =>
        typeof id === "number" ? c.id !== id : c.name !== name
      ),
    }));
  };

  const handleAddAllergy = () => {
    const val = allergyInput.trim();
    if (!val) return;
    if (
      (formProfile.allergyMenu || []).some(
        (a) => (a.name || "").trim().toLowerCase() === val.toLowerCase()
      )
    ) {
      setAllergyInput("");
      return;
    }
    setFormProfile((prev) => ({
      ...prev,
      allergyMenu: [
        ...(prev.allergyMenu || []),
        { id: nextTempId(), name: val, date: new Date().toISOString() },
      ],
    }));
    setAllergyInput("");
  };

  const handleRemoveAllergy = (id?: number, name?: string | null) => {
    setFormProfile((prev) => ({
      ...prev,
      allergyMenu: (prev.allergyMenu || []).filter((a) =>
        typeof id === "number" ? a.id !== id : a.name !== name
      ),
    }));
  };

  const handleAddMedication = () => {
    const val = medicationInput.trim();
    if (!val) return;
    if (
      (formProfile.currentMedications || []).some(
        (m) => (m.name || "").trim().toLowerCase() === val.toLowerCase()
      )
    ) {
      setMedicationInput("");
      return;
    }
    setFormProfile((prev) => ({
      ...prev,
      currentMedications: [
        ...(prev.currentMedications || []),
        { id: nextTempId(), name: val, date: new Date().toISOString() },
      ],
    }));
    setMedicationInput("");
  };

  const handleRemoveMedication = (id?: number, name?: string | null) => {
    setFormProfile((prev) => ({
      ...prev,
      currentMedications: (prev.currentMedications || []).filter((m) =>
        typeof id === "number" ? m.id !== id : m.name !== name
      ),
    }));
  };

  const handleCancel = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/patient");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);
    setFieldErrors({});

    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;

    const birthRaw = formProfile.birthDate ? formProfile.birthDate.split("T")[0] : "";
    if (!birthRaw) {
      const msg = messages["Date of birth is required."];
      setFieldErrors({ birthDate: msg });
      showFormError(msg);
      document.getElementById("onboarding-birth-date")?.focus();
      return;
    }
    const birthDateObj = new Date(`${birthRaw}T00:00:00`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthRaw) || isNaN(birthDateObj.getTime()) || birthRaw >= todayIso) {
      const msg = messages["Please select a valid date of birth in the past."];
      setFieldErrors({ birthDate: msg });
      showFormError(msg);
      document.getElementById("onboarding-birth-date")?.focus();
      return;
    }
    if (activeBloodTypes.length > 0 && !(typeof formProfile.bloodTypeId === "number" && formProfile.bloodTypeId > 0)) {
      const msg = messages["Please select your blood type."];
      setFieldErrors({ bloodTypeId: msg });
      showFormError(msg);
      document.getElementById("onboarding-blood-type")?.focus();
      return;
    }

    const nowIso = now.toISOString();
    const appendIfMissing = <T extends { id?: number; name?: string | null }>(
      list: T[] | null | undefined,
      rawInput: string
    ): T[] => {
      const items = [...(list || [])];
      const trimmed = rawInput.trim();
      if (
        trimmed &&
        !items.some((item) => (item.name || "").trim().toLowerCase() === trimmed.toLowerCase())
      ) {
        items.push({ id: nextTempId(), name: trimmed, date: nowIso } as unknown as T);
      }
      return items;
    };

    const profileToSave: UIPatientProfile = {
      ...formProfile,
      chronicDiseases: appendIfMissing(formProfile.chronicDiseases, chronicInput),
      allergyMenu: appendIfMissing(formProfile.allergyMenu, allergyInput),
      currentMedications: appendIfMissing(formProfile.currentMedications, medicationInput),
    };

    if (chronicInput.trim() || allergyInput.trim() || medicationInput.trim()) {
      setFormProfile(profileToSave);
      setChronicInput("");
      setAllergyInput("");
      setMedicationInput("");
    }

    setIsSubmitting(true);
    try {
      const result = await syncPatientMedicalInfo({
        isDemo,
        patientId: userId || profileToSave.id || "",
        profile: profileToSave,
        medicalHistoryText,
        baseline,
      });

      if (result.updatedProfile) {
        const refreshed = result.updatedProfile;
        const refreshedHistory =
          result.updatedPastMedicalHistory || refreshed.pastMedicalHistory || [];
        setFormProfile({ ...refreshed, pastMedicalHistory: refreshedHistory });
        setBaseline({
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
        });
      }

      if (!result.success) {
        const uniqueErrors = Array.from(new Set(result.errors.filter(Boolean)));
        showFormError(
          uniqueErrors.length > 0
            ? uniqueErrors.join(" ")
            : messages["Failed to save health information."]
        );
        return;
      }

      if (!isDemo) {
        void PatientService.completeProfile();
      }
      await onCompleted();
    } catch (err) {
      showFormError(
        err instanceof Error && err.message
          ? err.message
          : messages["Failed to save health information."]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="w-full max-w-[896px] mx-auto flex flex-col gap-[32px] py-2"
      data-node-id="299:5297"
    >
      {/* Page Introduction matching Figma Node 299:5299 */}
      <div className="flex flex-col gap-[6px] text-start" data-node-id="299:5299">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1
            className="font-heading font-bold text-[28px] sm:text-[32px] leading-tight text-[#01091E] dark:text-[#fbfeff]"
            data-node-id="299:5302"
          >
            {messages["Patient Health Information"]}
          </h1>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EBF5FF] dark:bg-[#078bde]/15 border border-[#078BDE]/30 text-[#02307D] dark:text-[#7cc1f3] text-xs font-semibold">
            {messages["Complete Your Profile to Unlock Your Account"]}
          </span>
        </div>
        <p
          className="font-sans text-[15px] text-[#41474F] dark:text-[#bacfd7]"
          data-node-id="299:5304"
        >
          {messages["Complete your health information to finish setting up your PulseID profile."]}
        </p>
      </div>

      {formError && (
        <div
          ref={errorBannerRef}
          role="alert"
          className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-sm font-medium text-start"
        >
          {formError}
        </div>
      )}

      {/* Main Form Card matching Figma Node 299:5306 */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white dark:bg-[#3f4042] border border-[#bfc7d380] dark:border-[#292b2f] rounded-[16px] shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] p-6 sm:p-[41px] flex flex-col gap-[24px] relative overflow-hidden"
        data-node-id="299:5306"
      >
        <div
          className="absolute inset-x-0 top-0 h-[4px] bg-gradient-to-r from-[#02307D] via-[#078BDE] to-[#34D8E1]"
          data-node-id="299:5307"
        />

        {/* ROW 1: Date of Birth & Blood Type (Figma 299:5309) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[24px] w-full" data-node-id="299:5309">
          <div className="flex flex-col gap-[6px] text-start" data-node-id="299:5310">
            <label
              htmlFor="onboarding-birth-date"
              className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
            >
              {messages["Date of Birth"]}
            </label>
            <DatePicker
              id="onboarding-birth-date"
              value={formProfile.birthDate ? formProfile.birthDate.split("T")[0] : ""}
              max={new Date().toISOString().slice(0, 10)}
              ariaInvalid={Boolean(fieldErrors.birthDate)}
              onChange={(val) => {
                setFormProfile((prev) => ({ ...prev, birthDate: val }));
                if (fieldErrors.birthDate) {
                  setFieldErrors((prev) => ({ ...prev, birthDate: undefined }));
                }
              }}
              className={`w-full h-[44px] px-[15px] rounded-[8px] border ${
                fieldErrors.birthDate
                  ? "border-rose-500 focus:ring-rose-500/30 focus:border-rose-500"
                  : "border-[#8ebfde66] dark:border-[#292b2f] focus:ring-[#078BDE]/30 focus:border-[#078BDE]"
              } bg-white dark:bg-[#2b2b2b] text-[15px] text-[#01091E] dark:text-[#fbfeff] focus:outline-none focus:ring-2`}
            />
            {fieldErrors.birthDate && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {fieldErrors.birthDate}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-[6px] text-start" data-node-id="299:5320">
            <label
              htmlFor="onboarding-blood-type"
              className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
            >
              {messages["Blood Type"]}
            </label>
            <div className="relative flex items-center">
              <div className="pointer-events-none absolute start-[14px] flex items-center justify-center">
                <Image
                  src="/assets/blood-drop.svg"
                  alt=""
                  width={16}
                  height={20}
                  unoptimized
                  className="h-[18px] w-auto object-contain"
                />
              </div>
              <select
                id="onboarding-blood-type"
                value={formProfile.bloodTypeId || ""}
                disabled={!isDemo && (isLoadingBloodTypes || activeBloodTypes.length === 0)}
                aria-invalid={Boolean(fieldErrors.bloodTypeId)}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : undefined;
                  setFormProfile((prev) => ({ ...prev, bloodTypeId: val }));
                  if (fieldErrors.bloodTypeId) {
                    setFieldErrors((prev) => ({ ...prev, bloodTypeId: undefined }));
                  }
                }}
                className={`w-full h-[44px] ps-[40px] pe-[38px] rounded-[8px] border ${
                  fieldErrors.bloodTypeId
                    ? "border-rose-500 focus:ring-rose-500/30 focus:border-rose-500"
                    : "border-[#8ebfde66] dark:border-[#292b2f] focus:ring-[#078BDE]/30 focus:border-[#078BDE]"
                } bg-white dark:bg-[#2b2b2b] text-[15px] text-[#01091E] dark:text-[#fbfeff] appearance-none focus:outline-none focus:ring-2 disabled:opacity-60 cursor-pointer`}
              >
                {!isDemo && isLoadingBloodTypes ? (
                  <option value="">{messages["Loading blood types..."]}</option>
                ) : activeBloodTypes.length === 0 ? (
                  <option value="">{messages["Blood types unavailable from server"]}</option>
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
              <ChevronDown className="w-4 h-4 text-[#41474F] dark:text-[#8b8b8b] absolute end-[14px] pointer-events-none" />
            </div>
            {fieldErrors.bloodTypeId && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {fieldErrors.bloodTypeId}
              </p>
            )}
            {bloodTypesError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{bloodTypesError}</p>
            )}
          </div>
        </div>

        {/* ROW 2: Chronic Conditions (Figma 299:5333) */}
        <div
          className="border-t border-[#c0cae34d] dark:border-[#292b2f] pt-[12px] flex flex-col gap-[8px] text-start"
          data-node-id="299:5333"
        >
          <label
            htmlFor="onboarding-chronic-input"
            className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
          >
            {messages["Chronic Conditions"]}
          </label>
          <div className="flex gap-[12px]">
            <input
              id="onboarding-chronic-input"
              type="text"
              placeholder={messages["Enter a condition"]}
              value={chronicInput}
              onChange={(e) => setChronicInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddChronic();
                }
              }}
              className="flex-1 min-w-0 h-[44px] px-[15px] rounded-[8px] border border-[#8ebfde66] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[15px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#41474F]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#078BDE]/30"
            />
            <button
              type="button"
              onClick={handleAddChronic}
              className="h-[44px] px-[21px] rounded-[8px] bg-[#eaedf6] dark:bg-[#078bde]/20 border border-[#2d5ba833] dark:border-[#078bde]/40 text-[13px] font-bold text-[#02307d] dark:text-[#7cc1f3] hover:bg-[#dce3f3] dark:hover:bg-[#078bde]/30 transition-colors cursor-pointer shrink-0"
            >
              {messages["+Add"]}
            </button>
          </div>
          {(formProfile.chronicDiseases || []).length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1.5">
              {(formProfile.chronicDiseases || []).map((c) => (
                <span
                  key={c.id ?? c.name}
                  className="inline-flex items-center gap-3 px-[15px] py-[8px] rounded-[8px] bg-[#f0f5fa] dark:bg-[#2b2b2b] border border-[#8ebfde4d] dark:border-[#292b2f] text-[15px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  <span>{c.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveChronic(c.id, c.name)}
                    className="text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    aria-label={interpolate(messages["Remove {item}"], {
                      item: c.name || "",
                    })}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ROW 3: Allergies (Figma 299:5349) */}
        <div
          className="border-t border-[#c0cae34d] dark:border-[#292b2f] pt-[12px] flex flex-col gap-[8px] text-start"
          data-node-id="299:5349"
        >
          <label
            htmlFor="onboarding-allergy-input"
            className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
          >
            {messages.Allergies}
          </label>
          <div className="flex gap-[12px]">
            <input
              id="onboarding-allergy-input"
              type="text"
              placeholder={messages["Enter an allergy"]}
              value={allergyInput}
              onChange={(e) => setAllergyInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddAllergy();
                }
              }}
              className="flex-1 min-w-0 h-[44px] px-[15px] rounded-[8px] border border-[#8ebfde66] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[15px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#41474F]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#078BDE]/30"
            />
            <button
              type="button"
              onClick={handleAddAllergy}
              className="h-[44px] px-[21px] rounded-[8px] bg-[#eaedf6] dark:bg-[#078bde]/20 border border-[#2d5ba833] dark:border-[#078bde]/40 text-[13px] font-bold text-[#02307d] dark:text-[#7cc1f3] hover:bg-[#dce3f3] dark:hover:bg-[#078bde]/30 transition-colors cursor-pointer shrink-0"
            >
              {messages["+Add"]}
            </button>
          </div>
          {(formProfile.allergyMenu || []).length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1.5">
              {(formProfile.allergyMenu || []).map((a) => (
                <span
                  key={a.id ?? a.name}
                  className="inline-flex items-center gap-3 px-[15px] py-[8px] rounded-[8px] bg-[#f0f5fa] dark:bg-[#2b2b2b] border border-[#8ebfde4d] dark:border-[#292b2f] text-[15px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  <span>{a.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAllergy(a.id, a.name)}
                    className="text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    aria-label={interpolate(messages["Remove {item}"], {
                      item: a.name || "",
                    })}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ROW 4: Current Medications */}
        <div className="border-t border-[#c0cae34d] dark:border-[#292b2f] pt-[12px] flex flex-col gap-[8px] text-start">
          <label
            htmlFor="onboarding-med-input"
            className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
          >
            {messages["Current Medications"]}
          </label>
          <div className="flex gap-[12px]">
            <input
              id="onboarding-med-input"
              type="text"
              placeholder={messages["Enter a medication"]}
              value={medicationInput}
              onChange={(e) => setMedicationInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddMedication();
                }
              }}
              className="flex-1 min-w-0 h-[44px] px-[15px] rounded-[8px] border border-[#8ebfde66] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[15px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#41474F]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#078BDE]/30"
            />
            <button
              type="button"
              onClick={handleAddMedication}
              className="h-[44px] px-[21px] rounded-[8px] bg-[#eaedf6] dark:bg-[#078bde]/20 border border-[#2d5ba833] dark:border-[#078bde]/40 text-[13px] font-bold text-[#02307d] dark:text-[#7cc1f3] hover:bg-[#dce3f3] dark:hover:bg-[#078bde]/30 transition-colors cursor-pointer shrink-0"
            >
              {messages["+Add"]}
            </button>
          </div>
          {(formProfile.currentMedications || []).length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1.5">
              {(formProfile.currentMedications || []).map((m) => (
                <span
                  key={m.id ?? m.name}
                  className="inline-flex items-center gap-3 px-[15px] py-[8px] rounded-[8px] bg-[#f0f5fa] dark:bg-[#2b2b2b] border border-[#8ebfde4d] dark:border-[#292b2f] text-[15px] text-[#01091e] dark:text-[#fbfeff]"
                >
                  <span>{m.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveMedication(m.id, m.name)}
                    className="text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    aria-label={interpolate(messages["Remove {item}"], {
                      item: m.name || "",
                    })}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ROW 5: Previous Medical History (Figma 299:5381) */}
        <div
          className="border-t border-[#c0cae34d] dark:border-[#292b2f] pt-[12px] flex flex-col gap-[8px] text-start"
          data-node-id="299:5381"
        >
          <label
            htmlFor="onboarding-medical-history"
            className="text-[13px] font-bold text-[#01091E] dark:text-[#fbfeff]"
          >
            {messages["Previous Medical History"]}
          </label>
          <textarea
            id="onboarding-medical-history"
            rows={4}
            placeholder={messages["Enter previous medical conditions or relevant history."]}
            value={medicalHistoryText}
            onChange={(e) => setMedicalHistoryText(e.target.value)}
            className="w-full p-[15px] rounded-[8px] border border-[#8ebfde66] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[15px] text-[#01091E] dark:text-[#fbfeff] placeholder:text-[#41474F]/70 dark:placeholder:text-[#8b8b8b] focus:outline-none focus:ring-2 focus:ring-[#078BDE]/30 resize-y"
          />
        </div>

        {formError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-sm font-medium text-start"
          >
            {formError}
          </div>
        )}

        {/* Actions Footer matching Figma 299:5387 */}
        <div
          className="border-t border-[#bfc7d34d] dark:border-[#292b2f] pt-[25px] flex items-center justify-end gap-[14px]"
          data-node-id="299:5387"
        >
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            data-node-id="299:5388"
            className="h-[44px] px-[29px] rounded-[8px] border border-[#078bde] text-[#078bde] dark:text-[#7cc1f3] font-bold text-[13px] hover:bg-sky-50 dark:hover:bg-[#078bde]/15 transition-colors cursor-pointer disabled:opacity-60"
          >
            {messages.Cancel}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            data-node-id="299:5390"
            className="inline-flex items-center justify-center gap-[8px] h-[44px] px-[32px] rounded-[8px] bg-[#078bde] hover:bg-[#0677be] text-white font-bold text-[13px] shadow-[0px_1px_1px_0px_rgba(0,0,0,0.05)] transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{isSubmitting ? messages["Saving..."] : messages["Save Information"]}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

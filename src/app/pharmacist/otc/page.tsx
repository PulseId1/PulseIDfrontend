"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PharmacistNavbar } from "@/features/pharmacist/pharmacist-navbar";
import { AiMedicalAssistantDrawer } from "@/features/pharmacist/ai-medical-assistant-drawer";
import { Footer } from "@/components/common";
import { X, ChevronDown, CheckCircle2 } from "lucide-react";
import { OTCService, PharmacyService, PatientService, PharmacistService } from "@/lib/api";
import type { UserAddUpdateDTO } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";

export default function PharmacistOtcDispensingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dict, dir, language } = useLanguage();
  const t = dict.pharmacist.otc;
  const common = dict.common;
  const { isDemo, userId, userName } = useAuth();
  const preselectedPatientId = searchParams.get("patientId")?.trim() || "";
  const preselectedPatientName = searchParams.get("patientName")?.trim() || "";
  const [selectedLivePatient, setSelectedLivePatient] = useState<{ id: string; name: string } | null>(
    preselectedPatientId
      ? { id: preselectedPatientId, name: preselectedPatientName || preselectedPatientId }
      : null
  );
  const [pharmacyName, setPharmacyName] = useState("PulseID Community Pharmacy");
  const [pharmacyDoctorName, setPharmacyDoctorName] = useState(
    () => userName?.trim() || "PulseID Pharmacist"
  );
  const [selectedDemoPatientId, setSelectedDemoPatientId] = useState("PT-10482");
  const demoPatients = [
    {
      id: "PT-10482",
      name: "Ahmed Hassan",
      avatar: "/assets/pharmacist/e36177f193c85b45ffc5c98695a3a33c15facbf4.png",
      details: `PT-10482 • ${dict.pharmacist.profile.male}, 48 ${dict.pharmacist.patient.years} • ${dict.pharmacist.patient.nationalIdLabel} ••••••••••4821`,
      modalSubtitle: `PT-10482 • ${dict.pharmacist.profile.male}, 48 ${dict.pharmacist.patient.years}`,
    },
    {
      id: "PT-10635",
      name: "Salma Adel",
      avatar: "/assets/pharmacist/aa824485f5de52e1131d4a4b59799f31d35747b1.png",
      details: `PT-10635 • ${dict.pharmacist.profile.female}, 42 ${dict.pharmacist.patient.years} • ${dict.pharmacist.patient.nationalIdLabel} ••••••••••6352`,
      modalSubtitle: `PT-10635 • ${dict.pharmacist.profile.female}, 42 ${dict.pharmacist.patient.years}`,
    },
  ];
  const activeDemoPatient =
    demoPatients.find((p) => p.id === selectedDemoPatientId) ?? demoPatients[0];
  const [livePatientIdInput, setLivePatientIdInput] = useState("");
  const [livePatientNameInput, setLivePatientNameInput] = useState("");
  const [liveSearchResults, setLiveSearchResults] = useState<UserAddUpdateDTO[]>([]);
  const [isSearchingPatients, setIsSearchingPatients] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  interface SelectedOtcMedication {
    id: string;
    name: string;
    dosage: string;
    quantity: string;
    instructions: string;
    isEditingInstructions?: boolean;
  }
  const QUICK_SELECT_OTC: readonly { name: string; dosage: string; quantity: string; instructions: string }[] = [
    {
      name: "Paracetamol 500 mg",
      dosage: "500 mg",
      quantity: "12",
      instructions: "Up to 3 times daily as needed for 3 days. Do not combine with other paracetamol products.",
    },
    {
      name: "Ibuprofen 400 mg",
      dosage: "400 mg",
      quantity: "12",
      instructions: "Take after meals every 8 hours as needed. Check NSAID allergy status before dispensing.",
    },
    {
      name: "Cetirizine 10 mg",
      dosage: "10 mg",
      quantity: "10",
      instructions: "Once daily in the evening as needed for allergy relief.",
    },
    {
      name: "Oral Rehydration Salts",
      dosage: "1 sachet",
      quantity: "10",
      instructions: "Dissolve 1 sachet in clean water after each loose stool.",
    },
    {
      name: "Omeprazole 20 mg",
      dosage: "20 mg",
      quantity: "14",
      instructions: "Once daily 30 minutes before breakfast. Check Clopidogrel interaction.",
    },
  ];
  const [selectedMedications, setSelectedMedications] = useState<SelectedOtcMedication[]>(() =>
    isDemo
      ? [
          {
            id: "demo-paracetamol-500",
            name: "Paracetamol 500 mg",
            dosage: "500 mg",
            quantity: "12",
            instructions:
              "Up to 3 times daily as needed for 3 days. Do not combine with other paracetamol products.",
          },
        ]
      : []
  );
  const [isAlertReviewed, setIsAlertReviewed] = useState(false);
  const [isSubmittingOtc, setIsSubmittingOtc] = useState(false);
  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const addMedicationItem = (item: {
    name: string;
    dosage?: string;
    quantity?: string;
    instructions?: string;
  }) => {
    const cleanName = item.name.trim();
    if (!cleanName) {
      triggerNotice(t.emptyMedication);
      return;
    }
    const exists = selectedMedications.some(
      (m) => m.name.trim().toLowerCase() === cleanName.toLowerCase()
    );
    if (exists) {
      triggerNotice(
        language === "ar"
          ? `الدواء "${cleanName}" مضاف بالفعل.`
          : `"${cleanName}" is already in the selected list.`
      );
      return;
    }
    setSelectedMedications((prev) => [
      ...prev,
      {
        id: `otc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        dosage: item.dosage || "500 mg",
        quantity: item.quantity || "12",
        instructions:
          item.instructions ||
          (language === "ar"
            ? "حسب إرشادات الصيدلي والعبوة."
            : "Take as directed by pharmacist counseling and package label."),
      },
    ]);
    setSearchQuery("");
    triggerNotice(t.orderAdded.replace("{medication}", cleanName));
  };

  const updateMedicationItem = (
    id: string,
    patch: Partial<SelectedOtcMedication>
  ) => {
    setSelectedMedications((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
  };

  const removeMedicationItem = (id: string) => {
    setSelectedMedications((prev) => prev.filter((m) => m.id !== id));
  };

  useEffect(() => {
    if (isDemo || !userId) return;
    let active = true;
    PharmacistService.getPharmacistById(userId)
      .then((phm) => {
        if (!active || !phm) return;
        const resolvedPharmacy = (phm.pharmacyName || phm.clinic_Hospital || "").trim();
        const resolvedDocName = (phm.nameEn || phm.nameAr || userName || "").trim();
        if (resolvedPharmacy) setPharmacyName(resolvedPharmacy);
        if (resolvedDocName) setPharmacyDoctorName(resolvedDocName);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isDemo, userId, userName]);

  const triggerNotice = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleReviewSafety = () => {
    if (selectedMedications.length === 0) {
      triggerNotice(t.emptyMedication);
      return;
    }
    if (!isAlertReviewed) {
      triggerNotice(t.alertRequired);
      return;
    }
    setReviewModalOpen(true);
  };

  return (
    <div
      dir={dir}
      className="min-h-screen bg-white dark:bg-[#01091e] text-[#41474f] dark:text-[#bacfd7] flex flex-col font-sans selection:bg-[#078bde]/30 selection:text-[#078bde]"
      data-node-id="609:10742"
      data-name="04 • OTC Dispensing"
    >
      <PharmacistNavbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />
      {toastMsg && (
        <div role="status" aria-live="polite" className="fixed bottom-6 end-6 z-50 bg-[#02307d] text-white px-4 py-3 rounded-xl shadow-2xl border border-sky-400/30 text-xs sm:text-sm font-medium">
          {toastMsg}
        </div>
      )}

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-6">
        <div
          className="flex flex-col gap-[20px] items-start w-full max-w-[1216px] mx-auto"
          data-node-id="609:10785"
          data-name="Workflow body"
        >
          {/* Breadcrumb Navigation */}
          <div
            className="font-semibold text-sm leading-[20px] text-[#01091e] dark:text-[#fbfeff] w-full"
            data-node-id="609:10786"
          >
            <Link
              href="/pharmacist"
              className="hover:text-[#078bde] transition-colors"
            >
              {common.nav.home}
            </Link>{" "}
            &nbsp;/&nbsp;{" "}
            <span className="text-[#01091e] dark:text-[#fbfeff]">{t.breadcrumb}</span>
          </div>

          {/* Heading */}
          <h1
            className="font-semibold text-[28px] leading-[36px] text-[#02307d] dark:text-[#7cc1f3] w-full"
            data-node-id="609:10787"
          >
            {t.title}
          </h1>

          {/* Subtitle */}
          <p
            className="font-normal text-sm leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full -mt-2"
            data-node-id="609:10788"
          >
            {t.description}
          </p>

          {/* Selected patient (Figma 609:10789) */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col items-start p-[24px] rounded-[16px] w-full"
            data-node-id="609:10789"
            data-name="Selected patient"
          >
            <div
              className="flex flex-col sm:flex-row gap-[16px] items-start sm:items-center w-full justify-between"
              data-node-id="609:10790"
              data-name="Patient identity"
            >
              <div className="flex gap-[16px] items-center">
                <div
                  className="relative rounded-[12px] size-[56px] shrink-0 overflow-hidden bg-slate-100 dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] flex items-center justify-center"
                  data-node-id="463:1133"
                  data-name="Pulse / Patient avatar"
                >
                  {isDemo ? (
                    <img
                      alt={activeDemoPatient.name}
                      className="absolute inset-0 object-cover rounded-[12px] size-full"
                      src={activeDemoPatient.avatar}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "/assets/pharmacist/aa824485f5de52e1131d4a4b59799f31d35747b1.png";
                      }}
                    />
                  ) : (
                    <span className="font-bold text-sm text-[#02307d] dark:text-[#7cc1f3]">
                      {selectedLivePatient?.name
                        ? selectedLivePatient.name
                            .split(" ")
                            .map((w) => w[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()
                        : "OTC"}
                    </span>
                  )}
                </div>

                <div
                  className="flex flex-col gap-[4px] items-start"
                  data-node-id="609:10792"
                  data-name="Patient details"
                >
                  <p
                    className="font-semibold text-[18px] leading-[26px] text-[#02307d] dark:text-[#7cc1f3] w-full"
                    data-node-id="609:10793"
                  >
                    {isDemo
                      ? activeDemoPatient.name
                      : selectedLivePatient?.name || t.walkInConsultation}
                  </p>
                  <p
                    className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full"
                    data-node-id="609:10794"
                  >
                    {isDemo
                      ? activeDemoPatient.details
                      : selectedLivePatient?.id
                      ? t.patientLabel.replace("{id}", selectedLivePatient.id)
                      : t.optionalPatientLink}
                  </p>
                  <p
                    className={`font-normal text-xs leading-[20px] w-full ${
                      isDemo ? "text-[#ef4444] dark:text-rose-400" : "text-slate-500 dark:text-[#8b8b8b]"
                    }`}
                    data-node-id="609:10795"
                  >
                    {isDemo
                      ? t.authorizedPatientAllergy
                      : t.liveSubmissionNotice}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPatientModalOpen(true)}
                className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#7cc1f3] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[256px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                data-name="Pulse / Button / Secondary"
              >
                {t.changePatient}
              </button>
            </div>
          </div>

          {/* Medication lookup (Figma 609:10797) */}
          <div
            className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[16px] items-start p-[24px] rounded-[16px] w-full"
            data-node-id="609:10797"
            data-name="Medication lookup"
          >
            <p
              className="font-semibold text-sm leading-[20px] text-[#02307d] dark:text-[#7cc1f3] w-full"
              data-node-id="609:10798"
            >
              {t.searchMedication}
            </p>

            <div
              className="flex flex-col sm:flex-row gap-[16px] items-center w-full"
              data-node-id="609:10799"
              data-name="Medication search controls"
            >
              {/* Pulse Search field */}
              <div
                className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] flex gap-[12px] h-[44px] items-center px-[16px] rounded-[8px] w-full sm:w-[894px] shrink-0"
                data-node-id="463:1229"
                data-name="Pulse / Search field"
              >
                <div
                  className="relative shrink-0 size-[24px]"
                  data-name="ant-design:search-outlined"
                >
                  <img
                    alt={dict.pharmacist.quickActions.searchIcon}
                    className="absolute block inset-0 size-full"
                    src="/assets/pharmacist/38aeaad45a8148c71049cb40bfd845ffe5e101d0.svg"
                  />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addMedicationItem({ name: searchQuery });
                    }
                  }}
                  placeholder={t.searchPlaceholder}
                  className="font-semibold text-sm leading-[20px] text-[#01091e] dark:text-[#fbfeff] placeholder:text-[#727272] dark:placeholder:text-[#8b8b8b] w-full bg-transparent focus:outline-none"
                />
              </div>

              {/* Add Medication Button */}
              <button
                type="button"
                disabled={!searchQuery.trim()}
                onClick={() => addMedicationItem({ name: searchQuery })}
                className="bg-[#02307d] hover:bg-[#01225c] disabled:bg-white disabled:dark:bg-[#3f4042] disabled:text-slate-400 border border-[#dde7ff] dark:border-[#292b2f] text-white font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[256px] rounded-[8px] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0"
                data-name="Pulse / Button / Secondary"
              >
                {t.addMedication}
              </button>
            </div>

            {/* Quick-select common OTC medications */}
            <div className="flex flex-wrap items-center gap-2 w-full">
              <span className="text-xs font-semibold text-[#727272] dark:text-[#8b8b8b]">
                {language === "ar" ? "اختيار سريع:" : "Quick select:"}
              </span>
              {QUICK_SELECT_OTC.map((preset) => {
                const alreadyAdded = selectedMedications.some(
                  (m) => m.name.toLowerCase() === preset.name.toLowerCase()
                );
                return (
                  <button
                    key={preset.name}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => addMedicationItem(preset)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
                      alreadyAdded
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 cursor-default"
                        : "border-[#dde7ff] dark:border-[#292b2f] bg-[#f8fafc] dark:bg-[#2b2b2b] text-[#02307d] dark:text-[#7cc1f3] hover:border-[#078bde] hover:bg-sky-50 dark:hover:bg-[#078bde]/15 cursor-pointer"
                    }`}
                  >
                    {alreadyAdded ? `✓ ${preset.name}` : `+ ${preset.name}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected OTC medications (Figma 609:10802) */}
          {selectedMedications.length > 0 ? (
            <div
              className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[16px] items-start p-[24px] rounded-[16px] w-full"
              data-node-id="609:10802"
              data-name="Selected OTC medications"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <p
                  className="font-semibold text-[18px] leading-[26px] text-[#02307d] dark:text-[#7cc1f3]"
                  data-node-id="609:10803"
                >
                  {t.selectedMedications}
                </p>
                <span className="px-2.5 py-0.5 rounded-full bg-[#e5efff] dark:bg-[#078bde]/20 text-[#02307d] dark:text-[#7cc1f3] text-xs font-bold">
                  {selectedMedications.length}
                </span>
              </div>

              <div className="flex flex-col gap-4 w-full divide-y divide-[#eef2ff] dark:divide-[#292b2f]">
                {selectedMedications.map((med) => (
                  <div key={med.id} className="flex flex-col gap-3 pt-3 first:pt-0 w-full">
                    <p
                      className="font-semibold text-base leading-[26px] text-[#02307d] dark:text-[#7cc1f3] w-full"
                      data-node-id="609:10804"
                    >
                      {med.name}
                    </p>

                    <div
                      className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full space-y-0.5"
                      data-node-id="609:10805"
                    >
                      <p className="mb-0">
                        {med.dosage} · {med.quantity} {t.tablets}
                      </p>
                      <p className="mb-0">
                        {t.instructions} {med.instructions}
                      </p>
                    </div>

                    {/* Controls row */}
                    <div
                      className="flex flex-col sm:flex-row gap-[16px] items-center w-full"
                      data-node-id="609:10806"
                    >
                      {/* Dosage dropdown */}
                      <div className="relative w-full sm:w-[256px]">
                        <select
                          aria-label={`${t.dosage} - ${med.name}`}
                          value={med.dosage}
                          onChange={(e) =>
                            updateMedicationItem(med.id, { dosage: e.target.value })
                          }
                          className="w-full bg-white dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#7cc1f3] font-semibold text-sm h-[40px] px-4 rounded-[8px] appearance-none cursor-pointer focus:outline-none focus:border-[#078bde] text-center"
                        >
                          <option value="250 mg">{t.dosage250}</option>
                          <option value="400 mg">400 mg</option>
                          <option value="500 mg">{t.dosage500}</option>
                          <option value="1000 mg">{t.dosage1000}</option>
                          <option value="10 mg">10 mg</option>
                          <option value="20 mg">20 mg</option>
                          <option value="1 sachet">1 sachet</option>
                        </select>
                        <ChevronDown className="size-4 text-[#02307d] dark:text-[#7cc1f3] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>

                      {/* Quantity dropdown */}
                      <div className="relative w-full sm:w-[256px]">
                        <select
                          aria-label={`${t.quantity} - ${med.name}`}
                          value={med.quantity}
                          onChange={(e) =>
                            updateMedicationItem(med.id, { quantity: e.target.value })
                          }
                          className="w-full bg-white dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#7cc1f3] font-semibold text-sm h-[40px] px-4 rounded-[8px] appearance-none cursor-pointer focus:outline-none focus:border-[#078bde] text-center"
                        >
                          <option value="10">10</option>
                          <option value="12">{t.quantity12}</option>
                          <option value="14">14</option>
                          <option value="20">{t.quantity20}</option>
                          <option value="24">{t.quantity24}</option>
                          <option value="30">{t.quantity30}</option>
                        </select>
                        <ChevronDown className="size-4 text-[#02307d] dark:text-[#7cc1f3] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>

                      {/* Remove button */}
                      <button
                        type="button"
                        onClick={() => removeMedicationItem(med.id)}
                        className="bg-white dark:bg-[#3f4042] border border-[#ef4444] text-[#ef4444] dark:text-rose-400 hover:bg-red-50 dark:hover:bg-rose-950/40 font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[256px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
                        data-name="Pulse / Button / Danger"
                      >
                        {common.actions.remove}
                      </button>
                    </div>

                    {/* Edit instructions */}
                    {med.isEditingInstructions ? (
                      <div className="w-full space-y-2 pt-1">
                        <textarea
                          value={med.instructions}
                          onChange={(e) =>
                            updateMedicationItem(med.id, { instructions: e.target.value })
                          }
                          className="w-full p-2.5 rounded-lg border bg-white dark:bg-[#2b2b2b] border-[#dde7ff] dark:border-[#292b2f] text-xs text-[#41474f] dark:text-[#bacfd7] focus:outline-none focus:border-[#078bde]"
                          rows={2}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateMedicationItem(med.id, { isEditingInstructions: false })
                          }
                          className="text-xs font-semibold text-[#078bde] hover:underline cursor-pointer"
                        >
                          {t.doneEditing}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          updateMedicationItem(med.id, { isEditingInstructions: true })
                        }
                        className="font-semibold text-sm leading-[20px] text-[#01091e] dark:text-[#fbfeff] hover:underline cursor-pointer text-start w-fit"
                        data-node-id="609:10810"
                      >
                        {t.editInstructions}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-[#2b2b2b] border border-dashed border-slate-300 dark:border-[#292b2f] rounded-[16px] p-6 text-center w-full space-y-2">
              <p className="text-sm font-semibold text-[#02307d] dark:text-[#7cc1f3]">
                {t.emptyMedication}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8b8b8b]">
                {language === "ar"
                  ? "اختر دواءً من القائمة السريعة أعلاه أو اكتب اسم الدواء واضغط إضافة."
                  : "Pick a common medication from Quick select above, or type a medication name and click Add medication."}
              </p>
            </div>
          )}

          {/* Drug interactions and allergies (Figma 652:2605) */}
          <div
            className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] drop-shadow-[0px_2px_4px_rgba(7,55,128,0.04)] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] w-full max-w-[808px]"
            data-node-id="652:2605"
            data-name="Drug interactions and allergies"
          >
            <p
              className="font-semibold text-[18px] leading-[26px] text-[#078bde] w-full"
              data-node-id="652:2606"
            >
              {t.drugInteractions}
            </p>

            {isDemo ? (
              <>
                <div
                  className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full space-y-0"
                  data-node-id="652:2607"
                >
                  <p className="leading-[20px] m-0">
                    {t.verifiedAllergy}
                  </p>
                  <p className="leading-[20px] m-0">
                    {t.currentMedicines}
                  </p>
                </div>

                <div
                  className="flex flex-col gap-[4px] items-start w-full leading-[20px] text-sm"
                  data-node-id="652:2611"
                  data-name="Potential interaction detected"
                >
                  <p
                    className="font-semibold text-[#ab4a05] dark:text-amber-300 w-full"
                    data-node-id="652:2612"
                  >
                    {t.moderateInteraction}
                  </p>
                  <p
                    className="font-normal text-[#41474f] dark:text-[#bacfd7] w-full"
                    data-node-id="652:2613"
                  >
                    {t.interactionGuidance}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setAiAssistantOpen(true)}
                  className="font-semibold text-sm leading-[20px] text-[#078bde] hover:underline cursor-pointer text-start"
                  data-node-id="652:2618"
                >
                  {t.viewAlertSources}
                </button>
              </>
            ) : (
              <p className="font-normal text-sm leading-[20px] text-[#41474f] dark:text-[#bacfd7] w-full">
                {t.noLiveAlerts}
              </p>
            )}

            {/* Acknowledge button */}
            <button
              type="button"
              onClick={() => setIsAlertReviewed(!isAlertReviewed)}
              className={`border border-[#dde7ff] dark:border-[#292b2f] rounded-[8px] h-[40px] px-4 flex items-center justify-center cursor-pointer transition-all w-full max-w-[752px] ${
                isAlertReviewed
                  ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300"
                  : "bg-white dark:bg-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#41474f] dark:text-[#bacfd7]"
              }`}
              data-node-id="652:2622"
              data-name="@acknowledge"
            >
              <span className="font-semibold text-sm leading-[20px] flex items-center gap-2">
                <span className="text-base font-mono">
                  {isAlertReviewed ? "☑" : "□"}
                </span>
                <span>{t.acknowledgeAlerts}</span>
              </span>
            </button>
          </div>

          {/* Entry actions (Figma 609:10811) */}
          <div
            className="flex flex-col sm:flex-row gap-[16px] items-center w-full pt-1"
            data-node-id="609:10811"
            data-name="Entry actions"
          >
            <button
              type="button"
              disabled={selectedMedications.length === 0 || !isAlertReviewed}
              onClick={handleReviewSafety}
              className="bg-[#078bde] hover:bg-[#0070c5] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[256px] rounded-[8px] flex items-center justify-center cursor-pointer shadow-xs transition-colors"
              data-name="Pulse / Button / Primary"
            >
              {t.reviewSafety}
            </button>

            <button
              type="button"
              onClick={() => router.push("/pharmacist")}
              className="bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] text-[#02307d] dark:text-[#7cc1f3] font-semibold text-sm leading-[20px] h-[40px] w-full sm:w-[256px] rounded-[8px] flex items-center justify-center cursor-pointer transition-colors"
              data-name="Pulse / Button / Secondary"
            >
              {common.actions.cancel}
            </button>
          </div>

          {/* Footer disclaimer (Figma 609:10814) */}
          <p
            className="font-normal text-xs leading-[20px] text-[#727272] dark:text-[#8b8b8b] w-full pt-1"
            data-node-id="609:10814"
          >
            {isDemo
              ? t.demoFooter
              : t.liveFooter}
          </p>
        </div>
      </main>

      {/* Safety Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div dir={dir} role="dialog" aria-modal="true" aria-labelledby="otc-safety-title" className="bg-white dark:bg-[#3f4042] rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-6 bg-[#02307d] text-white flex items-center justify-between">
              <div>
                <h3 id="otc-safety-title" className="text-lg font-bold">{t.safetyClearance}</h3>
                <p className="text-xs text-sky-200">
                  {isDemo
                    ? t.patientSummary.replace("{name}", activeDemoPatient.name).replace("{id}", activeDemoPatient.id)
                    : t.walkInSafetyReview}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
                aria-label={common.actions.close}
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-start">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 p-3 rounded-lg text-xs font-semibold">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>
                  {isDemo
                    ? t.safetyStatement
                    : `Pharmacist manually acknowledged clinical review for ${selectedMedications
                        .map((m) => m.name)
                        .join(", ")}.`}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-[#bacfd7] leading-relaxed">
                {t.safetyRecordNotice}
              </p>
              {!isDemo && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label
                      htmlFor="otc-pharmacy-name"
                      className="block text-xs font-semibold text-[#02307d] dark:text-[#7cc1f3] mb-1"
                    >
                      {language === "ar" ? "اسم الصيدلية" : "Pharmacy Name"}
                    </label>
                    <input
                      id="otc-pharmacy-name"
                      type="text"
                      value={pharmacyName}
                      onChange={(e) => setPharmacyName(e.target.value)}
                      placeholder={language === "ar" ? "اسم الصيدلية" : "Pharmacy name"}
                      className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#dde7ff] dark:border-[#292b2f] text-xs"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="otc-pharmacist-name"
                      className="block text-xs font-semibold text-[#02307d] dark:text-[#7cc1f3] mb-1"
                    >
                      {language === "ar" ? "اسم الصيدلي الصارف *" : "Dispensing Pharmacist *"}
                    </label>
                    <input
                      id="otc-pharmacist-name"
                      type="text"
                      required
                      value={pharmacyDoctorName}
                      onChange={(e) => setPharmacyDoctorName(e.target.value)}
                      placeholder={language === "ar" ? "اسم الصيدلي" : "Pharmacist full name"}
                      className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#dde7ff] dark:border-[#292b2f] text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-[#2b2b2b] border-t border-slate-100 dark:border-[#292b2f] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 dark:text-[#bacfd7] hover:bg-slate-200 dark:hover:bg-[#3f4042] cursor-pointer"
              >
                {common.actions.close}
              </button>
              <button
                type="button"
                disabled={isSubmittingOtc}
                onClick={async () => {
                  if (isDemo) {
                    setReviewModalOpen(false);
                    triggerNotice(t.recordedDemo);
                    setTimeout(() => router.push("/pharmacist"), 500);
                    return;
                  }
                  if (selectedMedications.length === 0) {
                    triggerNotice(t.emptyMedication);
                    return;
                  }
                  const trimmedPharmacistName = pharmacyDoctorName.trim();
                  if (!trimmedPharmacistName) {
                    triggerNotice(
                      language === "ar"
                        ? "يرجى إدخال اسم الصيدلي الصارف قبل إتمام الصرف."
                        : "Please enter the dispensing pharmacist name before confirming."
                    );
                    return;
                  }
                  setIsSubmittingOtc(true);
                  try {
                    const failed: string[] = [];
                    let lastErr = "";
                    for (const med of selectedMedications) {
                      const desc =
                        med.instructions.trim() || `${med.dosage} • ${med.quantity} units`;
                      const res = await OTCService.create({
                        patientId: selectedLivePatient?.id || undefined,
                        doctorId: userId || undefined,
                        name: med.name.trim(),
                        description: desc,
                        pharmacyDescription: desc,
                        note: med.instructions.trim() || undefined,
                        results: `${med.quantity} units • ${med.dosage}`,
                        pharmacyName: pharmacyName.trim() || "PulseID Community Pharmacy",
                        pharmacyDoctorName: trimmedPharmacistName,
                        statusId: 2,
                        date: new Date().toISOString(),
                      });
                      if (!res.success) {
                        failed.push(med.name);
                        lastErr = res.error || t.recordFailure;
                      }
                    }
                    if (failed.length > 0) {
                      triggerNotice(
                        `${failed.join(", ")}: ${lastErr || t.recordFailure}`
                      );
                      return;
                    }
                    void PharmacyService.getOtcHistory({ pageNumber: 1, pageSize: 5 });
                    setReviewModalOpen(false);
                    triggerNotice(t.recordedLive);
                    setTimeout(() => router.push("/pharmacist"), 500);
                  } catch {
                    triggerNotice(t.recordFailure);
                  } finally {
                    setIsSubmittingOtc(false);
                  }
                }}
                className="px-5 py-2 rounded-lg bg-[#078bde] hover:bg-[#0070c5] disabled:opacity-50 text-white text-sm font-bold shadow-xs cursor-pointer"
              >
                {isSubmittingOtc ? (language === "ar" ? "جاري الحفظ..." : "Saving...") : t.authorizeDispense}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Patient Modal */}
      {patientModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div dir={dir} role="dialog" aria-modal="true" aria-labelledby="otc-patient-title" className="bg-white dark:bg-[#3f4042] rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="p-5 bg-[#02307d] text-white flex items-center justify-between">
              <h3 id="otc-patient-title" className="text-base font-bold">{t.selectActivePatient}</h3>
              <button
                type="button"
                onClick={() => setPatientModalOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
                aria-label={common.actions.close}
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {isDemo ? (
                <>
                  {demoPatients.map((patient) => {
                    const isActive = patient.id === activeDemoPatient.id;
                    return (
                      <button
                        key={patient.id}
                        type="button"
                        onClick={() => {
                          setSelectedDemoPatientId(patient.id);
                          setPatientModalOpen(false);
                          if (!isActive) {
                            triggerNotice(
                              t.switchedPatient
                                .replace("{name}", patient.name)
                                .replace("{id}", patient.id)
                            );
                          }
                        }}
                        className={`w-full text-start p-3 border rounded-xl flex items-center justify-between cursor-pointer transition-colors ${
                          isActive
                            ? "border-[#078bde] bg-sky-50 dark:bg-[#078bde]/15"
                            : "border-slate-200 dark:border-[#292b2f] hover:border-slate-300"
                        }`}
                      >
                        <div>
                          <p
                            className={`font-bold text-sm ${
                              isActive
                                ? "text-[#02307d] dark:text-[#7cc1f3]"
                                : "text-slate-800 dark:text-[#fbfeff]"
                            }`}
                          >
                            {patient.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-[#8b8b8b]">
                            {patient.modalSubtitle}
                          </p>
                        </div>
                        <span
                          className={`text-xs ${
                            isActive
                              ? "font-bold text-[#078bde]"
                              : "text-slate-400 dark:text-[#8b8b8b]"
                          }`}
                        >
                          {isActive ? t.active : t.select}
                        </span>
                      </button>
                    );
                  })}
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 dark:text-[#bacfd7]">
                    {t.livePatientHelp}
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={livePatientNameInput}
                      onChange={(e) => setLivePatientNameInput(e.target.value)}
                      placeholder={t.patientNamePlaceholder}
                      className="flex-1 h-10 px-3 border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-slate-200 dark:border-[#292b2f] rounded-lg text-sm"
                    />
                    <button
                      type="button"
                      disabled={isSearchingPatients || !livePatientNameInput.trim()}
                      onClick={async () => {
                        setIsSearchingPatients(true);
                        try {
                          const found = await PatientService.searchPatients(livePatientNameInput.trim(), 1, 10);
                          setLiveSearchResults(found);
                        } catch {
                          setLiveSearchResults([]);
                        } finally {
                          setIsSearchingPatients(false);
                        }
                      }}
                      className="px-3 h-10 rounded-lg bg-[#02307d] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {isSearchingPatients ? "..." : common.actions.search}
                    </button>
                  </div>
                  {liveSearchResults.length > 0 && (
                    <div className="max-h-40 overflow-y-auto space-y-1.5 border border-slate-200 dark:border-[#292b2f] rounded-lg p-2">
                      {liveSearchResults.map((p, idx) => (
                        <button
                          key={p.id || idx}
                          type="button"
                          onClick={() => {
                            if (p.id) {
                              setSelectedLivePatient({
                                id: p.id,
                                name: p.nameEn || p.nameAr || p.id,
                              });
                              setPatientModalOpen(false);
                            }
                          }}
                          className="w-full text-start px-3 py-2 rounded-md hover:bg-sky-50 dark:hover:bg-[#078bde]/20 text-xs cursor-pointer"
                        >
                          <p className="font-bold text-[#02307d] dark:text-[#7cc1f3]">{p.nameEn || p.nameAr || p.id}</p>
                          <p className="text-slate-500 font-mono">{p.id}</p>
                        </button>
                      ))}
                    </div>
                  )}
                  <input
                    type="text"
                    value={livePatientIdInput}
                    onChange={(e) => setLivePatientIdInput(e.target.value)}
                    placeholder={t.patientUuidPlaceholder}
                    className="w-full h-10 px-3 border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-slate-200 dark:border-[#292b2f] rounded-lg text-sm font-mono"
                  />
                  <div className="flex items-center justify-end gap-2 pt-1">
                    {selectedLivePatient && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLivePatient(null);
                          setLivePatientIdInput("");
                          setLivePatientNameInput("");
                          setPatientModalOpen(false);
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-[#bacfd7] hover:text-slate-900 dark:hover:text-[#fbfeff] cursor-pointer"
                      >
                        {t.clearSelection}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const trimmedId = livePatientIdInput.trim();
                        const trimmedName = livePatientNameInput.trim();
                        if (trimmedId || trimmedName) {
                          setSelectedLivePatient({
                            id: trimmedId,
                            name: trimmedName || trimmedId,
                          });
                        } else {
                          setSelectedLivePatient(null);
                        }
                        setPatientModalOpen(false);
                      }}
                      className="px-4 py-1.5 rounded-lg bg-[#008fe5] text-white text-xs font-semibold cursor-pointer"
                    >
                      {t.apply}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant Drawer */}
      <AiMedicalAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        patientName={isDemo ? activeDemoPatient.name : undefined}
      />

      <Footer />
    </div>
  );
}

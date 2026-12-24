"use client";

import React, { useState } from "react";
import {
  PatientNavbar,
  PatientProfileBanner,
  PatientFooter,
} from "@/features/patient";
import {
  UIAllergyItem,
  UIChronicDiseaseItem,
  UICurrentMedicationItem,
  UIPreviousSurgicalProcedureItem,
} from "@/lib/api/types";
import { MedicalService } from "@/lib/api/medical-service";
import { useMedicalInfo } from "@/features/patient/hooks/use-medical-info";
import { SubcategoryNav } from "@/features/patient/components/medical-info/subcategory-nav";
import { ChronicConditionsPanel } from "@/features/patient/components/medical-info/chronic-conditions-panel";
import { AllergiesPanel } from "@/features/patient/components/medical-info/allergies-panel";
import { SurgeriesPanel } from "@/features/patient/components/medical-info/surgeries-panel";
import { MedicationsPanel } from "@/features/patient/components/medical-info/medications-panel";
import { AddChronicConditionModal } from "@/features/patient/components/medical-info/add-chronic-condition-modal";
import { AddAllergyModal } from "@/features/patient/components/medical-info/add-allergy-modal";
import { AddSurgeryModal } from "@/features/patient/components/medical-info/add-surgery-modal";
import { AddMedicalItemModal } from "@/features/patient/components/medical-info/add-medical-item-modal";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";

interface EditMedTarget {
  type: "medications";
  id?: number;
  name: string;
  detail: string;
}

export default function MedicalInfoPage() {
  const { userId } = useAuth();
  const { dict } = useLanguage();
  const messages = dict.patient.messages;
  const {
    isDemo,
    profile,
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
  } = useMedicalInfo();

  const [chronicModalOpen, setChronicModalOpen] = useState(false);
  const [editingChronic, setEditingChronic] = useState<UIChronicDiseaseItem | null>(null);
  const [allergyModalOpen, setAllergyModalOpen] = useState(false);
  const [editingAllergy, setEditingAllergy] = useState<UIAllergyItem | null>(null);
  const [surgeryModalOpen, setSurgeryModalOpen] = useState(false);
  const [editingSurgery, setEditingSurgery] = useState<UIPreviousSurgicalProcedureItem | null>(null);
  const [editMedTarget, setEditMedTarget] = useState<EditMedTarget | null>(null);
  const [secondaryNotice, setSecondaryNotice] = useState<string | null>(null);

  const chronicList = profile.chronicDiseases || [];
  const allergyList = profile.allergyMenu || [];
  const medicationList = profile.currentMedications || [];
  const surgeryList = profile.previousSurgicalProcedures || [];

  const handleModalSaved = (notice?: string) => {
    refreshMedicalInfo();
    triggerHealthInfoSavedToast();
    if (notice) {
      setSecondaryNotice(notice);
      setTimeout(() => setSecondaryNotice(null), 5500);
    }
  };

  const openEditMedication = (item: UICurrentMedicationItem) => {
    setEditMedTarget({
      type: "medications",
      id: item.id,
      name: item.name || "",
      detail: item.dosage || item.frequency || "",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-slate-900 dark:text-[#fbfeff] selection:bg-[#0080DF]/30 selection:text-[#0080DF] transition-colors">
      <PatientNavbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10 flex flex-col gap-6 lg:gap-8">
        {/* Page Introduction matching Figma Node 299:1643 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-start">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-bold text-[#01091E] dark:text-[#fbfeff] tracking-tight font-heading">
              {messages["Medical Information"]}
            </h1>
            <p className="text-sm sm:text-base text-[#41474F] dark:text-[#bacfd7] leading-normal font-sans whitespace-normal lg:whitespace-nowrap">
              {
                messages[
                  "View, monitor, and synchronize your authenticated clinical records securely anchored with PulseID biometric telemetry."
                ]
              }
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D0E5F5] dark:border-[#292b2f] dark:bg-[#2b2b2b] text-[13px] font-semibold text-[#0080DF] dark:text-[#7cc1f3] hover:bg-sky-50 dark:hover:bg-[#3f4042] transition-colors shadow-sm cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
              </svg>
              <span>{messages["Share Record"]}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0080DF] hover:bg-[#0070C5] text-white text-[13px] font-semibold transition-colors shadow-sm cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              <span>{messages["Export PDF"]}</span>
            </button>
          </div>
        </div>

        {shareToast && (
          <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-[#078bde]/15 border border-sky-200 dark:border-[#078bde]/30 text-[#0080DF] dark:text-[#7cc1f3] text-xs font-semibold flex items-center justify-between animate-in fade-in">
            <span>{messages["Encrypted clinical summary copied to clipboard!"]}</span>
            <button
              type="button"
              onClick={() => setShareToast(false)}
              aria-label={dict.common.actions.close}
              className="cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {healthInfoToast && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between animate-in fade-in">
            <span>
              {messages["Your health information has been updated and synchronized successfully!"]}
            </span>
            <button
              type="button"
              onClick={() => setHealthInfoToast(false)}
              aria-label={dict.common.actions.close}
              className="cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Identity Banner delegating to unified PatientInfoCard */}
        <PatientProfileBanner
          profile={profile}
          isDemoPreview={isDemo}
          lastSyncedAt={lastSyncedAt}
          onSync={syncMedicalInfo}
          isSyncing={isSyncing}
          syncError={syncError}
        />

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
          {/* Left Column: Personal Health Subcategories (4 cols) */}
          <SubcategoryNav
            profile={profile}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            isDemo={isDemo}
          />

          {/* Right Column: Tab View Content (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6 w-full">
            {medicalError && (
              <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-[8px] px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium flex items-center justify-between gap-2">
                <span>{medicalError}</span>
                <button
                  type="button"
                  onClick={() => setMedicalError(null)}
                  className="font-bold cursor-pointer"
                  aria-label={dict.common.actions.close}
                >
                  ✕
                </button>
              </div>
            )}
            {secondaryNotice && !isDemo && (
              <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 rounded-[8px] px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-300 font-medium flex items-center justify-between gap-2">
                <span>{secondaryNotice}</span>
                <button
                  type="button"
                  onClick={() => setSecondaryNotice(null)}
                  className="font-bold cursor-pointer"
                  aria-label={dict.common.actions.close}
                >
                  ✕
                </button>
              </div>
            )}

            {activeTab === "chronic" && (
              <ChronicConditionsPanel
                conditions={chronicList}
                isDemo={isDemo}
                onAddClick={() => {
                  setEditingChronic(null);
                  setChronicModalOpen(true);
                }}
                onEditClick={(item) => {
                  setEditingChronic(item);
                  setChronicModalOpen(true);
                }}
              />
            )}

            {activeTab === "allergies" && (
              <AllergiesPanel
                allergies={allergyList}
                isDemo={isDemo}
                onAddClick={() => {
                  setEditingAllergy(null);
                  setAllergyModalOpen(true);
                }}
                onEditClick={(item) => {
                  setEditingAllergy(item);
                  setAllergyModalOpen(true);
                }}
              />
            )}

            {activeTab === "medications" && (
              <MedicationsPanel
                medications={medicationList}
                isDemo={isDemo}
                onAddClick={() => setActiveModal("medications")}
                onEditClick={(item) => openEditMedication(item)}
              />
            )}

            {activeTab === "surgeries" && (
              <SurgeriesPanel
                surgeries={surgeryList}
                isDemo={isDemo}
                onAddClick={() => {
                  setEditingSurgery(null);
                  setSurgeryModalOpen(true);
                }}
                onEditClick={(item) => {
                  setEditingSurgery(item);
                  setSurgeryModalOpen(true);
                }}
              />
            )}
          </div>
        </div>
      </main>

      {/* Figma 999:12085 Add/Edit Chronic Condition Modal */}
      <AddChronicConditionModal
        isOpen={chronicModalOpen}
        initialItem={editingChronic}
        onClose={() => {
          setChronicModalOpen(false);
          setEditingChronic(null);
        }}
        onSaved={handleModalSaved}
      />

      {/* Figma 1004:6244 Add/Edit Allergy Modal */}
      <AddAllergyModal
        isOpen={allergyModalOpen}
        initialItem={editingAllergy}
        onClose={() => {
          setAllergyModalOpen(false);
          setEditingAllergy(null);
        }}
        onSaved={handleModalSaved}
      />

      {/* Figma 999:13353 Add/Edit Surgery Modal */}
      <AddSurgeryModal
        isOpen={surgeryModalOpen}
        initialItem={editingSurgery}
        onClose={() => {
          setSurgeryModalOpen(false);
          setEditingSurgery(null);
        }}
        onSaved={handleModalSaved}
      />

      {/* Add Medication Modal */}
      <AddMedicalItemModal
        activeModal={activeModal === "medications" ? "medications" : null}
        newItemName={newItemName}
        newItemDetail={newItemDetail}
        onNameChange={setNewItemName}
        onDetailChange={setNewItemDetail}
        onClose={() => setActiveModal(null)}
        onSubmit={handleAddItem}
      />

      {/* Edit Medication Modal */}
      <AddMedicalItemModal
        activeModal={editMedTarget ? "medications" : null}
        mode="edit"
        newItemName={editMedTarget?.name ?? ""}
        newItemDetail={editMedTarget?.detail ?? ""}
        onNameChange={(val) =>
          setEditMedTarget((prev) => (prev ? { ...prev, name: val } : null))
        }
        onDetailChange={(val) =>
          setEditMedTarget((prev) => (prev ? { ...prev, detail: val } : null))
        }
        onClose={() => setEditMedTarget(null)}
        onSubmit={async (e) => {
          e.preventDefault();
          if (!editMedTarget) return;
          if (isDemo && editMedTarget.id !== undefined) {
            handleUpdateDemoItem(
              "medications",
              editMedTarget.id,
              editMedTarget.name.trim() || editMedTarget.name,
              editMedTarget.detail,
            );
            setEditMedTarget(null);
            return;
          }
          const pid = profile.id || userId;
          if (!isDemo && pid && editMedTarget.id !== undefined) {
            try {
              await MedicalService.updateCurrentMedication({
                id: editMedTarget.id,
                name: editMedTarget.name.trim() || editMedTarget.name,
                patientId: pid,
                date: new Date().toISOString(),
              });
              handleModalSaved();
            } catch (err) {
              setMedicalError(
                err instanceof Error ? err.message : messages["Failed to save medical item to backend."],
              );
            }
          }
          setEditMedTarget(null);
        }}
      />

      <PatientFooter />
    </div>
  );
}

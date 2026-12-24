"use client";

import React, { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import { MedicalService } from "@/lib/api";
import type {
  UIAllergyItem,
  UIChronicDiseaseItem,
  UICurrentMedicationItem,
  UIPreviousSurgicalProcedureItem,
} from "@/lib/api/types";
import { useMedicalInfo } from "@/features/patient/hooks/use-medical-info";
import { SubcategoryNav } from "@/features/patient/components/medical-info/subcategory-nav";
import { ChronicConditionsPanel } from "@/features/patient/components/medical-info/chronic-conditions-panel";
import { AllergiesPanel } from "@/features/patient/components/medical-info/allergies-panel";
import { MedicationsPanel } from "@/features/patient/components/medical-info/medications-panel";
import { SurgeriesPanel } from "@/features/patient/components/medical-info/surgeries-panel";
import { AddChronicConditionModal } from "@/features/patient/components/medical-info/add-chronic-condition-modal";
import { AddAllergyModal } from "@/features/patient/components/medical-info/add-allergy-modal";
import { AddSurgeryModal } from "@/features/patient/components/medical-info/add-surgery-modal";
import { AddMedicalItemModal } from "@/features/patient/components/medical-info/add-medical-item-modal";
import type { AuditLogEntry } from "./medical-activity-audit-panel";

interface DoctorMedicalInfoTabProps {
  readonly patientId: string;
  readonly isAuthorized: boolean;
  readonly canEditMedicalInfo: boolean;
  readonly grantedCategories?: string;
  readonly onAppendAudit: (entry: AuditLogEntry) => void;
  readonly onTriggerToast: (msg: string) => void;
}

/**
 * Doctor Medical Information Tab (Figma 1041:16951, 1041:16971, 1041:16973, 1041:19678)
 * Reuses Patient's SubcategoryNav (+ Medical History entry), panels, and shared modals.
 */
export function DoctorMedicalInfoTab({
  patientId,
  isAuthorized,
  canEditMedicalInfo,
  grantedCategories,
  onAppendAudit,
  onTriggerToast,
}: DoctorMedicalInfoTabProps) {
  const { isDemo, userName } = useAuth();
  const { language } = useLanguage();

  const medInfo = useMedicalInfo({
    targetPatientId: patientId,
    skipFetch: !isDemo && !isAuthorized,
  });

  const [viewMode, setViewMode] = useState<"subcategories" | "history">("subcategories");
  const [showAuthorizedEditor, setShowAuthorizedEditor] = useState(false);
  const [editorDetails, setEditorDetails] = useState("");
  const [editorReason, setEditorReason] = useState("");
  const [isSavingEditor, setIsSavingEditor] = useState(false);

  const [chronicModalOpen, setChronicModalOpen] = useState(false);
  const [editingChronic, setEditingChronic] = useState<UIChronicDiseaseItem | null>(null);

  const [allergyModalOpen, setAllergyModalOpen] = useState(false);
  const [editingAllergy, setEditingAllergy] = useState<UIAllergyItem | null>(null);

  const [surgeryModalOpen, setSurgeryModalOpen] = useState(false);
  const [editingSurgery, setEditingSurgery] =
    useState<UIPreviousSurgicalProcedureItem | null>(null);

  const [editMedTarget, setEditMedTarget] = useState<{
    id?: number;
    name: string;
    detail: string;
  } | null>(null);

  const handleSaveAuthorizedEditor = async () => {
    if (!editorDetails.trim()) {
      onTriggerToast("Please enter clinical details to record.");
      return;
    }
    setIsSavingEditor(true);
    try {
      if (!isDemo) {
        await MedicalService.createMedicalHistory({
          patientId,
          name: editorDetails.trim(),
          description: editorReason.trim() || "Doctor clinical update",
          date: new Date().toISOString(),
        });
        medInfo.refreshMedicalInfo();
      }
      onAppendAudit({
        id: `aud-${Date.now()}`,
        category: "updates",
        entryTitle: "Authorized clinical update",
        entrySubtitle: editorReason.trim() || "Doctor clinical update",
        doctor: isDemo ? "Dr. Sherif Mansour" : userName || "Attending Physician",
        doctorNote: "Signed-in clinician",
        recordedAt: formatDate(new Date(), language),
        recordedNote: isDemo ? "Session change logged" : "Saved to Medical History",
        currentVal: editorDetails.trim(),
        previousVal: "Audit note appended",
      });
      setEditorDetails("");
      setEditorReason("");
      setShowAuthorizedEditor(false);
      onTriggerToast("Authorized clinical update saved.");
    } catch (err) {
      onTriggerToast(err instanceof Error ? err.message : "Failed to save clinical update.");
    } finally {
      setIsSavingEditor(false);
    }
  };

  const historyList = medInfo.profile.medicalHistory || [];
  const displayedHistoryEntries =
    historyList.length > 0
      ? historyList
      : isDemo
      ? [
          {
            id: 9101,
            name: "Community-Acquired Pneumonia",
            description: "Diagnosed and treated with full clinical recovery documented.",
            date: "2023-06-18",
          },
          {
            id: 9102,
            name: "Mild Concussion",
            description: "Post-sports evaluation; cleared after follow-up assessment.",
            date: "2022-03-11",
          },
        ]
      : [];

  return (
    <div className="flex flex-col gap-6 w-full" data-node-id="1041:16951">
      {/* Information permissions strip matching Figma 1041:16952 */}
      <div
        className="bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] px-[16px] py-[12px] flex flex-wrap items-center justify-between gap-3"
        data-node-id="1041:16952"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="text-[14px] font-bold text-[#01091E] dark:text-[#fbfeff]">
            Clinical overview · Patient-shared essentials
          </span>
          <span className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
            {isDemo
              ? "Personal account information is read-only"
              : `Personal account information is read-only · Scope: ${
                  grantedCategories || "Approved records"
                }`}
          </span>
        </div>

        {canEditMedicalInfo && (
          <button
            type="button"
            onClick={() => setShowAuthorizedEditor((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border border-[#DDE7FF] dark:border-[#4a4b4e] bg-white dark:bg-[#3f4042] text-xs font-bold text-[#01091E] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer"
          >
            <Pencil className="size-3.5" />
            <span>Update medical information</span>
          </button>
        )}
      </div>

      {/* Inline Clinical Editor (Figma 1041:16955) */}
      {showAuthorizedEditor && canEditMedicalInfo && (
        <div
          className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] p-6 flex flex-col gap-4 shadow-xs text-start"
          data-node-id="1041:16955"
        >
          <h3 className="text-[20px] font-bold text-[#01091E] dark:text-[#fbfeff]">
            Update medical information
          </h3>
          <p className="text-[12px] text-[#41474F] dark:text-[#bacfd7]">
            Only authorized clinical information can be changed. Patient account details cannot be edited.
          </p>
          <textarea
            rows={2}
            value={editorDetails}
            onChange={(e) => setEditorDetails(e.target.value)}
            placeholder="Enter the clinical note or observation..."
            className="w-full rounded-[8px] border border-[#DDE7FF] dark:border-[#292b2f] bg-[#FBFEFF] dark:bg-[#2b2b2b] p-3 text-[13px] text-[#01091E] dark:text-[#fbfeff] outline-none focus:border-[#078BDE]"
          />
          <input
            type="text"
            value={editorReason}
            onChange={(e) => setEditorReason(e.target.value)}
            placeholder="Reason for change (audit attribution)"
            className="w-full rounded-[8px] border border-[#DDE7FF] dark:border-[#292b2f] bg-[#FBFEFF] dark:bg-[#2b2b2b] p-3 text-[13px] text-[#01091E] dark:text-[#fbfeff] outline-none focus:border-[#078BDE]"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isSavingEditor}
              onClick={handleSaveAuthorizedEditor}
              className="px-4 py-2 rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[12px] font-bold cursor-pointer disabled:opacity-60"
            >
              {isSavingEditor ? "Saving..." : "Save medical information"}
            </button>
            <button
              type="button"
              onClick={() => setShowAuthorizedEditor(false)}
              className="px-4 py-2 rounded-[8px] border border-[#DDE7FF] dark:border-[#4a4b4e] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start" data-node-id="1041:16971">
        <SubcategoryNav
          profile={medInfo.profile}
          activeTab={medInfo.activeTab}
          onSelectTab={(tab) => {
            setViewMode("subcategories");
            medInfo.setActiveTab(tab);
          }}
          isDemo={isDemo}
          showMedicalHistory
          historyActive={viewMode === "history"}
          historyCount={isDemo ? 5 : historyList.length}
          historySummary={
            isDemo
              ? "Pneumonia, Concussion"
              : historyList
                  .map((h) => h.name)
                  .filter(Boolean)
                  .slice(0, 2)
                  .join(", ") || "Clinical notes"
          }
          onSelectHistory={() => setViewMode("history")}
        />

        <div className="lg:col-span-8 flex flex-col gap-6 w-full">
          {medInfo.medicalError && !isDemo && (
            <div className="rounded-[8px] border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/60 px-4 py-3 text-xs text-rose-700 dark:text-rose-200">
              {medInfo.medicalError}
            </div>
          )}

          {viewMode === "history" && (
            <div className="flex flex-col gap-4 w-full text-start">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-[22px] sm:text-[24px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading">
                      Medical History
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EFF8FE] dark:bg-[#078bde]/20 text-[#078BDE] dark:text-[#7cc1f3] text-[12px] font-semibold">
                      {displayedHistoryEntries.length} Entries
                    </span>
                  </div>
                  <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] mt-0.5">
                    Documented past illnesses, clinical events, and longitudinal recovery notes.
                  </p>
                </div>

                {canEditMedicalInfo && (
                  <button
                    type="button"
                    onClick={() => setShowAuthorizedEditor(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] border border-[#DDE7FF] dark:border-[#4b5563] bg-white dark:bg-[#3f4042] text-[12px] font-bold text-[#01091E] dark:text-[#fbfeff] hover:bg-slate-50 cursor-pointer"
                  >
                    <Plus className="size-3.5" />
                    <span>Add Entry</span>
                  </button>
                )}
              </div>

              {displayedHistoryEntries.length === 0 ? (
                <div className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-[8px] p-6 text-sm text-[#41474F] dark:text-[#bacfd7]">
                  No documented past medical history entries returned for this patient.
                </div>
              ) : (
                displayedHistoryEntries.map((item, idx) => (
                  <div
                    key={item.id ?? idx}
                    className="bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] border-t-[3px] border-t-[#078BDE] rounded-[8px] p-5 flex flex-col gap-2 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[16px] font-bold text-[#01091E] dark:text-[#fbfeff]">
                        {item.name || "Medical history entry"}
                      </h3>
                      {item.date && (
                        <span className="text-[12px] text-[#41474F] dark:text-[#bacfd7] font-medium">
                          {formatDate(item.date, language)}
                        </span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {viewMode === "subcategories" && medInfo.activeTab === "chronic" && (
            <ChronicConditionsPanel
              conditions={medInfo.profile.chronicDiseases || []}
              isDemo={isDemo}
              onAddClick={() => {
                if (!canEditMedicalInfo) {
                  onTriggerToast("View-only permission: cannot add conditions.");
                  return;
                }
                setEditingChronic(null);
                setChronicModalOpen(true);
              }}
              onEditClick={(item: UIChronicDiseaseItem) => {
                if (!canEditMedicalInfo) {
                  onTriggerToast("View-only permission: editing disabled.");
                  return;
                }
                setEditingChronic(item);
                setChronicModalOpen(true);
              }}
            />
          )}

          {viewMode === "subcategories" && medInfo.activeTab === "allergies" && (
            <AllergiesPanel
              allergies={medInfo.profile.allergyMenu || []}
              isDemo={isDemo}
              onAddClick={() => {
                if (!canEditMedicalInfo) {
                  onTriggerToast("View-only permission: cannot add allergies.");
                  return;
                }
                setEditingAllergy(null);
                setAllergyModalOpen(true);
              }}
              onEditClick={(item: UIAllergyItem) => {
                if (!canEditMedicalInfo) {
                  onTriggerToast("View-only permission: editing disabled.");
                  return;
                }
                setEditingAllergy(item);
                setAllergyModalOpen(true);
              }}
            />
          )}

          {viewMode === "subcategories" && medInfo.activeTab === "medications" && (
            <MedicationsPanel
              medications={medInfo.profile.currentMedications || []}
              isDemo={isDemo}
              onAddClick={() => {
                if (!canEditMedicalInfo) {
                  onTriggerToast("View-only permission: cannot add medications.");
                  return;
                }
                medInfo.setActiveModal("medications");
              }}
              onEditClick={(item: UICurrentMedicationItem) => {
                if (!canEditMedicalInfo) {
                  onTriggerToast("View-only permission: editing disabled.");
                  return;
                }
                setEditMedTarget({
                  id: item.id,
                  name: item.name || "",
                  detail: item.dosage || item.frequency || "",
                });
              }}
            />
          )}

          {viewMode === "subcategories" && medInfo.activeTab === "surgeries" && (
            <SurgeriesPanel
              surgeries={medInfo.profile.previousSurgicalProcedures || []}
              isDemo={isDemo}
              onAddClick={() => {
                if (!canEditMedicalInfo) {
                  onTriggerToast("View-only permission: cannot add surgeries.");
                  return;
                }
                setEditingSurgery(null);
                setSurgeryModalOpen(true);
              }}
              onEditClick={(item: UIPreviousSurgicalProcedureItem) => {
                if (!canEditMedicalInfo) {
                  onTriggerToast("View-only permission: editing disabled.");
                  return;
                }
                setEditingSurgery(item);
                setSurgeryModalOpen(true);
              }}
            />
          )}
        </div>
      </div>

      {/* Reused Patient Modals targeting this patient */}
      <AddChronicConditionModal
        isOpen={chronicModalOpen}
        targetPatientId={patientId}
        initialItem={editingChronic}
        onClose={() => {
          setChronicModalOpen(false);
          setEditingChronic(null);
        }}
        onSaved={() => {
          medInfo.refreshMedicalInfo();
          medInfo.triggerHealthInfoSavedToast();
          onTriggerToast("Chronic condition saved.");
        }}
      />

      <AddAllergyModal
        isOpen={allergyModalOpen}
        targetPatientId={patientId}
        initialItem={editingAllergy}
        onClose={() => {
          setAllergyModalOpen(false);
          setEditingAllergy(null);
        }}
        onSaved={() => {
          medInfo.refreshMedicalInfo();
          medInfo.triggerHealthInfoSavedToast();
          onTriggerToast("Allergy saved.");
        }}
      />

      <AddSurgeryModal
        isOpen={surgeryModalOpen}
        targetPatientId={patientId}
        initialItem={editingSurgery}
        onClose={() => {
          setSurgeryModalOpen(false);
          setEditingSurgery(null);
        }}
        onSaved={() => {
          medInfo.refreshMedicalInfo();
          medInfo.triggerHealthInfoSavedToast();
          onTriggerToast("Surgical procedure saved.");
        }}
      />

      <AddMedicalItemModal
        activeModal={medInfo.activeModal === "medications" ? "medications" : null}
        newItemName={medInfo.newItemName}
        newItemDetail={medInfo.newItemDetail}
        onNameChange={medInfo.setNewItemName}
        onDetailChange={medInfo.setNewItemDetail}
        onClose={() => medInfo.setActiveModal(null)}
        onSubmit={medInfo.handleAddItem}
      />

      <AddMedicalItemModal
        activeModal={editMedTarget ? "medications" : null}
        mode="edit"
        newItemName={editMedTarget?.name ?? ""}
        newItemDetail={editMedTarget?.detail ?? ""}
        onNameChange={(val) => setEditMedTarget((prev) => (prev ? { ...prev, name: val } : null))}
        onDetailChange={(val) =>
          setEditMedTarget((prev) => (prev ? { ...prev, detail: val } : null))
        }
        onClose={() => setEditMedTarget(null)}
        onSubmit={async (e) => {
          e.preventDefault();
          if (!editMedTarget) return;
          if (isDemo && editMedTarget.id !== undefined) {
            medInfo.handleUpdateDemoItem(
              "medications",
              editMedTarget.id,
              editMedTarget.name,
              editMedTarget.detail
            );
            setEditMedTarget(null);
            onTriggerToast("Medication updated.");
          } else {
            onTriggerToast(
              "Live medication editing requires backend PUT CurrentMedications support."
            );
            setEditMedTarget(null);
          }
        }}
      />
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Trash2, X } from "lucide-react";
import { PrescriptionService } from "@/lib/api/prescription-service";
import { DemoService } from "@/lib/demo/demo-service";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";
import { useLockBodyScroll } from "@/components/ui/modal-shell";
import { DatePicker } from "@/components/ui/date-picker";
import { formatAclError } from "@/lib/api/format-acl-error";
import { showAppToast } from "@/components/ui/app-toast";

export interface CreatePrescriptionModalProps {
  readonly isOpen: boolean;
  readonly patientId?: string | null;
  readonly isDemo?: boolean;
  readonly onClose: () => void;
  readonly onCreated?: () => void;
}

interface MedicationDraft {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  quantity: string;
  unitType: string;
  instructions: string;
}

const UNIT_OPTIONS = [
  "tablets",
  "capsules",
  "ml",
  "bottles",
  "inhalers",
  "vials",
] as const;

function getTodayDateString(): string {
  return new Date().toISOString().split("T")[0] || "";
}

function createEmptyMedication(index: number): MedicationDraft {
  return {
    id: `med-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    name: "",
    dosage: "",
    frequency: "",
    quantity: "",
    unitType: "",
    instructions: "",
  };
}

export function CreatePrescriptionModal({
  isOpen,
  patientId,
  isDemo = false,
  onClose,
  onCreated,
}: CreatePrescriptionModalProps) {
  const { dict, dir, language } = useLanguage();
  const messages = dict.patient.messages;
  useLockBodyScroll(isOpen);

  const [prescriptionDate, setPrescriptionDate] = useState<string>(getTodayDateString);
  const [medications, setMedications] = useState<MedicationDraft[]>(() => [
    createEmptyMedication(0),
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = () => {
    setPrescriptionDate(getTodayDateString());
    setMedications([createEmptyMedication(0)]);
    setErrorMessage(null);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setErrorMessage(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        setErrorMessage(null);
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const updateMedication = (
    id: string,
    field: keyof Omit<MedicationDraft, "id">,
    value: string
  ) => {
    setMedications((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const handleAddMedication = () => {
    setMedications((prev) => [...prev, createEmptyMedication(prev.length)]);
  };

  const handleRemoveMedication = (id: string) => {
    setMedications((prev) => (prev.length > 1 ? prev.filter((m) => m.id !== id) : prev));
  };

  const unitLabels: Record<(typeof UNIT_OPTIONS)[number], string> =
    language === "ar"
      ? {
          tablets: "أقراص",
          capsules: "كبسولات",
          ml: "مل",
          bottles: "عبوات",
          inhalers: "بخاخات",
          vials: "أمبولات",
        }
      : {
          tablets: "tablets",
          capsules: "capsules",
          ml: "ml",
          bottles: "bottles",
          inhalers: "inhalers",
          vials: "vials",
        };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!prescriptionDate) {
      setErrorMessage(
        language === "ar"
          ? "يرجى تحديد تاريخ الوصفة الطبية."
          : "Please select a prescription date."
      );
      return;
    }

    for (let i = 0; i < medications.length; i++) {
      const med = medications[i];
      const num = i + 1;
      if (
        !med.name.trim() ||
        !med.dosage.trim() ||
        !med.frequency.trim() ||
        !med.quantity.trim() ||
        Number(med.quantity) <= 0 ||
        !med.unitType ||
        !med.instructions.trim()
      ) {
        setErrorMessage(
          language === "ar"
            ? `يرجى استكمال جميع الحقول المطلوبة للدواء ${num} وإدخال كمية صحيحة.`
            : `Please complete all required fields for Medication ${num} with a valid quantity.`
        );
        return;
      }
    }

    const joinedNames = medications.map((m) => m.name.trim()).join(" + ");
    const formattedRegimenLines = medications
      .map(
        (m) =>
          `${m.name.trim()} · ${m.quantity.trim()} ${m.unitType} · ${m.dosage.trim()} · ${m.frequency.trim()}`
      )
      .join("\n");
    const combinedInstructions = medications
      .map((m) =>
        medications.length > 1
          ? `${m.name.trim()}: ${m.instructions.trim()}`
          : m.instructions.trim()
      )
      .join(" | ");

    setIsSubmitting(true);

    try {
      if (isDemo) {
        const rxCode = `RX-${prescriptionDate.replace(/-/g, "").slice(2)}-${String(
          Date.now()
        ).slice(-2)}`;
        const formattedAddedDate = formatDate(prescriptionDate, "en", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        });

        DemoService.addMedicalRecord({
          category: "prescriptions",
          title: joinedNames,
          subtitle: `${rxCode}  •  Added ${formattedAddedDate}`,
          date: formattedAddedDate,
          facility: "Patient Added",
          doctor: "",
          instructions: combinedInstructions,
          statusBadge: { label: "PATIENT ADDED", variant: "normal" },
          description: formattedRegimenLines,
          findings: combinedInstructions,
          prescriptionMeta: {
            rxCode,
            addedDate: formattedAddedDate,
            origin: "patient",
            status: "patient_added",
            instructions: combinedInstructions,
            medications: medications.map((m) => ({
              name: m.name.trim(),
              quantity: `${m.quantity.trim()} ${m.unitType}`,
              dosage: m.dosage.trim(),
              frequency: m.frequency.trim(),
              duration: language === "ar" ? "حسب التوجيهات" : "As directed",
              instructions: m.instructions.trim(),
            })),
          },
          pdfAvailable: true,
          isBackendSupported: false,
        });

        resetForm();
        showAppToast(language === "ar" ? "تمت إضافة الوصفة الطبية بنجاح." : "Prescription added successfully.");
        onCreated?.();
        onClose();
        return;
      }

      if (!patientId || !patientId.trim()) {
        setErrorMessage(
          messages["Authenticated patient ID is required to add medical records."]
        );
        setIsSubmitting(false);
        return;
      }

      const isoDate = new Date(`${prescriptionDate}T12:00:00`).toISOString();
      const response = await PrescriptionService.createPrescription({
        patientId: patientId.trim(),
        name: joinedNames,
        description: formattedRegimenLines,
        results: formattedRegimenLines,
        note: combinedInstructions,
        date: isoDate,
      });

      if (!response.success) {
        setErrorMessage(
          formatAclError(
            response.error,
            language,
            language === "ar"
              ? "تعذّر حفظ الوصفة الطبية في الخادم."
              : "Failed to create prescription on backend."
          )
        );
        setIsSubmitting(false);
        return;
      }

      resetForm();
      showAppToast(language === "ar" ? "تمت إضافة الوصفة الطبية بنجاح." : "Prescription added successfully.");
      onCreated?.();
      onClose();
    } catch (err: unknown) {
      setErrorMessage(
        formatAclError(
          err,
          language,
          language === "ar"
            ? "حدث خطأ غير متوقع أثناء حفظ الوصفة."
            : "An unexpected error occurred while saving the prescription."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-900/50 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden"
      onClick={handleClose}
      role="presentation"
    >
      <div
        dir={dir}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-prescription-title"
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#3f4042] border border-[#e2e8f0] dark:border-[#292b2f] drop-shadow-[0px_1px_1px_#0000000d] rounded-[12px] p-[25px] w-full max-w-[760px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto custom-scrollbar flex flex-col gap-[24px] text-start animate-in fade-in zoom-in-95 duration-150"
        data-node-id="1006:9955"
      >
        {/* Header */}
        <div className="border-b border-[#f1f5f9] dark:border-[#292b2f] pb-[17px] flex items-start justify-between gap-4 w-full">
          <div className="flex flex-col gap-[4px] min-w-0 flex-1">
            <h2
              id="create-prescription-title"
              className="text-[18px] font-bold text-[#0f172a] dark:text-[#fbfeff] leading-[28px]"
            >
              {messages["Create new prescription"]}
            </h2>
            <p className="text-[12px] font-normal text-[#64748b] dark:text-[#bacfd7] leading-[16px]">
              {
                messages[
                  "Record new clinical prescription, specify medications, and authorize pharmacy fulfillment."
                ]
              }
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-700 dark:hover:text-[#fbfeff] p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            aria-label={dict.common.actions.close}
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-[20px] w-full">
          {/* Prescription date */}
          <div className="flex flex-col gap-[4px] w-full">
            <label
              htmlFor="rx-prescription-date"
              className="text-[12px] font-semibold text-[#334155] dark:text-[#bacfd7] leading-[16px]"
            >
              {messages["Prescription date"]} *
            </label>
            <DatePicker
              id="rx-prescription-date"
              required
              value={prescriptionDate}
              onChange={(val) => setPrescriptionDate(val)}
            />
          </div>

          {/* Dynamic Medication Blocks */}
          {medications.map((med, idx) => (
            <div
              key={med.id}
              className="bg-[#f8fafc80] dark:bg-[#2b2b2b] border border-[#e2e8f0] dark:border-[#3f4042] rounded-[12px] p-[17px] flex flex-col gap-[16px] w-full"
            >
              {/* Medication Block Header */}
              <div className="border-b border-[#e2e8f0] dark:border-[#3f4042] pb-[9px] flex items-center justify-between gap-3 w-full">
                <div className="flex items-center gap-[6px]">
                  <Image
                    src="/assets/figma/updates/med-pill-icon.svg"
                    alt=""
                    width={14}
                    height={11}
                    unoptimized
                    className="h-[10.5px] w-[13.5px] shrink-0"
                  />
                  <span className="text-[12px] font-bold text-[#1e293b] dark:text-[#fbfeff] tracking-[0.6px] uppercase leading-[16px]">
                    {language === "ar"
                      ? `الدواء ${idx + 1}`
                      : `MEDICATION ${idx + 1}`}
                  </span>
                </div>

                {idx === 0 ? (
                  <span className="text-[11px] font-normal text-[#94a3b8] leading-[16.5px]">
                    {language === "ar"
                      ? "العلاج الأساسي"
                      : "Primary therapeutic agent"}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRemoveMedication(med.id)}
                    className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="size-3.5" />
                    <span>{messages.Remove}</span>
                  </button>
                )}
              </div>

              {/* Row A: Medication Name */}
              <div className="flex flex-col gap-[4px] w-full">
                <label
                  htmlFor={`rx-med-name-${med.id}`}
                  className="text-[12px] font-semibold text-[#334155] dark:text-[#bacfd7] leading-[16px]"
                >
                  {messages["Medication name"]} *
                </label>
                <input
                  id={`rx-med-name-${med.id}`}
                  type="text"
                  required
                  value={med.name}
                  onChange={(e) => updateMedication(med.id, "name", e.target.value)}
                  placeholder={
                    language === "ar"
                      ? "ابحث عن اسم الدواء أو المادة الفعالة مثل Lisinopril"
                      : "Search medication name or active substance e.g. Lisinopril"
                  }
                  className="bg-white dark:bg-[#3f4042] border border-[#cbd5e1] dark:border-[#4b5563] rounded-[8px] px-[13px] py-[10px] text-[14px] text-[#1e293b] dark:text-[#fbfeff] placeholder-[#94a3b8] focus:outline-none focus:border-[#078bde] w-full"
                />
              </div>

              {/* Row B: Dosage & Frequency */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-[16px] w-full">
                <div className="flex flex-col gap-[4px] min-w-0">
                  <label
                    htmlFor={`rx-med-dosage-${med.id}`}
                    className="text-[12px] font-semibold text-[#334155] dark:text-[#bacfd7] leading-[16px]"
                  >
                    {messages.Dosage} *
                  </label>
                  <input
                    id={`rx-med-dosage-${med.id}`}
                    type="text"
                    required
                    value={med.dosage}
                    onChange={(e) =>
                      updateMedication(med.id, "dosage", e.target.value)
                    }
                    placeholder={
                      language === "ar"
                        ? "مثال: 500 ملغ أو قرص واحد"
                        : "e.g. 1 tablet or 500 mg"
                    }
                    className="bg-white dark:bg-[#3f4042] border border-[#cbd5e1] dark:border-[#4b5563] rounded-[8px] px-[13px] py-[10px] text-[14px] text-[#1e293b] dark:text-[#fbfeff] placeholder-[#94a3b8] focus:outline-none focus:border-[#078bde] w-full"
                  />
                </div>

                <div className="flex flex-col gap-[4px] min-w-0">
                  <label
                    htmlFor={`rx-med-frequency-${med.id}`}
                    className="text-[12px] font-semibold text-[#334155] dark:text-[#bacfd7] leading-[16px]"
                  >
                    {messages.Frequency} *
                  </label>
                  <input
                    id={`rx-med-frequency-${med.id}`}
                    type="text"
                    required
                    value={med.frequency}
                    onChange={(e) =>
                      updateMedication(med.id, "frequency", e.target.value)
                    }
                    placeholder={
                      language === "ar"
                        ? "مثال: مرة يوميًا مع الطعام"
                        : "e.g. Once daily with meals"
                    }
                    className="bg-white dark:bg-[#3f4042] border border-[#cbd5e1] dark:border-[#4b5563] rounded-[8px] px-[13px] py-[10px] text-[14px] text-[#1e293b] dark:text-[#fbfeff] placeholder-[#94a3b8] focus:outline-none focus:border-[#078bde] w-full"
                  />
                </div>
              </div>

              {/* Row C: Quantity + Unit Type & Usage instructions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-[16px] w-full items-start">
                <div className="flex gap-[12px] items-start w-full">
                  <div className="flex flex-col gap-[4px] w-[86px] shrink-0">
                    <label
                      htmlFor={`rx-med-qty-${med.id}`}
                      className="text-[12px] font-semibold text-[#334155] dark:text-[#bacfd7] leading-[16px]"
                    >
                      {messages.Quantity} *
                    </label>
                    <input
                      id={`rx-med-qty-${med.id}`}
                      type="number"
                      min={1}
                      required
                      value={med.quantity}
                      onChange={(e) =>
                        updateMedication(med.id, "quantity", e.target.value)
                      }
                      placeholder={language === "ar" ? "30" : "e.g. 30"}
                      className="bg-white dark:bg-[#3f4042] border border-[#cbd5e1] dark:border-[#4b5563] rounded-[8px] px-[13px] py-[10px] text-[14px] text-[#1e293b] dark:text-[#fbfeff] placeholder-[#94a3b8] focus:outline-none focus:border-[#078bde] w-full"
                    />
                  </div>

                  <div className="flex flex-col gap-[4px] flex-1 min-w-0">
                    <label
                      htmlFor={`rx-med-unit-${med.id}`}
                      className="text-[12px] font-semibold text-[#334155] dark:text-[#bacfd7] leading-[16px]"
                    >
                      {messages["Unit Type"]} *
                    </label>
                    <select
                      id={`rx-med-unit-${med.id}`}
                      required
                      value={med.unitType}
                      onChange={(e) =>
                        updateMedication(med.id, "unitType", e.target.value)
                      }
                      className="bg-white dark:bg-[#3f4042] border border-[#cbd5e1] dark:border-[#4b5563] rounded-[8px] px-[11px] py-[10px] text-[14px] text-[#1e293b] dark:text-[#fbfeff] focus:outline-none focus:border-[#078bde] w-full cursor-pointer"
                    >
                      <option value="">{messages["Select unit"]}</option>
                      {UNIT_OPTIONS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unitLabels[unit]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-2 flex flex-col gap-[4px] w-full">
                  <label
                    htmlFor={`rx-med-instructions-${med.id}`}
                    className="text-[12px] font-semibold text-[#334155] dark:text-[#bacfd7] leading-[16px]"
                  >
                    {messages["Usage / administration instructions"]} *
                  </label>
                  <textarea
                    id={`rx-med-instructions-${med.id}`}
                    rows={2}
                    required
                    value={med.instructions}
                    onChange={(e) =>
                      updateMedication(med.id, "instructions", e.target.value)
                    }
                    placeholder={
                      language === "ar"
                        ? "أدخل التعليمات والاحتياطات والتداخلات الغذائية..."
                        : "Enter specific instructions, precautions, food interactions..."
                    }
                    className="bg-white dark:bg-[#3f4042] border border-[#cbd5e1] dark:border-[#4b5563] rounded-[8px] px-[13px] py-[9px] text-[14px] text-[#1e293b] dark:text-[#fbfeff] placeholder-[#94a3b8] focus:outline-none focus:border-[#078bde] w-full resize-y"
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Add Another Medication button */}
          <button
            type="button"
            onClick={handleAddMedication}
            className="border-2 border-dashed border-[#cbd5e1] dark:border-[#4b5563] hover:border-[#078bde] dark:hover:border-[#34d8e1] rounded-[8px] px-[18px] py-[12px] flex items-center justify-center gap-[8px] text-[14px] font-semibold text-[#475569] dark:text-[#bacfd7] hover:text-[#078bde] transition-colors cursor-pointer w-full"
          >
            <Plus className="size-[14px] shrink-0" />
            <span>{messages["Add Another Medication"]}</span>
          </button>

          {/* Helper Note */}
          <p className="text-[11px] font-normal text-[#64748b] dark:text-[#8b8b8b] leading-[16.5px]">
            {language === "ar"
              ? "* حقول مطلوبة • يتم التحقق من التفويض السريري وموافقة المريض قبل الصرف."
              : "* Required fields • Clinical authorization & patient consent verified before dispensing."}
          </p>

          {/* Validation / API Error */}
          {errorMessage && (
            <div
              role="alert"
              className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 rounded-[8px] px-4 py-3 text-[12px] font-medium text-rose-700 dark:text-rose-300 break-words [overflow-wrap:anywhere] whitespace-normal max-w-full"
            >
              {errorMessage}
            </div>
          )}

          {/* Submission actions */}
          <div className="flex flex-wrap items-center gap-[12px] w-full">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#078bde] hover:bg-[#0070c5] border border-[#078bde] rounded-[4px] px-[14px] py-[8px] text-[12px] font-bold text-white leading-[1.45] cursor-pointer transition-colors disabled:opacity-50"
            >
              {isSubmitting ? messages["Saving..."] : messages["Save prescription"]}
            </button>
            <button
              type="button"
              onClick={resetForm}
              disabled={isSubmitting}
              className="bg-white dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#4b5563] hover:bg-slate-50 dark:hover:bg-[#3f4042] rounded-[4px] px-[14px] py-[8px] text-[12px] font-bold text-[#01091e] dark:text-[#fbfeff] leading-[1.45] cursor-pointer transition-colors disabled:opacity-50"
            >
              {messages["Clear form"]}
            </button>
          </div>

          {/* Bottom Disclaimer */}
          <div className="border-t border-[#f1f5f9] dark:border-[#292b2f] pt-[13px] w-full">
            <p className="text-[12px] font-normal text-[#64748b] dark:text-[#8b8b8b] leading-[16px]">
              {language === "ar"
                ? "ستحصل الوصفات المنشأة حديثًا على معرّف وصفة فريد وتُصنّف قيد الانتظار حتى صرفها من صيدلية معتمدة."
                : "Newly created prescriptions will be assigned a unique Rx ID and marked Pending until dispensed by an authorized pharmacy."}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

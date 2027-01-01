"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Eye, Pencil, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import type { PatientLookupResult } from "@/features/shared/hooks/use-patient-lookup";

const ALL_CATEGORIES = [
  "Prescriptions",
  "OTC Dispensing",
  "Allergies",
  "Current Medications",
  "Chronic Conditions",
  "Lab Tests",
  "Radiology",
  "Medical History",
  "Past Medical History",
  "Previous Surgeries",
  "Diagnoses",
  "Consultations",
] as const;

interface PharmacistSelectedPatientCardProps {
  readonly patient: PatientLookupResult;
  readonly profileHref: string;
  readonly isRequestSent?: boolean;
  readonly onCancelSelection: () => void;
  readonly onSubmitRequest: (payload: {
    patientId: string;
    patientName: string;
    permission: "View" | "Edit";
    categories: string[];
  }) => Promise<boolean>;
}

/**
 * Figma Node 1200:9437 — Selected Patient Card in Pharmacist Find Patient,
 * paired with the inline Doctor-style Access Request permission & category selector.
 */
export function PharmacistSelectedPatientCard({
  patient,
  profileHref,
  isRequestSent = false,
  onCancelSelection,
  onSubmitRequest,
}: PharmacistSelectedPatientCardProps) {
  const { language } = useLanguage();
  const isAr = language === "ar";

  const [accessExpanded, setAccessExpanded] = useState(false);
  const [permission, setPermission] = useState<"View" | "Edit">("View");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "Prescriptions",
    "OTC Dispensing",
    "Allergies",
    "Current Medications",
  ]);
  const [submitting, setSubmitting] = useState(false);

  const initials = patient.name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const allSelected = selectedCategories.length === ALL_CATEGORIES.length;

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleSelectAll = () => {
    setSelectedCategories(allSelected ? [] : [...ALL_CATEGORIES]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCategories.length === 0) return;
    setSubmitting(true);
    try {
      const ok = await onSubmitRequest({
        patientId: patient.id,
        patientName: patient.name,
        permission,
        categories: selectedCategories,
      });
      if (ok) {
        setAccessExpanded(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-node-id="1200:9437"
      data-name="Selected patient"
      className="bg-[#f3f9fe] dark:bg-[#232b3b] border border-[#dde7ff] dark:border-[#292b2f] rounded-[12px] p-[16px] flex flex-col gap-[12px] items-start w-full animate-in fade-in duration-150 text-start"
    >
      {/* Selected patient header (1200:9438) */}
      <div
        data-node-id="1200:9438"
        className="flex items-center justify-between gap-2 w-full"
      >
        <p
          data-node-id="1200:9439"
          className="font-semibold text-[13px] leading-normal text-[#078bde] dark:text-[#34d8e1] whitespace-nowrap"
        >
          {isAr ? "المريض المحدد" : "Selected patient"}
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <div
            data-node-id="1200:9440"
            className="bg-[#44ef631a] dark:bg-emerald-950/60 px-[10px] py-[5px] rounded-[100px]"
          >
            <span
              data-node-id="1200:9441"
              className="font-semibold text-[11px] leading-[1.3] text-[#047857] dark:text-emerald-300 whitespace-nowrap"
            >
              {isRequestSent
                ? isAr
                  ? "تم إرسال الطلب"
                  : "Request sent"
                : isAr
                ? "محدد"
                : "Selected"}
            </span>
          </div>

          <button
            type="button"
            onClick={onCancelSelection}
            aria-label={isAr ? "إلغاء الاختيار" : "Cancel patient selection"}
            className="size-[24px] rounded-full border border-[#dde7ff] dark:border-[#3f4042] bg-white dark:bg-[#3f4042] text-[#64748b] dark:text-[#bacfd7] hover:text-[#02307d] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Patient summary (1200:9442) */}
      <div
        data-node-id="1200:9442"
        className="flex items-center gap-[12px] w-full"
      >
        {patient.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={patient.avatarUrl}
            alt={patient.name}
            data-node-id="1200:9443"
            className="size-[48px] rounded-[12px] object-cover shrink-0 border border-[#dde7ff] dark:border-[#3f4042]"
          />
        ) : (
          <div
            data-node-id="1200:9443"
            className="size-[48px] rounded-[12px] bg-[#dbeafe] dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#7cc1f3] font-bold text-[16px] flex items-center justify-center shrink-0"
          >
            {initials || "PT"}
          </div>
        )}

        <div
          data-node-id="1200:9447"
          className="flex-1 min-w-0 flex flex-col gap-[4px] items-start"
        >
          <p
            data-node-id="1200:9448"
            className="font-bold text-[16px] leading-[1.25] tracking-[-0.4px] text-[#02307d] dark:text-[#fbfeff] truncate w-full"
          >
            {patient.name}
          </p>
          <p
            data-node-id="1200:9449"
            dir="ltr"
            className="text-[13px] leading-[1.5] text-[#64748b] dark:text-[#bacfd7] font-mono truncate w-full text-start"
          >
            {patient.id}
          </p>
          <p
            data-node-id="1200:9450"
            className="text-[13px] leading-[1.5] text-[#64748b] dark:text-[#bacfd7] truncate w-full"
          >
            {patient.ageText} • {patient.sexText} • {patient.location}
          </p>
        </div>
      </div>

      {/* Actions and inline access request flow (1200:9451) */}
      <div data-node-id="1200:9451" className="flex flex-col gap-3 w-full">
        <div
          data-node-id="1200:9452"
          className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full"
        >
          <Link
            href={profileHref}
            data-node-id="1200:9453"
            className="bg-white dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#3f4042] hover:bg-slate-50 dark:hover:bg-[#3f4042] rounded-[8px] px-[14px] py-[10px] flex items-center justify-center text-[14px] font-semibold text-[#02307d] dark:text-[#fbfeff] transition-colors"
          >
            {isAr ? "عرض الملف" : "View Profile"}
          </Link>

          <button
            type="button"
            data-node-id="1200:9455"
            onClick={() => setAccessExpanded((prev) => !prev)}
            className="bg-[#078bde] hover:bg-[#0677bf] border border-[#078bde] rounded-[8px] px-[14px] py-[10px] flex items-center justify-center text-[14px] font-semibold text-white cursor-pointer transition-colors"
          >
            {accessExpanded
              ? isAr
                ? "إخفاء خيارات الوصول"
                : "Hide Access Options"
              : isAr
              ? "طلب صلاحية الوصول"
              : "Request Access"}
          </button>
        </div>

        {/* Inline Access Request Panel matching the Doctor SimpleAccessRequestCard UX */}
        {accessExpanded && (
          <form
            onSubmit={handleSubmit}
            data-node-id="1200:9457"
            className="pt-3 border-t border-[#dde7ff] dark:border-[#334155] flex flex-col gap-[12px] w-full animate-in fade-in duration-150"
          >
            <div className="flex items-center justify-between w-full gap-2">
              <p className="font-semibold text-[13px] text-[#02307d] dark:text-[#7cc1f3]">
                {isAr ? "مستوى الصلاحية" : "Permission level"}
              </p>
              <span className="text-[11px] font-medium text-[#64748b] dark:text-[#bacfd7]">
                {isAr ? "اختر قبل الإرسال" : "Choose before sending"}
              </span>
            </div>

            <div
              role="group"
              aria-label="Access permission level"
              className="grid grid-cols-1 sm:grid-cols-2 gap-[8px] w-full"
            >
              <button
                type="button"
                aria-pressed={permission === "View"}
                onClick={() => setPermission("View")}
                className={`flex items-center gap-2.5 px-[12px] py-[9px] rounded-[9px] border text-start cursor-pointer transition-all ${
                  permission === "View"
                    ? "bg-[#02307d] border-[#02307d] text-white shadow-xs"
                    : "bg-white dark:bg-[#2b2b2b] border-[#dde7ff] dark:border-[#4b5563] text-[#02307d] dark:text-[#7cc1f3] hover:border-[#078bde]"
                }`}
              >
                <Eye className="size-4 shrink-0" />
                <span className="flex flex-col min-w-0 flex-1">
                  <span className="text-[13px] font-semibold leading-tight">
                    {isAr ? "عرض" : "View"}
                  </span>
                  <span
                    className={`text-[11px] leading-tight mt-0.5 ${
                      permission === "View"
                        ? "text-sky-100"
                        : "text-[#64748b] dark:text-[#bacfd7]"
                    }`}
                  >
                    {isAr ? "قراءة السجلات فقط" : "Read-only access"}
                  </span>
                </span>
                {permission === "View" && <Check className="size-4 shrink-0" />}
              </button>

              <button
                type="button"
                aria-pressed={permission === "Edit"}
                onClick={() => setPermission("Edit")}
                className={`flex items-center gap-2.5 px-[12px] py-[9px] rounded-[9px] border text-start cursor-pointer transition-all ${
                  permission === "Edit"
                    ? "bg-[#02307d] border-[#02307d] text-white shadow-xs"
                    : "bg-white dark:bg-[#2b2b2b] border-[#dde7ff] dark:border-[#4b5563] text-[#02307d] dark:text-[#7cc1f3] hover:border-[#078bde]"
                }`}
              >
                <Pencil className="size-4 shrink-0" />
                <span className="flex flex-col min-w-0 flex-1">
                  <span className="text-[13px] font-semibold leading-tight">
                    {isAr ? "تعديل" : "Edit"}
                  </span>
                  <span
                    className={`text-[11px] leading-tight mt-0.5 ${
                      permission === "Edit"
                        ? "text-sky-100"
                        : "text-[#64748b] dark:text-[#bacfd7]"
                    }`}
                  >
                    {isAr
                      ? "قراءة وتحديث الفئات المعتمدة"
                      : "Read & write approved categories"}
                  </span>
                </span>
                {permission === "Edit" && <Check className="size-4 shrink-0" />}
              </button>
            </div>

            <p className="text-[11.5px] leading-[1.45] text-[#64748b] dark:text-[#bacfd7]">
              {isAr
                ? "يتيح العرض قراءة السجلات المصرح بها دون تغييرها. ويتيح التعديل تحديث الفئات التي يوافق عليها المريض فقط."
                : "View lets you read authorized records without changing them. Edit lets you add or update only the categories the patient approves."}
            </p>

            {/* Compact Scannable Categories Grid matching Doctor SimpleAccessRequestCard */}
            <div className="flex flex-col gap-[8px] w-full pt-1 border-t border-[#dde7ff] dark:border-[#334155]">
              <div className="flex items-center justify-between w-full gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <p className="font-semibold text-[13px] text-[#02307d] dark:text-[#7cc1f3] whitespace-nowrap">
                    {isAr ? "الفئات المطلوبة" : "Categories"}
                  </p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#e6f4ff] dark:bg-[#078bde]/20 text-[#02307d] dark:text-[#7cc1f3]">
                    {selectedCategories.length} / {ALL_CATEGORIES.length}{" "}
                    {isAr ? "محددة" : "selected"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="text-[12px] font-semibold text-[#078bde] dark:text-[#34d8e1] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  {allSelected
                    ? isAr
                      ? "إلغاء التحديد"
                      : "Clear all"
                    : isAr
                    ? "تحديد الكل"
                    : "Select all"}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-[8px] w-full">
                {ALL_CATEGORIES.map((cat) => {
                  const checked = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleCategory(cat)}
                      className={`w-full flex gap-[8px] items-center px-[10px] py-[8px] rounded-[8px] border text-start cursor-pointer transition-all ${
                        checked
                          ? "bg-[#e6f4ff] dark:bg-[#078bde]/20 border-[#078bde] text-[#02307d] dark:text-[#e0f2fe] font-semibold"
                          : "bg-white dark:bg-[#2b2b2b] border-[#dde7ff] dark:border-[#334155] text-[#475569] dark:text-[#cbd5e1] font-medium hover:border-[#078bde]/60 hover:text-[#02307d] dark:hover:text-white"
                      }`}
                    >
                      <span
                        className={`size-[15px] rounded-[4px] shrink-0 flex items-center justify-center transition-colors ${
                          checked
                            ? "bg-[#078bde] text-white"
                            : "bg-[#f8fafc] dark:bg-[#1e2433] border border-[#cbd5e1] dark:border-[#64748b]"
                        }`}
                      >
                        {checked && <Check className="size-3 stroke-[3]" />}
                      </span>
                      <span
                        className="flex-1 text-[12.5px] leading-[1.3] truncate"
                        title={cat}
                      >
                        {cat}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || selectedCategories.length === 0}
              className="bg-[#078bde] hover:bg-[#0079c3] disabled:opacity-50 border border-[#078bde] w-full flex items-center justify-center px-[16px] py-[11px] rounded-[9px] text-[13.5px] font-semibold text-white cursor-pointer transition-colors shadow-xs"
            >
              {submitting
                ? isAr
                  ? "جارٍ الإرسال..."
                  : "Sending..."
                : selectedCategories.length === 0
                ? isAr
                  ? "اختر فئة واحدة على الأقل"
                  : "Select at least 1 category"
                : isAr
                ? `إرسال طلب ${permission === "Edit" ? "تعديل" : "عرض"} (${selectedCategories.length})`
                : `Send ${permission} Request (${selectedCategories.length} ${selectedCategories.length === 1 ? "category" : "categories"})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

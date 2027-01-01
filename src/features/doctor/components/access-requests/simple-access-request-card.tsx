"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, Eye, Pencil, X } from "lucide-react";
import type { AccessPermissionMode, DoctorPatientResult } from "../../types/access";

const CATEGORY_LIST = [
  "Lab Tests",
  "Prescriptions",
  "OTC Dispensing",
  "Radiology",
  "Medical History",
  "Consultations",
  "Allergies",
  "Chronic Conditions",
  "Current Medications",
  "Previous Surgeries",
  "Past Medical History",
  "Diagnoses",
] as const;

interface SimpleAccessRequestCardProps {
  readonly patient: DoctorPatientResult;
  readonly onCancelSelection?: () => void;
  readonly onSubmitRequest: (payload: {
    patientId: string;
    patientName: string;
    patientPulseId: string;
    permission: AccessPermissionMode;
    categories: string[];
    reason: string;
  }) => Promise<boolean>;
}

/**
 * Figma Node 1041:15839 — Selected Patient Permission & Category Card
 * Exact match for layout, colors, spacing, typography, states, and assets.
 */
export function SimpleAccessRequestCard({
  patient,
  onCancelSelection,
  onSubmitRequest,
}: SimpleAccessRequestCardProps) {
  const [permission, setPermission] = useState<AccessPermissionMode>("View");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "Lab Tests",
    "Prescriptions",
  ]);
  const [submitting, setSubmitting] = useState(false);

  const allSelected = selectedCategories.length === CATEGORY_LIST.length;

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleSelectAll = () => {
    setSelectedCategories(allSelected ? [] : [...CATEGORY_LIST]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCategories.length === 0) return;
    setSubmitting(true);
    try {
      await onSubmitRequest({
        patientId: patient.id || patient.pulseId,
        patientName: patient.name,
        patientPulseId: patient.pulseId,
        permission,
        categories: selectedCategories,
        reason: "",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const showFigmaSampleAvatar =
    patient.pulseId === "PID-8924-EGY" || patient.id === "p-1";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#f3f9fe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] border-solid flex flex-col gap-[12px] items-start p-[16px] relative rounded-[12px] w-full animate-in fade-in duration-150 text-start"
      data-node-id="1041:15839"
      data-name="Selected patient"
    >
      {/* Selected patient header (Figma 1041:15840) */}
      <div
        className="flex items-center justify-between w-full gap-2"
        data-node-id="1041:15840"
        data-name="Selected patient header"
      >
        <p
          className="font-semibold text-[13px] leading-normal text-[#078bde] dark:text-[#34d8e1] whitespace-nowrap"
          data-node-id="1041:15841"
        >
          Selected patient
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="bg-[#44ef631a] dark:bg-emerald-950/60 flex items-center px-[10px] py-[5px] rounded-[100px] shrink-0"
            data-node-id="1041:15842"
            data-name="Selected badge"
          >
            <span
              className="font-semibold text-[11px] leading-[1.3] text-[#047857] dark:text-emerald-300 whitespace-nowrap"
              data-node-id="1041:15843"
            >
              Selected
            </span>
          </div>
          {onCancelSelection && (
            <button
              type="button"
              onClick={onCancelSelection}
              aria-label="Cancel patient selection"
              title="Cancel selection"
              className="size-[24px] rounded-full border border-[#dde7ff] dark:border-[#3f4042] bg-white dark:bg-[#3f4042] text-[#64748b] dark:text-[#bacfd7] hover:text-[#02307d] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Patient summary (Figma 1041:15844) */}
      <div
        className="flex gap-[12px] items-center w-full"
        data-node-id="1041:15844"
        data-name="Patient summary"
      >
        {showFigmaSampleAvatar ? (
          <div
            className="relative rounded-[12px] shrink-0 size-[48px] overflow-hidden"
            data-node-id="1041:15845"
            data-name="Patient photo"
          >
            <Image
              src="/assets/doctor/find-patient/selected-patient-1041.png"
              alt={patient.name}
              width={48}
              height={48}
              className="object-cover rounded-[12px] size-[48px]"
            />
          </div>
        ) : (
          <div
            className={`${patient.avatarBg} flex items-center justify-center rounded-[12px] shrink-0 size-[48px]`}
            data-node-id="1041:15845"
            data-name="Patient photo"
          >
            <span className={`font-bold text-[16px] ${patient.avatarText}`}>
              {patient.initials}
            </span>
          </div>
        )}

        <div
          className="flex flex-1 flex-col gap-[4px] items-start min-w-0"
          data-node-id="1041:15846"
          data-name="Patient details"
        >
          <p
            className="font-bold leading-[1.25] text-[16px] text-[#02307d] dark:text-[#7cc1f3] tracking-[-0.4px] w-full truncate"
            data-node-id="1041:15847"
          >
            {patient.name}
          </p>
          <p
            className="font-normal leading-[1.5] text-[#64748b] dark:text-[#bacfd7] text-[13px] w-full truncate"
            data-node-id="1041:15848"
          >
            Pulse ID: {patient.pulseId}
          </p>
          <p
            className="font-normal leading-[1.5] text-[#64748b] dark:text-[#bacfd7] text-[13px] w-full truncate"
            data-node-id="1041:15849"
          >
            {patient.age} • {patient.sex}
          </p>
        </div>
      </div>

      {/* Permission Level Section (Compact segmented View/Edit selector) */}
      <div
        className="flex flex-col gap-[8px] items-start w-full pt-1 border-t border-[#dde7ff] dark:border-[#3f4042]"
        data-node-id="1041:15850"
      >
        <div className="flex items-center justify-between w-full gap-2">
          <p
            className="font-semibold leading-normal text-[13px] text-[#02307d] dark:text-[#7cc1f3] whitespace-nowrap"
            data-node-id="1041:15851"
          >
            Permission level
          </p>
          <span className="text-[11px] font-medium text-[#64748b] dark:text-[#bacfd7]">
            Choose before sending
          </span>
        </div>

        <div
          role="group"
          aria-label="Access permission level"
          className="grid grid-cols-1 sm:grid-cols-2 gap-[8px] w-full"
          data-node-id="1041:15852"
          data-name="Permission options"
        >
          <button
            type="button"
            aria-pressed={permission === "View"}
            onClick={() => setPermission("View")}
            className={`flex items-center gap-2.5 px-[12px] py-[9px] rounded-[9px] border text-start cursor-pointer transition-all ${
              permission === "View"
                ? "bg-[#02307d] border-[#02307d] text-white shadow-xs"
                : "bg-white dark:bg-[#3f4042] border-[#dde7ff] dark:border-[#4b5563] text-[#02307d] dark:text-[#7cc1f3] hover:border-[#078bde]"
            }`}
            data-node-id="1041:15853"
            data-name="View option"
          >
            <Eye className="size-4 shrink-0" />
            <span className="flex flex-col min-w-0 flex-1">
              <span className="text-[13px] font-semibold leading-tight">View</span>
              <span
                className={`text-[11px] leading-tight mt-0.5 ${
                  permission === "View" ? "text-sky-100" : "text-[#64748b] dark:text-[#bacfd7]"
                }`}
              >
                Read-only access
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
                : "bg-white dark:bg-[#3f4042] border-[#dde7ff] dark:border-[#4b5563] text-[#02307d] dark:text-[#7cc1f3] hover:border-[#078bde]"
            }`}
            data-node-id="1041:15854"
            data-name="Edit option"
          >
            <Pencil className="size-4 shrink-0" />
            <span className="flex flex-col min-w-0 flex-1">
              <span className="text-[13px] font-semibold leading-tight">Edit</span>
              <span
                className={`text-[11px] leading-tight mt-0.5 ${
                  permission === "Edit" ? "text-sky-100" : "text-[#64748b] dark:text-[#bacfd7]"
                }`}
              >
                Read &amp; write approved categories
              </span>
            </span>
            {permission === "Edit" && <Check className="size-4 shrink-0" />}
          </button>
        </div>

        <p
          className="font-normal leading-[1.45] text-[#64748b] dark:text-[#bacfd7] text-[11.5px] w-full"
          data-node-id="1041:15857"
        >
          View lets you read authorized records without changing them. Edit lets you add or update only the categories the patient approves.
        </p>
      </div>

      {/* Categories Section — Compact Scannable Chip/Tile Grid */}
      <div
        className="flex flex-col gap-[8px] items-start w-full pt-1 border-t border-[#dde7ff] dark:border-[#3f4042]"
        data-node-id="1041:15858"
      >
        <div className="flex items-center justify-between w-full gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <p
              className="font-semibold leading-normal text-[13px] text-[#02307d] dark:text-[#7cc1f3] whitespace-nowrap"
              data-node-id="1041:15859"
            >
              Categories
            </p>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#e6f4ff] dark:bg-[#078bde]/20 text-[#02307d] dark:text-[#7cc1f3]">
              {selectedCategories.length} / {CATEGORY_LIST.length} selected
            </span>
          </div>

          <button
            type="button"
            onClick={toggleSelectAll}
            className="text-[12px] font-semibold text-[#078bde] dark:text-[#34d8e1] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            data-node-id="1041:15880"
          >
            {allSelected ? "Clear all" : "Select all"}
          </button>
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-3 gap-[8px] w-full"
          data-node-id="1041:15860"
          data-name="Category grid"
        >
          {CATEGORY_LIST.map((cat) => (
            <CategoryCheckboxTile
              key={cat}
              label={cat}
              checked={selectedCategories.includes(cat)}
              onClick={() => toggleCategory(cat)}
            />
          ))}
        </div>
      </div>

      {/* Primary Submit Action at bottom after choosing permission & categories */}
      <div className="w-full pt-1">
        <button
          type="submit"
          disabled={submitting || selectedCategories.length === 0}
          className="bg-[#078bde] hover:bg-[#0079c3] disabled:opacity-50 border border-[#078bde] w-full flex items-center justify-center px-[16px] py-[11px] rounded-[9px] text-[13.5px] font-semibold leading-normal text-white cursor-pointer transition-colors shadow-xs"
          data-node-id="1041:15855"
          data-name="Send Access Request"
        >
          <span className="whitespace-nowrap" data-node-id="1041:15856">
            {submitting
              ? "Sending..."
              : selectedCategories.length === 0
              ? "Select at least 1 category"
              : `Send ${permission} Request (${selectedCategories.length} ${selectedCategories.length === 1 ? "category" : "categories"})`}
          </span>
        </button>
      </div>
    </form>
  );
}

function CategoryCheckboxTile({
  label,
  checked,
  onClick,
  nodeId,
}: {
  readonly label: string;
  readonly checked: boolean;
  readonly onClick: () => void;
  readonly nodeId?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      data-node-id={nodeId}
      className={`w-full flex gap-[8px] items-center px-[10px] py-[8px] rounded-[8px] border text-start cursor-pointer transition-all ${
        checked
          ? "bg-[#e6f4ff] dark:bg-[#078bde]/20 border-[#078bde] text-[#02307d] dark:text-[#e0f2fe] font-semibold"
          : "bg-white dark:bg-[#3f4042] border-[#dde7ff] dark:border-[#4b5563] text-[#475569] dark:text-[#cbd5e1] font-medium hover:border-[#078bde]/60 hover:text-[#02307d] dark:hover:text-white"
      }`}
    >
      <span
        className={`size-[15px] rounded-[4px] shrink-0 flex items-center justify-center transition-colors ${
          checked
            ? "bg-[#078bde] text-white"
            : "bg-[#f8fafc] dark:bg-[#2b2b2b] border border-[#cbd5e1] dark:border-[#64748b]"
        }`}
      >
        {checked && <Check className="size-3 stroke-[3]" />}
      </span>
      <span className="flex-1 text-[12.5px] leading-[1.3] truncate" title={label}>
        {label}
      </span>
    </button>
  );
}

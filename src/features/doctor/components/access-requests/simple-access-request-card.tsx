"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import type { AccessPermissionMode, DoctorPatientResult } from "../../types/access";

const CATEGORY_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["Lab Tests", "Prescriptions"],
  ["OTC Dispensing", "Radiology"],
  ["Medical History", "Consultations"],
  ["Allergies", "Chronic Conditions"],
];
const FULL_WIDTH_CATEGORY = "Diagnoses";
const ALL_CATEGORIES = [
  "Lab Tests",
  "Prescriptions",
  "OTC Dispensing",
  "Radiology",
  "Medical History",
  "Consultations",
  "Allergies",
  "Chronic Conditions",
  FULL_WIDTH_CATEGORY,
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

      {/* Permission & Submit Row (Figma 1041:15850) */}
      <div
        className="flex flex-col gap-[12px] items-start w-full"
        data-node-id="1041:15850"
      >
        <p
          className="font-semibold leading-normal text-[13px] text-[#02307d] dark:text-[#7cc1f3] whitespace-nowrap"
          data-node-id="1041:15851"
        >
          Permission
        </p>

        <div
          className="flex flex-col sm:flex-row gap-[8px] items-stretch sm:items-start w-full"
          data-node-id="1041:15852"
          data-name="Permission options"
        >
          <button
            type="button"
            onClick={() => setPermission((p) => (p === "View" ? "Edit" : "View"))}
            title="Click to switch between View and Edit permission"
            className={`flex-1 flex items-center justify-center min-w-px px-[14px] py-[10px] rounded-[8px] border text-[14px] font-semibold leading-normal cursor-pointer transition-colors ${
              permission === "Edit"
                ? "bg-[#02307d] border-[#02307d] text-white"
                : "bg-white dark:bg-[#3f4042] border-[#dde7ff] dark:border-[#4b5563] text-[#02307d] dark:text-[#7cc1f3] hover:bg-slate-50"
            }`}
            data-node-id="1041:15853"
            data-name="Edit option"
          >
            <span className="whitespace-nowrap" data-node-id="1041:15854">
              {permission}
            </span>
          </button>

          <button
            type="submit"
            disabled={submitting || selectedCategories.length === 0}
            className="bg-[#078bde] hover:bg-[#0079c3] disabled:opacity-50 border border-[#078bde] flex-1 flex items-center justify-center min-w-px px-[14px] py-[10px] rounded-[8px] text-[14px] font-semibold leading-normal text-white cursor-pointer transition-colors"
            data-node-id="1041:15855"
            data-name="View option"
          >
            <span className="whitespace-nowrap" data-node-id="1041:15856">
              {submitting ? "Sending..." : "Send Access Request"}
            </span>
          </button>
        </div>

        <p
          className="font-normal leading-[1.5] text-[#64748b] dark:text-[#bacfd7] text-[12px] w-full"
          data-node-id="1041:15857"
        >
          View lets you read the authorized records without changing them. Edit lets you update only the categories the patient approves.
        </p>
      </div>

      {/* Categories Section (Figma 1041:15858) */}
      <div
        className="flex flex-col gap-[12px] items-start w-full"
        data-node-id="1041:15858"
      >
        <p
          className="font-semibold leading-normal text-[13px] text-[#02307d] dark:text-[#7cc1f3] whitespace-nowrap"
          data-node-id="1041:15859"
        >
          Categories
        </p>

        <div
          className="flex flex-col gap-[12px] items-start w-full"
          data-node-id="1041:15860"
          data-name="Category grid"
        >
          {/* Row: Select all (Figma 1041:15879) */}
          <button
            type="button"
            onClick={toggleSelectAll}
            className={`w-full flex gap-[10px] items-center p-[12px] rounded-[10px] border text-start cursor-pointer transition-colors ${
              allSelected
                ? "bg-[#078bde] border-[#078bde] text-white font-semibold"
                : "bg-[rgba(192,202,227,0.1)] dark:bg-[#3f4042]/60 border-[rgba(2,48,125,0.55)] dark:border-[#7cc1f3]/50 text-[#02307d] dark:text-[#7cc1f3] font-normal"
            }`}
            data-node-id="1041:15880"
          >
            <span
              className={`size-[18px] rounded-[6px] shrink-0 flex items-center justify-center ${
                allSelected
                  ? "bg-white"
                  : "bg-[#fbfeff] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#4b5563]"
              }`}
              data-node-id="1041:15881"
            >
              {allSelected && (
                <Image
                  src="/assets/doctor/find-patient/check-1041.svg"
                  alt=""
                  width={12}
                  height={12}
                  className="size-[12px]"
                />
              )}
            </span>
            <span className="flex-1 text-[14px] leading-normal" data-node-id="1041:15882">
              Select all
            </span>
          </button>

          {/* 2-Column Category Pairs */}
          {CATEGORY_PAIRS.map((pair, idx) => (
            <div
              key={pair[0]}
              className="grid grid-cols-1 sm:grid-cols-2 gap-[12px] w-full"
              data-node-id={idx === 0 ? "1041:15861" : "1041:15872"}
            >
              {pair.map((cat) => {
                const checked = selectedCategories.includes(cat);
                return (
                  <CategoryCheckboxTile
                    key={cat}
                    label={cat}
                    checked={checked}
                    onClick={() => toggleCategory(cat)}
                  />
                );
              })}
            </div>
          ))}

          {/* Full-width bottom category: Diagnoses (Figma 1041:15883) */}
          <CategoryCheckboxTile
            label={FULL_WIDTH_CATEGORY}
            checked={selectedCategories.includes(FULL_WIDTH_CATEGORY)}
            onClick={() => toggleCategory(FULL_WIDTH_CATEGORY)}
            nodeId="1041:15883"
          />
        </div>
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
      className={`w-full flex gap-[10px] items-center p-[12px] rounded-[10px] border text-start cursor-pointer transition-colors ${
        checked
          ? "bg-[#078bde] border-[#078bde] text-white font-semibold"
          : "bg-white dark:bg-[#3f4042] border-[#dde7ff] dark:border-[#292b2f] text-[#02307d] dark:text-[#7cc1f3] font-normal hover:border-[#b8d1ff]"
      }`}
    >
      <span
        className={`size-[18px] rounded-[6px] shrink-0 flex items-center justify-center ${
          checked
            ? "bg-white"
            : "bg-[#eaedf6] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#4b5563]"
        }`}
      >
        {checked && (
          <Image
            src="/assets/doctor/find-patient/check-1041.svg"
            alt=""
            width={12}
            height={12}
            className="size-[12px]"
          />
        )}
      </span>
      <span className="flex-1 text-[14px] leading-normal">{label}</span>
    </button>
  );
}

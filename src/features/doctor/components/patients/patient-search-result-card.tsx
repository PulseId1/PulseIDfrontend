"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckSquare, Square } from "lucide-react";
import type { AccessPermissionMode, DoctorPatientResult } from "../../types/access";
import { SimpleAccessRequestCard } from "../access-requests/simple-access-request-card";

interface PatientSearchResultCardProps {
  readonly patient: DoctorPatientResult;
  readonly isSelected: boolean;
  readonly isPending: boolean;
  readonly onToggleSelect: () => void;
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
 * Figma 1041:15577 normal search result card with explicit "Select" button.
 * Clicking Select switches the card seamlessly into Figma 1041:15838 selection mode.
 */
export function PatientSearchResultCard({
  patient,
  isSelected,
  isPending,
  onToggleSelect,
  onSubmitRequest,
}: PatientSearchResultCardProps) {
  if (isSelected) {
    return (
      <SimpleAccessRequestCard
        patient={patient}
        onCancelSelection={onToggleSelect}
        onSubmitRequest={onSubmitRequest}
      />
    );
  }

  const isConsentReq = !patient.hasAccess;
  const effectivePending = isPending || patient.isPending;

  return (
    <div
      className="border border-[#dde7ff] dark:border-[#292b2f] flex flex-col gap-[20px] p-5 sm:p-[24px] rounded-[16px] shadow-[0px_2px_4px_0px_rgba(2,48,125,0.03)] w-full bg-white dark:bg-[#3f4042] hover:border-[#b8d1ff] transition-colors"
      data-node-id="1041:15577"
      data-name="Patient result"
    >
      {/* Overview header */}
      <div className="flex flex-wrap sm:flex-nowrap gap-[16px] items-center w-full">
        <div
          className={`${patient.avatarBg} flex items-center justify-center rounded-[12px] shrink-0 size-[48px]`}
        >
          <span className={`font-bold text-[17px] ${patient.avatarText}`}>
            {patient.initials}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-[4px] min-w-0">
          <h3 className="font-bold leading-[1.25] text-[18px] text-[#02307d] dark:text-[#7cc1f3] tracking-[-0.4px] truncate">
            {patient.name}
          </h3>
          <p className="text-[#64748b] dark:text-[#bacfd7] text-[12px] truncate">
            Patient ID: {patient.pulseId}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`${patient.statusBg} px-[10px] py-[5px] rounded-full font-semibold text-[11px] ${patient.statusTextColor} whitespace-nowrap`}
          >
            {effectivePending ? "Pending approval" : patient.statusText}
          </span>

          {!patient.hasAccess && !effectivePending && (
            <button
              type="button"
              onClick={onToggleSelect}
              aria-pressed={isSelected}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#078bde] text-[#078bde] dark:text-[#34d8e1] hover:bg-[#f3f9fe] dark:hover:bg-[#2b2b2b] text-[12px] font-semibold cursor-pointer transition-colors"
            >
              {isSelected ? (
                <CheckSquare className="w-3.5 h-3.5" />
              ) : (
                <Square className="w-3.5 h-3.5" />
              )}
              Select
            </button>
          )}
        </div>
      </div>

      {/* Demographics */}
      <div className="grid grid-cols-3 gap-4 max-w-md w-full">
        <div className="flex flex-col gap-1">
          <span className="text-[#64748b] dark:text-[#bacfd7] text-[12px]">Age</span>
          <span className="font-semibold text-[14px] text-[#02307d] dark:text-[#7cc1f3]">
            {patient.age}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[#64748b] dark:text-[#bacfd7] text-[12px]">Sex</span>
          <span className="font-semibold text-[14px] text-[#02307d] dark:text-[#7cc1f3]">
            {patient.sex}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[#64748b] dark:text-[#bacfd7] text-[12px]">Location</span>
          <span className="font-semibold text-[14px] text-[#02307d] dark:text-[#7cc1f3]">
            {patient.location}
          </span>
        </div>
      </div>

      {/* Footer actions */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-0 items-start sm:items-center justify-between w-full pt-3 border-t border-slate-100 dark:border-[#292b2f]">
        <div className="flex gap-[8px] items-center">
          <Image
            src={
              isConsentReq
                ? "/assets/doctor/find-patient/imgIcon4.svg"
                : "/assets/check-verified-filled.svg"
            }
            alt={isConsentReq ? "Private status" : "Verified status"}
            width={16}
            height={16}
            className="size-[16px] object-contain"
          />
          <p className="text-[#64748b] dark:text-[#bacfd7] text-[13px]">
            {isConsentReq ? "Medical details remain private" : "Patient identity verified"}
          </p>
        </div>

        {patient.hasAccess ? (
          <Link
            href={
              patient.pulseId && patient.pulseId !== "—"
                ? `/doctor/patient/${encodeURIComponent(patient.pulseId)}`
                : `/doctor/patient/${encodeURIComponent(patient.id)}`
            }
            className="bg-[#078bde] border border-[#078bde] flex gap-[8px] items-center justify-center min-h-[42px] px-[16px] py-[10px] rounded-[8px] hover:bg-[#0079c3] transition-colors text-white shadow-xs"
          >
            <span className="font-semibold text-[14px] whitespace-nowrap">
              View Medical Profile
            </span>
            <Image
              src="/assets/doctor/find-patient/imgArrowRight.svg"
              alt=""
              width={16}
              height={16}
              className="size-[16px] object-contain"
            />
          </Link>
        ) : (
          <button
            type="button"
            disabled={effectivePending}
            onClick={onToggleSelect}
            className="bg-[#f3f9fe] dark:bg-[#2b2b2b] border border-[#dde7ff] dark:border-[#292b2f] flex gap-[8px] items-center justify-center min-h-[42px] px-[16px] py-[10px] rounded-[8px] hover:bg-[#e0efff] dark:hover:bg-[#078bde]/25 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-default text-[#078bde] dark:text-[#34d8e1]"
          >
            <span className="font-semibold text-[14px] whitespace-nowrap">
              {effectivePending ? "Request Pending" : "Request Access"}
            </span>
            {!effectivePending && (
              <Image
                src="/assets/doctor/find-patient/imgArrowRight1.svg"
                alt=""
                width={16}
                height={16}
                className="size-[16px] object-contain"
              />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AccessRequestItem } from "@/lib/api/types";
import { ShieldOff, X, Eye, Check, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate } from "@/lib/i18n/formatters";

interface RevokeAccessModalProps {
  readonly request: AccessRequestItem | null;
  readonly patientName?: string;
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onConfirm: () => void;
}

/**
 * Revoke Access Confirmation Modal
 * EXACT implementation of Figma Node 583:5457 (600px wide, authentic layout, icons & typography)
 */
export function RevokeAccessModal({
  request,
  patientName = "Authenticated Patient",
  isOpen,
  onClose,
  onConfirm,
}: RevokeAccessModalProps) {
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  if (!isOpen || !request) return null;

  const avatarSrc = request.avatarUrl || "/assets/doctor/dr-laila-mostafa.png";
  const currentImgKey = `${request.id}:${avatarSrc}`;
  const imgFailed = failedKey === currentImgKey;

  const initials =
    request.doctorName
      ?.replace(/^Dr\.\s*/i, "")
      .split(/\s+/)
      .map((n) => n[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "DR";

  const doctorShortName = request.doctorName.startsWith("Dr. ")
    ? request.doctorName.split(" ").slice(0, 2).join(" ")
    : request.doctorName;

  const translateCategory = (category: string) => {
    switch (category) {
      case "Medical History":
        return messages["Medical History"];
      case "Lab Tests":
        return messages["Lab Tests"];
      case "Prescriptions":
        return messages.Prescriptions;
      case "Allergies":
        return messages.Allergies;
      case "Diagnoses & Conditions":
        return messages["Diagnoses & Conditions"];
      case "Medical Records":
        return messages["Medical Records"];
      default:
        return category;
    }
  };

  const approvedLabel =
    request.approvedDate || request.requestedDate
      ? formatDate(request.approvedDate || request.requestedDate, language)
      : messages.Active;

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex justify-center items-start p-4 sm:p-6 overflow-y-auto custom-scrollbar pt-16 sm:pt-20 pb-8 sm:pb-12"
      style={{ fontFamily: "var(--font-inter, Inter), sans-serif" }}
    >
      <div
        className="relative w-full max-w-[600px] bg-white dark:bg-[#3f4042] rounded-[16px] p-[24px] sm:p-[32px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] border border-[#D8DFEB] dark:border-[#292b2f] text-start flex flex-col gap-[24px] animate-in fade-in zoom-in-95 duration-200"
        data-node-id="583:5457"
        data-name="Revoke access confirmation"
      >
        {/* Dialog Header (Figma Node 583:5458) */}
        <div className="flex flex-col gap-[16px] items-start w-full" data-node-id="583:5458" data-name="Dialog header">
          <div className="flex items-center justify-between w-full" data-node-id="583:5459" data-name="Dialog controls">
            <div className="bg-[#FFF0F0] dark:bg-rose-950/60 flex items-center justify-center rounded-[12px] size-[48px] shrink-0" data-node-id="583:5460" data-name="Purpose icon">
              <ShieldOff className="size-[24px] text-[#B93838] dark:text-rose-400" data-node-id="583:5461" />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="size-[28px] rounded-md flex items-center justify-center text-[#667085] dark:text-[#8b8b8b] hover:text-[#01091E] dark:hover:text-[#fbfeff] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
              data-node-id="583:5463"
              aria-label={messages["Close dialog"]}
            >
              <X className="size-[20px]" />
            </button>
          </div>
          <div className="flex flex-col gap-[8px] items-start w-full" data-node-id="583:5465" data-name="Dialog introduction">
            <h3 className="font-heading font-bold text-[24px] sm:text-[26px] leading-[1.25] text-[#01091E] dark:text-[#fbfeff] w-full" data-node-id="583:5466">
              {interpolate(messages["Revoke {doctor}'s access?"], { doctor: doctorShortName })}
            </h3>
            <p className="font-sans font-normal text-[14px] leading-[1.5] text-[#41474F] dark:text-[#bacfd7] w-full" data-node-id="583:5467">
              {messages["End this doctor's permission to view your shared health information."]}
            </p>
          </div>
        </div>

        {/* Request Summary (Figma Node 583:5468) */}
        <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] flex flex-col gap-[16px] items-start p-[16px] rounded-[8px] w-full border border-[#E9EFF8] dark:border-[#292b2f]" data-node-id="583:5468" data-name="Request summary">
          <div className="flex gap-[12px] items-center w-full" data-node-id="583:5469" data-name="Doctor profile">
            <div className="rounded-[100px] size-[52px] relative overflow-hidden bg-[#EFF6FF] dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] shrink-0 flex items-center justify-center" data-node-id="583:5470" data-name="Profile photo">
              {!imgFailed ? (
                <Image
                  src={avatarSrc}
                  alt={request.doctorName}
                  fill
                  unoptimized
                  className="object-cover"
                  onError={() => setFailedKey(currentImgKey)}
                />
              ) : (
                <span className="text-sm font-bold text-[#078BDE] dark:text-[#34d8e1] select-none">
                  {initials}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-[2px] items-start" data-node-id="583:5471" data-name="Professional identity">
              <p className="font-heading font-bold text-[18px] text-[#01091E] dark:text-[#fbfeff] leading-normal" data-node-id="583:5472">
                {request.doctorName}
              </p>
              <p className="font-sans font-normal text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-normal" data-node-id="583:5473">
                {request.doctorSpecialty}
              </p>
              <p className="font-sans font-normal text-[12px] text-[#667085] dark:text-[#8b8b8b] leading-normal" data-node-id="583:5474">
                {request.hospitalClinic}
              </p>
            </div>
          </div>
          <div className="flex items-start justify-between w-full" data-node-id="583:5475" data-name="Request state">
            <div className="bg-[#EFF8FE] dark:bg-[#078bde]/15 flex gap-[5px] items-center px-[9px] py-[5px] rounded-[4px]" data-node-id="583:5476" data-name="Permission">
              <Eye className="size-[14px] text-[#02307D] dark:text-[#7cc1f3]" data-node-id="583:5477" />
              <p className="font-sans font-semibold text-[12px] text-[#02307D] dark:text-[#7cc1f3] whitespace-nowrap leading-normal" data-node-id="583:5479">
                {request.permissionLevel === "Edit permission"
                  ? messages["Edit permission"]
                  : request.permissionLevel === "View permission"
                    ? messages["View permission"]
                    : request.permissionLevel || messages["View permission"]}
              </p>
            </div>
            <div className="bg-[#EAF7EF] dark:bg-emerald-950/60 flex gap-[5px] items-center px-[10px] py-[5px] rounded-[100px]" data-node-id="583:5480" data-name="Request status">
              <Check className="size-[13px] text-[#16734E] dark:text-emerald-300" data-node-id="583:5481" />
              <p className="font-sans font-semibold text-[12px] text-[#16734E] dark:text-emerald-300 whitespace-nowrap leading-normal" data-node-id="583:5483">
                {messages.Active}
              </p>
            </div>
          </div>
          <p className="font-sans font-normal text-[12px] leading-[1.5] text-[#667085] dark:text-[#8b8b8b] w-full" data-node-id="583:5484">
            {request.requestId} · {messages.Approved} {approvedLabel} · {messages.Patient}: {patientName === "Authenticated Patient" ? messages["Authenticated Patient"] : patientName}
          </p>
        </div>

        {/* Active Sharing Scope (Figma Node 583:5485) */}
        <div className="flex flex-col gap-[8px] items-start leading-[1.5] w-full" data-node-id="583:5485" data-name="Active sharing scope">
          <p className="font-heading font-bold text-[14px] text-[#01091E] dark:text-[#fbfeff] w-full" data-node-id="583:5486">
            {messages["Active sharing scope"]}
          </p>
          <p className="font-sans font-normal text-[12px] text-[#667085] dark:text-[#bacfd7] w-full" data-node-id="583:5487">
            {interpolate(messages["Access will end for all {count} currently shared categories:"], { count: request.permissions.length })}
          </p>
          <div className="flex flex-wrap items-center gap-[6px] w-full" data-node-id="583:5488">
            {request.permissions.map((perm) => (
              <span
                key={perm.category}
                className="bg-[#F0F2F6] dark:bg-[#2b2b2b] px-[8px] py-[3px] rounded-[4px] text-[12px] font-semibold text-[#02307D] dark:text-[#7cc1f3]"
              >
                {translateCategory(perm.category)}
              </span>
            ))}
          </div>
          <p className="font-sans font-normal text-[12px] text-[#667085] dark:text-[#8b8b8b] w-full" data-node-id="583:5497">
            {messages["Reason:"]} {request.reasonForAccess || messages["Clinical Record"]}
          </p>
        </div>

        {/* Patient Control Notice (Figma Node 583:5498) */}
        <div className="bg-[#FFF0F0] dark:bg-rose-950/60 flex gap-[12px] items-start p-[16px] rounded-[8px] w-full border border-[#FFDADA] dark:border-rose-800/60" data-node-id="583:5498" data-name="Patient control notice">
          <AlertTriangle className="size-[20px] text-[#B93838] dark:text-rose-400 shrink-0 mt-0.5" data-node-id="583:5499" />
          <div className="flex flex-1 flex-col gap-[4px] items-start leading-[1.5]" data-node-id="583:5501" data-name="Notice content">
            <p className="font-sans font-semibold text-[13px] text-[#B93838] dark:text-rose-300 w-full" data-node-id="583:5502">
              {messages["Access stops immediately"]}
            </p>
            <p className="font-sans font-normal text-[12px] text-[#41474F] dark:text-rose-200/90 w-full" data-node-id="583:5503">
              {interpolate(messages["{doctor} will no longer be able to open these records through Pulse ID. The request will be marked Revoked in your history, and the doctor will be notified."], { doctor: doctorShortName })}
            </p>
          </div>
        </div>

        <p className="font-sans font-normal text-[13px] leading-[1.5] text-[#01091E] dark:text-[#bacfd7] w-full" data-node-id="583:5504">
          {messages["Revoking access does not remove copies already downloaded or information already used in your care. New access will require a new request and your approval."]}
        </p>

        {/* Confirmation Actions (Figma Node 583:5505) */}
        <div className="border-t border-[#D8DFEB] dark:border-[#292b2f] flex items-center justify-between pt-[20px] w-full" data-node-id="583:5505" data-name="Confirm or cancel">
          <button
            type="button"
            onClick={onClose}
            className="bg-white dark:bg-[#2b2b2b] border border-[#D0DEFF] dark:border-[#292b2f] flex h-[40px] items-center justify-center px-[16px] rounded-[8px] text-[13px] font-bold text-[#02307D] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#4a4b4e] transition-colors cursor-pointer shadow-xs"
            data-node-id="583:5506"
            data-name="Action"
          >
            {messages.Cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="bg-[#B93838] hover:bg-[#A32F2F] border border-transparent flex gap-[8px] h-[40px] items-center justify-center px-[16px] rounded-[8px] text-[13px] font-bold text-white transition-colors cursor-pointer shadow-sm"
            data-node-id="583:5508"
            data-name="Action"
          >
            <ShieldOff className="size-[16px]" data-node-id="583:5509" />
            <span>{messages["Revoke Access"]}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

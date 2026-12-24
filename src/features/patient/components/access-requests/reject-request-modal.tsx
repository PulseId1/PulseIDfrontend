"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AccessRequestItem } from "@/lib/api/types";
import { ShieldOff, X, Pencil, Eye, Clock3, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate } from "@/lib/i18n/formatters";

interface RejectRequestModalProps {
  readonly request: AccessRequestItem | null;
  readonly patientName?: string;
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onConfirm: () => void;
}

/**
 * Reject Request Confirmation Modal
 * EXACT implementation of Figma Node 583:5407 (600px wide, authentic layout, icons & typography)
 */
export function RejectRequestModal({
  request,
  patientName = "Authenticated Patient",
  isOpen,
  onClose,
  onConfirm,
}: RejectRequestModalProps) {
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;

  if (!isOpen || !request) return null;

  const avatarSrc = request.avatarUrl || "/assets/doctor/dr-omar-farouk.png";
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

  const isEdit = request.permissionLevel?.toLowerCase().includes("edit");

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

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex justify-center items-start p-4 sm:p-6 overflow-y-auto custom-scrollbar pt-16 sm:pt-20 pb-8 sm:pb-12"
      style={{ fontFamily: "var(--font-inter, Inter), sans-serif" }}
    >
      <div
        className="relative w-full max-w-[600px] bg-white dark:bg-[#3f4042] rounded-[16px] p-[24px] sm:p-[32px] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] border border-[#D8DFEB] dark:border-[#292b2f] text-start flex flex-col gap-[24px] animate-in fade-in zoom-in-95 duration-200"
        data-node-id="583:5407"
        data-name="Reject request confirmation"
      >
        {/* Dialog Header (Figma Node 583:5408) */}
        <div className="flex flex-col gap-[16px] items-start w-full" data-node-id="583:5408" data-name="Dialog header">
          <div className="flex items-center justify-between w-full" data-node-id="583:5409" data-name="Dialog controls">
            <div className="bg-[#FFF0F0] dark:bg-rose-950/60 flex items-center justify-center rounded-[12px] size-[48px] shrink-0" data-node-id="583:5410" data-name="Purpose icon">
              <ShieldOff className="size-[24px] text-[#B93838] dark:text-rose-400" data-node-id="583:5411" />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="size-[28px] rounded-md flex items-center justify-center text-[#667085] dark:text-[#8b8b8b] hover:text-[#01091E] dark:hover:text-[#fbfeff] hover:bg-slate-100 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
              data-node-id="583:5413"
              aria-label={messages["Close dialog"]}
            >
              <X className="size-[20px]" />
            </button>
          </div>
          <div className="flex flex-col gap-[8px] items-start w-full" data-node-id="583:5415" data-name="Dialog introduction">
            <h3 className="font-heading font-bold text-[24px] sm:text-[26px] leading-[1.25] text-[#01091E] dark:text-[#fbfeff] w-full" data-node-id="583:5416">
              {messages["Reject this request?"]}
            </h3>
            <p className="font-sans font-normal text-[14px] leading-[1.5] text-[#41474F] dark:text-[#bacfd7] w-full" data-node-id="583:5417">
              {interpolate(messages["{doctor} will not receive access to your records."], { doctor: request.doctorName })}
            </p>
          </div>
        </div>

        {/* Request Summary (Figma Node 583:5418) */}
        <div className="bg-[#F5F8FC] dark:bg-[#2b2b2b] flex flex-col gap-[16px] items-start p-[16px] rounded-[8px] w-full border border-[#E9EFF8] dark:border-[#292b2f]" data-node-id="583:5418" data-name="Request summary">
          <div className="flex gap-[12px] items-center w-full" data-node-id="583:5419" data-name="Doctor profile">
            <div className="rounded-[100px] size-[52px] relative overflow-hidden bg-[#F3EEFA] dark:bg-[#3f4042] border border-[#D8DFEB] dark:border-[#292b2f] shrink-0 flex items-center justify-center" data-node-id="583:5420" data-name="Profile photo">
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
                <span className="text-sm font-bold text-[#7350A2] dark:text-purple-300 select-none">
                  {initials}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-[2px] items-start" data-node-id="583:5421" data-name="Professional identity">
              <p className="font-heading font-bold text-[18px] text-[#01091E] dark:text-[#fbfeff] leading-normal" data-node-id="583:5422">
                {request.doctorName}
              </p>
              <p className="font-sans font-normal text-[12px] text-[#41474F] dark:text-[#bacfd7] leading-normal" data-node-id="583:5423">
                {request.doctorSpecialty}
              </p>
              <p className="font-sans font-normal text-[12px] text-[#667085] dark:text-[#8b8b8b] leading-normal" data-node-id="583:5424">
                {request.hospitalClinic}
              </p>
            </div>
          </div>
          <div className="flex items-start justify-between w-full" data-node-id="583:5425" data-name="Request state">
            <div
              className={`flex gap-[5px] items-center px-[9px] py-[5px] rounded-[4px] ${
                isEdit ? "bg-[#F3EEFA] dark:bg-purple-950/60 text-[#7350A2] dark:text-purple-300" : "bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3]"
              }`}
              data-node-id="583:5426"
              data-name="Permission"
            >
              {isEdit ? <Pencil className="size-[14px]" data-node-id="583:5427" /> : <Eye className="size-[14px]" />}
              <p className="font-sans font-semibold text-[12px] whitespace-nowrap leading-normal" data-node-id="583:5429">
                {request.permissionLevel === "Edit permission"
                  ? messages["Edit permission"]
                  : request.permissionLevel === "View permission"
                    ? messages["View permission"]
                    : request.permissionLevel || messages["View permission"]}
              </p>
            </div>
            <div className="bg-[#FFF6DE] dark:bg-amber-950/60 flex gap-[5px] items-center px-[10px] py-[5px] rounded-[100px]" data-node-id="583:5430" data-name="Request status">
              <Clock3 className="size-[13px] text-[#966000] dark:text-amber-300" data-node-id="583:5431" />
              <p className="font-sans font-semibold text-[12px] text-[#966000] dark:text-amber-300 whitespace-nowrap leading-normal" data-node-id="583:5433">
                {messages.Pending}
              </p>
            </div>
          </div>
          <p className="font-sans font-normal text-[12px] leading-[1.5] text-[#667085] dark:text-[#8b8b8b] w-full" data-node-id="583:5434">
            {request.requestId} · {messages.Requested} {request.requestedDate ? formatDate(request.requestedDate, language) : messages.Recent} · {messages.Patient}: {patientName === "Authenticated Patient" ? messages["Authenticated Patient"] : patientName}
          </p>
        </div>

        {/* Requested Information (Figma Node 583:5435) */}
        <div className="flex flex-col gap-[8px] items-start leading-[1.5] w-full" data-node-id="583:5435" data-name="Requested information">
          <p className="font-heading font-bold text-[14px] text-[#01091E] dark:text-[#fbfeff] w-full" data-node-id="583:5436">
            {messages["Requested information"]}
          </p>
          <p className="font-sans font-normal text-[12px] text-[#667085] dark:text-[#bacfd7] w-full" data-node-id="583:5437">
            {interpolate(messages["{doctor} asked for view and edit permission on:"], {
              doctor: request.doctorName.startsWith("Dr. ") ? request.doctorName.split(" ").slice(0, 2).join(" ") : request.doctorName,
            })}
          </p>
          <div className="flex flex-wrap items-center gap-[6px] w-full" data-node-id="583:5438">
            {request.permissions.map((perm) => (
              <span
                key={perm.category}
                className="bg-[#F0F2F6] dark:bg-[#2b2b2b] px-[8px] py-[3px] rounded-[4px] text-[12px] font-semibold text-[#02307D] dark:text-[#7cc1f3]"
              >
                {translateCategory(perm.category)}
              </span>
            ))}
          </div>
          <p className="font-sans font-normal text-[12px] text-[#667085] dark:text-[#8b8b8b] w-full" data-node-id="583:5442">
            {messages["Reason:"]} {request.reasonForAccess || messages["Clinical Record"]}
          </p>
        </div>

        {/* Patient Control Notice (Figma Node 583:5444) */}
        <div className="bg-[#FFF0F0] dark:bg-rose-950/60 flex gap-[12px] items-start p-[16px] rounded-[8px] w-full border border-[#FFDADA] dark:border-rose-800/60" data-node-id="583:5444" data-name="Patient control notice">
          <AlertTriangle className="size-[20px] text-[#B93838] dark:text-rose-400 shrink-0 mt-0.5" data-node-id="583:5445" />
          <div className="flex flex-1 flex-col gap-[4px] items-start leading-[1.5]" data-node-id="583:5447" data-name="Notice content">
            <p className="font-sans font-semibold text-[13px] text-[#B93838] dark:text-rose-300 w-full" data-node-id="583:5448">
              {messages["No records will be shared"]}
            </p>
            <p className="font-sans font-normal text-[12px] text-[#41474F] dark:text-rose-200/90 w-full" data-node-id="583:5449">
              {interpolate(messages["The request will be marked Rejected in your history. {doctor} can submit a new request if needed."], { doctor: request.doctorName })}
            </p>
          </div>
        </div>

        <p className="font-sans font-normal text-[13px] leading-[1.5] text-[#01091E] dark:text-[#bacfd7] w-full" data-node-id="583:5450">
          {interpolate(messages["You can change your mind later only if {doctor} submits a new request. Rejecting will not affect your care."], { doctor: request.doctorName })}
        </p>

        {/* Confirmation Actions (Figma Node 583:5451) */}
        <div className="border-t border-[#D8DFEB] dark:border-[#292b2f] flex items-center justify-between pt-[20px] w-full" data-node-id="583:5451" data-name="Confirm or cancel">
          <button
            type="button"
            onClick={onClose}
            className="bg-white dark:bg-[#2b2b2b] border border-[#D0DEFF] dark:border-[#292b2f] flex h-[40px] items-center justify-center px-[16px] rounded-[8px] text-[13px] font-bold text-[#02307D] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#4a4b4e] transition-colors cursor-pointer shadow-xs"
            data-node-id="583:5452"
            data-name="Action"
          >
            {messages.Cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="bg-[#B93838] hover:bg-[#A32F2F] border border-transparent flex gap-[8px] h-[40px] items-center justify-center px-[16px] rounded-[8px] text-[13px] font-bold text-white transition-colors cursor-pointer shadow-sm"
            data-node-id="583:5453"
            data-name="Action"
          >
            <ShieldOff className="size-[16px]" data-node-id="583:5454" />
            <span>{messages["Reject Request"]}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

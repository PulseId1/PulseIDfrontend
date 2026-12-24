"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AccessRequestItem } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/auth-context";
import {
  PermissionDetailsModal,
  ReasonForVisitModal,
} from "./history-detail-modals";
import {
  Clock3,
  ShieldCheck,
  Eye,
  Pencil,
  ShieldOff,
  Lock,
  CircleCheck,
  CircleX,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, interpolate } from "@/lib/i18n/formatters";

interface AccessRequestCardProps {
  readonly request: AccessRequestItem;
  readonly cardType: "pending" | "active" | "history";
  readonly onAction?: (action: "approve" | "reject" | "revoke") => void;
  readonly nodeId?: string;
}

function DoctorAvatar({
  avatarUrl,
  doctorName,
}: {
  readonly avatarUrl?: string;
  readonly doctorName: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imgFailed = !avatarUrl || failedUrl === avatarUrl;
  const initials =
    doctorName
      ?.replace(/^Dr\.\s*/i, "")
      .split(/\s+/)
      .map((n) => n[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "DR";

  return (
    <div className="size-[52px] rounded-[100px] overflow-hidden relative bg-[#EBF5FF] dark:bg-[#2b2b2b] border border-[#D8DFEB] dark:border-[#292b2f] group-hover:border-[#078BDE] shrink-0 flex items-center justify-center transition-colors">
      {!imgFailed ? (
        <Image
          src={avatarUrl}
          alt={doctorName}
          fill
          unoptimized
          className="object-cover"
          onError={() => setFailedUrl(avatarUrl)}
        />
      ) : (
        <span className="text-sm font-bold text-[#078BDE] dark:text-[#34d8e1] select-none">
          {initials}
        </span>
      )}
    </div>
  );
}

export function AccessRequestCard({
  request,
  cardType,
  onAction,
  nodeId,
}: AccessRequestCardProps) {
  const { isDemo } = useAuth();
  const { language, dict } = useLanguage();
  const messages = dict.patient.messages;
  const [permissionModalOpen, setPermissionModalOpen] = useState(false);
  const [reasonModalOpen, setReasonModalOpen] = useState(false);

  const demoDoctorIdByName = (name: string): string | null => {
    const lower = name.toLowerCase();
    if (lower.includes("laila")) return "dr-laila-mostafa";
    if (lower.includes("sara")) return "dr-sara-ahmed";
    if (lower.includes("youssef")) return "dr-youssef-adel";
    if (lower.includes("hany")) return "dr-hany-nabil";
    if (lower.includes("mona")) return "dr-mona-samir";
    return null;
  };

  const resolvedDoctorId =
    request.doctorId || (isDemo ? demoDoctorIdByName(request.doctorName) : null);

  const doctorHref = resolvedDoctorId
    ? `/patient/doctors/${encodeURIComponent(resolvedDoctorId)}`
    : null;

  const translatePermission = (permission?: string) =>
    permission === "Edit permission" || permission === "View permission"
      ? messages[permission]
      : permission || messages["View permission"];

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

  const formatDisplayDate = (value?: string, fallback = "—") => {
    if (!value) return fallback;
    if (value === "Not granted") return messages["Not granted"];
    return formatDate(value, language);
  };

  if (cardType === "pending") {
    const isEdit = request.permissionLevel?.toLowerCase().includes("edit");

    return (
      <div
        className="bg-white dark:bg-[#3f4042] rounded-[8px] p-[24px] border border-[#D8DFEB] dark:border-[#292b2f] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col justify-between gap-[16px] text-start w-full"
        data-node-id={nodeId || "583:5094"}
      >
        <div className="flex flex-col gap-[16px]">
          <div className="flex items-center justify-between">
            <span className="bg-[#FFF6DE] dark:bg-amber-950/60 px-[10px] py-[5px] rounded-[100px] text-[#966000] dark:text-amber-300 text-[12px] font-semibold flex items-center gap-[5px]">
              <Clock3 className="size-[13px]" />
              {messages.Pending}
            </span>
            <span className="text-[11px] font-normal text-[#667085] dark:text-[#bacfd7] font-mono">
              {request.requestId}
            </span>
          </div>

          {doctorHref ? (
            <Link href={doctorHref} className="flex items-center gap-[12px] group cursor-pointer">
              <DoctorAvatar
                avatarUrl={request.avatarUrl || "/assets/doctor/dr-sara-ahmed.png"}
                doctorName={request.doctorName}
              />
              <div className="flex flex-col gap-[2px]">
                <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-normal group-hover:text-[#078BDE] dark:group-hover:text-[#34d8e1] transition-colors">
                  {request.doctorName}
                </h3>
                <p className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-normal">
                  {request.doctorSpecialty}
                </p>
                <p className="text-[12px] font-normal text-[#667085] dark:text-[#8b8b8b] leading-normal">
                  {request.hospitalClinic}
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-[12px]">
              <DoctorAvatar
                avatarUrl={request.avatarUrl || "/assets/doctor/dr-sara-ahmed.png"}
                doctorName={request.doctorName}
              />
              <div className="flex flex-col gap-[2px]">
                <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-normal">
                  {request.doctorName}
                </h3>
                <p className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-normal">
                  {request.doctorSpecialty}
                </p>
                <p className="text-[12px] font-normal text-[#667085] dark:text-[#8b8b8b] leading-normal">
                  {request.hospitalClinic}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span
              className={`px-[9px] py-[5px] text-[12px] font-semibold rounded-[4px] flex items-center gap-[5px] ${
                isEdit
                  ? "bg-[#F3EEFA] dark:bg-purple-950/60 text-[#7350A2] dark:text-purple-300"
                  : "bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3]"
              }`}
              data-node-id="583:5108"
            >
              {isEdit ? <Pencil className="size-[14px]" /> : <Eye className="size-[14px]" />}
              {isEdit ? messages["Edit permission"] : messages["View permission"]}
            </span>
            <span className="text-[12px] font-normal text-[#667085] dark:text-[#bacfd7]">
              {request.permissions.length} {messages["record categories"]}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-[6px]">
            {request.permissions.map((p) => (
              <span
                key={p.category}
                className="px-[8px] py-[5px] rounded-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] text-[#41474F] dark:text-[#bacfd7] text-[11px] font-normal border border-[#D8DFEB] dark:border-[#292b2f]"
              >
                {translateCategory(p.category)}
              </span>
            ))}
          </div>

          <div
            className="p-[12px] rounded-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] flex flex-col gap-[3px]"
            data-node-id="583:5120"
          >
            <span className="text-[11px] font-semibold text-[#667085] dark:text-[#8b8b8b] tracking-wider uppercase font-sans">
              {messages["REASON FOR ACCESS"]}
            </span>
            <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-[1.5]">
              {request.reasonForAccess}
            </p>
          </div>

          <div className="flex items-start justify-between gap-[24px] pt-1">
            <div className="flex flex-col gap-[3px]">
              <span className="text-[11px] font-normal text-[#667085] dark:text-[#8b8b8b]">
                {messages.Requested}
              </span>
              <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {formatDisplayDate(request.requestedDate, messages.Recent)}
              </span>
            </div>
            <div className="flex flex-col gap-[3px]">
              <span className="text-[11px] font-normal text-[#667085] dark:text-[#8b8b8b]">
                {messages["Access expires"]}
              </span>
              <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {formatDisplayDate(request.accessExpires, request.expiresText || "—")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-[16px] border-t border-[#D8DFEB] dark:border-[#292b2f]">
          <button
            type="button"
            onClick={() => onAction?.("approve")}
            className="h-[40px] px-[16px] rounded-[8px] bg-[#078BDE] hover:bg-[#0070C5] text-white text-[13px] font-bold transition-colors flex items-center justify-center gap-[8px] shadow-sm cursor-pointer"
            data-node-id="583:5131"
          >
            <ShieldCheck className="size-[16px]" />
            {messages["Review & Approve"]}
          </button>
          <button
            type="button"
            onClick={() => onAction?.("reject")}
            className="h-[40px] px-[16px] rounded-[8px] bg-white dark:bg-[#2b2b2b] border border-[#EACACA] dark:border-rose-800/60 text-[#B93838] dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-[13px] font-bold transition-colors flex items-center justify-center cursor-pointer"
            data-node-id="583:5135"
          >
            {messages.Reject}
          </button>
        </div>
      </div>
    );
  }

  if (cardType === "active") {
    return (
      <div
        className="bg-white dark:bg-[#3f4042] rounded-[8px] p-[24px] border border-[#D8DFEB] dark:border-[#292b2f] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col justify-between gap-[16px] text-start w-full"
        data-node-id={nodeId}
      >
        <div className="flex flex-col gap-[16px]">
          <div className="flex items-center justify-between">
            <span className="px-[10px] py-[5px] rounded-[100px] bg-[#EAF7EF] dark:bg-emerald-950/60 text-[#16734E] dark:text-emerald-300 text-[12px] font-semibold flex items-center gap-[5px]">
              <ShieldCheck className="size-[13px]" />
              {messages.Active}
            </span>
            <span className="text-[11px] font-normal text-[#667085] dark:text-[#bacfd7] font-mono">
              {request.requestId}
            </span>
          </div>

          {doctorHref ? (
            <Link href={doctorHref} className="flex items-center gap-[12px] group cursor-pointer">
              <DoctorAvatar
                avatarUrl={request.avatarUrl || "/assets/doctor/dr-laila-mostafa.png"}
                doctorName={request.doctorName}
              />
              <div className="flex flex-col gap-[2px]">
                <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-normal group-hover:text-[#078BDE] dark:group-hover:text-[#34d8e1] transition-colors">
                  {request.doctorName}
                </h3>
                <p className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7]">
                  {request.doctorSpecialty}
                </p>
                <p className="text-[12px] font-normal text-[#667085] dark:text-[#8b8b8b]">
                  {request.hospitalClinic}
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-[12px]">
              <DoctorAvatar
                avatarUrl={request.avatarUrl || "/assets/doctor/dr-laila-mostafa.png"}
                doctorName={request.doctorName}
              />
              <div className="flex flex-col gap-[2px]">
                <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-normal">
                  {request.doctorName}
                </h3>
                <p className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7]">
                  {request.doctorSpecialty}
                </p>
                <p className="text-[12px] font-normal text-[#667085] dark:text-[#8b8b8b]">
                  {request.hospitalClinic}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="px-[9px] py-[5px] text-[12px] font-semibold rounded-[4px] flex items-center gap-[5px] bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3]">
              <Eye className="size-[14px]" />
              {translatePermission(request.permissionLevel)}
            </span>
            <span className="text-[12px] font-normal text-[#667085] dark:text-[#bacfd7]">
              {request.permissions.length} {messages["record categories"]}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-[6px]">
            {request.permissions.map((p) => (
              <span
                key={p.category}
                className="px-[8px] py-[5px] rounded-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] text-[#41474F] dark:text-[#bacfd7] text-[11px] font-normal border border-[#D8DFEB] dark:border-[#292b2f]"
              >
                {translateCategory(p.category)}
              </span>
            ))}
          </div>

          <div className="p-[12px] rounded-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] flex flex-col gap-[3px]">
            <span className="text-[11px] font-semibold text-[#667085] dark:text-[#8b8b8b] tracking-wider uppercase font-sans">
              {messages["APPROVED SCOPE"]}
            </span>
            <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-[1.5]">
              {request.reasonForAccess}
            </p>
          </div>

          <div className="flex items-start justify-between gap-[24px] pt-1">
            <div className="flex flex-col gap-[3px]">
              <span className="text-[11px] font-normal text-[#667085] dark:text-[#8b8b8b]">
                {messages.Approved}
              </span>
              <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
                {formatDisplayDate(
                  request.approvedDate || request.decidedAt || request.requestedDate,
                  messages.Active
                )}
              </span>
            </div>
            <div className="flex flex-col gap-[3px]">
              <span className="text-[11px] font-normal text-[#667085] dark:text-[#8b8b8b]">
                {messages["Access expires"]}
              </span>
              <span className="text-[12px] font-semibold text-[#16734E] dark:text-emerald-400">
                {formatDisplayDate(request.accessExpires, "—")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-[16px] border-t border-[#D8DFEB] dark:border-[#292b2f]">
          <span className="text-[12px] text-[#667085] dark:text-[#bacfd7]">
            {messages["Permission can be ended at any time"]}
          </span>
          <button
            type="button"
            onClick={() => onAction?.("revoke")}
            className="h-[40px] px-[16px] rounded-[8px] bg-white dark:bg-[#2b2b2b] border border-[#EACACA] dark:border-rose-800/60 text-[#B93838] dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-[13px] font-bold transition-colors flex items-center gap-[8px] cursor-pointer"
          >
            <ShieldOff className="size-[16px]" />
            {messages["Revoke Access"]}
          </button>
        </div>
      </div>
    );
  }

  // History / Decided Card (Figma Node 973:5475 / 583:5188) — supports approved, rejected, revoked
  const isApproved = request.status === "approved";
  const isRejected = request.status === "rejected";
  const decisionDate =
    request.decidedAt ||
    (isApproved ? request.approvedDate : request.revokedAt) ||
    request.requestedDate;
  const formattedDecisionDate = decisionDate ? formatDate(decisionDate, language) : "—";

  const decisionSummary =
    request.decisionNote ||
    (isApproved
      ? `${messages.Approved} ${formattedDecisionDate}`
      : isRejected
        ? interpolate(messages["Rejected {date} · No records shared"], {
            date: formattedDecisionDate,
          })
        : interpolate(messages["Access revoked on {date} · No active access"], {
            date: formattedDecisionDate,
          }));

  return (
    <div
      className="bg-white dark:bg-[#3f4042] rounded-[8px] p-[24px] border border-[#D8DFEB] dark:border-[#292b2f] shadow-[0px_3px_10px_0px_rgba(2,48,125,0.04)] flex flex-col justify-between gap-[16px] text-start w-full"
      data-node-id={nodeId}
    >
      <div className="flex flex-col gap-[16px]">
        <div className="flex items-center justify-between">
          <span
            className={`px-[10px] py-[5px] rounded-[100px] text-[12px] font-semibold flex items-center gap-[5px] ${
              isApproved
                ? "bg-[#44EF63]/10 dark:bg-emerald-950/60 text-[#047857] dark:text-emerald-300"
                : isRejected
                  ? "bg-[#FFF0F0] dark:bg-rose-950/60 text-[#B93838] dark:text-rose-300"
                  : "bg-[#EDF0F5] dark:bg-[#2b2b2b] text-[#596579] dark:text-[#bacfd7]"
            }`}
          >
            {isApproved ? (
              <CircleCheck className="size-[13px]" />
            ) : isRejected ? (
              <CircleX className="size-[13px]" />
            ) : (
              <ShieldOff className="size-[13px]" />
            )}
            {isApproved ? messages.Approved : isRejected ? messages.Rejected : messages.Revoked}
          </span>
          <span className="text-[11px] font-normal text-[#667085] dark:text-[#bacfd7] font-mono">
            {request.requestId}
          </span>
        </div>

        {doctorHref ? (
          <Link href={doctorHref} className="flex items-center gap-[12px] group cursor-pointer">
            <DoctorAvatar
              avatarUrl={
                request.avatarUrl ||
                (isApproved
                  ? "/assets/doctor/dr-laila-mostafa.png"
                  : isRejected
                    ? "/assets/doctor/dr-hany-nabil.png"
                    : "/assets/doctor/dr-mona-samir.png")
              }
              doctorName={request.doctorName}
            />
            <div className="flex flex-col gap-[2px]">
              <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-normal group-hover:text-[#078BDE] dark:group-hover:text-[#34d8e1] transition-colors">
                {request.doctorName}
              </h3>
              <p className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7]">
                {request.doctorSpecialty}
              </p>
              <p className="text-[12px] font-normal text-[#667085] dark:text-[#8b8b8b]">
                {request.hospitalClinic}
              </p>
            </div>
          </Link>
        ) : (
          <div className="flex items-center gap-[12px]">
            <DoctorAvatar
              avatarUrl={
                request.avatarUrl ||
                (isApproved
                  ? "/assets/doctor/dr-laila-mostafa.png"
                  : isRejected
                    ? "/assets/doctor/dr-hany-nabil.png"
                    : "/assets/doctor/dr-mona-samir.png")
              }
              doctorName={request.doctorName}
            />
            <div className="flex flex-col gap-[2px]">
              <h3 className="text-[18px] font-bold text-[#01091E] dark:text-[#fbfeff] font-heading leading-normal">
                {request.doctorName}
              </h3>
              <p className="text-[12px] font-normal text-[#41474F] dark:text-[#bacfd7]">
                {request.doctorSpecialty}
              </p>
              <p className="text-[12px] font-normal text-[#667085] dark:text-[#8b8b8b]">
                {request.hospitalClinic}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setPermissionModalOpen(true)}
            className="px-[10px] py-[5px] text-[12px] font-semibold rounded-[4px] flex items-center gap-[5px] bg-[#EFF8FE] dark:bg-[#078bde]/15 text-[#02307D] dark:text-[#7cc1f3] border border-[#BFDFFF]/80 dark:border-[#078bde]/30 hover:bg-[#DCEEFF] dark:hover:bg-[#078bde]/25 transition-colors cursor-pointer"
          >
            {request.permissionLevel?.toLowerCase().includes("edit") ? (
              <Pencil className="size-[13px]" />
            ) : (
              <Eye className="size-[14px]" />
            )}
            <span>{translatePermission(request.permissionLevel)}</span>
          </button>
          <span className="text-[12px] font-normal text-[#667085] dark:text-[#bacfd7]">
            {request.permissions.length} {messages["record categories"]}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-[6px]">
          {request.permissions.map((p) => (
            <span
              key={p.category}
              className="px-[8px] py-[5px] rounded-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] text-[#41474F] dark:text-[#bacfd7] text-[11px] font-normal border border-[#D8DFEB] dark:border-[#292b2f]"
            >
              {translateCategory(p.category)}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setReasonModalOpen(true)}
          className="w-full p-[12px] rounded-[4px] bg-[#F5F8FC] dark:bg-[#2b2b2b] hover:bg-[#EBF2FA] dark:hover:bg-[#33363b] border border-transparent hover:border-[#BFDFFF] dark:hover:border-[#078bde]/40 flex flex-col gap-[3px] text-start transition-colors cursor-pointer"
        >
          <span className="flex items-center justify-between gap-2 w-full">
            <span className="text-[11px] font-semibold text-[#667085] dark:text-[#8b8b8b] tracking-wider uppercase font-sans">
              {messages["REASON FOR ACCESS"]}
            </span>
            <span className="text-[11px] font-semibold text-[#078BDE] dark:text-[#7cc1f3]">
              {messages.vh_reason_for_visit_card_hint}
            </span>
          </span>
          <p className="text-[13px] font-normal text-[#41474F] dark:text-[#bacfd7] leading-[1.5]">
            {request.reasonForAccess}
          </p>
        </button>

        <div className="flex items-start justify-between gap-[24px] pt-1">
          <div className="flex flex-col gap-[3px]">
            <span className="text-[11px] font-normal text-[#667085] dark:text-[#8b8b8b]">
              {messages.Requested}
            </span>
            <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
              {formatDisplayDate(request.requestedDate, messages.Recent)}
            </span>
          </div>
          <div className="flex flex-col gap-[3px]">
            <span className="text-[11px] font-normal text-[#667085] dark:text-[#8b8b8b]">
              {isApproved
                ? messages["Access expires"]
                : isRejected
                  ? messages.Access
                  : messages["Original expiration"]}
            </span>
            <span className="text-[12px] font-semibold text-[#01091E] dark:text-[#fbfeff]">
              {isRejected
                ? messages["Not granted"]
                : formatDisplayDate(request.accessExpires, "—")}
            </span>
          </div>
        </div>

        <p className="text-[12px] font-normal text-[#667085] dark:text-[#8b8b8b] leading-[1.5]">
          {decisionSummary}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-[10px] pt-[16px] border-t border-[#D8DFEB] dark:border-[#292b2f]">
        <div className="flex items-center gap-[7px]">
          {isApproved ? (
            <>
              <CircleCheck className="size-[13px] text-[#047857] dark:text-emerald-400" />
              <span className="text-[12px] font-normal text-[#047857] dark:text-emerald-300">
                {request.statusFooter || messages["Access is active"]}
              </span>
            </>
          ) : (
            <>
              <Lock className="size-[14px] text-[#667085] dark:text-[#8b8b8b]" />
              <span className="text-[12px] font-normal text-[#667085] dark:text-[#8b8b8b]">
                {request.statusFooter ||
                  (isRejected ? messages["No access was granted"] : messages["Access has been revoked"])}
              </span>
            </>
          )}
        </div>

        {doctorHref && (
          <Link
            href={doctorHref}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#078BDE] dark:text-[#7cc1f3] hover:underline shrink-0"
          >
            <span>{messages.vh_view_visit_history}</span>
            <ArrowRight className="size-3.5 rtl:rotate-180" />
          </Link>
        )}
      </div>

      <PermissionDetailsModal
        request={request}
        doctorHref={doctorHref}
        isOpen={permissionModalOpen}
        onClose={() => setPermissionModalOpen(false)}
      />

      <ReasonForVisitModal
        request={request}
        doctorHref={doctorHref}
        isOpen={reasonModalOpen}
        onClose={() => setReasonModalOpen(false)}
      />
    </div>
  );
}

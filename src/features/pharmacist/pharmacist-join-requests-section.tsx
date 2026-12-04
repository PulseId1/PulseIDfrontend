"use client";

import React, { useState } from "react";
import { FileText, ShieldCheck, X } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";

type FilterTab = "all" | "pending" | "approved" | "rejected";

interface JoinRequest {
  id: string;
  name: string;
  initials: string;
  status: "pending" | "approved" | "rejected";
  statusText: string;
  pulseId: string;
  license: string;
  specialty: string;
  dateText: string;
  avatarBg: string;
  avatarBorder: string;
  avatarText: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  badgeIcon: string;
}

const INITIAL_REQUESTS: JoinRequest[] = [
  {
    id: "req-1",
    name: "Dr. Nourhan Mostafa, PharmD",
    initials: "NM",
    status: "pending",
    statusText: "Pending Review",
    pulseId: "PID-10492-EGY",
    license: "LIC-2024-99120",
    specialty: "Clinical Pharmacotherapy",
    dateText: "Submitted 12 Oct 2026",
    avatarBg: "bg-[#fef3c7] dark:bg-amber-950/60",
    avatarBorder: "border-[#fde68a] dark:border-amber-800/60",
    avatarText: "text-[#b45309] dark:text-amber-300",
    badgeBg: "bg-[#fffbeb] dark:bg-amber-950/60",
    badgeBorder: "border-[#fde68a] dark:border-amber-800/60",
    badgeText: "text-[#b45309] dark:text-amber-300",
    badgeIcon: "/assets/pharmacist/c1789b4fa71641d41c572bdcfb25a4fa059d1a5d.svg",
  },
  {
    id: "req-2",
    name: "Dr. Omar Selim, PharmD",
    initials: "OS",
    status: "approved",
    statusText: "Approved",
    pulseId: "PID-5591-EGY",
    license: "LIC-2022-44190",
    specialty: "Hospital Pharmacist",
    dateText: "Approved 10 Oct 2026",
    avatarBg: "bg-[#d1fae5] dark:bg-emerald-950/60",
    avatarBorder: "border-[#a7f3d0] dark:border-emerald-800/60",
    avatarText: "text-[#047857] dark:text-emerald-300",
    badgeBg: "bg-[#ecfdf5] dark:bg-emerald-950/60",
    badgeBorder: "border-[#a7f3d0] dark:border-emerald-800/60",
    badgeText: "text-[#047857] dark:text-emerald-300",
    badgeIcon: "/assets/pharmacist/9e14fb477157aab97af69db533613c59ab049617.svg",
  },
  {
    id: "req-3",
    name: "Dr. Tarek Ibrahim, BPharm",
    initials: "TI",
    status: "rejected",
    statusText: "Rejected",
    pulseId: "PID-7731-EGY",
    license: "LIC-2023-84102",
    specialty: "Community Dispensing",
    dateText: "Rejected 08 Oct 2026",
    avatarBg: "bg-[#f1f5f9] dark:bg-[#2b2b2b]",
    avatarBorder: "border-[#e2e8f0] dark:border-[#292b2f]",
    avatarText: "text-[#475569] dark:text-[#bacfd7]",
    badgeBg: "bg-[#fff1f2] dark:bg-rose-950/60",
    badgeBorder: "border-[#fecdd3] dark:border-rose-800/60",
    badgeText: "text-[#be123c] dark:text-rose-300",
    badgeIcon: "/assets/pharmacist/8399c40c575bebeea11b7a6e95748d1d1c85d504.svg",
  },
];

export function PharmacistJoinRequestsSection() {
  const { isDemo } = useAuth();
  const { dict, dir, language } = useLanguage();
  const t = dict.pharmacist.profile;
  const common = dict.common;
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [requests, setRequests] = useState<JoinRequest[]>(() =>
    isDemo ? INITIAL_REQUESTS : []
  );
  const [inspectedRequest, setInspectedRequest] = useState<{
    req: JoinRequest;
    mode: "docs" | "details";
  } | null>(null);

  const pendingCount = requests.filter((r) => r.status === "pending").length;
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const rejectedCount = requests.filter((r) => r.status === "rejected").length;
  const allCount = requests.length;

  const filteredRequests = requests.filter((req) => {
    if (activeTab === "all") return true;
    return req.status === activeTab;
  });

  const statusLabel = (req: JoinRequest) =>
    req.status === "pending"
      ? t.pendingReview
      : req.status === "approved"
        ? common.status.approved
        : common.status.rejected;

  const requestDateLabel = (dateText: string) => {
    if (dateText === "Approved just now") return t.approvedJustNow;
    if (dateText === "Rejected just now") return t.rejectedJustNow;
    const submitted = dateText.match(/^Submitted (.+)$/);
    if (submitted) return t.submittedDate.replace("{date}", formatDate(submitted[1], language));
    const approved = dateText.match(/^Approved (.+)$/);
    if (approved) return t.approvedDate.replace("{date}", formatDate(approved[1], language));
    const rejected = dateText.match(/^Rejected (.+)$/);
    if (rejected) return t.rejectedDate.replace("{date}", formatDate(rejected[1], language));
    return dateText;
  };

  const handleApprove = (id: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "approved",
              statusText: "Approved",
              dateText: "Approved just now",
              avatarBg: "bg-[#d1fae5] dark:bg-emerald-950/60",
              avatarBorder: "border-[#a7f3d0] dark:border-emerald-800/60",
              avatarText: "text-[#047857] dark:text-emerald-300",
              badgeBg: "bg-[#ecfdf5] dark:bg-emerald-950/60",
              badgeBorder: "border-[#a7f3d0] dark:border-emerald-800/60",
              badgeText: "text-[#047857] dark:text-emerald-300",
              badgeIcon:
                "/assets/pharmacist/9e14fb477157aab97af69db533613c59ab049617.svg",
            }
          : r
      )
    );
  };

  const handleReject = (id: string) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "rejected",
              statusText: "Rejected",
              dateText: "Rejected just now",
              avatarBg: "bg-[#f1f5f9] dark:bg-[#2b2b2b]",
              avatarBorder: "border-[#e2e8f0] dark:border-[#292b2f]",
              avatarText: "text-[#475569] dark:text-[#bacfd7]",
              badgeBg: "bg-[#fff1f2] dark:bg-rose-950/60",
              badgeBorder: "border-[#fecdd3] dark:border-rose-800/60",
              badgeText: "text-[#be123c] dark:text-rose-300",
              badgeIcon:
                "/assets/pharmacist/8399c40c575bebeea11b7a6e95748d1d1c85d504.svg",
            }
          : r
      )
    );
  };

  return (
    <div
      dir={dir}
      className="bg-white dark:bg-[#3f4042] border border-[rgba(226,232,240,0.8)] dark:border-[#292b2f] drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] flex flex-col gap-[16px] items-start p-[25px] relative rounded-[16px] w-full"
      data-node-id="609:12396"
      data-name="Section - PharmacistJoinRequests"
    >
      {/* Section Header */}
      <div
        className="border-b border-[#f1f5f9] dark:border-[#292b2f] pb-[17px] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full"
        data-node-id="609:12397"
        data-name="Section Header"
      >
        <div
          className="flex flex-col gap-[4px] items-start"
          data-node-id="609:12398"
          data-name="Container"
        >
          <div
            className="flex items-center gap-[12px]"
            data-node-id="609:12399"
            data-name="Container"
          >
            <div
              className="bg-[#f0f9ff] dark:bg-[#078bde]/15 border border-[#e0f2fe] dark:border-[#292b2f] flex items-center justify-center rounded-[12px] shrink-0 size-[36px]"
              data-node-id="609:12400"
              data-name="Background+Border"
            >
              <div
                className="h-[14px] w-[17.5px] relative shrink-0"
                data-node-id="609:12401"
                data-name="Container"
              >
                <img
                  alt=""
                  className="absolute inset-0 size-full block max-w-none"
                  src="/assets/pharmacist/c1bed2885ebe72487f79878231a99e99e7c05306.svg"
                />
              </div>
            </div>
            <h3
              className="font-bold text-[18px] text-[#1e293b] dark:text-[#fbfeff] leading-normal"
              data-node-id="609:12404"
            >
              {t.joinRequests}
            </h3>
          </div>
          <p
            className="font-normal text-[12px] text-[#64748b] dark:text-[#8b8b8b] leading-normal"
            data-node-id="609:12406"
          >
            {t.joinRequestsDescription}
          </p>
        </div>

        {/* Filter Pill Tabs */}
        <div
          className="bg-[#f1f5f9] dark:bg-[#2b2b2b] p-[4px] rounded-[12px] flex items-center shrink-0"
          data-node-id="609:12407"
          data-name="Filter Pill Tabs"
        >
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-[12px] py-[6px] rounded-[8px] text-[12px] transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-white dark:bg-[#3f4042] font-semibold text-[#1e293b] dark:text-[#fbfeff] shadow-xs"
                : "font-medium text-[#475569] dark:text-[#bacfd7] hover:text-[#1e293b] dark:hover:text-[#fbfeff]"
            }`}
            data-node-id="609:12408"
            data-name="Button"
          >
            {t.allRequests.replace("{count}", String(allCount))}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pending")}
            className={`px-[12px] py-[6px] rounded-[8px] text-[12px] transition-all cursor-pointer ${
              activeTab === "pending"
                ? "bg-white dark:bg-[#3f4042] font-semibold text-[#1e293b] dark:text-[#fbfeff] shadow-xs"
                : "font-medium text-[#475569] dark:text-[#bacfd7] hover:text-[#1e293b] dark:hover:text-[#fbfeff]"
            }`}
            data-node-id="609:12413"
            data-name="Button"
          >
            {t.pendingCount.replace("{count}", String(pendingCount))}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("approved")}
            className={`px-[12px] py-[6px] rounded-[8px] text-[12px] transition-all cursor-pointer ${
              activeTab === "approved"
                ? "bg-white dark:bg-[#3f4042] font-semibold text-[#1e293b] dark:text-[#fbfeff] shadow-xs"
                : "font-medium text-[#475569] dark:text-[#bacfd7] hover:text-[#1e293b] dark:hover:text-[#fbfeff]"
            }`}
            data-node-id="609:12418"
            data-name="Button"
          >
            {t.approvedCount.replace("{count}", String(approvedCount))}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("rejected")}
            className={`px-[12px] py-[6px] rounded-[8px] text-[12px] transition-all cursor-pointer ${
              activeTab === "rejected"
                ? "bg-white dark:bg-[#3f4042] font-semibold text-[#1e293b] dark:text-[#fbfeff] shadow-xs"
                : "font-medium text-[#475569] dark:text-[#bacfd7] hover:text-[#1e293b] dark:hover:text-[#fbfeff]"
            }`}
            data-node-id="609:12423"
            data-name="Button"
          >
            {t.rejectedCount.replace("{count}", String(rejectedCount))}
          </button>
        </div>
      </div>

      {/* Request Rows List */}
      <div
        className="flex flex-col gap-[12px] items-start w-full"
        data-node-id="609:12428"
        data-name="Request Rows List"
      >
        {filteredRequests.length === 0 ? (
          <div className="border border-dashed border-slate-300 dark:border-[#292b2f] rounded-[12px] p-6 w-full text-center text-xs sm:text-sm text-[#475569] dark:text-[#bacfd7]">
            {isDemo
              ? t.noRequestsMatch
              : t.noLiveJoinRequests}
          </div>
        ) : (
        filteredRequests.map((req) => (
          <div
            key={req.id}
            className="border border-[rgba(226,232,240,0.9)] dark:border-[#292b2f] flex flex-col md:flex-row items-start md:items-center justify-between p-[17px] rounded-[12px] w-full gap-4 hover:border-slate-300 transition-colors"
          >
            {/* Pharmacist Info */}
            <div
              className="flex items-center gap-[14px]"
              data-name="Pharmacist Info"
            >
              {/* Initials Avatar */}
              <div
                className={`${req.avatarBg} ${req.avatarBorder} border flex items-center justify-center rounded-full size-[40px] shrink-0`}
              >
                <span
                  className={`${req.avatarText} font-bold text-[14px] leading-[20px]`}
                >
                  {req.initials}
                </span>
              </div>

              {/* Text Info */}
              <div className="flex flex-col gap-[2px]">
                <div className="flex items-center gap-[8px] flex-wrap">
                  <span className="font-bold text-[14px] text-[#0f172a] dark:text-[#fbfeff] leading-normal">
                    {req.name}
                  </span>
                  <div
                    className={`${req.badgeBg} ${req.badgeBorder} border flex items-center gap-[4px] px-[9px] py-[3px] rounded-full`}
                  >
                    <div className="size-[10px] relative shrink-0">
                      <img
                        alt=""
                        className="absolute inset-0 size-full block max-w-none"
                        src={req.badgeIcon}
                      />
                    </div>
                    <span
                      className={`${req.badgeText} font-medium text-[11px] leading-normal`}
                    >
                      {statusLabel(req)}
                    </span>
                  </div>
                </div>

                <p className="font-normal text-[12px] text-[#64748b] dark:text-[#8b8b8b] leading-normal">
                  {req.pulseId} • {t.licenseShort} {req.license} • {req.specialty} •{" "}
                  {requestDateLabel(req.dateText)}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-[8px] flex-wrap shrink-0 self-end md:self-center">
              {req.status === "pending" ? (
                <>
                  <button
                    type="button"
                    onClick={() => setInspectedRequest({ req, mode: "docs" })}
                    className="border border-[#e2e8f0] dark:border-[#292b2f] flex items-center justify-center gap-[4px] px-[13px] py-[7px] rounded-[8px] text-[12px] font-medium text-[#334155] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                    data-node-id="609:12445"
                    data-name="Button"
                  >
                    <div className="h-[12px] w-[9px] relative shrink-0">
                      <img
                        alt=""
                        className="absolute inset-0 size-full block max-w-none"
                        src="/assets/pharmacist/6603108f479866302c6369ff0c50f88a33c54a66.svg"
                      />
                    </div>
                    <span>{t.viewDocs}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleReject(req.id)}
                    className="border border-[#fecdd3] dark:border-rose-800/60 px-[15px] py-[7px] rounded-[8px] text-[12px] font-medium text-[#e11d48] dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                    data-node-id="609:12448"
                    data-name="Button"
                  >
                    {common.actions.reject}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApprove(req.id)}
                    className="bg-[#008fe5] hover:bg-[#007cc6] px-[14px] py-[6px] rounded-[8px] text-[12px] font-semibold text-white flex items-center gap-[4px] transition-colors cursor-pointer shadow-xs"
                    data-node-id="609:12450"
                    data-name="Button"
                  >
                    <div className="h-[6.88px] w-[9.63px] relative shrink-0">
                      <img
                        alt=""
                        className="absolute inset-0 size-full block max-w-none"
                        src="/assets/pharmacist/caa309da504b8b9c5f9e40829243363245708fff.svg"
                      />
                    </div>
                    <span>{common.actions.approve}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setInspectedRequest({ req, mode: "details" })}
                  className="border border-[#e2e8f0] dark:border-[#292b2f] px-[13px] py-[7px] rounded-[8px] text-[12px] font-medium text-[#334155] dark:text-[#bacfd7] hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
                  data-name="Actions → Button"
                >
                  {t.viewDetails}
                </button>
              )}
            </div>
          </div>
        ))
        )}
      </div>

      {/* Credential Docs / Details Modal */}
      {inspectedRequest && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div dir={dir} role="dialog" aria-modal="true" aria-labelledby="pharmacist-request-dialog-title" className="bg-white dark:bg-[#3f4042] rounded-xl border border-[#d0deff] dark:border-[#292b2f] shadow-2xl w-full max-w-md overflow-hidden text-start">
            <div className="px-5 py-4 bg-[#02307D] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-sky-200 font-bold">
                  {inspectedRequest.mode === "docs" ? t.submittedCredentials : t.joinRequestDetails}
                </p>
                <h3 id="pharmacist-request-dialog-title" className="text-sm font-bold">{inspectedRequest.req.name}</h3>
              </div>
              <button type="button" onClick={() => setInspectedRequest(null)} className="cursor-pointer" aria-label={common.actions.close}>
                <X className="size-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 bg-[#F8FAFD] dark:bg-[#2b2b2b] border border-[#E2E8F0] dark:border-[#292b2f] rounded-lg p-3.5 text-xs">
                <div>
                  <span className="text-[#64748b] dark:text-[#8b8b8b] block">{t.pulseId}</span>
                  <span className="font-bold text-[#01091e] dark:text-[#fbfeff]">{inspectedRequest.req.pulseId}</span>
                </div>
                <div>
                  <span className="text-[#64748b] dark:text-[#8b8b8b] block">{t.licenseNumber}</span>
                  <span className="font-bold text-[#01091e] dark:text-[#fbfeff]">{inspectedRequest.req.license}</span>
                </div>
                <div>
                  <span className="text-[#64748b] dark:text-[#8b8b8b] block">{t.specialty}</span>
                  <span className="font-bold text-[#01091e] dark:text-[#fbfeff]">{inspectedRequest.req.specialty}</span>
                </div>
                <div>
                  <span className="text-[#64748b] dark:text-[#8b8b8b] block">{t.status}</span>
                  <span className="font-bold text-[#02307D] dark:text-[#7cc1f3]">{statusLabel(inspectedRequest.req)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#01091e] dark:text-[#fbfeff] uppercase">{t.attachedFiles}</p>
                <div className="p-3 rounded-lg border border-[#d0deff] dark:border-[#292b2f] bg-[#eff8fe]/60 dark:bg-[#2b2b2b] flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-[#02307D] dark:text-[#7cc1f3]">
                    <FileText className="size-4 text-[#078bde]" />
                    {t.licenseDocument}
                  </span>
                  <span className="flex items-center gap-1 text-[#047857] dark:text-emerald-300 font-semibold">
                    <ShieldCheck className="size-3.5" /> {t.scanned}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#292b2f]">
                {inspectedRequest.req.status === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleReject(inspectedRequest.req.id);
                        setInspectedRequest(null);
                      }}
                      className="px-3.5 h-9 rounded-lg border border-[#fecdd3] dark:border-rose-800/60 text-xs font-bold text-[#e11d48] dark:text-rose-300 cursor-pointer"
                    >
                      {common.actions.reject}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleApprove(inspectedRequest.req.id);
                        setInspectedRequest(null);
                      }}
                      className="px-4 h-9 rounded-lg bg-[#008fe5] text-white text-xs font-bold cursor-pointer"
                    >
                      {t.approveJoinRequest}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setInspectedRequest(null)}
                  className="px-4 h-9 rounded-lg border border-[#d0deff] dark:border-[#292b2f] text-xs font-bold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer"
                >
                  {common.actions.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

export interface ProfessionalInfoCardProps {
  readonly isDemo?: boolean;
  readonly verificationStatusId?: number | null;
  readonly initialInfo?: {
    pharmacyName?: string;
    pharmacyType?: string;
    licenseNumber?: string;
    registrationId?: string;
    address?: string;
  };
  readonly onSaveLive?: (updated: {
    pharmacyName: string;
    pharmacyType: string;
    licenseNumber: string;
    registrationId: string;
    address: string;
  }) => Promise<void>;
}

export function ProfessionalInfoCard({
  isDemo = true,
  verificationStatusId,
  initialInfo,
  onSaveLive,
}: ProfessionalInfoCardProps = {}) {
  const { dict, dir } = useLanguage();
  const t = dict.pharmacist.profile;
  const patientText = dict.pharmacist.patient;
  const common = dict.common;
  const [info, setInfo] = useState({
    pharmacyName:
      initialInfo?.pharmacyName || (isDemo ? "Al-Shifa Clinical Pharmacy Network" : "PulseID Pharmacy"),
    pharmacyType:
      initialInfo?.pharmacyType ||
      (isDemo ? "Hospital & Community Clinical Dispensary" : "Registered Pharmacy"),
    licenseNumber: initialInfo?.licenseNumber || (isDemo ? "EGY-MOH-PH-948201" : "Not provided"),
    registrationId: initialInfo?.registrationId || (isDemo ? "PID-PHARM-88219" : "Not assigned"),
    address:
      initialInfo?.address ||
      (isDemo ? "24 El-Tahrir Square, Downtown Medical District, Cairo" : "Not provided"),
  });
  const [editingOpen, setEditingOpen] = useState(false);
  const [draft, setDraft] = useState(info);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const displayProfileValue = (value: string) => {
    if (value === "Not provided") return patientText.notProvided;
    if (value === "Not assigned") return t.notAssigned;
    if (value === "Registered Pharmacy") return t.registeredPharmacy;
    return value;
  };
  const editableProfileValue = (value: string) =>
    value === "Not provided" ||
    value === patientText.notProvided ||
    value === "Not assigned" ||
    value === t.notAssigned ||
    value === "Registered Pharmacy" ||
    value === t.registeredPharmacy
      ? ""
      : value;

  return (
    <>
      {toastMsg && (
        <div dir={dir} role="status" aria-live="polite" className="fixed bottom-6 end-6 z-50 bg-[#02307D] text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-medium">
          ✓ {toastMsg}
        </div>
      )}
      <div
        dir={dir}
        className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.7)] dark:border-[#292b2f] flex flex-col gap-[24px] items-start overflow-hidden p-[24px] relative rounded-[8px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] w-full"
        data-node-id="609:12364"
        data-name="Professional Information"
      >
      <div
        className="border-b border-[rgba(191,199,211,0.3)] dark:border-[#292b2f] flex items-center justify-between pb-[16px] relative shrink-0 w-full"
        data-node-id="609:12365"
        data-name="Card heading"
      >
        <div
          className="flex gap-[12px] items-center relative shrink-0"
          data-node-id="609:12366"
          data-name="Section identity"
        >
          <div
            className="bg-[#f1f3ff] dark:bg-[#078bde]/15 flex items-center justify-center rounded-[8px] shrink-0 size-[36px]"
            data-node-id="609:12367"
            data-name="Section symbol"
          >
            <div
              className="h-[13.13px] w-[14px] relative shrink-0"
              data-node-id="609:12368"
              data-name="Container"
            >
              <img
                alt=""
                className="absolute inset-0 size-full block max-w-none"
                src="/assets/pharmacist/678e1b98d5c4aaf5ccf3bc41c95beceff1bcb1d2.svg"
              />
            </div>
          </div>
          <p
            className="font-bold leading-[26px] text-[20px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
            data-node-id="609:12370"
          >
            {t.professionalInformation}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(info);
            setEditingOpen(true);
          }}
          className="bg-white dark:bg-[#3f4042] border border-[#d0deff] dark:border-[#292b2f] flex gap-[8px] items-center px-[16px] py-[9px] rounded-[8px] shrink-0 hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors cursor-pointer"
          data-node-id="609:12371"
          data-name="Action"
        >
          <div
            className="relative shrink-0 size-[14px]"
            data-node-id="609:12372"
            data-name="pencil"
          >
            <img
              alt=""
              className="absolute inset-0 size-full block max-w-none"
              src="/assets/pharmacist/55d7b80e04f88ffdada2276bdcbd59c98ccc7074.svg"
            />
          </div>
          <span
            className="font-bold leading-[18px] text-[13px] text-[#01091e] dark:text-[#fbfeff] whitespace-nowrap"
            data-node-id="609:12374"
          >
            {t.edit}
          </span>
        </button>
      </div>

      {/* Row 1: Pharmacy Name & Type */}
      <div
        className="flex flex-col sm:flex-row gap-[32px] items-start w-full"
        data-node-id="609:12375"
        data-name="Professional details"
      >
        <div
          className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
          data-node-id="609:12376"
          data-name="Information field"
        >
          <p
            className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
            data-node-id="609:12377"
          >
            {t.pharmacyName}
          </p>
          <p
            className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
            data-node-id="609:12378"
          >
            {info.pharmacyName}
          </p>
        </div>
        <div
          className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
          data-node-id="609:12379"
          data-name="Information field"
        >
          <p
            className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
            data-node-id="609:12380"
          >
            {t.pharmacyType}
          </p>
          <p
            className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
            data-node-id="609:12381"
          >
            {displayProfileValue(info.pharmacyType)}
          </p>
        </div>
      </div>

      {/* Row 2: Pharmacy License Number & Registration ID */}
      <div
        className="flex flex-col sm:flex-row gap-[32px] items-start w-full"
        data-node-id="609:12382"
        data-name="Professional details"
      >
        <div
          className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
          data-node-id="609:12383"
          data-name="Information field"
        >
          <p
            className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
            data-node-id="609:12384"
          >
            {t.pharmacyLicenseNumber}
          </p>
          <p
            className="font-bold leading-[20px] text-[14px] text-[#1e293b] dark:text-[#fbfeff] w-full"
            data-node-id="609:12385"
          >
            {displayProfileValue(info.licenseNumber)}
          </p>
        </div>
        <div
          className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
          data-node-id="609:12386"
          data-name="Information field"
        >
          <p
            className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
            data-node-id="609:12387"
          >
            {t.pharmacyRegistrationId}
          </p>
          <p
            className="font-semibold leading-[21px] text-[15px] text-[#01091e] dark:text-[#fbfeff] w-full"
            data-node-id="609:12388"
          >
            {displayProfileValue(info.registrationId)}
          </p>
        </div>
      </div>

      {/* Row 3: Pharmacy Address & Account Verification Status */}
      <div
        className="flex flex-col sm:flex-row gap-[32px] items-start w-full"
        data-node-id="609:12389"
        data-name="Professional details"
      >
        <div
          className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
          data-node-id="609:12390"
          data-name="Information field"
        >
          <p
            className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
            data-node-id="609:12391"
          >
            {t.pharmacyAddress}
          </p>
          <p
            className="font-bold leading-[20px] text-[14px] text-[#1e293b] dark:text-[#fbfeff] w-full"
            data-node-id="609:12392"
          >
            {displayProfileValue(info.address)}
          </p>
        </div>
        <div
          className="flex flex-1 flex-col gap-[8px] items-start min-w-px w-full"
          data-node-id="609:12393"
          data-name="Information field"
        >
          <p
            className="font-normal leading-[18px] text-[13px] text-[#41474f] dark:text-[#bacfd7] w-full"
            data-node-id="609:12394"
          >
            {t.verificationStatus}
          </p>
          <p
            className={`font-semibold leading-[21px] text-[15px] w-full ${
              verificationStatusId === 1
                ? "text-amber-700 dark:text-amber-300"
                : "text-[#047857] dark:text-emerald-300"
            }`}
            data-node-id="609:12395"
          >
            {verificationStatusId === 1
              ? (dir === "rtl" ? "قيد المراجعة" : "Pending Review")
              : t.verifiedActiveFacility}
          </p>
        </div>
      </div>
    </div>

      {editingOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            dir={dir}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pharmacist-facility-dialog-title"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!isDemo && onSaveLive) {
                try {
                  await onSaveLive(draft);
                } catch (err) {
                  setToastMsg(
                    err instanceof Error ? err.message : t.personalSaveFailure
                  );
                  setTimeout(() => setToastMsg(null), 4000);
                  return;
                }
              }
              setInfo(draft);
              setEditingOpen(false);
              setToastMsg(t.facilityUpdated);
              setTimeout(() => setToastMsg(null), 3000);
            }}
            className="bg-white dark:bg-[#3f4042] rounded-xl border border-[#d0deff] dark:border-[#292b2f] shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#02307D] text-white flex items-center justify-between">
              <h3 id="pharmacist-facility-dialog-title" className="text-sm font-bold">{t.pharmacistFacilityTitle}</h3>
              <button type="button" onClick={() => setEditingOpen(false)} className="cursor-pointer" aria-label={common.actions.close}>
                <X className="size-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.pharmacyName}</label>
                <input
                  type="text"
                  required
                  value={editableProfileValue(draft.pharmacyName)}
                  placeholder={displayProfileValue(draft.pharmacyName)}
                  onChange={(e) => setDraft({ ...draft, pharmacyName: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.pharmacyType}</label>
                <input
                  type="text"
                  value={editableProfileValue(draft.pharmacyType)}
                  placeholder={displayProfileValue(draft.pharmacyType)}
                  onChange={(e) => setDraft({ ...draft, pharmacyType: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.licenseNumber}</label>
                  <input
                    type="text"
                    value={editableProfileValue(draft.licenseNumber)}
                    placeholder={displayProfileValue(draft.licenseNumber)}
                    onChange={(e) => setDraft({ ...draft, licenseNumber: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.registrationId}</label>
                  <input
                    type="text"
                    value={editableProfileValue(draft.registrationId)}
                    placeholder={displayProfileValue(draft.registrationId)}
                    onChange={(e) => setDraft({ ...draft, registrationId: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#41474f] dark:text-[#bacfd7] mb-1">{t.pharmacyAddress}</label>
                <input
                  type="text"
                  value={editableProfileValue(draft.address)}
                  placeholder={displayProfileValue(draft.address)}
                  onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border bg-white dark:bg-[#2b2b2b] dark:text-[#fbfeff] border-[#d0deff] dark:border-[#292b2f] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-[#292b2f]">
                <button
                  type="button"
                  onClick={() => setEditingOpen(false)}
                  className="px-4 h-9 rounded-lg border border-[#d0deff] dark:border-[#292b2f] text-xs font-semibold text-[#02307D] dark:text-[#7cc1f3] cursor-pointer"
                >
                  {common.actions.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 h-9 rounded-lg bg-[#078bde] text-white text-xs font-bold cursor-pointer"
                >
                  {t.saveFacility}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

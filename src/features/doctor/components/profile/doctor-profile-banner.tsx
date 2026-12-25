"use client";

import React from "react";
import Image from "next/image";
import { RefreshCw, Trash2 } from "lucide-react";
import { PatientAvatar } from "@/features/patient/components/patient-info-card";
import { getDoctorCopy, type DoctorCopyKey } from "@/lib/i18n/dictionaries/doctor";
import { useLanguage } from "@/lib/i18n/language-context";
import type { DoctorAvatarFeedback } from "../../types/profile";

interface DoctorProfileBannerProps {
  readonly fullName: string;
  readonly specialty: string;
  readonly pulseIdDisplay: string;
  readonly verificationStatusId?: number | null;
  readonly avatarUrl: string | null;
  readonly isUploadingAvatar: boolean;
  readonly avatarFeedback: DoctorAvatarFeedback | null;
  readonly onAvatarSelect: (file: File) => void;
  readonly onRemoveAvatar: () => void;
}

export function DoctorProfileBanner({
  fullName,
  specialty,
  pulseIdDisplay,
  verificationStatusId,
  avatarUrl,
  isUploadingAvatar,
  avatarFeedback,
  onAvatarSelect,
  onRemoveAvatar,
}: DoctorProfileBannerProps) {
  const { dict } = useLanguage();
  const t = (key: DoctorCopyKey) => getDoctorCopy(dict.doctor, key);

  const handleReplacePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) onAvatarSelect(file);
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      <div
        className="border border-[rgba(0,121,195,0.4)] border-solid flex flex-col sm:flex-row min-h-[146px] items-start sm:items-center justify-between p-6 sm:p-[32px] relative rounded-[16px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] w-full gap-5"
        data-node-id="423:5244"
        style={{
          backgroundImage:
            "linear-gradient(134.11deg, rgb(2, 48, 125) 0.34%, rgb(10, 125, 197) 93.11%)",
        }}
        data-name="Doctor overview"
      >
        <div
          className="flex flex-wrap sm:flex-nowrap gap-[20px] items-center relative min-w-0"
          data-node-id="423:5245"
          data-name="Doctor identity"
        >
          {/* Reuses Patient's exact + avatar picker badge (Figma 971:5815) */}
          <div className="relative shrink-0" data-node-id="353:11052" data-name="Doctor photo">
            <PatientAvatar
              name={fullName}
              avatarUrl={avatarUrl || "/assets/doctor/profile/imgDoctorPhoto.png"}
              showEditBadge
              onAvatarSelect={onAvatarSelect}
              isUploadingAvatar={isUploadingAvatar}
            />
          </div>

          <div
            className="flex flex-col gap-[8px] items-start relative min-w-0"
            data-node-id="353:11053"
            data-name="Identification"
          >
            <div
              className="flex flex-wrap gap-[10px] items-center relative"
              data-node-id="353:11054"
              data-name="Name and specialty"
            >
              <p
                className="font-['Inter'] font-bold leading-[29px] text-[22px] sm:text-[24px] text-white break-words"
                data-node-id="353:11055"
              >
                {fullName}
              </p>
              <span
                className="bg-[rgba(255,255,255,0.12)] border border-[rgba(255,255,255,0.2)] px-[10px] py-[3px] rounded-full text-[11px] font-bold text-white whitespace-nowrap"
                data-node-id="353:11056"
                data-name="Specialty badge"
              >
                {specialty}
              </span>
            </div>

            <div
              className="flex flex-wrap gap-x-3 gap-y-1.5 items-center text-[13px]"
              data-node-id="353:11058"
              data-name="Professional identification"
            >
              <div className="flex items-center gap-[6px]">
                <span className="font-bold text-[#bacfd7]" data-node-id="353:11059">
                  Pulse ID:
                </span>
                <span className="font-normal text-white" data-node-id="353:11060">
                  {pulseIdDisplay}
                </span>
              </div>

              {avatarUrl && (
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1 rounded-md bg-white/15 hover:bg-white/25 border border-white/25 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer transition-colors">
                    <RefreshCw className="w-3 h-3" />
                    Replace Photo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleReplacePick}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={onRemoveAvatar}
                    className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/35 px-2.5 py-1 text-[11px] font-semibold text-rose-100 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          className="bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.15)] border-solid flex gap-[8px] items-center px-[16px] py-[10px] rounded-[8px] shrink-0"
          data-node-id="423:5255"
          data-name="Verification status"
        >
          <div className="relative shrink-0 size-[18px]" data-node-id="609:3662">
            <Image
              alt={t("Verified")}
              className="block size-full"
              src="/assets/check-verified-filled.svg"
              width={18}
              height={18}
            />
          </div>
          <p
            className="font-['Inter'] font-semibold text-[13px] text-white whitespace-nowrap"
            data-node-id="423:5258"
          >
            {verificationStatusId === 2 ? t("Verified") : t("Pending Review")}
          </p>
        </div>
      </div>

      {avatarFeedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-medium ${
            avatarFeedback.tone === "error"
              ? "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-200"
              : avatarFeedback.tone === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200"
              : "bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800/60 text-sky-900 dark:text-sky-200"
          }`}
        >
          {avatarFeedback.text}
        </div>
      )}
    </div>
  );
}

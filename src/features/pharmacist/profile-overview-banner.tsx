"use client";

import React, { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

export interface ProfileOverviewBannerProps {
  readonly fullName?: string;
  readonly roleLabel?: string;
  readonly pulseId?: string;
  readonly facilityName?: string;
  readonly avatarUrl?: string | null;
  readonly verificationStatusId?: number | null;
  readonly isUploadingAvatar?: boolean;
  readonly avatarFeedback?: { type: "success" | "error"; message: string } | null;
  readonly onAvatarSelect?: (file: File) => Promise<void> | void;
}

export function ProfileOverviewBanner({
  fullName,
  roleLabel,
  pulseId = "—",
  facilityName,
  avatarUrl,
  verificationStatusId,
  isUploadingAvatar = false,
  avatarFeedback = null,
  onAvatarSelect,
}: ProfileOverviewBannerProps = {}) {
  const { dict, dir, language } = useLanguage();
  const t = dict.pharmacist.profile;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const initials = (fullName || t.signedInPharmacist)
    .replace(/^(Dr\.|Pharmacist|د\.|ص\.)\s*/i, "")
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "PH";

  const isPendingVerification = verificationStatusId === 1;
  const badgeText = isPendingVerification
    ? language === "ar"
      ? "قيد المراجعة"
      : "Pending Review"
    : t.activeVerifiedFacility;

  const resolvedImg = !imageFailed && avatarUrl ? avatarUrl : null;

  return (
    <div className="flex flex-col gap-3 w-full">
      <div
        dir={dir}
        className="border border-[rgba(0,121,195,0.4)] flex flex-col md:flex-row items-start md:items-center justify-between overflow-hidden p-6 sm:p-[32px] relative rounded-[16px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] w-full gap-6"
        style={{
          backgroundImage:
            "linear-gradient(134.11deg, #02307D 0.34%, #0A7DC5 93.11%)",
        }}
        data-node-id="1206:21187"
        data-name="Pharmacist overview"
      >
        <div className="flex gap-4 sm:gap-[20px] items-center relative min-w-0">
          <div className="relative shrink-0 size-[72px] sm:size-[80px]">
            <div className="relative rounded-full overflow-hidden size-full border-2 border-white/50 bg-[#02307d] flex items-center justify-center">
              {resolvedImg ? (
                <img
                  alt={fullName || t.signedInPharmacist}
                  className="absolute inset-0 object-cover rounded-full size-full"
                  src={resolvedImg}
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <span className="text-xl font-bold text-white select-none">
                  {initials}
                </span>
              )}
            </div>
            {onAvatarSelect && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  aria-label={language === "ar" ? "تحديث الصورة الشخصية" : "Update profile photo"}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) {
                      setImageFailed(false);
                      void onAvatarSelect(file);
                    }
                  }}
                />
                <button
                  type="button"
                  disabled={isUploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label={language === "ar" ? "تحديث الصورة الشخصية" : "Update profile photo"}
                  title={language === "ar" ? "تحديث الصورة الشخصية" : "Update profile photo"}
                  className="absolute bottom-0 end-0 size-6 rounded-full bg-[#078bde] hover:bg-[#0677bf] border border-white text-white flex items-center justify-center shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isUploadingAvatar ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <Camera className="size-3" />
                  )}
                </button>
              </>
            )}
          </div>

          <div className="flex flex-col gap-[8px] items-start min-w-0">
            <div className="flex gap-[10px] items-center flex-wrap">
              <p className="font-bold leading-[29px] text-[20px] sm:text-[24px] text-white">
                {fullName || t.signedInPharmacist}
              </p>
              <div className="backdrop-blur-[4px] bg-[rgba(255,255,255,0.2)] border border-[rgba(255,255,255,0.2)] flex items-center px-[13px] py-[3px] rounded-full shrink-0">
                <p className="font-medium text-[12px] leading-[16px] text-white whitespace-nowrap">
                  {roleLabel || t.registeredPharmacist}
                </p>
              </div>
            </div>
            <div className="flex gap-x-2 gap-y-1 items-center flex-wrap text-[13px]">
              <div className="flex gap-[6px] items-baseline">
                <span className="font-bold text-[#bacfd7] whitespace-nowrap">
                  {t.pulseId}
                </span>
                <span dir="ltr" className="font-normal text-white font-mono break-all text-[12px] sm:text-[13px]">
                  {pulseId}
                </span>
              </div>
              <span className="font-bold text-[#bacfd7] leading-none hidden sm:inline">•</span>
              <span className="font-normal text-[#e0f2fe] text-[13px] sm:text-[14px] leading-[20px]">
                {facilityName || t.pharmacyNetworkName}
              </span>
            </div>
          </div>
        </div>

        <div
          className={`backdrop-blur-[12px] border flex items-center px-[17px] py-[9px] rounded-full shrink-0 gap-[8px] ${
            isPendingVerification
              ? "bg-amber-500/20 border-amber-200/40"
              : "bg-[rgba(255,255,255,0.1)] border-[rgba(255,255,255,0.25)]"
          }`}
          data-name="Facility Verification Badge"
        >
          <div className="h-[13.92px] w-[13.13px] relative shrink-0">
            <img
              alt={t.verifiedShield}
              className="absolute inset-0 size-full block max-w-none"
              src="/assets/pharmacist/b446cd9d954d4c6c893e8178e7ae31681d0b19c4.svg"
            />
          </div>
          <p className="font-medium text-[14px] leading-[20px] text-white whitespace-nowrap">
            {badgeText}
          </p>
        </div>
      </div>

      {avatarFeedback && (
        <div
          role={avatarFeedback.type === "error" ? "alert" : "status"}
          className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium border ${
            avatarFeedback.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300"
              : "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300"
          }`}
        >
          {avatarFeedback.message}
        </div>
      )}
    </div>
  );
}

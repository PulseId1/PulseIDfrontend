"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { UIPatientProfile } from "@/lib/api/patient-types";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate, getLocalizedName, localizeGender } from "@/lib/i18n/formatters";

interface PersonalInfoCardProps {
  readonly profile: UIPatientProfile;
}

export function PersonalInfoCard({ profile }: PersonalInfoCardProps) {
  const { isDemo } = useAuth();
  const { language, dict } = useLanguage();
  return (
    <div
      className="bg-white dark:bg-[#3f4042] border border-[#bfc7d3]/70 dark:border-[#292b2f] rounded-[8px] p-[24px] shadow-[0px_1px_3px_0px_rgba(2,48,125,0.04),0px_4px_12px_0px_rgba(2,48,125,0.03)] flex flex-col justify-between gap-[24px]"
      data-node-id="299:6600"
      data-name="Personal Information"
    >
      <div>
        {/* Card Heading matching Figma Node 299:6601 */}
        <div
          className="border-b border-[#bfc7d3]/30 dark:border-[#292b2f] flex items-center justify-between pb-[16px] w-full"
          data-node-id="299:6601"
        >
          <div className="flex items-center gap-[12px]" data-node-id="299:6602">
            <div
              className="bg-[#f1f3ff] dark:bg-[#2b2b2b] rounded-[8px] size-[36px] flex items-center justify-center shrink-0"
              data-node-id="299:6603"
            >
              <Image
                src="/assets/user-round.svg"
                alt=""
                width={19}
                height={19}
                unoptimized
                className="size-[19px]"
                data-node-id="299:6604"
              />
            </div>
            <h2
              className="font-bold text-[20px] text-[#01091e] dark:text-[#fbfeff] font-heading whitespace-nowrap"
              data-node-id="299:6606"
            >
              {dict.patient.messages["Personal Information"]}
            </h2>
          </div>

          <Link
            href="/patient/profile/edit#personal-info"
            className="bg-white dark:bg-[#2b2b2b] border border-[#d0deff] dark:border-[#292b2f] rounded-[8px] px-[16px] py-[9px] flex items-center gap-[8px] text-[13px] font-bold text-[#01091e] dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#4a4b4e] transition-colors shrink-0"
            data-node-id="299:6607"
          >
            <Image
              src="/assets/pencil.svg"
              alt=""
              width={14}
              height={14}
              unoptimized
              className="size-[14px] dark:invert"
              data-node-id="299:6608"
            />
            <span data-node-id="299:6610">{dict.patient.messages.Edit}</span>
          </Link>
        </div>

        {/* Personal Details Row 1 matching Figma 299:6611 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-[20px]" data-node-id="299:6611">
          <div className="flex flex-col gap-[6px]" data-node-id="299:6612">
            <span className="text-[13px] text-[#41474f] dark:text-[#bacfd7] font-normal" data-node-id="299:6613">
              {dict.patient.messages["Full Name"]}
            </span>
            <p className="text-[15px] font-semibold text-[#01091e] dark:text-[#fbfeff]" data-node-id="299:6614">
              {getLocalizedName(
                profile,
                language,
                isDemo ? (language === "ar" ? "أحمد حسن" : "Ahmed Hassan") : dict.patient.messages["Not recorded"]
              )}
            </p>
          </div>
          <div className="flex flex-col gap-[6px]" data-node-id="299:6615">
            <span className="text-[13px] text-[#41474f] dark:text-[#bacfd7] font-normal" data-node-id="299:6616">
              {dict.patient.messages["Date of Birth"]}
            </span>
            <p className="text-[15px] font-semibold text-[#01091e] dark:text-[#fbfeff]" data-node-id="299:6617">
              {profile.birthDate
                ? formatDate(profile.birthDate, language, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : isDemo
                ? formatDate("1992-03-15", language, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : dict.patient.messages["Not recorded"]}
            </p>
          </div>
        </div>

        {/* Identity Details Row 2 matching Figma 299:6618 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-[16px]" data-node-id="299:6618">
          <div className="flex flex-col gap-[6px]" data-node-id="299:6619">
            <span className="text-[13px] text-[#41474f] dark:text-[#bacfd7] font-normal" data-node-id="299:6620">
              {dict.patient.messages.Gender}
            </span>
            <p className="text-[15px] font-semibold text-[#01091e] dark:text-[#fbfeff]" data-node-id="299:6621">
              {profile.genderTypeId || isDemo
                ? localizeGender(profile.genderTypeId || 1, language)
                : dict.patient.messages["Not recorded"]}
            </p>
          </div>
          <div className="flex flex-col gap-[6px]" data-node-id="299:6622">
            <span className="text-[13px] text-[#41474f] dark:text-[#bacfd7] font-normal" data-node-id="299:6623">
              {dict.patient.messages["National ID"]}
            </span>
            <p className="text-[15px] font-semibold text-[#01091e] dark:text-[#fbfeff] font-mono" data-node-id="299:6624">
              <span dir="ltr">
                {profile.nationalId || (isDemo ? "29203150101234" : dict.patient.messages["Not recorded"])}
              </span>
            </p>
          </div>
        </div>

        {/* Address Field matching Figma 299:6625 */}
        <div className="flex flex-col gap-[6px] pt-[16px]" data-node-id="299:6625">
          <span className="text-[13px] text-[#41474f] dark:text-[#bacfd7] font-normal" data-node-id="299:6626">
            {dict.patient.messages.Address}
          </span>
          <p className="text-[15px] font-semibold text-[#01091e] dark:text-[#fbfeff] leading-relaxed" data-node-id="299:6627">
            {profile.address || (isDemo ? "24 El Nozha Street, Heliopolis, Cairo, Egypt" : dict.patient.messages["Not recorded"])}
          </p>
        </div>
      </div>
    </div>
  );
}

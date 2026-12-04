"use client";

import React from "react";
import { Clock3, ShieldCheck, History } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";

interface AccessSummaryCardsProps {
  readonly pendingCount: number;
  readonly activeCount: number;
  readonly historyCount: number;
}

export function AccessSummaryCards({
  pendingCount,
  activeCount,
  historyCount,
}: AccessSummaryCardsProps) {
  const { dict } = useLanguage();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-4 w-full" data-node-id="583:5053">
      {/* Card 1: Pending Requests (Figma Node 583:5054) */}
      <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-[20px] flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-[16px]">
          <div className="size-[44px] rounded-[12px] bg-[#F5F8FC] dark:bg-[#2b2b2b] flex items-center justify-center text-[#02307D] dark:text-[#7cc1f3] shrink-0">
            <Clock3 className="size-[22px]" />
          </div>
          <div className="flex flex-col gap-[4px] text-start">
            <span className="text-[16px] font-bold text-[#02307D] dark:text-[#fbfeff] font-heading leading-normal whitespace-nowrap">
              {dict.patient.messages["Pending Requests"]}
            </span>
            <span className="text-[12px] font-normal text-[#667085] dark:text-[#bacfd7] font-sans leading-[1.5]">
              {dict.patient.messages["Waiting for your decision"]}
            </span>
          </div>
        </div>
        <span className="text-[28px] font-bold text-[#02307D] dark:text-[#fbfeff] font-mono leading-normal ms-2">
          {String(pendingCount).padStart(2, "0")}
        </span>
      </div>

      {/* Card 2: Active Access (Figma Node 583:5062) */}
      <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-[20px] flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-[16px]">
          <div className="size-[44px] rounded-[12px] bg-[#F5F8FC] dark:bg-[#2b2b2b] flex items-center justify-center text-[#02307D] dark:text-[#7cc1f3] shrink-0">
            <ShieldCheck className="size-[22px]" />
          </div>
          <div className="flex flex-col gap-[4px] text-start">
            <span className="text-[16px] font-bold text-[#02307D] dark:text-[#fbfeff] font-heading leading-normal whitespace-nowrap">
              {dict.patient.messages["Active Access"]}
            </span>
            <span className="text-[12px] font-normal text-[#667085] dark:text-[#bacfd7] font-sans leading-[1.5]">
              {dict.patient.messages["Approved by you"]}
            </span>
          </div>
        </div>
        <span className="text-[28px] font-bold text-[#02307D] dark:text-[#fbfeff] font-mono leading-normal ms-2">
          {String(activeCount).padStart(2, "0")}
        </span>
      </div>

      {/* Card 3: Request History (Figma Node 583:5070) */}
      <div className="bg-white dark:bg-[#3f4042] border border-[#D0DEFF] dark:border-[#292b2f] rounded-[8px] p-[20px] flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-[16px]">
          <div className="size-[44px] rounded-[12px] bg-[#F5F8FC] dark:bg-[#2b2b2b] flex items-center justify-center text-[#02307D] dark:text-[#7cc1f3] shrink-0">
            <History className="size-[22px]" />
          </div>
          <div className="flex flex-col gap-[4px] text-start">
            <span className="text-[16px] font-bold text-[#02307D] dark:text-[#fbfeff] font-heading leading-normal whitespace-nowrap">
              {dict.patient.messages["Request History"]}
            </span>
            <span className="text-[12px] font-normal text-[#667085] dark:text-[#bacfd7] font-sans leading-[1.5]">
              {dict.patient.messages["Rejected or revoked"]}
            </span>
          </div>
        </div>
        <span className="text-[28px] font-bold text-[#02307D] dark:text-[#fbfeff] font-mono leading-normal ms-2">
          {String(historyCount).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

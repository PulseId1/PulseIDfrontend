"use client";

import React from "react";
import Image from "next/image";
import { RecordCategory } from "../../hooks/use-medical-records";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatPluralCount } from "@/lib/i18n/formatters";

export interface CategoryMeta {
  readonly id: RecordCategory;
  readonly name: string;
  readonly subtitle: string;
  readonly count: number | string;
  readonly iconSrc: string;
  readonly iconActiveBg: string;
  readonly iconInactiveBg: string;
}

export const RECORD_CATEGORIES: readonly CategoryMeta[] = [
  {
    id: "history",
    name: "Medical History",
    subtitle: "Pneumonia, Concussion",
    count: 2,
    iconSrc: "/assets/records/sidebar-medical-history.svg",
    iconActiveBg: "bg-[#d9e2ff]",
    iconInactiveBg: "bg-[#d9e2ff]",
  },
  {
    id: "labs",
    name: "Lab Tests",
    subtitle: "Glucose, Lipid Panel, CBC",
    count: 4,
    iconSrc: "/assets/records/sidebar-lab-tests.svg",
    iconActiveBg: "bg-[#d0e4ff]",
    iconInactiveBg: "bg-[#d0e4ff]",
  },
  {
    id: "radiology",
    name: "Radiology & X-rays",
    subtitle: "Chest Digital Scan, MRI",
    count: 4,
    iconSrc: "/assets/records/sidebar-radiology.svg",
    iconActiveBg: "bg-[#dae2ff]",
    iconInactiveBg: "bg-[#dae2ff]",
  },
  {
    id: "diagnoses",
    name: "Medical Diagnoses",
    subtitle: "Physician Certified Records",
    count: 3,
    iconSrc: "/assets/records/sidebar-diagnoses.svg",
    iconActiveBg: "bg-[#d9e2ff]",
    iconInactiveBg: "bg-[#d9e2ff]",
  },
  {
    id: "prescriptions",
    name: "Prescriptions",
    subtitle: "Past prescriptions",
    count: 4,
    iconSrc: "/assets/records/sidebar-prescriptions.svg",
    iconActiveBg: "bg-[rgba(45,91,168,0.2)]",
    iconInactiveBg: "bg-[rgba(45,91,168,0.2)]",
  },
  {
    id: "otc",
    name: "OTC Dispensing",
    subtitle: "Dispensed OTC medicines",
    count: "—",
    iconSrc: "/assets/records/sidebar-otc.svg",
    iconActiveBg: "bg-[rgba(142,191,222,0.2)]",
    iconInactiveBg: "bg-[rgba(142,191,222,0.2)]",
  },
];

interface RecordsSidebarProps {
  readonly activeTab: RecordCategory;
  readonly onSelectTab: (tab: RecordCategory) => void;
  readonly categoryCounts?: Partial<Record<RecordCategory, number>>;
  readonly isDemo?: boolean;
}

/**
 * Master Subcategory Selector (Sidebar)
 * EXACT implementation of Figma Node 299:3843 & 299:3844
 */
export function RecordsSidebar({
  activeTab,
  onSelectTab,
  categoryCounts,
  isDemo = false,
  categoryHeaderLabel,
  scopeFooter,
}: {
  readonly activeTab: RecordCategory;
  readonly onSelectTab: (tab: RecordCategory) => void;
  readonly categoryCounts?: Record<RecordCategory, number>;
  readonly isDemo?: boolean;
  readonly categoryHeaderLabel?: string;
  readonly scopeFooter?: React.ReactNode;
}) {
  const { dict, language } = useLanguage();
  const messages = dict.patient.messages;
  const categoryName = (category: RecordCategory) => {
    switch (category) {
      case "history":
        return messages["Medical History"];
      case "labs":
        return messages["Lab Tests"];
      case "radiology":
        return messages["Radiology & X-rays"];
      case "diagnoses":
        return messages["Medical Diagnoses"];
      case "prescriptions":
        return messages.Prescriptions;
      case "otc":
        return messages["OTC Dispensing"];
    }
  };

  return (
    <aside
      className="lg:col-span-4 bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.6)] dark:border-[#292b2f] rounded-[8px] p-[11px] drop-shadow-[0px_1px_1.5px_rgba(2,48,125,0.04),0px_4px_6px_rgba(2,48,125,0.03)] flex flex-col gap-[4px] w-full"
      data-node-id="299:3843"
      data-name="Aside - Left Column: Master Subcategory Selector"
      style={{ fontFamily: "var(--font-inter, Inter), sans-serif" }}
    >
      {/* Header (Figma Node 299:3845) */}
      <div className="flex items-center justify-between px-[12px] py-[8px] w-full" data-node-id="299:3845">
        <span
          className="text-[12px] font-medium text-[#41474F] dark:text-[#bacfd7] uppercase tracking-wider font-sans select-none"
          data-node-id="299:3847"
        >
          {categoryHeaderLabel || messages["DIAGNOSTICS SUBCATEGORIES"]}
        </span>
        <div className="h-[11px] w-[8.17px] relative shrink-0" data-node-id="299:3848" title={messages.Diagnostics}>
          <Image
            src="/assets/records/aside-top-diagnostics.svg"
            alt=""
            width={8}
            height={11}
            unoptimized
            className="w-[8.17px] h-[11.08px] block dark:invert"
          />
        </div>
      </div>

      {/* Categories List (Figma Nodes 299:3850 to 526:10115) */}
      <div className="flex flex-col gap-[4px] w-full">
        {RECORD_CATEGORIES.map((cat) => {
          const isActive = activeTab === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectTab(cat.id)}
              className={`w-full text-start p-[12px] rounded-[4px] transition-all flex items-center justify-between cursor-pointer ${
                isActive
                  ? "bg-[#F1F3FF] dark:bg-[#078bde]/15 border border-[rgba(0,96,155,0.2)] dark:border-[#078bde]/40"
                  : "hover:bg-slate-50 dark:hover:bg-[#2b2b2b] border border-transparent"
              }`}
              data-node-id={isActive ? "299:3850" : undefined}
              aria-label={categoryName(cat.id)}
            >
              <div className="flex items-center gap-[12px]">
                <div
                  className={`size-[32px] rounded-[4px] flex items-center justify-center shrink-0 transition-colors ${
                    isActive ? cat.iconActiveBg : cat.iconInactiveBg
                  }`}
                >
                  <Image
                    src={cat.iconSrc}
                    alt=""
                    width={18}
                    height={18}
                    unoptimized
                    className="w-4 h-4 object-contain"
                  />
                </div>
                <div className="flex flex-col text-start">
                  <span
                    className={`text-[14px] font-bold leading-normal ${
                      isActive ? "text-[#02307D] dark:text-[#fbfeff]" : "text-[#01091E] dark:text-[#fbfeff]"
                    }`}
                  >
                    {categoryName(cat.id)}
                  </span>
                  <span
                    className={`text-[12px] font-normal leading-normal ${
                      isActive ? "text-[#41474F] dark:text-[#bacfd7]" : "text-[#404751] dark:text-[#bacfd7]"
                    }`}
                  >
                    {isDemo
                      ? cat.subtitle
                      : (categoryCounts?.[cat.id] ?? 0) > 0
                      ? formatPluralCount(categoryCounts?.[cat.id] ?? 0, language, {
                          enOne: "Record",
                          enOther: "Records",
                          arOne: "سجل واحد",
                          arTwo: "سجلان",
                          arFew: "سجلات",
                          arOther: "سجلاً",
                        })
                      : messages["Not recorded"]}
                  </span>
                </div>
              </div>

              <div
                className={`px-[8px] py-[2px] rounded-[12px] shrink-0 ${
                  isActive
                    ? "bg-[#00609B] dark:bg-[#078bde] text-white"
                    : "bg-[#E9EDFF] dark:bg-[#2b2b2b] text-[#404751] dark:text-[#bacfd7]"
                }`}
              >
                <span className="text-[12px] font-medium leading-normal">
                  {categoryCounts?.[cat.id] !== undefined ? categoryCounts[cat.id] : isDemo ? cat.count : 0}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {scopeFooter}
    </aside>
  );
}

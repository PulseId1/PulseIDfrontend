"use client";

import React from "react";
import Image from "next/image";
import { HealthSubcategory } from "../../hooks/use-medical-info";
import { UIPatientProfile } from "@/lib/api/patient-types";
import { useLanguage } from "@/lib/i18n/language-context";

interface SubcatMeta {
  id: HealthSubcategory;
  nodeId: string;
  name: string;
  nameNodeId: string;
  subtitle: string;
  subtitleNodeId: string;
  count: number;
  iconBg: string;
  iconSrc: string;
  iconW: number;
  iconH: number;
}

interface SubcategoryNavProps {
  readonly profile: UIPatientProfile;
  readonly activeTab: HealthSubcategory;
  readonly onSelectTab: (tab: HealthSubcategory) => void;
  readonly isDemo?: boolean;
  readonly showMedicalHistory?: boolean;
  readonly historyActive?: boolean;
  readonly historyCount?: number;
  readonly historySummary?: string;
  readonly onSelectHistory?: () => void;
}

export function SubcategoryNav({
  profile,
  activeTab,
  onSelectTab,
  isDemo = false,
  showMedicalHistory = false,
  historyActive = false,
  historyCount = 5,
  historySummary = "Pneumonia, Concussion",
  onSelectHistory,
}: SubcategoryNavProps) {
  const { dict } = useLanguage();
  const messages = dict.patient.messages;
  const chronicList = profile.chronicDiseases || [];
  const allergyList = profile.allergyMenu || [];
  const medicationList = profile.currentMedications || [];
  const surgeryList = profile.previousSurgicalProcedures || [];

  const subcategories: SubcatMeta[] = [
    {
      id: "chronic",
      nodeId: "299:1725",
      name: messages["Chronic Conditions"],
      nameNodeId: "299:1730",
      subtitle:
        chronicList.length > 0
          ? chronicList
              .map((c) =>
                c.name?.includes("Hypertension")
                  ? "Hypertension"
                  : c.name?.includes("Asthma")
                  ? "Asthma"
                  : c.name ?? ""
              )
              .filter(Boolean)
              .slice(0, 2)
              .join(", ")
          : isDemo
          ? "Hypertension, Asthma"
          : messages["Not recorded"],
      subtitleNodeId: "299:1731",
      count: chronicList.length > 0 ? chronicList.length : isDemo ? 2 : 0,
      iconBg: "bg-[#d0e4ff]",
      iconSrc: "/assets/medical-info/subcat-pulse.svg",
      iconW: 32,
      iconH: 32,
    },
    {
      id: "allergies",
      nodeId: "299:1746",
      name: messages.Allergies,
      nameNodeId: "299:1753",
      subtitle:
        allergyList.length > 0
          ? allergyList.map((a) => a.name).filter(Boolean).slice(0, 2).join(", ")
          : isDemo
          ? "Penicillin, Dust Mites"
          : messages["Not recorded"],
      subtitleNodeId: "299:1755",
      count: allergyList.length > 0 ? allergyList.length : isDemo ? 2 : 0,
      iconBg: "bg-[rgba(255,218,214,0.3)]",
      iconSrc: "/assets/medical-info/subcat-allergy.svg",
      iconW: 12,
      iconH: 12,
    },
    {
      id: "medications",
      nodeId: "299:1758",
      name: messages["Current Medications"],
      nameNodeId: "299:1765",
      subtitle:
        medicationList.length > 0
          ? medicationList.map((m) => m.name).filter(Boolean).slice(0, 2).join(", ")
          : isDemo
          ? "Lisinopril, Ventolin Inhaler"
          : messages["Not recorded"],
      subtitleNodeId: "299:1767",
      count: medicationList.length > 0 ? medicationList.length : isDemo ? 2 : 0,
      iconBg: "bg-[#dae2ff]",
      iconSrc: "/assets/medical-info/subcat-medication.svg",
      iconW: 13,
      iconH: 15,
    },
    {
      id: "surgeries",
      nodeId: "299:1770",
      name: messages["Previous Surgeries"],
      nameNodeId: "299:1777",
      subtitle:
        surgeryList.length > 0
          ? surgeryList.map((s) => s.name).filter(Boolean).slice(0, 2).join(", ")
          : isDemo
          ? "Appendectomy (2018)"
          : messages["Not recorded"],
      subtitleNodeId: "299:1779",
      count: surgeryList.length > 0 ? surgeryList.length : isDemo ? 1 : 0,
      iconBg: "bg-[#b3ebff]",
      iconSrc: "/assets/medical-info/subcat-surgery.svg",
      iconW: 13,
      iconH: 13,
    },
  ];

  return (
    <div
      className="lg:col-span-4 content-stretch flex flex-col items-start relative w-full"
      data-node-id="299:1718"
      data-name="Personal health subcategories"
      style={{ fontFamily: "var(--font-inter, Inter), sans-serif" }}
    >
      <div
        className="bg-white dark:bg-[#3f4042] border border-[rgba(191,199,211,0.6)] dark:border-[#292b2f] border-solid drop-shadow-[0px_1px_1.5px_rgba(2,48,125,0.04),0px_4px_6px_rgba(2,48,125,0.03)] flex flex-col gap-[4px] items-start p-[10px] relative rounded-[8px] shrink-0 w-full"
        data-node-id="299:1719"
        data-name="Group 1 Subcategories List"
      >
        {/* Header Title with Filter Icon */}
        <div
          className="flex items-center justify-between px-[12px] py-[8px] relative shrink-0 w-full"
          data-node-id="299:1720"
          data-name="Container"
        >
          <span
            className="font-medium text-[12px] text-[#41474f] dark:text-[#bacfd7] uppercase whitespace-nowrap leading-normal"
            data-node-id="299:1722"
          >
            {messages["PERSONAL HEALTH SUBCATEGORIES"]}
          </span>
          <div className="relative shrink-0 size-[10.5px]" data-node-id="299:1723">
            <Image
              src="/assets/medical-info/subcat-filter.svg"
              alt=""
              width={11}
              height={11}
              unoptimized
              className="absolute block inset-0 max-w-none size-full dark:invert"
            />
          </div>
        </div>

        {/* Optional Medical History entry for Doctor View (Figma 1041:16973) */}
        {showMedicalHistory && onSelectHistory && (
          <button
            type="button"
            onClick={onSelectHistory}
            data-node-id="1041:16979"
            className={`w-full text-start p-[12px] rounded-[4px] transition-all flex items-center justify-between cursor-pointer ${
              historyActive
                ? "bg-[#F1F3FF] dark:bg-[#078bde]/15 border border-[rgba(0,96,155,0.2)] dark:border-[#078bde]/40"
                : "hover:bg-slate-50 dark:hover:bg-[#2b2b2b] border border-transparent"
            }`}
          >
            <div className="flex items-center gap-[12px] min-w-0">
              <div className="size-[32px] rounded-[4px] bg-[#dae2ff] dark:bg-[#078bde]/20 flex items-center justify-center shrink-0">
                <Image
                  src="/assets/medical-info/subcat-medication.svg"
                  alt=""
                  width={13}
                  height={15}
                  unoptimized
                  className="w-[13px] h-[15px] object-contain"
                />
              </div>
              <div className="flex flex-col text-start min-w-0">
                <span className="text-[14px] font-bold leading-normal text-[#01091E] dark:text-[#fbfeff] truncate">
                  {messages["Medical History"] || "Medical History"}
                </span>
                <span className="text-[12px] font-normal leading-normal text-[#41474F] dark:text-[#bacfd7] truncate">
                  {historySummary}
                </span>
              </div>
            </div>
            <div
              className={`px-[8px] py-[2px] rounded-[12px] shrink-0 ${
                historyActive
                  ? "bg-[#02307D]/60 text-white"
                  : "bg-[#E9EDFF] dark:bg-[#2b2b2b] text-[#404751] dark:text-[#bacfd7]"
              }`}
            >
              <span className="text-[12px] font-medium leading-normal">
                {historyCount}
              </span>
            </div>
          </button>
        )}

        {/* Subcategory List Items */}
        {subcategories.map((cat) => {
          const isActive = !historyActive && activeTab === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectTab(cat.id)}
              className={`w-full text-start transition-colors flex items-center justify-between cursor-pointer ${
                isActive
                  ? "bg-[rgba(192,202,227,0.1)] dark:bg-[#078bde]/15 border border-[rgba(0,96,155,0.2)] dark:border-[#078bde]/40 border-solid p-[12px] rounded-[4px]"
                  : "border border-transparent hover:bg-slate-50 dark:hover:bg-[#2b2b2b] p-[12px] rounded-[4px]"
              }`}
              data-node-id={cat.nodeId}
              data-name={cat.name}
            >
              <div className="flex gap-[12px] items-center relative shrink-0 overflow-hidden min-w-0">
                {cat.id === "chronic" ? (
                  <div
                    className="relative shrink-0 size-[32px] rounded-[4px] overflow-hidden"
                    data-node-id="299:1727"
                  >
                    <Image
                      src={cat.iconSrc}
                      alt=""
                      width={32}
                      height={32}
                      unoptimized
                      className="absolute block inset-0 max-w-none size-full"
                    />
                  </div>
                ) : (
                  <div
                    className={`${cat.iconBg} flex items-center justify-center relative rounded-[4px] shrink-0 size-[32px]`}
                  >
                    <div
                      className="relative shrink-0"
                      style={{ width: `${cat.iconW}px`, height: `${cat.iconH}px` }}
                    >
                      <Image
                        src={cat.iconSrc}
                        alt=""
                        width={cat.iconW}
                        height={cat.iconH}
                        unoptimized
                        className="absolute block inset-0 max-w-none size-full"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-col items-start leading-normal overflow-hidden min-w-0">
                  <span
                    className="font-bold text-[14px] text-[#01091e] dark:text-[#fbfeff] leading-normal truncate max-w-full"
                    data-node-id={cat.nameNodeId}
                  >
                    {cat.name}
                  </span>
                  <span
                    className="font-normal text-[12px] text-[#41474f] dark:text-[#bacfd7] leading-normal truncate max-w-full"
                    data-node-id={cat.subtitleNodeId}
                  >
                    {cat.subtitle}
                  </span>
                </div>
              </div>

              <div
                className={`px-[8px] py-[2px] rounded-[12px] shrink-0 flex items-center justify-center ${
                  isActive ? "bg-[#02307d] dark:bg-[#078bde]" : "bg-[#e9edff] dark:bg-[#2b2b2b]"
                }`}
                data-node-id={isActive ? "299:1732" : undefined}
              >
                <span
                  className={`text-[12px] whitespace-nowrap leading-[16px] ${
                    isActive
                      ? "text-white font-normal font-sans"
                      : "text-[#404751] dark:text-[#bacfd7] font-medium font-['Space_Grotesk']"
                  }`}
                  data-node-id={isActive ? "299:1733" : undefined}
                >
                  {cat.count}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

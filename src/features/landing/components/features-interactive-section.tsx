"use client";

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  FolderIcon,
  PillIcon,
  RobotIcon,
  AlertShieldIcon,
  AmbulanceIcon,
  LockIcon,
  GlobeIcon,
  ChartIcon,
} from "./interactive/icons";
import {
  PulseRecordTab,
  PulseNlpTab,
  RagSystemTab,
  AlertsTab,
  EmergencyTab,
  BiometricTab,
  EcosystemTab,
  AnalyticsTab,
  OtcTab,
} from "./interactive";

// Tab Definition
interface FeatureTab {
  id: string;
  label: string;
  anchor: string;
  icon: React.ReactNode;
}

export function FeaturesInteractiveSection() {
  const { dict } = useLanguage();
  const t = dict.landing.features;
  const [activeTab, setActiveTab] = useState("record");

  const featureTabs: readonly FeatureTab[] = [
    { id: "record", label: t.tabs.record, anchor: "#record", icon: <FolderIcon className="size-4" /> },
    { id: "nlp", label: t.tabs.nlp, anchor: "#nlp", icon: <PillIcon className="size-4" /> },
    { id: "assist", label: t.tabs.assist, anchor: "#assist", icon: <RobotIcon className="size-4" /> },
    { id: "alerts", label: t.tabs.alerts, anchor: "#alerts", icon: <AlertShieldIcon className="size-4" /> },
    { id: "emerg", label: t.tabs.emerg, anchor: "#emerg", icon: <AmbulanceIcon className="size-4" /> },
    { id: "bio", label: t.tabs.bio, anchor: "#bio", icon: <LockIcon className="size-4" /> },
    { id: "eco", label: t.tabs.eco, anchor: "#eco", icon: <GlobeIcon className="size-4" /> },
    { id: "ana", label: t.tabs.ana, anchor: "#ana", icon: <ChartIcon className="size-4" /> },
    { id: "otc", label: t.tabs.otc, anchor: "#otc", icon: <PillIcon className="size-4" /> },
  ];

  useEffect(() => {
    const handleSelectTab = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      if (customEvent.detail && featureTabs.some((tab) => tab.id === customEvent.detail)) {
        setActiveTab(customEvent.detail);
      }
    };

    window.addEventListener("pulseid:select-solution-tab", handleSelectTab);
    return () => {
      window.removeEventListener("pulseid:select-solution-tab", handleSelectTab);
    };
  });

  return (
    <section
      id="solutions"
      className="scroll-mt-20 w-full bg-white dark:bg-[#01091e] py-16 sm:py-24 transition-colors duration-200"
      data-node-id="665:3591"
      data-name="FeaturesInteractiveSection"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Section Heading matching Figma 665:3610 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="pt-2 sm:pt-2 text-center max-w-[680px] mx-auto flex flex-col items-center"
        >
          <h2 className="font-sans font-bold text-[34px] sm:text-[42px] lg:text-[46px] leading-[1.2] text-[#01091e] dark:text-[#fbfeff] tracking-tight">
            {t.heading}
          </h2>
          <p className="mt-4 text-[15px] sm:text-[17px] text-[#5c6063] dark:text-[#bacfd7] leading-relaxed max-w-[540px]">
            {t.subheading}
          </p>
        </motion.div>

        {/* FEATURE CATEGORY TABS */}
        <div className="mt-10 sm:mt-12 flex items-center justify-center flex-wrap gap-2 sm:gap-2.5">
          {featureTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-[12px] text-[13px] sm:text-[14px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#02307d] dark:bg-[#078bde] text-white shadow-md shadow-blue-900/20 scale-[1.02]"
                    : "bg-white dark:bg-[#3f4042] border border-slate-200/90 dark:border-[#292b2f] text-slate-700 dark:text-[#bacfd7] hover:border-[#078bde]/40 hover:bg-slate-50 dark:hover:bg-[#3f4042]/80 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.04)]"
                }`}
              >
                <span className={isActive ? "text-cyan-300" : "text-slate-500 dark:text-[#bacfd7]/70"}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* MODULAR FEATURE CONTENT */}
        <div className="mt-8 sm:mt-10 w-full">
          {activeTab === "record" && <PulseRecordTab />}
          {activeTab === "nlp" && <PulseNlpTab />}
          {activeTab === "assist" && <RagSystemTab />}
          {activeTab === "alerts" && <AlertsTab />}
          {activeTab === "emerg" && <EmergencyTab />}
          {activeTab === "bio" && <BiometricTab />}
          {activeTab === "eco" && <EcosystemTab />}
          {activeTab === "ana" && <AnalyticsTab />}
          {activeTab === "otc" && <OtcTab />}
        </div>
      </div>
    </section>
  );
}

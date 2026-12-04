"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { AlertTriangleIcon, CheckIcon, PillIcon } from "./icons";
import { useLanguage } from "@/lib/i18n/language-context";
import { LtrText } from "@/components/ui/ltr-text";

export function OtcTab() {
  const { dict } = useLanguage();
  const t = dict.landing.features.otc;
  const [selectedId, setSelectedId] = useState<string>("paracetamol");
  const [dispenseLogged, setDispenseLogged] = useState(false);

  const selected =
    t.products.find((item) => item.id === selectedId) ?? t.products[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setDispenseLogged(false);
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
        {/* Start: OTC Medication Selector */}
        <div className="lg:col-span-5 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[18px] p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#078bde] block">
                {t.eyebrow}
              </span>
              <h3 className="font-sans font-bold text-[17px] text-[#02307d] dark:text-[#fbfeff] mt-0.5">
                {t.title}
              </h3>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-[#078bde]/15 text-[#078bde] dark:text-[#7cc1f3] border border-[#078bde]/20 shrink-0">
              {t.sampleCount}
            </span>
          </div>

          <p className="text-[12px] text-slate-500 dark:text-[#bacfd7]">
            {t.subtitle}
          </p>

          <div className="space-y-2">
            {t.products.map((item) => {
              const isSelected = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full p-3 rounded-xl border text-start transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? "bg-blue-50/80 dark:bg-[#2b2b2b] border-[#078bde] ring-1 ring-[#078bde]/30 shadow-sm"
                      : "bg-[#f8fbfe] dark:bg-[#2b2b2b]/60 border-slate-200 dark:border-[#292b2f] hover:border-[#078bde]/40"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-9 rounded-lg bg-[#078bde]/10 dark:bg-[#02307d]/40 text-[#078bde] flex items-center justify-center shrink-0">
                      <PillIcon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold text-[13.5px] text-[#02307d] dark:text-[#fbfeff] block truncate">
                        <LtrText>{item.name}</LtrText>
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-[#bacfd7] block truncate">
                        {item.category} &middot; {item.dosage}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-[10.5px] font-bold px-2 py-0.5 rounded shrink-0 border ${
                      item.safetyStatus === "safe"
                        ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                        : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60"
                    }`}
                  >
                    {item.safetyStatus === "safe" ? t.clearedBadge : t.alertBadge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* End: Clinical Safety & Record Logging Panel */}
        <motion.div
          key={selected.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="lg:col-span-7 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[18px] overflow-hidden shadow-sm"
        >
          <div className="bg-[#02307d] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[13px] font-bold">
            <span>{t.consoleHeader}</span>
            <span className="text-cyan-300 font-mono text-[12px]">
              {t.patientTag}
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#292b2f]">
              <div>
                <h4 className="font-bold text-[17px] text-[#02307d] dark:text-[#fbfeff]">
                  <LtrText>{selected.name}</LtrText>
                </h4>
                <p className="text-[12.5px] text-slate-500 dark:text-[#bacfd7]">
                  {selected.active}
                </p>
              </div>
              <span className="text-[11.5px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#2b2b2b] text-slate-700 dark:text-[#eaedf6] border border-slate-200 dark:border-[#292b2f]">
                {selected.dosage}
              </span>
            </div>

            {/* Live Safety Verdict Card */}
            <div
              className={`p-4 rounded-xl border ${
                selected.safetyStatus === "safe"
                  ? "bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60"
                  : "bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/60"
              }`}
            >
              <div
                className={`flex items-center gap-2 font-bold text-[13.5px] ${
                  selected.safetyStatus === "safe"
                    ? "text-emerald-800 dark:text-emerald-300"
                    : "text-amber-800 dark:text-amber-300"
                }`}
              >
                {selected.safetyStatus === "safe" ? (
                  <CheckIcon className="size-4 shrink-0" />
                ) : (
                  <AlertTriangleIcon className="size-4 shrink-0" />
                )}
                <span>{selected.safetyTitle}</span>
              </div>
              <p
                className={`mt-1.5 text-[12.5px] leading-relaxed ${
                  selected.safetyStatus === "safe"
                    ? "text-emerald-900 dark:text-emerald-200/90"
                    : "text-amber-900 dark:text-amber-200/90"
                }`}
              >
                {selected.safetyDetail}
              </p>
            </div>

            {/* Patient Instructions & Logging */}
            <div className="p-3.5 bg-[#f8fbfe] dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] rounded-xl space-y-1">
              <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#078bde] block">
                {t.counselingLabel}
              </span>
              <p className="text-[12.5px] text-slate-700 dark:text-[#bacfd7] leading-relaxed">
                {selected.guidance}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-[#292b2f] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDispenseLogged(true)}
                className={`px-4 py-2 rounded-[10px] font-bold text-[12.5px] transition-all cursor-pointer flex items-center gap-2 ${
                  dispenseLogged
                    ? "bg-emerald-600 text-white"
                    : selected.safetyStatus === "safe"
                    ? "bg-[#078bde] hover:bg-[#067bc5] text-white"
                    : "bg-amber-600 hover:bg-amber-700 text-white"
                }`}
              >
                {dispenseLogged ? (
                  <>
                    <CheckIcon className="size-3.5" />
                    <span>{t.loggedSuccess}</span>
                  </>
                ) : selected.safetyStatus === "safe" ? (
                  t.approveLogBtn
                ) : (
                  t.overrideBtn
                )}
              </button>
              <span className="text-[11.5px] text-slate-400 dark:text-[#bacfd7]/70">
                {t.syncNote}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

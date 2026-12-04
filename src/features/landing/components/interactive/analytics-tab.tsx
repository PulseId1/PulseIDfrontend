"use client";

import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ZapIcon, RefreshIcon, CheckIcon } from "./icons";
import { useLanguage } from "@/lib/i18n/language-context";
import { LtrText } from "@/components/ui/ltr-text";

function DynamicCounter({
  end,
  duration = 750,
  prefix = "",
  suffix = "",
}: {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrameId: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(ease * end));
      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [end, duration]);

  return (
    <span dir="ltr" className="tabular-nums inline-block">
      {prefix}
      {count}
      {suffix}
    </span>
  );
}

export function AnalyticsTab() {
  const { dict } = useLanguage();
  const t = dict.landing.features.analytics;
  const [analyticsRiskFilter, setAnalyticsRiskFilter] = useState<"all" | "low" | "high">("all");
  const [analyticsProjectionMode, setAnalyticsProjectionMode] = useState<"standard" | "managed">("standard");

  return (
    <div className="w-full space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-100 dark:border-[#292b2f]">
        <span className="text-[11.5px] font-semibold text-slate-500 dark:text-[#bacfd7] uppercase tracking-wider">
          {t.cohortBanner}
        </span>
        <span className="text-[11px] font-mono text-[#078bde] font-bold flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#078bde] animate-pulse" />
          <span>{t.telemetryLive}</span>
        </span>
      </div>

      {/* 4 Top KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl text-center group hover:border-[#078bde] hover:shadow-md transition-all">
          <span className="font-bold text-[32px] sm:text-[36px] text-[#078bde] block leading-none">
            <DynamicCounter
              key={`glycemic-${analyticsRiskFilter}`}
              end={analyticsRiskFilter === "all" ? 38 : analyticsRiskFilter === "low" ? 76 : 18}
              suffix="%"
            />
          </span>
          <span className="text-[12.5px] text-slate-600 dark:text-[#bacfd7] mt-1 block">
            {t.kpiGlycemic}
          </span>
        </div>

        <div className="p-4 bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl text-center group hover:border-[#078bde] hover:shadow-md transition-all">
          <span className="font-bold text-[32px] sm:text-[36px] text-[#02307d] dark:text-[#fbfeff] block leading-none">
            <DynamicCounter
              key={`age-${analyticsRiskFilter}`}
              end={analyticsRiskFilter === "all" ? 54 : analyticsRiskFilter === "low" ? 44 : 63}
            />
          </span>
          <span className="text-[12.5px] text-slate-600 dark:text-[#bacfd7] mt-1 block">
            {t.kpiMeanAge}
          </span>
        </div>

        <div className="p-4 bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl text-center group hover:border-amber-400 hover:shadow-md transition-all">
          <span className="font-bold text-[32px] sm:text-[36px] text-amber-600 dark:text-amber-400 block leading-none">
            <DynamicCounter
              key={`comp-${analyticsRiskFilter}`}
              end={analyticsRiskFilter === "all" ? 41 : analyticsRiskFilter === "low" ? 12 : 71}
              suffix="%"
            />
          </span>
          <span className="text-[12.5px] text-slate-600 dark:text-[#bacfd7] mt-1 block">
            {t.kpiComplication}
          </span>
        </div>

        <div className="p-4 bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl text-center group hover:border-emerald-400 hover:shadow-md transition-all">
          <span className="font-bold text-[32px] sm:text-[36px] text-emerald-600 dark:text-emerald-400 block leading-none">
            <DynamicCounter
              key={`meds-${analyticsRiskFilter}`}
              end={analyticsRiskFilter === "all" ? 26 : analyticsRiskFilter === "low" ? 13 : 44}
            />
            <LtrText className="text-[20px] font-semibold text-emerald-500/80 ms-1">
              {analyticsRiskFilter === "all" ? "(2.6)" : analyticsRiskFilter === "low" ? "(1.3)" : "(4.4)"}
            </LtrText>
          </span>
          <span className="text-[12.5px] text-slate-600 dark:text-[#bacfd7] mt-1 block">
            {t.kpiMeds}
          </span>
        </div>
      </div>

      {/* Middle Row Charts with Interactive Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* 1,000 patients dot matrix */}
        <div className="p-4 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[12px] font-bold text-[#02307d] dark:text-[#fbfeff]">
                {t.riskChartTitle}
              </span>
              <div className="flex gap-1 text-[10px]">
                <button
                  type="button"
                  onClick={() => setAnalyticsRiskFilter("all")}
                  className={`px-2 py-0.5 rounded cursor-pointer font-semibold transition-all ${
                    analyticsRiskFilter === "all" ? "bg-[#078bde] text-white shadow-sm" : "bg-slate-100 dark:bg-[#2b2b2b] text-slate-600 dark:text-[#bacfd7] hover:bg-slate-200 dark:hover:bg-[#2b2b2b]/80"
                  }`}
                >
                  {t.filterAll}
                </button>
                <button
                  type="button"
                  onClick={() => setAnalyticsRiskFilter("low")}
                  className={`px-2 py-0.5 rounded cursor-pointer font-semibold transition-all ${
                    analyticsRiskFilter === "low" ? "bg-emerald-600 text-white shadow-sm" : "bg-slate-100 dark:bg-[#2b2b2b] text-slate-600 dark:text-[#bacfd7] hover:bg-slate-200 dark:hover:bg-[#2b2b2b]/80"
                  }`}
                >
                  {t.filterLow}
                </button>
                <button
                  type="button"
                  onClick={() => setAnalyticsRiskFilter("high")}
                  className={`px-2 py-0.5 rounded cursor-pointer font-semibold transition-all ${
                    analyticsRiskFilter === "high" ? "bg-rose-600 text-white shadow-sm" : "bg-slate-100 dark:bg-[#2b2b2b] text-slate-600 dark:text-[#bacfd7] hover:bg-slate-200 dark:hover:bg-[#2b2b2b]/80"
                  }`}
                >
                  {t.filterHigh}
                </button>
              </div>
            </div>

            <div className="h-28 bg-slate-50 dark:bg-[#2b2b2b] rounded-lg p-2.5 flex flex-wrap gap-1 content-start overflow-hidden">
              {Array.from({ length: 120 }).map((_, i) => {
                const isLow = i < 55;
                const isMid = i >= 55 && i < 95;
                const isHigh = i >= 95;
                const isVisible =
                  analyticsRiskFilter === "all" ||
                  (analyticsRiskFilter === "low" && isLow) ||
                  (analyticsRiskFilter === "high" && isHigh);

                return (
                  <div
                    key={i}
                    className={`size-1.5 rounded-full transition-all duration-300 ${
                      !isVisible
                        ? "opacity-15 scale-75"
                        : isLow
                        ? "bg-emerald-500 scale-100 shadow-[0_0_4px_rgba(16,185,129,0.5)]"
                        : isMid
                        ? "bg-amber-400 scale-100 shadow-[0_0_4px_rgba(251,191,36,0.5)]"
                        : "bg-rose-500 scale-105 shadow-[0_0_4px_rgba(244,63,94,0.6)]"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex justify-between text-[11px] font-medium text-slate-600 dark:text-[#bacfd7] pt-2 border-t border-slate-100 dark:border-[#292b2f]">
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{t.lowRiskCount}</span>
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{t.moderateRiskCount}</span>
            <span className="text-rose-700 dark:text-rose-400 font-semibold">{t.highRiskCount}</span>
          </div>
        </div>

        {/* Risk Factors Bar Chart */}
        <div className="p-4 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[12px] font-bold text-[#02307d] dark:text-[#fbfeff] block mb-3">
              {t.riskFactorsTitle}
            </span>
            <div className="space-y-2.5 text-[11.5px]">
              {[
                { label: t.factorObesity, pct: "62%", mode: "high" as const },
                { label: t.factorHypertension, pct: "58%", mode: "high" as const },
                { label: t.factorSedentary, pct: "57%", mode: "low" as const },
                { label: t.factorFamily, pct: "44%", mode: "low" as const },
              ].map((row, idx) => (
                <div
                  key={idx}
                  onClick={() => setAnalyticsRiskFilter(analyticsRiskFilter === row.mode ? "all" : row.mode)}
                  className="group cursor-pointer p-1 rounded hover:bg-slate-50 dark:hover:bg-[#2b2b2b] transition-colors"
                >
                  <div className="flex justify-between text-slate-700 dark:text-[#fbfeff] mb-1">
                    <span className="group-hover:text-[#078bde] font-semibold">{row.label}</span>
                    <LtrText className="font-bold text-[#02307d] dark:text-[#7cc1f3]">{row.pct}</LtrText>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-[#2b2b2b] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: row.pct }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full bg-[#078bde] rounded-full group-hover:bg-sky-400 transition-colors"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <span className="text-[10.5px] text-slate-400 dark:text-[#bacfd7]/70 block mt-2">
            {t.filterFootnote}
          </span>
        </div>

        {/* Complications Trend Simulator */}
        <div className="p-4 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[12px] font-bold text-[#02307d] dark:text-[#fbfeff]">
                {t.simulatorTitle}
              </span>
              <button
                type="button"
                onClick={() =>
                  setAnalyticsProjectionMode(
                    analyticsProjectionMode === "standard" ? "managed" : "standard"
                  )
                }
                className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#7cc1f3] hover:bg-blue-100 dark:hover:bg-[#078bde]/30 cursor-pointer transition-colors"
              >
                {analyticsProjectionMode === "standard" ? (
                  <span className="inline-flex items-center gap-1">
                    <ZapIcon className="size-3 text-amber-500" />
                    <span>{t.simulateBtn}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <RefreshIcon className="size-3" />
                    <span>{t.resetBtn}</span>
                  </span>
                )}
              </button>
            </div>

            <div className="h-28 bg-slate-50 dark:bg-[#2b2b2b] rounded-lg p-3 flex flex-col justify-end">
              <div className="flex items-end justify-between gap-3 h-20">
                <div
                  style={{ height: analyticsProjectionMode === "standard" ? "35%" : "22%" }}
                  className="w-1/4 bg-amber-300 rounded-t transition-all duration-500 shadow-sm"
                />
                <div
                  style={{ height: analyticsProjectionMode === "standard" ? "55%" : "28%" }}
                  className="w-1/4 bg-amber-400 rounded-t transition-all duration-500 shadow-sm"
                />
                <div
                  style={{ height: analyticsProjectionMode === "standard" ? "75%" : "32%" }}
                  className="w-1/4 bg-amber-500 rounded-t transition-all duration-500 shadow-sm"
                />
                <div
                  style={{ height: analyticsProjectionMode === "standard" ? "95%" : "36%" }}
                  className={`w-1/4 rounded-t transition-all duration-500 shadow-sm ${
                    analyticsProjectionMode === "standard" ? "bg-rose-500" : "bg-emerald-500"
                  }`}
                />
              </div>
              <div className="flex justify-between text-[9px] text-slate-500 dark:text-[#bacfd7] mt-1 font-mono">
                <span>{t.months.m3}</span>
                <span>{t.months.m6}</span>
                <span>{t.months.m9}</span>
                <span>{t.months.m12}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-slate-100 dark:border-[#292b2f]">
            <span className="text-[11.5px] font-bold text-[#02307d] dark:text-[#fbfeff] block">
              {analyticsProjectionMode === "standard" ? (
                t.standardHeadline
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                  <CheckIcon className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{t.managedHeadline}</span>
                </span>
              )}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-[#bacfd7] block mt-0.5">
              {analyticsProjectionMode === "standard" ? t.standardSub : t.managedSub}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

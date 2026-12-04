"use client";

import React, { useState } from "react";
import { CheckIcon } from "./icons";
import { useLanguage } from "@/lib/i18n/language-context";

export function EcosystemTab() {
  const { dict } = useLanguage();
  const t = dict.landing.features.ecosystem;
  const [ecoSelectedParty, setEcoSelectedParty] = useState<"doctor" | "pharmacy" | "lab" | "hospital">("doctor");
  const [ecoApproved, setEcoApproved] = useState(false);

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Start: Modern Alive Ecosystem Mesh */}
        <div className="lg:col-span-5 bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[18px] p-5 relative min-h-[440px] flex flex-col justify-between shadow-inner overflow-hidden">
          <div className="flex justify-between items-center gap-2 text-[11px] font-mono text-[#078bde] font-bold z-10">
            <span>{t.meshTitle}</span>
            <span className="text-slate-400 dark:text-[#bacfd7]/70">{t.clickPrompt}</span>
          </div>

          {/* Dynamic SVG Connecting lines */}
          <div dir="ltr" className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
            <svg className="w-full h-full" viewBox="0 0 400 400" fill="none" stroke="#078bde" strokeWidth="1.5" strokeDasharray="4 4">
              <line x1="90" y1="90" x2="200" y2="200" />
              <line x1="310" y1="90" x2="200" y2="200" />
              <line x1="90" y1="310" x2="200" y2="200" />
              <line x1="310" y1="310" x2="200" y2="200" />
            </svg>
          </div>

          {/* Top Nodes */}
          <div className="flex justify-between z-10">
            <button
              type="button"
              onClick={() => setEcoSelectedParty("doctor")}
              className={`p-3 rounded-xl border text-center w-[130px] cursor-pointer transition-all ${
                ecoSelectedParty === "doctor"
                  ? "bg-white dark:bg-[#2b2b2b] border-[#078bde] shadow-md ring-2 ring-[#078bde]/30 scale-105"
                  : "bg-white/80 dark:bg-[#2b2b2b]/70 border-slate-200 dark:border-[#292b2f] hover:border-slate-300"
              }`}
            >
              <span className="font-bold text-[12.5px] text-[#02307d] dark:text-[#fbfeff] block">{t.nodes.doctorTitle}</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-0.5">{t.nodes.doctorStatus}</span>
            </button>

            <button
              type="button"
              onClick={() => setEcoSelectedParty("pharmacy")}
              className={`p-3 rounded-xl border text-center w-[130px] cursor-pointer transition-all ${
                ecoSelectedParty === "pharmacy"
                  ? "bg-white dark:bg-[#2b2b2b] border-[#078bde] shadow-md ring-2 ring-[#078bde]/30 scale-105"
                  : "bg-white/80 dark:bg-[#2b2b2b]/70 border-slate-200 dark:border-[#292b2f] hover:border-slate-300"
              }`}
            >
              <span className="font-bold text-[12.5px] text-[#02307d] dark:text-[#fbfeff] block">{t.nodes.pharmacyTitle}</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-0.5">{t.nodes.pharmacyStatus}</span>
            </button>
          </div>

          {/* Pulsing Central Hub */}
          <div className="self-center z-10 size-28 rounded-full bg-gradient-to-b from-[#02307d] to-[#078bde] text-white flex flex-col items-center justify-center text-center p-2 shadow-xl ring-4 ring-blue-100 dark:ring-[#078bde]/20">
            <span className="font-bold text-[13px] uppercase tracking-wider">{t.patientNode}</span>
            <span className="text-[11px] text-cyan-200">{t.consentRoot}</span>
          </div>

          {/* Bottom Nodes */}
          <div className="flex justify-between z-10">
            <button
              type="button"
              onClick={() => setEcoSelectedParty("lab")}
              className={`p-3 rounded-xl border text-center w-[130px] cursor-pointer transition-all ${
                ecoSelectedParty === "lab"
                  ? "bg-white dark:bg-[#2b2b2b] border-[#078bde] shadow-md ring-2 ring-[#078bde]/30 scale-105"
                  : "bg-white/80 dark:bg-[#2b2b2b]/70 border-slate-200 dark:border-[#292b2f] hover:border-slate-300"
              }`}
            >
              <span className="font-bold text-[12.5px] text-[#02307d] dark:text-[#fbfeff] block">{t.nodes.labTitle}</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-0.5">{t.nodes.labStatus}</span>
            </button>

            <button
              type="button"
              onClick={() => setEcoSelectedParty("hospital")}
              className={`p-3 rounded-xl border text-center w-[130px] cursor-pointer transition-all ${
                ecoSelectedParty === "hospital"
                  ? "bg-white dark:bg-[#2b2b2b] border-[#078bde] shadow-md ring-2 ring-[#078bde]/30 scale-105"
                  : "bg-white/80 dark:bg-[#2b2b2b]/70 border-slate-200 dark:border-[#292b2f] hover:border-slate-300"
              }`}
            >
              <span className="font-bold text-[12.5px] text-[#02307d] dark:text-[#fbfeff] block">{t.nodes.hospitalTitle}</span>
              <span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-semibold block mt-0.5">{t.nodes.hospitalStatus}</span>
            </button>
          </div>
        </div>

        {/* End: Live Interactive Facility Console */}
        <div className="lg:col-span-7 bg-white dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[18px] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#292b2f]">
            <div>
              <span className="font-bold text-[16px] text-[#02307d] dark:text-[#fbfeff]">
                {ecoSelectedParty === "doctor" && t.nodes.doctorGateway}
                {ecoSelectedParty === "pharmacy" && t.nodes.pharmacyGateway}
                {ecoSelectedParty === "lab" && t.nodes.labGateway}
                {ecoSelectedParty === "hospital" && t.nodes.hospitalGateway}
              </span>
              <span className="text-[12px] text-slate-500 dark:text-[#bacfd7] block">
                {t.fhirVersion}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shrink-0">
              {t.activeSession}
            </span>
          </div>

          {/* Pending Request Card */}
          <div className="border border-[#078bde]/30 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-[#02307d] text-white px-4 py-2 flex items-center justify-between text-[12px] font-bold">
              <span>{t.requestHeader}</span>
              <span className="bg-amber-400 text-slate-900 px-2 py-0.2 rounded text-[10px]">
                {t.pendingBadge}
              </span>
            </div>

            <div className="p-4 bg-white dark:bg-[#2b2b2b] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-[15px] text-slate-900 dark:text-[#fbfeff] block">
                    {t.doctorName}
                  </span>
                  <span className="text-[12px] text-slate-500 dark:text-[#bacfd7]">{t.doctorSpecialty}</span>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border shrink-0 ${
                    ecoApproved
                      ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                      : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60"
                  }`}
                >
                  {ecoApproved ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckIcon className="size-3 text-emerald-600 dark:text-emerald-400" />
                      <span>{t.approved}</span>
                    </span>
                  ) : (
                    t.pendingApproval
                  )}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="bg-blue-50 dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#7cc1f3] px-2 py-0.5 rounded font-medium">{t.scopeRecords}</span>
                <span className="bg-blue-50 dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#7cc1f3] px-2 py-0.5 rounded font-medium">{t.scopeRx}</span>
                <span className="bg-blue-50 dark:bg-[#078bde]/20 text-[#078bde] dark:text-[#7cc1f3] px-2 py-0.5 rounded font-medium">{t.scopeAllergies}</span>
              </div>

              <div className="p-2.5 bg-slate-50 dark:bg-[#3f4042] rounded-lg text-[12px] text-slate-700 dark:text-[#fbfeff]">
                <span className="text-[10px] font-bold text-slate-500 dark:text-[#bacfd7] uppercase block">{t.reasonHeading}</span>
                {t.reasonText}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-slate-400 dark:text-[#bacfd7]/70">
                  {t.expiresText}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEcoApproved(true)}
                    className="px-4 py-1.5 rounded-lg bg-[#078bde] hover:bg-[#0070bc] text-white text-[12px] font-bold cursor-pointer transition-all"
                  >
                    {ecoApproved ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckIcon className="size-3 text-white" />
                        <span>{t.approved}</span>
                      </span>
                    ) : (
                      t.reviewApproveBtn
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEcoApproved(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#292b2f] text-slate-700 dark:text-[#fbfeff] hover:bg-slate-50 dark:hover:bg-[#3f4042] text-[12px] font-medium cursor-pointer"
                  >
                    {t.revokeBtn}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

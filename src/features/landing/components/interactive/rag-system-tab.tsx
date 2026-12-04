"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  RobotIcon,
  MessageChatIcon,
  StethoscopeIcon,
  AlertTriangleIcon,
} from "./icons";

export function RagSystemTab() {
  const { dict } = useLanguage();
  const t = dict.landing.features.rag;

  const [ragMode, setRagMode] = useState<"patient" | "doctor">("patient");
  const [selectedPromptKey, setSelectedPromptKey] = useState<"q1" | "q2">("q1");
  const [isRagThinking, setIsRagThinking] = useState(false);
  const [ragHasAnswered, setRagHasAnswered] = useState(true);

  const activeQueryText =
    ragMode === "patient"
      ? t.patientQueries[selectedPromptKey]
      : t.doctorQueries[selectedPromptKey];

  const triggerRagQuery = (key: "q1" | "q2", nextMode?: "patient" | "doctor") => {
    if (nextMode) setRagMode(nextMode);
    setSelectedPromptKey(key);
    setIsRagThinking(true);
    setRagHasAnswered(false);
    setTimeout(() => {
      setIsRagThinking(false);
      setRagHasAnswered(true);
    }, 380);
  };

  return (
    <div className="w-full">
      {/* Mode Selector Toggle */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-[#292b2f]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => triggerRagQuery("q1", "patient")}
            className={`py-1.5 px-4 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
              ragMode === "patient"
                ? "bg-[#078bde] text-white shadow-sm"
                : "bg-slate-100 dark:bg-[#3f4042] text-slate-600 dark:text-[#bacfd7] hover:bg-slate-200 dark:hover:bg-[#3f4042]/80"
            }`}
          >
            {t.patientMode}
          </button>
          <button
            type="button"
            onClick={() => triggerRagQuery("q1", "doctor")}
            className={`py-1.5 px-4 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
              ragMode === "doctor"
                ? "bg-[#02307d] text-white shadow-sm"
                : "bg-slate-100 dark:bg-[#3f4042] text-slate-600 dark:text-[#bacfd7] hover:bg-slate-200 dark:hover:bg-[#3f4042]/80"
            }`}
          >
            {t.doctorMode}
          </button>
        </div>
        <span className="text-[12px] text-slate-400 dark:text-[#bacfd7]/70 hidden sm:inline">
          {t.promptHint}
        </span>
      </div>

      {/* Clickable Sample Questions */}
      <div className="mb-5 flex flex-wrap gap-2 text-[12px]">
        {ragMode === "patient" ? (
          <>
            <button
              type="button"
              onClick={() => triggerRagQuery("q1")}
              className={`px-3 py-1.5 rounded-lg border text-start cursor-pointer transition-all ${
                selectedPromptKey === "q1"
                  ? "bg-blue-50 dark:bg-[#078bde]/20 border-[#078bde] text-[#078bde] dark:text-[#7cc1f3] font-semibold"
                  : "bg-slate-50 dark:bg-[#3f4042] border-slate-200 dark:border-[#292b2f] text-slate-700 dark:text-[#bacfd7] hover:bg-slate-100 dark:hover:bg-[#3f4042]/80"
              }`}
            >
              <MessageChatIcon className="size-3.5 inline me-1.5 text-[#078bde]" />
              {t.patientQueries.q1Short}
            </button>
            <button
              type="button"
              onClick={() => triggerRagQuery("q2")}
              className={`px-3 py-1.5 rounded-lg border text-start cursor-pointer transition-all ${
                selectedPromptKey === "q2"
                  ? "bg-blue-50 dark:bg-[#078bde]/20 border-[#078bde] text-[#078bde] dark:text-[#7cc1f3] font-semibold"
                  : "bg-slate-50 dark:bg-[#3f4042] border-slate-200 dark:border-[#292b2f] text-slate-700 dark:text-[#bacfd7] hover:bg-slate-100 dark:hover:bg-[#3f4042]/80"
              }`}
            >
              <MessageChatIcon className="size-3.5 inline me-1.5 text-[#078bde]" />
              {t.patientQueries.q2Short}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => triggerRagQuery("q1")}
              className={`px-3 py-1.5 rounded-lg border text-start cursor-pointer transition-all ${
                selectedPromptKey === "q1"
                  ? "bg-blue-50 dark:bg-[#078bde]/20 border-[#02307d] dark:border-[#078bde] text-[#02307d] dark:text-[#7cc1f3] font-semibold"
                  : "bg-slate-50 dark:bg-[#3f4042] border-slate-200 dark:border-[#292b2f] text-slate-700 dark:text-[#bacfd7] hover:bg-slate-100 dark:hover:bg-[#3f4042]/80"
              }`}
            >
              <StethoscopeIcon className="size-3.5 inline me-1.5 text-[#02307d] dark:text-[#078bde]" />
              {t.doctorQueries.q1Short}
            </button>
            <button
              type="button"
              onClick={() => triggerRagQuery("q2")}
              className={`px-3 py-1.5 rounded-lg border text-start cursor-pointer transition-all ${
                selectedPromptKey === "q2"
                  ? "bg-blue-50 dark:bg-[#078bde]/20 border-[#02307d] dark:border-[#078bde] text-[#02307d] dark:text-[#7cc1f3] font-semibold"
                  : "bg-slate-50 dark:bg-[#3f4042] border-slate-200 dark:border-[#292b2f] text-slate-700 dark:text-[#bacfd7] hover:bg-slate-100 dark:hover:bg-[#3f4042]/80"
              }`}
            >
              <StethoscopeIcon className="size-3.5 inline me-1.5 text-[#02307d] dark:text-[#078bde]" />
              {t.doctorQueries.q2Short}
            </button>
          </>
        )}
      </div>

      {/* 1. User Question Bubble */}
      <div className="flex justify-end mb-4">
        <motion.div
          key={`${ragMode}-${selectedPromptKey}`}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className={`text-white px-5 py-2.5 rounded-2xl rounded-se-none text-[14px] font-medium shadow-sm ${
            ragMode === "patient" ? "bg-[#078bde]" : "bg-[#02307d]"
          }`}
        >
          {activeQueryText}
        </motion.div>
      </div>

      {/* 2. AI Thinking State */}
      {isRagThinking && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[14px] p-4 flex items-center gap-3 mb-4"
        >
          <RobotIcon className="size-5 text-[#078bde] animate-pulse shrink-0" />
          <div className="flex items-center gap-1.5 text-[13px] text-slate-600 dark:text-[#bacfd7] font-medium">
            <span>{t.thinking}</span>
            <span className="flex gap-1 ms-1.5">
              <span className="size-1.5 rounded-full bg-[#078bde] animate-bounce [animation-delay:-0.3s]" />
              <span className="size-1.5 rounded-full bg-[#078bde] animate-bounce [animation-delay:-0.15s]" />
              <span className="size-1.5 rounded-full bg-[#078bde] animate-bounce" />
            </span>
          </div>
        </motion.div>
      )}

      {/* 3. Rendered Answer Card */}
      {ragHasAnswered && !isRagThinking && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="bg-[#f8fbfe] dark:bg-[#3f4042] border border-[#dde7ff] dark:border-[#292b2f] rounded-[16px] p-5 sm:p-6 space-y-4 text-slate-800 dark:text-[#fbfeff] shadow-sm"
        >
          {ragMode === "patient" ? (
            <>
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#078bde] block mb-1">
                  {t.shortAnswerLabel}
                </span>
                <p className="font-bold text-[15px] text-[#02307d] dark:text-[#fbfeff] leading-snug">
                  {selectedPromptKey === "q1"
                    ? t.shortAnswerIbuprofen
                    : t.shortAnswerUniloxam}
                </p>
              </div>

              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-[#bacfd7] block mb-1">
                  {t.whyLabel}
                </span>
                <p className="text-[13px] text-slate-700 dark:text-[#bacfd7] leading-relaxed">
                  {selectedPromptKey === "q1"
                    ? t.whyIbuprofen
                    : t.whyUniloxam}
                </p>
              </div>

              <div className="p-3.5 bg-white dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] rounded-xl space-y-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-[#bacfd7] block">
                  {t.fromRecordLabel}
                </span>
                <ul className="text-[12px] space-y-1 text-slate-600 dark:text-[#bacfd7]">
                  <li className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-amber-500 shrink-0" />
                    <span>{t.recordAllergy}</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>{t.recordCondition}</span>
                  </li>
                </ul>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl flex items-start gap-2.5 text-[12px] text-amber-900 dark:text-amber-200">
                <AlertTriangleIcon className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>{t.whatToDoStrong}</strong> {t.whatToDoText}
                </span>
              </div>
            </>
          ) : (
            <>
              <div>
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#02307d] dark:text-[#7cc1f3] block mb-1">
                  {t.clinicalSynthesisLabel}
                </span>
                <p className="font-bold text-[14.5px] text-[#02307d] dark:text-[#fbfeff] leading-snug">
                  {t.clinicalSynthesisTitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[12px]">
                <div className="p-3 bg-white dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] rounded-xl">
                  <span className="font-bold text-slate-900 dark:text-[#fbfeff] block mb-1">{t.medHistoryTitle}</span>
                  <p className="text-slate-600 dark:text-[#bacfd7] text-[11.5px]">
                    {t.medHistoryBody}
                  </p>
                </div>
                <div className="p-3 bg-white dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] rounded-xl">
                  <span className="font-bold text-slate-900 dark:text-[#fbfeff] block mb-1">{t.recentDiagTitle}</span>
                  <p className="text-slate-600 dark:text-[#bacfd7] text-[11.5px]">
                    {t.recentDiagBody}
                  </p>
                </div>
                <div className="p-3 bg-white dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] rounded-xl">
                  <span className="font-bold text-slate-900 dark:text-[#fbfeff] block mb-1">{t.riskAlertsTitle}</span>
                  <p className="text-amber-800 dark:text-amber-300 text-[11.5px] font-medium">
                    {t.riskAlertsBody}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-blue-50/80 dark:bg-[#078bde]/15 border border-blue-200 dark:border-[#078bde]/30 rounded-xl text-[12px] text-[#02307d] dark:text-[#fbfeff] flex flex-wrap items-center justify-between gap-2">
                <span>{t.fhirFooter}</span>
                <span className="font-bold text-[#078bde] dark:text-[#34d8e1] hover:underline cursor-pointer inline-flex items-center gap-1">
                  <span>{t.exportNote}</span>
                  <span className="inline-block rtl:rotate-180">→</span>
                </span>
              </div>
            </>
          )}
        </motion.div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { X, Send, Sparkles, ShieldCheck, ChevronDown, ChevronUp, Bot } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { AiOcrService } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";

interface AiMedicalAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  patientName?: string;
  patientId?: string;
}

export function AiMedicalAssistantDrawer({
  isOpen,
  onClose,
  patientName,
  patientId,
}: AiMedicalAssistantDrawerProps) {
  const { isDemo } = useAuth();
  const { dict, dir, isRtl } = useLanguage();
  const t = dict.pharmacist.dispense;
  const common = dict.common;
  const resolvedPatientName = patientName || (isDemo ? "Ahmed Hassan" : t.selectedPatient);
  const resolvedPatientId = patientId || (isDemo ? "PT-10482" : t.livePatientId);
  const [query, setQuery] = useState("");
  const [showSources, setShowSources] = useState(false);

  const initialDemoMessages: { role: "user" | "assistant"; text: string; citations?: string[] }[] = [
    {
      role: "user",
      text: "Summarize the patient’s medication history.",
    },
    {
      role: "assistant",
      text: `Current medicines: Metformin 500 mg twice daily and lisinopril 10 mg daily [1].\n\nAllergy: Ibuprofen — hives [2].\n\nHistory: Type 2 diabetes and hypertension [3].\n\nSelected potassium chloride may raise potassium with lisinopril. Confirm monitoring with the prescriber [1,4]. No recent laboratory results are in the authorized record set.`,
      citations: [
        "1. Active prescription record MR-10482-02 (Metformin & Lisinopril)",
        "2. Verified allergy record AL-10482-01 (Ibuprofen: moderate urticaria)",
        "3. Diagnostic history DH-10482-04 (Type 2 Diabetes & Hypertension)",
        "4. Dr. Farida Amin incoming prescription RX-2026-9042",
      ],
    },
  ];

  const [chatMessages, setChatMessages] = useState<
    { role: "user" | "assistant"; text: string; citations?: string[] }[]
  >(() =>
    isDemo
      ? initialDemoMessages
      : [
          {
            role: "assistant",
            text: t.liveAssistantDisabled.replace("{patient}", resolvedPatientName).replace("{id}", resolvedPatientId),
          },
        ]
  );

  const resetKey = `${isDemo}:${resolvedPatientId}:${resolvedPatientName}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setChatMessages(
      isDemo
        ? initialDemoMessages
        : [
            {
              role: "assistant",
              text: t.liveAssistantDisabled.replace("{patient}", resolvedPatientName).replace("{id}", resolvedPatientId),
            },
          ]
    );
    setShowSources(false);
  }

  const suggestedQuestions = isDemo
    ? [
        t.questionInteractions,
        t.questionAllergies,
        t.questionHistory,
        t.questionSafety,
      ]
    : [];

  if (!isOpen) return null;

  const handleSend = (questionToSend?: string) => {
    const text = questionToSend || query;
    if (!text.trim()) return;

    const newMsgs = [...chatMessages, { role: "user" as const, text }];
    setChatMessages(newMsgs);
    setQuery("");

    if (!isDemo) {
      void AiOcrService.chat({
        message: text,
        patientId:
          resolvedPatientId && resolvedPatientId !== t.livePatientId
            ? resolvedPatientId
            : undefined,
      }).then((res) => {
        setChatMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text:
              res.success && res.data?.reply
                ? res.data.reply
                : res.error || t.liveSafetyUnavailable.replace("{patient}", resolvedPatientName),
          },
        ]);
      });
      return;
    }

    // Demo-only RAG response
    setTimeout(() => {
      let reply = "";
      if (text.includes("conflict") || text.includes("current medications")) {
        reply = `Analysis for ${resolvedPatientName}: Potassium chloride 10 mEq taken alongside Lisinopril 10 mg carries a MODERATE interaction risk for hyperkalemia. Paracetamol 500 mg has no known major contraindications with the current regimen. Regular potassium monitoring recommended.`;
      } else if (text.includes("allergies") || text.includes("allergy")) {
        reply = `Documented Allergies for ${resolvedPatientName} (${resolvedPatientId}):\n• Ibuprofen: Moderate allergic reaction (urticaria/hives). Cross-reactivity caution applies to NSAIDs. Avoid Ketoprofen, Naproxen, and Diclofenac without prior physician clearance.`;
      } else if (text.includes("safety") || text.includes("concerns")) {
        reply = `Potential Safety Alerts for ${resolvedPatientName}:\n1. Concomitant ACE inhibitor (Lisinopril) and Potassium supplementation.\n2. Known severe NSAID allergy.\n3. Renal clearance should be periodically assessed due to Metformin and Lisinopril combination.`;
      } else {
        reply = `Summary based on verified records for ${resolvedPatientName} (${resolvedPatientId}):\nActive diagnoses include Type 2 Diabetes (2019) and Essential Hypertension (2020). Compliant with Metformin 500mg BID and Lisinopril 10mg daily. No active hospital admissions on file.`;
      }

      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: reply,
          citations: [
            `1. Demo patient record ${resolvedPatientId}`,
            "2. PulseID Demo Interaction Sandbox",
          ],
        },
      ]);
    }, 600);
  };

  return (
    <div
      dir={dir}
      className={`fixed inset-0 z-[100] flex ${isRtl ? "justify-start" : "justify-end"} bg-black/40 backdrop-blur-xs animate-in fade-in duration-200`}
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-[440px] h-full bg-[#FBFEFF] dark:bg-[#2b2b2b] ${isRtl ? "border-r animate-in slide-in-from-left" : "border-l animate-in slide-in-from-right"} border-[#DDE7FF] dark:border-[#292b2f] shadow-2xl flex flex-col overflow-hidden duration-300`}
        onClick={(e) => e.stopPropagation()}
        data-node-id="652:2579"
      >
        {/* Drawer Header */}
        <div className="p-6 border-b border-[#DDE7FF] dark:border-[#292b2f] bg-white dark:bg-[#3f4042] flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-[#078bde]/15 text-[#008FE5] flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <h2 className="text-[18px] font-semibold text-[#07377F] dark:text-[#7cc1f3] leading-[26px]">
                {t.assistantTitle}
              </h2>
            </div>
            <p className="text-[12px] font-semibold text-[#008FE5] leading-[20px] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.assistantBadge}</span>
            </p>
            <p className="text-[11px] font-normal text-[#727272] dark:text-[#8b8b8b] leading-[16px] mt-1">
              {isDemo
                ? t.aiDemoNotice
                : t.aiInactiveNotice}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#2b2b2b] hover:bg-slate-200 dark:hover:bg-[#3f4042] text-slate-500 dark:text-[#8b8b8b] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label={common.actions.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Conversation Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {chatMessages.map((msg, i) => (
            <div
              key={i}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              {msg.role === "user" ? (
                <div className="bg-[#02307D] text-white px-4 py-2.5 rounded-2xl rounded-tr-xs text-[13px] font-medium max-w-[85%] shadow-xs">
                  {msg.text}
                </div>
              ) : (
                <div className="w-full bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] rounded-xl p-4 shadow-xs text-left">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#008FE5] uppercase tracking-wider mb-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.aiReview}</span>
                  </div>
                  <div className="text-[13px] text-[#41474F] dark:text-[#bacfd7] leading-[22px] whitespace-pre-line font-sans">
                    {msg.text}
                  </div>

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#DDE7FF]/60">
                      <button
                        type="button"
                        onClick={() => setShowSources(!showSources)}
                        className="text-[12px] font-semibold text-[#07377F] dark:text-[#7cc1f3] hover:text-[#008FE5] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <span>{t.authorizedSources}</span>
                        {showSources ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {showSources && (
                        <ul className="mt-2 space-y-1.5 pl-2 border-l-2 border-[#008FE5]/40 text-[11px] text-slate-600 dark:text-[#bacfd7] bg-slate-50 dark:bg-[#2b2b2b] p-2.5 rounded-md">
                          {msg.citations.map((c, idx) => (
                            <li key={idx}>{c}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Suggested Questions Section */}
          <div className="pt-2">
            <p className="text-[13px] font-semibold text-[#07377F] dark:text-[#7cc1f3] mb-2.5">
              {t.suggestedQuestions}
            </p>
            <div className="space-y-2">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(q)}
                  className="w-full text-left p-3 rounded-lg bg-white dark:bg-[#3f4042] border border-[#DDE7FF] dark:border-[#292b2f] hover:border-[#008FE5] hover:bg-sky-50/40 dark:hover:bg-[#078bde]/15 text-[12px] font-normal text-[#07377F] dark:text-[#7cc1f3] transition-all cursor-pointer shadow-2xs"
                  data-name={`@question${idx}`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Input & Action Bar */}
        <div className="p-4 bg-white dark:bg-[#3f4042] border-t border-[#DDE7FF] dark:border-[#292b2f] space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex flex-col gap-2.5"
          >
            <div className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.assistantPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDE7FF] dark:border-[#292b2f] bg-white dark:bg-[#2b2b2b] text-[13px] text-slate-800 dark:text-[#fbfeff] placeholder-[#727272] focus:outline-hidden focus:border-[#008FE5] focus:ring-1 focus:ring-[#008FE5] transition-all"
                data-name="@aiInput"
              />
            </div>
            <button
              type="submit"
              disabled={!query.trim()}
              className="w-full h-[40px] rounded-[8px] bg-[#008FE5] hover:bg-[#007ECB] disabled:opacity-50 text-white font-semibold text-[14px] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs disabled:cursor-not-allowed"
              data-name="@aiSend"
            >
              <Send className="w-4 h-4" />
              <span>{t.sendQuestion}</span>
            </button>
          </form>

          <p className="text-[11px] text-[#727272] dark:text-[#8b8b8b] text-center leading-[16px]">
            {t.assistantDisclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}

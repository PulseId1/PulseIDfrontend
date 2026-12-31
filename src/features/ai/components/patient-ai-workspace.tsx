"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Bell, Send, ShieldAlert, Sparkles } from "lucide-react";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/lib/auth/auth-context";
import { AiOcrService } from "@/lib/api";
import { DEMO_PATIENT_INITIAL_CHAT } from "../data/demo-ai-data";
import type { AiChatEntry } from "../types";
import {
  AiClinicalDisclaimer,
  AiResponseDetails,
  BackendCompatibilityBanner,
  Emergency123Banner,
  TrustBadgesRow,
  mapBackendStatusToSafetyState,
} from "./ai-shared-ui";
import { AiSessionsBar } from "./ai-sessions-bar";

export function PatientAiWorkspace() {
  const { isDemo, userId, userName } = useAuth();
  const seqRef = useRef(0);
  const nextId = (prefix: string) => {
    seqRef.current += 1;
    return `${prefix}-${seqRef.current}`;
  };

  const [liveError, setLiveError] = useState<string | null>(null);
  const [messages, setMessages] = useState<AiChatEntry[]>(() =>
    isDemo
      ? DEMO_PATIENT_INITIAL_CHAT
      : [
          {
            id: "pat-live-init",
            sender: "assistant",
            time: "Just now",
            text: `Hello ${userName || "there"}. Ask a health question or check medication guidance using the PulseID AI Health Companion.`,
          },
        ]
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [sessionsRefresh, setSessionsRefresh] = useState(0);

  const handleSend = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || sending) return;
    setInput("");
    const userMsg: AiChatEntry = {
      id: nextId("u"),
      sender: "user",
      time: "Just now",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);

    // Pre-LLM Emergency 123 guardrail
    if (/(chest pain|can't breathe|dyspnea|stroke|overdose|ألم الصدر|ضيق التنفس)/i.test(trimmed)) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("emg"),
          sender: "assistant",
          time: "Just now",
          safetyState: "EMERGENCY_123",
          text: "تنبيه طارئ: هذه الأعراض تستدعي تقييماً طبياً عاجلاً. توجه لأقرب قسم طوارئ فوراً أو اتصل بالإسعاف في مصر على رقم ١٢٣.\n\nRed-flag symptoms detected deterministically (<100ms pre-LLM guardrail). Call Egypt Ambulance 123 immediately.",
        },
      ]);
      return;
    }

    if (isDemo) {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("a"),
          sender: "assistant",
          time: "Just now",
          safetyState: "SUPPORTED_SPL",
          text: `Grounded answer for "${trimmed}":\n• Marevan 5 mg (Warfarin) interacts with Amoxicillin/Clavulanate (Augmentin) — complete your PT/INR lab test within 3 days.\n• Always confirm ambiguous prescription items with your prescribing doctor or pharmacist.`,
          citations: [
            {
              id: "CAND-WAR-001",
              label: "Warfarin + Amoxicillin/Clavulanate",
              detail: "COUMADIN DailyMed SPL · Section 7",
            },
          ],
        },
      ]);
      return;
    }

    setSending(true);
    setLiveError(null);
    const res = await AiOcrService.chat({
      message: trimmed,
      patientId: userId ?? undefined,
      sessionId: sessionId ?? undefined,
    });
    setSending(false);

    if (!res.success || !res.data) {
      setLiveError(res.error || "AI Assistant unavailable.");
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("err"),
          sender: "assistant",
          time: "Just now",
          safetyState: "INSUFFICIENT_EVIDENCE",
          text: `Live AI service unavailable (${res.statusCode ?? "error"}: ${res.error ?? "Failed to reach AI Assistant"}). Please verify your backend AI service or consult your pharmacist.`,
        },
      ]);
      return;
    }

    if (typeof res.data.sessionId === "number") {
      setSessionId(res.data.sessionId);
      setSessionsRefresh((n) => n + 1);
    }

    setMessages((prev) => [
      ...prev,
      {
        id: nextId("a"),
        sender: "assistant",
        time: "Just now",
        safetyState: mapBackendStatusToSafetyState(res.data?.status),
        text: res.data?.reply || "No response text returned.",
        sources: res.data?.sources,
        warnings: res.data?.warnings,
        clarificationQuestions: res.data?.clarificationQuestions,
        needsClarification: Boolean(res.data?.needsClarification),
      },
    ]);
  };

  return (
    <div
      data-node-id="1262:7531"
      className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0] transition-colors"
    >
      <Header role="patient" />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-5">
        <div
          data-node-id="1262:7532"
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex flex-col gap-1.5 max-w-[640px]">
            <p className="text-[13px] font-medium text-[#0284c7] dark:text-[#38bdf8]">
              Home / Prescriptions &amp; Records / AI Health Companion
            </p>
            <h1 className="font-heading text-[26px] sm:text-[28px] font-bold text-[#02307d] dark:text-white leading-tight">
              AI Health Companion
            </h1>
            <p className="text-[14px] text-[#475569] dark:text-[#94a3b8]">
              Ask medication, lab, or wellness questions grounded in Clinical RAG V2 rules.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <TrustBadgesRow
              badges={[
                { label: "Own Record Verified", tone: "green" },
                { label: "Zero-PHI De-identified", tone: "blue" },
              ]}
            />
            <Link
              href="/patient/reminders"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-3.5 py-2.5 text-[13px] font-semibold text-[#02307d] dark:text-[#38bdf8] hover:opacity-90"
            >
              <Bell className="size-4" />
              Dose Reminders
            </Link>
            <Link
              href="/ai/safety-states"
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#cbd5e1] dark:border-[#1e3a5f] bg-white dark:bg-[#0284c7] px-4 py-2.5 text-[13px] font-semibold text-[#02307d] dark:text-white hover:opacity-90"
            >
              RAG Safety States (6) →
            </Link>
          </div>
        </div>

        <BackendCompatibilityBanner isDemo={isDemo} liveError={liveError} />
        <AiClinicalDisclaimer />
        <Emergency123Banner />

        {/* Role-Restricted OCR Notice (Patient accounts cannot run automated prescription OCR) */}
        <section className="rounded-[16px] border border-amber-200 dark:border-amber-800/60 bg-amber-50/90 dark:bg-amber-950/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="size-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              <p className="text-[13px] font-bold text-amber-900 dark:text-amber-200">
                Prescription OCR scanning is restricted to authorized clinicians &amp; pharmacists
              </p>
              <p className="text-[12px] text-amber-800 dark:text-amber-300/90">
                Patients can ask questions in the AI Health Companion below or add prescriptions manually in Medical Records. Automated OCR scanning is disabled on patient accounts.
              </p>
            </div>
          </div>
          <Link
            href="/patient/records?tab=prescriptions"
            className="inline-flex items-center justify-center rounded-[8px] border border-amber-300 dark:border-amber-700 bg-white dark:bg-[#2b2b2b] px-3.5 py-2 text-[12px] font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 shrink-0 whitespace-nowrap"
          >
            Go to Prescriptions
          </Link>
        </section>

        {/* AI Health Companion Chat */}
        <section className="rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-[#0284c7] dark:text-[#38bdf8]" />
              <h2 className="text-[17px] font-bold text-[#0f172a] dark:text-white">
                AI Health Companion
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ecfdf5] dark:bg-[#052e24] px-2.5 py-0.5 text-[11px] font-bold text-[#047857] dark:text-[#6ee7b7]">
              <ShieldAlert className="size-3" />
              Grounded RAG V3
            </span>
          </div>

          <AiSessionsBar
            isDemo={isDemo}
            patientId={userId ?? undefined}
            activeSessionId={sessionId}
            refreshTrigger={sessionsRefresh}
            onSelectSession={(id, history) => {
              setSessionId(id);
              setMessages(history.length > 0 ? history : messages);
            }}
            onNewSession={() => {
              setSessionId(null);
              setMessages([
                {
                  id: nextId("new"),
                  sender: "assistant",
                  time: "Just now",
                  text: "Started a new conversation. Ask a health question or check medication guidance.",
                },
              ]);
            }}
          />

          <div className="flex flex-col gap-3 max-h-[420px] overflow-y-auto pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-[12px] p-3.5 text-[13px] leading-[20px] ${
                  m.sender === "user"
                    ? "bg-[#0284c7] text-white self-end max-w-[90%]"
                    : m.safetyState === "EMERGENCY_123"
                      ? "bg-[#fef2f2] dark:bg-[#2a1215] border border-[#fca5a5] dark:border-[#7f1d1d] text-[#7f1d1d] dark:text-[#fecaca]"
                      : "bg-[#f8fafc] dark:bg-[#08152b] border border-[#e2e8f0] dark:border-[#1e3a5f] text-[#0f172a] dark:text-[#e2e8f0]"
                }`}
              >
                <p className="whitespace-pre-line">{m.text}</p>
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-[#e2e8f0] dark:border-[#1e3a5f] flex flex-col gap-1">
                    {m.citations.map((c) => (
                      <span
                        key={c.id}
                        className="text-[11px] font-semibold text-[#059669] dark:text-[#34d399]"
                      >
                        [{c.id}] {c.label} — {c.detail}
                      </span>
                    ))}
                  </div>
                )}
                {m.sender === "assistant" && (
                  <AiResponseDetails
                    safetyState={m.safetyState}
                    sources={m.sources}
                    warnings={m.warnings}
                    clarificationQuestions={m.clarificationQuestions}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              "Check Marevan + Augmentin interaction",
              "Explain PT/INR test timing",
              "I have severe chest pain",
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void handleSend(q)}
                className="rounded-full border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#08223a] px-2.5 py-1 text-[11px] font-semibold text-[#02307d] dark:text-[#38bdf8] hover:opacity-85 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your prescription, dosage, or lab..."
              className="flex-1 rounded-[10px] border border-[#cbd5e1] dark:border-[#334155] bg-[#f8fafc] dark:bg-[#08152b] px-3.5 py-2.5 text-[13px] text-[#0f172a] dark:text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0284c7]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center rounded-[10px] bg-[#0284c7] hover:bg-[#0369a1] px-4 py-2.5 text-white disabled:opacity-50 cursor-pointer"
            >
              <Send className="size-4" />
            </button>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}

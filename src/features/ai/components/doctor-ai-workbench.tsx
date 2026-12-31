"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  BookOpen,
  CheckCircle2,
  Lock,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/lib/auth/auth-context";
import { AiOcrService } from "@/lib/api";
import { DEMO_DOCTOR_SPL_FLAGS } from "../data/demo-ai-data";
import type { AiChatEntry } from "../types";
import {
  AiClinicalDisclaimer,
  AiResponseDetails,
  BackendCompatibilityBanner,
  mapBackendStatusToSafetyState,
} from "./ai-shared-ui";
import { AiSessionsBar } from "./ai-sessions-bar";

const CONSENT_SCOPES = [
  { label: "Allergies", granted: true },
  { label: "Current Meds", granted: true },
  { label: "Chronic Diseases", granted: true },
  { label: "Prescriptions", granted: true },
  { label: "Lab Tests", granted: true },
  { label: "Radiology (Not Shared — Omitted)", granted: false },
];

export function DoctorAiWorkbench() {
  const { isDemo } = useAuth();
  const [livePatientId, setLivePatientId] = useState("");
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [sessionsRefresh, setSessionsRefresh] = useState(0);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<AiChatEntry[]>(() =>
    isDemo
      ? [
          {
            id: "doc-init-1",
            sender: "assistant",
            time: "Just now",
            safetyState: "SUPPORTED_SPL",
            text:
              "1. RTI Antibiotic Contraindications:\n• Avoid Ciprofloxacin (active PRN Tizanidine — CIPRO SPL Sec 7, Table 11).\n• Avoid Clarithromycin / Erythromycin (active Simvastatin 40 mg — ZOCOR SPL Sec 7.1).\n\n2. Gastroprotection Selection:\n• Replace Omeprazole with Pantoprazole while on Clopidogrel 75 mg (PLAVIX SPL Sec 7.2).",
            citations: [
              {
                id: "CAND-CIP-001",
                label: "Ciprofloxacin + Tizanidine",
                detail: "DailyMed setid: 888dc7f9 · Section 7",
              },
              {
                id: "CAND-CLO-001",
                label: "Clopidogrel + Omeprazole",
                detail: "DailyMed setid: de8a19c2 · Section 7.2",
              },
            ],
          },
        ]
      : [
          {
            id: "doc-live-init",
            sender: "assistant",
            time: "Just now",
            text: "Select an authorized patient and ask a clinical question to query the live PulseID Clinical RAG Co-Pilot.",
          },
        ]
  );

  const handleSend = async (promptOverride?: string) => {
    const trimmed = (promptOverride ?? input).trim();
    if (!trimmed || sending) return;
    setInput("");
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", time: "Just now", text: trimmed },
    ]);

    if (isDemo) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: "assistant",
          time: "Just now",
          safetyState: "SUPPORTED_SPL",
          text: `Clinical RAG synthesis for "${trimmed}":\n• Verified active scope: Allergies, Current Meds, Chronic Diseases, Prescriptions, Lab Tests (Radiology omitted per IPatientAccess).\n• Recommended safe alternative: Levofloxacin or Amoxicillin/Clavulanate (pending Penicillin allergy check) + Pantoprazole 40 mg for PPI coverage.`,
          citations: [
            {
              id: "CAND-CLO-001",
              label: "Clopidogrel + PPI Selection",
              detail: "PLAVIX DailyMed SPL v5 · Section 7.2",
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
      patientId: livePatientId.trim() || undefined,
      sessionId: sessionId ?? undefined,
    });
    setSending(false);
    if (!res.success || !res.data) {
      setLiveError(res.error || "Clinical AI service unavailable.");
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "assistant",
          time: "Just now",
          safetyState: res.statusCode === 403 ? "CONSENT_LOCKED" : "INSUFFICIENT_EVIDENCE",
          text: `Live Clinical AI returned ${res.statusCode ?? "error"}: ${res.error ?? "Service unavailable"}.`,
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
        id: `a-${Date.now()}`,
        sender: "assistant",
        time: "Just now",
        safetyState: mapBackendStatusToSafetyState(res.data?.status),
        text: res.data?.reply || "No response returned.",
        sources: res.data?.sources,
        warnings: res.data?.warnings,
        clarificationQuestions: res.data?.clarificationQuestions,
      },
    ]);
  };

  return (
    <div
      data-node-id="1263:7584"
      className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0] transition-colors"
    >
      <Header role="doctor" />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-5">
        {/* Hero Header Row matching Figma 1263:7585 */}
        <div
          data-node-id="1263:7585"
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex flex-col gap-1.5 max-w-[660px]">
            <p className="text-[13px] font-medium text-[#0284c7] dark:text-[#38bdf8]">
              {isDemo
                ? "My Patients / Ahmed Hassan (PT-10482) / Clinical AI Co-Pilot & RAG Workbench"
                : "Doctor Portal / Clinical AI Co-Pilot & RAG Workbench"}
            </p>
            <h1 className="font-heading text-[26px] sm:text-[28px] font-bold text-[#02307d] dark:text-white leading-tight">
              Clinical Decision Co-Pilot (DailyMed SPL &amp; Chart RAG)
            </h1>
            <p className="text-[14px] text-[#475569] dark:text-[#94a3b8]">
              Deterministic interaction screening, de-identified chronic history synthesis, and per-category IPatientAccess enforcement
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/ai/safety-states"
              className="rounded-[10px] border border-[#cbd5e1] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] px-[14px] py-[10px] text-[13px] font-semibold text-[#02307d] dark:text-[#38bdf8] hover:opacity-90"
            >
              Safety States (6)
            </Link>
            <Link
              href="/doctor/find-patient"
              className="rounded-[10px] bg-[#0284c7] hover:bg-[#0369a1] px-[18px] py-[10px] text-[13px] font-semibold text-white"
            >
              Open Patient Charts →
            </Link>
          </div>
        </div>

        <BackendCompatibilityBanner isDemo={isDemo} liveError={liveError} />
        <AiClinicalDisclaimer />

        {/* Patient Context & IPatientAccess Consent Bar */}
        <section className="rounded-[16px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] p-4 flex flex-col gap-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <p className="text-[14px] font-bold text-[#02307d] dark:text-white">
                {isDemo
                  ? "Ahmed Hassan · PT-10482 · Adult (48y Male) · Blood Type: O+"
                  : "Active Patient Context (IPatientAccess Scoped)"}
              </p>
              <p className="text-[12px] text-[#334155] dark:text-[#94a3b8]">
                {isDemo
                  ? "Active Chronic Conditions: Atrial Fibrillation, Type 2 Diabetes, Hypertension · Known Allergy: Ibuprofen (Hives)"
                  : "Enter an authorized Patient ID below to ground live Clinical RAG queries."}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] dark:bg-[#052e24] border border-[#a7f3d0] dark:border-[#065f46] px-3 py-1 text-[11px] font-bold text-[#047857] dark:text-[#6ee7b7] w-fit shrink-0">
              <ShieldCheck className="size-3.5" />
              {isDemo
                ? "Consent Verified · Demo Fixture"
                : livePatientId.trim()
                  ? "Server Consent Enforced per Request"
                  : "Patient ID Required for Live Context"}
            </span>
          </div>

          {!isDemo && (
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="doc-live-patient-id" className="text-[12px] font-semibold text-[#02307d] dark:text-[#38bdf8]">
                Patient ID:
              </label>
              <input
                id="doc-live-patient-id"
                type="text"
                value={livePatientId}
                onChange={(e) => setLivePatientId(e.target.value)}
                placeholder="Enter authorized Patient ID..."
                className="rounded-[8px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-white dark:bg-[#08152b] px-3 py-1.5 text-[12px] text-[#0f172a] dark:text-white min-w-[240px]"
              />
            </div>
          )}

          {isDemo && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-[#475569] dark:text-[#94a3b8]">
              IPatientAccess Scope:
            </span>
            {CONSENT_SCOPES.map((s) => (
              <span
                key={s.label}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  s.granted
                    ? "bg-white dark:bg-[#08152b] border-[#a7f3d0] dark:border-[#065f46] text-[#047857] dark:text-[#6ee7b7]"
                    : "bg-[#f1f5f9] dark:bg-[#0a1324] border-[#cbd5e1] dark:border-[#334155] text-[#475569] dark:text-[#94a3b8]"
                }`}
              >
                {s.granted ? <CheckCircle2 className="size-3" /> : <Lock className="size-3" />}
                {s.label}
              </span>
            ))}
            <Link
              href="/doctor/access-requests"
              className="text-[11px] font-bold text-[#0284c7] dark:text-[#38bdf8] underline ms-auto"
            >
              Request Radiology Access
            </Link>
          </div>
          )}
        </section>

        {/* Doctor 2-Column Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Deterministic RAG Safety Flags */}
          <section className="lg:col-span-6 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertOctagon className="size-5 text-[#dc2626]" />
                <h2 className="text-[17px] font-bold text-[#0f172a] dark:text-white">
                  Deterministic RAG Safety Flags
                </h2>
              </div>
              <span className="rounded-full bg-[#eff6ff] dark:bg-[#08223a] border border-[#bfdbfe] dark:border-[#1e3a5f] px-3 py-1 text-[11px] font-bold text-[#02307d] dark:text-[#38bdf8]">
                45 DailyMed SPL Rules
              </span>
            </div>

            {isDemo ? (
              <div className="flex flex-col gap-3">
                {DEMO_DOCTOR_SPL_FLAGS.map((flag) => {
                  const isContra = flag.severity === "CONTRAINDICATED";
                  const isMajor = flag.severity === "MAJOR INTERACTION";
                  const cardCls = isContra
                    ? "border-[#fca5a5] dark:border-[#7f1d1d] bg-[#fef2f2] dark:bg-[#2a1215]"
                    : isMajor
                      ? "border-[#fcd34d] dark:border-[#92400e] bg-[#fffbeb] dark:bg-[#2a1d08]"
                      : "border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b]";
                  const badgeCls = isContra
                    ? "bg-[#dc2626] text-white"
                    : isMajor
                      ? "bg-[#d97706] text-white"
                      : "bg-[#0284c7] text-white";

                  return (
                    <div
                      key={flag.id}
                      className={`rounded-[12px] border p-4 flex flex-col gap-2 ${cardCls}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badgeCls}`}
                        >
                          {flag.code}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-white/80 dark:bg-[#0a1324] px-2 py-0.5 text-[10px] font-bold text-[#02307d] dark:text-[#38bdf8]">
                          <BookOpen className="size-3" />
                          SPL Label
                        </span>
                      </div>
                      <h3 className="text-[14px] font-bold text-[#0f172a] dark:text-white">
                        {flag.title}
                      </h3>
                      <p className="text-[12.5px] leading-[18px] text-[#334155] dark:text-[#cbd5e1]">
                        {flag.summary}
                      </p>
                      <p className="text-[11px] font-semibold text-[#059669] dark:text-[#34d399]">
                        Pinned Source: {flag.sourceLabel} (setid: {flag.setId})
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[12px] border border-dashed border-[#cbd5e1] dark:border-[#334155] p-6 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                Live DailyMed SPL interaction flags will populate once a patient chart is selected and the backend Clinical RAG service is connected.
              </div>
            )}
          </section>

          {/* Right: Clinical Co-Pilot Chat */}
          <section className="lg:col-span-6 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-[#0284c7] dark:text-[#38bdf8]" />
                <h2 className="text-[17px] font-bold text-[#0f172a] dark:text-white">
                  Clinical Co-Pilot Synthesis
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94a3b8]">
                Zero Hallucinated IDs
              </span>
            </div>

            <AiSessionsBar
              isDemo={isDemo}
              patientId={livePatientId.trim() || undefined}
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
                    id: `doc-new-${Date.now()}`,
                    sender: "assistant",
                    time: "Just now",
                    text: "Started a new clinical co-pilot session.",
                  },
                ]);
              }}
            />

            <div className="flex flex-col gap-3 max-h-[440px] overflow-y-auto pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-[12px] p-3.5 text-[13px] leading-[20px] ${
                    m.sender === "user"
                      ? "bg-[#0284c7] text-white self-end max-w-[90%]"
                      : "bg-[#f8fafc] dark:bg-[#08152b] border border-[#e2e8f0] dark:border-[#1e3a5f] text-[#0f172a] dark:text-[#e2e8f0]"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.sender === "assistant" && (
                    <AiResponseDetails
                      safetyState={m.safetyState}
                      sources={m.sources}
                      warnings={m.warnings}
                      clarificationQuestions={m.clarificationQuestions}
                    />
                  )}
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
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                "Safe RTI antibiotic alternative?",
                "PPI choice with Clopidogrel?",
                "Check Metformin renal dosing",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void handleSend(q)}
                  className="rounded-full border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#08223a] px-2.5 py-1 text-[11px] font-semibold text-[#02307d] dark:text-[#38bdf8]"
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
                placeholder="Ask Clinical Co-Pilot about interactions or dosing..."
                className="flex-1 rounded-[10px] border border-[#cbd5e1] dark:border-[#334155] bg-[#f8fafc] dark:bg-[#08152b] px-3.5 py-2.5 text-[13px] text-[#0f172a] dark:text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0284c7]"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send clinical query"
                className="inline-flex items-center justify-center rounded-[10px] bg-[#0284c7] hover:bg-[#0369a1] px-4 py-2.5 text-white disabled:opacity-50"
              >
                <Send className="size-4" />
              </button>
            </form>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

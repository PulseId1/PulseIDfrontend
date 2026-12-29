"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/lib/auth/auth-context";
import { AiOcrService } from "@/lib/api";
import type { AiChatEntry } from "../types";
import {
  AiClinicalDisclaimer,
  AiResponseDetails,
  BackendCompatibilityBanner,
  mapBackendStatusToSafetyState,
} from "./ai-shared-ui";

export function PharmacistAiGate() {
  const { isDemo } = useAuth();
  const [livePatientId, setLivePatientId] = useState("");
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [ciprobayConfirmed, setCiprobayConfirmed] = useState(false);
  const [gateStatus, setGateStatus] = useState<"pending" | "approved" | "held">("pending");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<AiChatEntry[]>(() =>
    isDemo
      ? [
          {
            id: "phm-init-1",
            sender: "assistant",
            time: "Just now",
            safetyState: "NEEDS_CLARIFICATION",
            text:
              "• Do NOT dispense Hibiotic [ALG-001]: Penicillin allergy documented.\n• Screen Ciprobay [CAND-CIP-001]: Confirm patient is NOT taking Tizanidine before dispensing oral Ciprofloxacin (CIPRO SPL Sec 7).\n• Paracetamol Duplication [DUP-PARA-001]: Stagger or drop one cold brand.",
          },
        ]
      : [
          {
            id: "phm-live-init",
            sender: "assistant",
            time: "Just now",
            text: "Ask a dispensing safety question or verify a scanned prescription against the live PulseID Clinical RAG service.",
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
          text: `Pharmacist RAG check for "${trimmed}":\n• Allergy Gate: Block Hibiotic (Amoxicillin/Clavulanate) due to documented Penicillin allergy [ALG-001].\n• Duplication Gate: Counsel patient on maximum 4 g/day Paracetamol ceiling [DUP-PARA-001].`,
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
      setLiveError(res.error || "Pharmacist AI service unavailable.");
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "assistant",
          time: "Just now",
          safetyState: "INSUFFICIENT_EVIDENCE",
          text: `Live Pharmacist AI returned ${res.statusCode ?? "error"}: ${res.error ?? "Service unavailable"}.`,
        },
      ]);
      return;
    }
    if (typeof res.data.sessionId === "number") {
      setSessionId(res.data.sessionId);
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
    <div className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#0a1324] text-[#0f172a] dark:text-[#e2e8f0] transition-colors">
      <Header role="pharmacist" />

      <main className="flex-1 w-full max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-5">
        {/* Heading Row matching Figma 1251:7671 */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5 max-w-[660px]">
            <p className="text-[12px] font-semibold text-[#0284c7] dark:text-[#38bdf8]">
              Prescriptions / Dispensing Safety / OCR Review &amp; RAG Gate
            </p>
            <h1 className="font-heading text-[26px] sm:text-[32px] font-bold text-[#02307d] dark:text-white leading-tight">
              Pharmacist OCR Review &amp; RAG Dispensing Safety
            </h1>
            <p className="text-[13px] sm:text-[14px] text-[#475569] dark:text-[#94a3b8]">
              EDA 20,838 SQLite spelling normalization, Penicillin allergy hard-stop, form disambiguation, and DailyMed SPL dispensing gate
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/ai/safety-states"
              className="rounded-[8px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-3.5 py-2 text-[12px] font-bold text-[#02307d] dark:text-[#38bdf8] hover:opacity-90"
            >
              Safety States (6)
            </Link>
            <Link
              href="/pharmacist/dispense"
              className="rounded-[8px] bg-[#059669] hover:bg-[#047857] px-3.5 py-2 text-[12px] font-bold text-white"
            >
              Open Dispensing Desk
            </Link>
          </div>
        </div>

        <BackendCompatibilityBanner isDemo={isDemo} liveError={liveError} />
        <AiClinicalDisclaimer />
        {!isDemo && (
          <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] px-4 py-2.5">
            <label htmlFor="phm-live-patient-id" className="text-[12px] font-semibold text-[#02307d] dark:text-[#38bdf8]">
              Patient ID (optional context):
            </label>
            <input
              id="phm-live-patient-id"
              type="text"
              value={livePatientId}
              onChange={(e) => setLivePatientId(e.target.value)}
              placeholder="Enter authorized Patient ID..."
              className="rounded-[8px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-white dark:bg-[#08152b] px-3 py-1.5 text-[12px] text-[#0f172a] dark:text-white min-w-[240px]"
            />
          </div>
        )}

        {/* Two-Column Pharmacist OCR + Dispensing Gate */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: OCR & Allergy Gate Summary */}
          <section className="lg:col-span-6 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="size-5 text-[#dc2626]" />
                <h2 className="text-[17px] font-bold text-[#0f172a] dark:text-white">
                  Pre-Dispense OCR &amp; Allergy Gate
                </h2>
              </div>
              <span className="rounded-full bg-[#fef2f2] dark:bg-[#2a1215] border border-[#fca5a5] dark:border-[#7f1d1d] px-2.5 py-0.5 text-[11px] font-bold text-[#dc2626] dark:text-[#fca5a5]">
                1 Hard Block
              </span>
            </div>

            {isDemo ? (
              <div className="flex flex-col gap-3">
                <div className="rounded-[12px] border border-[#a7f3d0] dark:border-[#065f46] bg-[#ecfdf5] dark:bg-[#052e24] p-3.5">
                  <p className="text-[13px] font-bold text-[#047857] dark:text-[#6ee7b7]">
                    • 3 Spelling Corrections via EDA 20,838 SQLite
                  </p>
                  <p className="text-[12px] text-[#065f46] dark:text-[#a7f3d0] mt-1">
                    Normalized Mrevn → Marevan 5 mg, Augmntin → Augmentin 1 g, Ciproby → Ciprobay 500 mg.
                  </p>
                </div>

                <div className="rounded-[12px] border border-[#fca5a5] dark:border-[#7f1d1d] bg-[#fef2f2] dark:bg-[#2a1215] p-3.5">
                  <p className="text-[13px] font-bold text-[#b91c1c] dark:text-[#fca5a5]">
                    • 1 Critical Allergy Block (Penicillin) [ALG-001]
                  </p>
                  <p className="text-[12px] text-[#7f1d1d] dark:text-[#fecaca] mt-1">
                    Do NOT dispense Hibiotic [ALG-001]: Penicillin allergy documented. Hold line and contact prescriber.
                  </p>
                </div>

                <div className="rounded-[12px] border border-[#fcd34d] dark:border-[#92400e] bg-[#fffbeb] dark:bg-[#2a1d08] p-3.5 flex flex-col gap-2">
                  <p className="text-[13px] font-bold text-[#b45309] dark:text-[#fcd34d]">
                    • 1 Form Ambiguity Requires Pharmacist Input [CAND-CIP-001]
                  </p>
                  <p className="text-[12px] text-[#78350f] dark:text-[#fde68a]">
                    Screen Ciprobay [CAND-CIP-001]: Confirm patient is NOT taking Tizanidine before dispensing oral Ciprofloxacin (CIPRO SPL Sec 7).
                  </p>
                  <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#0f172a] dark:text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ciprobayConfirmed}
                      onChange={(e) => setCiprobayConfirmed(e.target.checked)}
                      className="rounded border-[#d97706]"
                    />
                    Confirmed no Tizanidine co-administration &amp; oral tablet form
                  </label>
                </div>

                <div className="rounded-[12px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b] p-3.5">
                  <p className="text-[13px] font-bold text-[#02307d] dark:text-[#38bdf8]">
                    • Paracetamol Duplication [DUP-PARA-001]
                  </p>
                  <p className="text-[12px] text-[#334155] dark:text-[#cbd5e1] mt-1">
                    Stagger or drop one cold brand to prevent exceeding 4 g/day Paracetamol ceiling.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!ciprobayConfirmed}
                    onClick={() => setGateStatus("approved")}
                    className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#059669] hover:bg-[#047857] px-3.5 py-2 text-[12px] font-bold text-white disabled:opacity-40"
                  >
                    <CheckCircle2 className="size-3.5" />
                    Approve Safe Lines
                  </button>
                  <button
                    type="button"
                    onClick={() => setGateStatus("held")}
                    className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#dc2626] hover:bg-[#b91c1c] px-3.5 py-2 text-[12px] font-bold text-white"
                  >
                    <AlertTriangle className="size-3.5" />
                    Hold for Prescriber
                  </button>
                  {gateStatus !== "pending" && (
                    <span className="text-[12px] font-bold text-[#0284c7] dark:text-[#38bdf8]">
                      Status: {gateStatus === "approved" ? "Safe lines cleared (ALG-001 held)" : "Full Rx held for prescriber"}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-[12px] border border-dashed border-[#cbd5e1] dark:border-[#334155] p-6 text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                Select an incoming prescription from the Dispensing Desk to run live EDA 20,838 &amp; DailyMed SPL safety screening.
              </div>
            )}
          </section>

          {/* Right: Pharmacist AI Co-Pilot */}
          <section className="lg:col-span-6 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-[#0284c7] dark:text-[#38bdf8]" />
                <h2 className="text-[17px] font-bold text-[#0f172a] dark:text-white">
                  Dispensing Safety Assistant
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94a3b8]">
                45 SPL Rules Active
              </span>
            </div>

            <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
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
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                "Check Penicillin cross-reactivity",
                "Verify Paracetamol max daily dose",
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
                placeholder="Ask about drug interactions, allergies, or equivalents..."
                className="flex-1 rounded-[10px] border border-[#cbd5e1] dark:border-[#334155] bg-[#f8fafc] dark:bg-[#08152b] px-3.5 py-2.5 text-[13px] text-[#0f172a] dark:text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0284c7]"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send pharmacist query"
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

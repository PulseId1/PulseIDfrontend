"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Header } from "@/components/common/Header";
import { Footer } from "@/components/common/Footer";
import { useAuth } from "@/lib/auth/auth-context";
import { AiOcrService } from "@/lib/api";
import { showAppToast } from "@/components/ui/app-toast";
import type { AiChatEntry } from "../types";
import {
  AiClinicalDisclaimer,
  AiResponseDetails,
  BackendCompatibilityBanner,
  mapBackendStatusToSafetyState,
} from "./ai-shared-ui";
import { AiSessionsBar } from "./ai-sessions-bar";

/**
 * Pharmacist OCR Verification & RAG Safety Gate — Figma Node 1266:7639
 * Signature dark-navy (#01091e / #162133 / #0a1326) clinical safety workbench
 * with 3-Stage OCR pipeline, Optical Paper Rx viewer + Zoom + Scan, Allergy/DDI gate, and RAG Chat.
 */
export function PharmacistAiGate() {
  const { isDemo } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  const [livePatientId, setLivePatientId] = useState("");
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [sessionsRefresh, setSessionsRefresh] = useState(0);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [zoomPct, setZoomPct] = useState<number>(125);
  const [scanning, setScanning] = useState(false);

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
            text: "Upload a handwritten prescription scan or ask a dispensing safety question against the live PulseID Clinical RAG service.",
          },
        ]
  );

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const runOcrScan = async (file: File) => {
    setLastFile(file);
    setLiveError(null);
    setScanning(true);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextUrl;
    setPreviewUrl(nextUrl);

    if (isDemo) {
      setTimeout(() => {
        setScanning(false);
        showAppToast(`OCR pipeline completed for ${file.name}.`);
        setMessages((prev) => [
          ...prev,
          {
            id: `ocr-${Date.now()}`,
            sender: "assistant",
            time: "Just now",
            safetyState: "NEEDS_CLARIFICATION",
            text: `Scanned ${file.name} via Qwen3-VL-32B + EDA 20,838 audit. Confirm Ciprobay 500 [CAND-CIP-001] before dispensing.`,
          },
        ]);
      }, 450);
      return;
    }

    const res = await AiOcrService.scanAndChat(
      file,
      "Extract and audit handwritten medications against patient allergies and DailyMed DDI rules.",
      livePatientId.trim() || undefined,
      sessionId ?? undefined
    );
    setScanning(false);

    if (!res.success || !res.data) {
      setLiveError(res.error || "OCR service unavailable.");
      showAppToast(res.error || "OCR scan failed; image cached for retry.", "error");
      return;
    }

    if (typeof res.data.sessionId === "number") {
      setSessionId(res.data.sessionId);
      setSessionsRefresh((n) => n + 1);
    }
    showAppToast(`OCR scan completed for ${file.name}.`);
    setMessages((prev) => [
      ...prev,
      {
        id: `ocr-live-${Date.now()}`,
        sender: "assistant",
        time: "Just now",
        safetyState: mapBackendStatusToSafetyState(res.data?.status),
        text: res.data?.reply || "Prescription OCR scan completed.",
        sources: res.data?.sources,
        warnings: res.data?.warnings,
        clarificationQuestions: res.data?.clarificationQuestions,
      },
    ]);
  };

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
      data-node-id="1266:7639"
      className="min-h-screen flex flex-col bg-[#01091e] text-[#e2e8f0] transition-colors"
    >
      <Header role="pharmacist" />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-5">
        {/* Heading Row matching Figma 1266:7640 */}
        <div
          data-node-id="1266:7640"
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex flex-col gap-1.5 max-w-[680px]">
            <p className="text-[13px] font-semibold text-[#38bdf8]">
              Home / Medication Dispensing / OCR Prescription Audit &amp; RAG Safety Gate
            </p>
            <h1 className="font-heading text-[26px] sm:text-[28px] font-bold text-white leading-tight">
              Pharmacist OCR Verification &amp; RAG Safety Gate
            </h1>
            <p className="text-[14px] text-[#94a3b8]">
              Step 1 of 2 • Verify handwritten OCR items against 20,838 EDA brands, resolve allergy blocks &amp; low-confidence forms
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/ai/safety-states"
              className="rounded-[10px] border border-[#1e3a5f] bg-[#0d1b33] px-4 py-2.5 text-[13px] font-semibold text-[#38bdf8] hover:opacity-90"
            >
              RAG Safety States (6) →
            </Link>
            <Link
              href="/pharmacist/dispense"
              className="rounded-[10px] bg-[#059669] hover:bg-[#047857] px-4 py-2.5 text-[13px] font-semibold text-white"
            >
              Open Dispensing Desk
            </Link>
          </div>
        </div>

        <BackendCompatibilityBanner isDemo={isDemo} liveError={liveError} />
        <AiClinicalDisclaimer />

        {/* Patient, Pharmacy & 3-Stage Dark OCR Pipeline Card matching Figma 1266:7649 */}
        <section
          data-node-id="1266:7649"
          className="rounded-[14px] border border-[#334155] bg-[#162133] px-[22px] py-[18px] flex flex-col gap-[14px]"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {isDemo ? (
              <>
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="size-12 rounded-[12px] bg-[#0f2744] border border-[#1e3a5f] text-[#38bdf8] font-bold flex items-center justify-center shrink-0">
                    AH
                  </div>
                  <div className="min-w-0">
                    <p className="text-[17px] font-bold text-[#38bdf8]">Ahmed Hassan</p>
                    <p className="text-[12.5px] text-[#cbd5e1]">
                      PT-10482 • Male, 48 years • Authorized AllergyMenu: Penicillin, Ibuprofen
                    </p>
                  </div>
                </div>
                <div className="md:text-end">
                  <p className="text-[14px] font-bold text-[#38bdf8]">
                    Al Shifa Pharmacy • RX-2026-9042 (Paper Scan)
                  </p>
                  <p className="text-[12px] text-[#94a3b8]">
                    Dispensing Pharmacist · Prescriber: Dr. Farida Amin
                  </p>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-3 w-full">
                <label htmlFor="phm-live-patient-id" className="text-[12.5px] font-semibold text-[#38bdf8]">
                  Patient ID (optional context):
                </label>
                <input
                  id="phm-live-patient-id"
                  type="text"
                  value={livePatientId}
                  onChange={(e) => setLivePatientId(e.target.value)}
                  placeholder="Enter authorized Patient ID..."
                  className="rounded-[8px] border border-[#334155] bg-[#0a1324] px-3 py-1.5 text-[12.5px] text-white min-w-[240px] flex-1 max-w-sm"
                />
              </div>
            )}
          </div>

          {/* 3-Stage Dark OCR Pipeline Strip matching Figma 1266:7659 */}
          <div
            data-node-id="1266:7659"
            className="rounded-[10px] border border-[#1e3a5f] bg-[#0a1324] px-[14px] py-[10px] flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#059669] bg-[#052e24] px-2.5 py-1 text-[11.5px] font-semibold text-[#34d399]">
                <CheckCircle2 className="size-3.5" />
                1. Ink Clarified &amp; Cropped
              </span>
              <span className="text-[#475569]">→</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#059669] bg-[#052e24] px-2.5 py-1 text-[11.5px] font-semibold text-[#34d399]">
                <CheckCircle2 className="size-3.5" />
                2. Qwen3-VL-32B Handwriting VLM
              </span>
              <span className="text-[#475569]">→</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0284c7] bg-[#082f49] px-2.5 py-1 text-[11.5px] font-semibold text-[#38bdf8]">
                <Sparkles className="size-3.5" />
                {scanning ? "3. Running EDA + RAG..." : "3. EDA 20,838 + DailyMed RAG (11.2s)"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void runOcrScan(file);
                }}
              />
              {lastFile && (
                <button
                  type="button"
                  disabled={scanning}
                  onClick={() => void runOcrScan(lastFile)}
                  className="inline-flex items-center gap-1.5 rounded-[7px] border border-[#475569] bg-[#1e293b] hover:bg-[#334155] px-2.5 py-1 text-[11.5px] font-semibold text-[#e2e8f0] cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`size-3.5 ${scanning ? "animate-spin" : ""}`} />
                  Re-run OCR (Cached Image)
                </button>
              )}
              <button
                type="button"
                disabled={scanning}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#0284c7] hover:bg-[#0369a1] px-3 py-1 text-[11.5px] font-semibold text-white cursor-pointer disabled:opacity-50"
              >
                <Camera className="size-3.5" />
                Scan Paper Rx
              </button>
            </div>
          </div>
        </section>

        {/* 3-Zone Pharmacist Dark Workbench matching Figma 1266:7683 */}
        <div
          data-node-id="1266:7683"
          className="grid grid-cols-1 lg:grid-cols-12 gap-[18px] items-start"
        >
          {/* Zone 1: Optical Handwritten Rx Viewer (1266:7684) */}
          <section
            data-node-id="1266:7684"
            className="lg:col-span-3 rounded-[14px] border border-[#1e3a5f] bg-[#0a1326] p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Camera className="size-4 text-[#38bdf8]" />
                <h2 className="text-[14px] font-bold text-white">Original Paper Rx</h2>
              </div>
              <span className="rounded-full bg-[#0f2744] px-2 py-0.5 text-[10.5px] font-semibold text-[#38bdf8]">
                {zoomPct}% Zoom
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[#1e3a5f] bg-[#060d1b] px-2.5 py-1.5 text-[11px] text-[#94a3b8]">
              <span className="truncate">{lastFile?.name || "RX-2026-9042.jpg"}</span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => setZoomPct((z) => Math.max(85, z - 15))}
                  className="p-1 rounded border border-[#1e3a5f] hover:bg-[#162133] cursor-pointer"
                >
                  <ZoomOut className="size-3" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => setZoomPct((z) => Math.min(175, z + 15))}
                  className="p-1 rounded border border-[#1e3a5f] hover:bg-[#162133] cursor-pointer"
                >
                  <ZoomIn className="size-3" />
                </button>
              </div>
            </div>

            {previewUrl ? (
              <div className="overflow-auto max-h-[320px] rounded-[10px] border border-[#1e3a5f] bg-[#01091e] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Scanned handwritten prescription"
                  style={{ width: `${zoomPct}%` }}
                  className="max-w-none mx-auto rounded"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[220px] rounded-[10px] border border-dashed border-[#1e3a5f] bg-[#060d1b] hover:border-[#38bdf8] p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors"
              >
                <Camera className="size-6 text-[#38bdf8]" />
                <span className="text-[12px] font-semibold text-[#e2e8f0]">
                  Upload Handwritten Rx Photo
                </span>
                <span className="text-[11px] text-[#94a3b8]">
                  Auto-cropped &amp; ink-clarified before Qwen3-VL OCR
                </span>
              </button>
            )}
          </section>

          {/* Zone 2: Pre-Dispense OCR & Allergy Gate */}
          <section className="lg:col-span-5 rounded-[14px] border border-[#1e3a5f] bg-[#0d1b33] p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="size-5 text-[#f87171]" />
                <h2 className="text-[16px] font-bold text-white">
                  Pre-Dispense OCR &amp; Allergy Gate
                </h2>
              </div>
              <span className="rounded-full bg-[#2a1215] border border-[#7f1d1d] px-2.5 py-0.5 text-[11px] font-bold text-[#fca5a5]">
                1 Hard Block
              </span>
            </div>

            {isDemo ? (
              <div className="flex flex-col gap-3">
                <div className="rounded-[12px] border border-[#065f46] bg-[#052e24] p-3.5">
                  <p className="text-[13px] font-bold text-[#6ee7b7]">
                    • 3 Spelling Corrections via EDA 20,838 SQLite
                  </p>
                  <p className="text-[12px] text-[#a7f3d0] mt-1">
                    Normalized Mrevn → Marevan 5 mg, Augmntin → Augmentin 1 g, Ciproby → Ciprobay 500 mg.
                  </p>
                </div>

                <div className="rounded-[12px] border border-[#7f1d1d] bg-[#2a1215] p-3.5">
                  <p className="text-[13px] font-bold text-[#fca5a5]">
                    • 1 Critical Allergy Block (Penicillin) [ALG-001]
                  </p>
                  <p className="text-[12px] text-[#fecaca] mt-1">
                    Do NOT dispense Hibiotic [ALG-001]: Penicillin allergy documented. Hold line and contact prescriber.
                  </p>
                </div>

                <div className="rounded-[12px] border border-[#92400e] bg-[#2a1d08] p-3.5 flex flex-col gap-2">
                  <p className="text-[13px] font-bold text-[#fcd34d]">
                    • 1 Form Ambiguity Requires Pharmacist Input [CAND-CIP-001]
                  </p>
                  <p className="text-[12px] text-[#fde68a]">
                    Screen Ciprobay [CAND-CIP-001]: Confirm patient is NOT taking Tizanidine before dispensing oral Ciprofloxacin (CIPRO SPL Sec 7).
                  </p>
                  <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ciprobayConfirmed}
                      onChange={(e) => setCiprobayConfirmed(e.target.checked)}
                      className="rounded border-[#d97706]"
                    />
                    Confirmed no Tizanidine co-administration &amp; oral tablet form
                  </label>
                </div>

                <div className="rounded-[12px] border border-[#1e3a5f] bg-[#08152b] p-3.5">
                  <p className="text-[13px] font-bold text-[#38bdf8]">
                    • Paracetamol Duplication [DUP-PARA-001]
                  </p>
                  <p className="text-[12px] text-[#cbd5e1] mt-1">
                    Stagger or drop one cold brand to prevent exceeding 4 g/day Paracetamol ceiling.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!ciprobayConfirmed}
                    onClick={() => {
                      setGateStatus("approved");
                      showAppToast("Safe lines approved for dispensing.");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#059669] hover:bg-[#047857] px-3.5 py-2 text-[12px] font-bold text-white disabled:opacity-40 cursor-pointer"
                  >
                    <CheckCircle2 className="size-3.5" />
                    Approve Safe Lines
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGateStatus("held");
                      showAppToast("Prescription held for prescriber clarification.", "info");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#dc2626] hover:bg-[#b91c1c] px-3.5 py-2 text-[12px] font-bold text-white cursor-pointer"
                  >
                    <AlertTriangle className="size-3.5" />
                    Hold for Prescriber
                  </button>
                </div>

                {gateStatus !== "pending" && (
                  <p className="text-[12px] font-semibold text-[#34d399]">
                    {gateStatus === "approved"
                      ? "✓ Safe lines approved (Hibiotic blocked per Allergy Gate)."
                      : "⚠ Prescription held for prescriber clarification."}
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-[12px] border border-[#1e3a5f] bg-[#08152b] p-4 text-[13px] text-[#94a3b8]">
                Upload a handwritten prescription scan above or enter a Patient ID to screen allergies, DDI rules, and EDA drug normalizations with the live backend.
              </div>
            )}
          </section>

          {/* Zone 3: Pharmacist Dispensing RAG Chat */}
          <section className="lg:col-span-4 rounded-[14px] border border-[#1e3a5f] bg-[#0d1b33] p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-[#38bdf8]" />
                <h2 className="text-[16px] font-bold text-white">Dispensing RAG Co-Pilot</h2>
              </div>
              <span className="rounded-full bg-[#052e24] px-2.5 py-0.5 text-[11px] font-bold text-[#6ee7b7]">
                SPL + EDA Grounded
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
                    id: `phm-new-${Date.now()}`,
                    sender: "assistant",
                    time: "Just now",
                    text: "Started a new dispensing safety session.",
                  },
                ]);
              }}
            />

            <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-[12px] p-3.5 text-[13px] leading-[20px] ${
                    m.sender === "user"
                      ? "bg-[#0284c7] text-white self-end max-w-[90%]"
                      : "bg-[#08152b] border border-[#1e3a5f] text-[#e2e8f0]"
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
                "Verify Ciprofloxacin + Tizanidine rule",
                "Calculate daily Paracetamol total",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void handleSend(q)}
                  className="rounded-full border border-[#1e3a5f] bg-[#08223a] px-2.5 py-1 text-[11px] font-semibold text-[#38bdf8] hover:opacity-85 cursor-pointer"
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
                placeholder="Ask about DDI, allergy block, or dosage..."
                className="flex-1 rounded-[10px] border border-[#334155] bg-[#08152b] px-3.5 py-2.5 text-[13px] text-white placeholder:text-[#64748b] focus:outline-none focus:border-[#0284c7]"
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
        </div>
      </main>

      <Footer />
    </div>
  );
}

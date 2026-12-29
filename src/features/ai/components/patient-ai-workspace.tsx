"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  FileText,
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
import {
  DEMO_OCR_ITEMS,
  DEMO_PATIENT_INITIAL_CHAT,
} from "../data/demo-ai-data";
import type { AiChatEntry, OcrLineItem } from "../types";
import {
  AiClinicalDisclaimer,
  AiResponseDetails,
  BackendCompatibilityBanner,
  Emergency123Banner,
  TrustBadgesRow,
  mapBackendStatusToSafetyState,
} from "./ai-shared-ui";

type OcrFilter = "all" | "medication" | "topical" | "lab";

export function PatientAiWorkspace() {
  const { isDemo, userId, userName } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const seqRef = useRef(0);
  const demoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const nextId = (prefix: string) => {
    seqRef.current += 1;
    return `${prefix}-${seqRef.current}`;
  };

  const [lastFile, setLastFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (demoTimerRef.current) {
        clearTimeout(demoTimerRef.current);
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);
  const [zoomPct, setZoomPct] = useState<number>(115);
  const [scanning, setScanning] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [filter, setFilter] = useState<OcrFilter>("all");
  const [items, setItems] = useState<OcrLineItem[]>(() =>
    isDemo ? DEMO_OCR_ITEMS : []
  );
  const [clarifiedSelection, setClarifiedSelection] = useState<string | null>(null);

  const [messages, setMessages] = useState<AiChatEntry[]>(() =>
    isDemo
      ? DEMO_PATIENT_INITIAL_CHAT
      : [
          {
            id: "pat-live-init",
            sender: "assistant",
            time: "Just now",
            text: `Hello ${userName || "there"}. Upload a prescription photo or ask a question to query the live PulseID AI & OCR service.`,
          },
        ]
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);

  const runOcrFile = async (file: File) => {
    setLastFile(file);
    setLiveError(null);
    setScanning(true);
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const nextObjectUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextObjectUrl;
    setPreviewUrl(nextObjectUrl);

    if (isDemo) {
      if (demoTimerRef.current) {
        clearTimeout(demoTimerRef.current);
      }
      demoTimerRef.current = setTimeout(() => {
        setItems(DEMO_OCR_ITEMS);
        setScanning(false);
        setMessages((prev) => [
          ...prev,
          {
            id: nextId("ocr"),
            sender: "assistant",
            time: "Just now",
            safetyState: "SUPPORTED_SPL",
            text: `Extracted 4 lines from ${file.name} via 3-Stage Qwen3-VL-32B + EDA 20,838 audit. Confirm item #3 (Ciprobay 500) before sending to your pharmacist.`,
          },
        ]);
      }, 450);
      return;
    }

    const res = await AiOcrService.scanAndChat(
      file,
      "Extract and verify medications, dosages, and interactions.",
      userId ?? undefined,
      sessionId ?? undefined
    );
    setScanning(false);

    if (!res.success || !res.data) {
      setLiveError(res.error || "OCR service unavailable.");
      setMessages((prev) => [
        ...prev,
        {
          id: nextId("err"),
          sender: "assistant",
          time: "Just now",
          safetyState: "DEGRADED_FALLBACK",
          text: `Unable to analyze ${file.name} (${res.statusCode ?? "network"}: ${res.error ?? "Service unavailable"}). Your image is preserved locally for 1-click Retry Scan.`,
        },
      ]);
      return;
    }

    if (typeof res.data.sessionId === "number") {
      setSessionId(res.data.sessionId);
    }

    // Parse structured OCR lines into the Optical Review list when returned by backend
    const rawOcr = res.data.ocrResult;
    if (rawOcr && typeof rawOcr === "object") {
      const ocrObj = rawOcr as Record<string, unknown>;
      const rawList = ocrObj.medications || ocrObj.items || ocrObj.lines;
      if (Array.isArray(rawList)) {
        const parsedItems: OcrLineItem[] = rawList
          .map((entry, idx): OcrLineItem | null => {
            if (typeof entry === "string") {
              return {
                id: `live-ocr-${idx + 1}`,
                indexLabel: `#${idx + 1}`,
                badgeText: "OCR",
                badgeTone: "verified",
                category: "medication",
                rawLine: entry,
                correctedName: entry,
                arabicInstruction: "",
              };
            }
            if (entry && typeof entry === "object") {
              const obj = entry as Record<string, unknown>;
              const name = String(obj.drugName || obj.name || obj.medication || obj.text || `Item #${idx + 1}`);
              return {
                id: `live-ocr-${idx + 1}`,
                indexLabel: `#${idx + 1}`,
                badgeText: obj.needsClarification ? "Clarify" : "OCR",
                badgeTone: obj.needsClarification ? "ambiguous" : "verified",
                category: "medication",
                rawLine: String(obj.rawLine || obj.rawText || name),
                correctedName: name,
                arabicInstruction: String(obj.instructions || obj.arabicInstruction || ""),
                confidence: typeof obj.confidence === "number" ? obj.confidence : undefined,
                needsClarification: Boolean(obj.needsClarification),
              };
            }
            return null;
          })
          .filter((x): x is OcrLineItem => Boolean(x));
        if (parsedItems.length > 0) setItems(parsedItems);
      }
    }

    setMessages((prev) => [
      ...prev,
      {
        id: nextId("scan"),
        sender: "assistant",
        time: "Just now",
        safetyState: mapBackendStatusToSafetyState(res.data?.status),
        text: res.data?.reply || "Scan completed.",
        sources: res.data?.sources,
        warnings: res.data?.warnings,
        clarificationQuestions: res.data?.clarificationQuestions,
        needsClarification: Boolean(res.data?.needsClarification),
      },
    ]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void runOcrFile(file);
  };

  const handleRetryScan = () => {
    if (lastFile) {
      void runOcrFile(lastFile);
    } else if (isDemo) {
      setScanning(true);
      setTimeout(() => setScanning(false), 350);
    } else {
      fileInputRef.current?.click();
    }
  };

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
          text: `Grounded answer for "${trimmed}":\n• Marevan 5 mg (Warfarin) interacts with Amoxicillin/Clavulanate (Augmentin) — complete your PT/INR lab test within 3 days.\n• Always confirm ambiguous item #3 (Ciprobay 500) with your prescribing doctor or pharmacist.`,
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

  const filteredItems = items.filter((item) =>
    filter === "all" ? true : item.category === filter
  );

  const counts = {
    all: items.length,
    medication: items.filter((i) => i.category === "medication").length,
    topical: items.filter((i) => i.category === "topical").length,
    lab: items.filter((i) => i.category === "lab").length,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFEFF] dark:bg-[#01091e] text-[#0f172a] dark:text-[#e2e8f0] transition-colors">
      <Header role="patient" />

      <main className="flex-1 w-full max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-5">
        {/* Hero Header Row matching Figma 1262:7532 */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5 max-w-[640px]">
            <p className="text-[12px] font-semibold text-[#0284c7] dark:text-[#38bdf8]">
              Home / Prescriptions &amp; Records / AI Health Companion &amp; OCR
            </p>
            <h1 className="font-heading text-[26px] sm:text-[32px] font-bold text-[#02307d] dark:text-white leading-tight">
              AI Health Companion &amp; Smart Prescription OCR
            </h1>
            <p className="text-[13px] sm:text-[14px] text-[#475569] dark:text-[#94a3b8]">
              Bilingual handwriting OCR (Qwen3-VL-32B) audited against 20,838 Egyptian drugs + Clinical RAG V2 (45 DailyMed SPL rules)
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
              href="/ai/safety-states"
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#02307d] dark:bg-[#0284c7] px-3.5 py-2 text-[12px] font-bold text-white hover:opacity-90"
            >
              RAG Safety States (6)
            </Link>
          </div>
        </div>

        <BackendCompatibilityBanner isDemo={isDemo} liveError={liveError} />
        <AiClinicalDisclaimer />
        <Emergency123Banner />

        {/* 3-Stage Smart OCR Pipeline Strip matching Figma */}
        <section className="rounded-[16px] border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#0d1b33] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
            {[
              {
                step: "1. Auto-Trim & Ink Clarify",
                sub: "Margins cropped · Contrast +38%",
              },
              {
                step: "2. Qwen3-VL-32B OCR",
                sub: "EN drugs + AR instructions read",
              },
              {
                step: "3. EDA 20,838 & RAG Audit",
                sub: scanning ? "Processing..." : "Completed in 11.8s · Fallback ready",
              },
            ].map((st) => (
              <div
                key={st.step}
                className="flex items-center gap-2.5 rounded-[10px] bg-white dark:bg-[#08152b] border border-[#dbeafe] dark:border-[#1e3a5f] px-3 py-2.5"
              >
                <CheckCircle2 className="size-4 text-[#059669] dark:text-[#34d399] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-[#0f172a] dark:text-white truncate">
                    {st.step}
                  </p>
                  <p className="text-[11px] text-[#475569] dark:text-[#94a3b8] truncate">
                    {st.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={handleRetryScan}
              disabled={scanning}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#93c5fd] dark:border-[#334155] bg-white dark:bg-[#0a1324] px-3.5 py-2 text-[12px] font-bold text-[#02307d] dark:text-[#e2e8f0] hover:bg-[#f8fafc] dark:hover:bg-[#16233b] disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${scanning ? "animate-spin" : ""}`} />
              Retry Scan
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={scanning}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#0284c7] hover:bg-[#0369a1] px-3.5 py-2 text-[12px] font-bold text-white disabled:opacity-50"
            >
              <Camera className="size-3.5" />
              Scan New Rx
            </button>
          </div>
        </section>

        {/* Two-Column AI & OCR Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Prescription Optical Review */}
          <section className="lg:col-span-7 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="size-5 text-[#0284c7] dark:text-[#38bdf8]" />
                <h2 className="text-[17px] font-bold text-[#0f172a] dark:text-white">
                  Prescription Optical Review (Before / After)
                </h2>
              </div>
              <span className="rounded-full bg-[#eff6ff] dark:bg-[#08223a] border border-[#bfdbfe] dark:border-[#1e3a5f] px-3 py-1 text-[11px] font-bold text-[#02307d] dark:text-[#38bdf8]">
                {lastFile ? `${lastFile.name}` : "RX-2026-9042 · JPG 1.8 MB"}
              </span>
            </div>

            {/* Optical Preview Header */}
            <div className="rounded-[12px] border border-[#cbd5e1] dark:border-[#334155] bg-[#f8fafc] dark:bg-[#08152b] p-3 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="font-semibold text-[#334155] dark:text-[#cbd5e1]">
                  Dr. Mohamed Ahmed · Cardiology Clinic · Cairo
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Zoom out"
                    onClick={() => setZoomPct((z) => Math.max(85, z - 15))}
                    className="rounded border border-[#cbd5e1] dark:border-[#334155] p-1 hover:bg-white dark:hover:bg-[#16233b]"
                  >
                    <ZoomOut className="size-3.5" />
                  </button>
                  <span className="text-[11px] font-bold px-1.5">
                    {zoomPct}% · Ink Clarified
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    onClick={() => setZoomPct((z) => Math.min(160, z + 15))}
                    className="rounded border border-[#cbd5e1] dark:border-[#334155] p-1 hover:bg-white dark:hover:bg-[#16233b]"
                  >
                    <ZoomIn className="size-3.5" />
                  </button>
                </div>
              </div>

              {previewUrl && (
                <div className="overflow-auto max-h-[220px] rounded-[8px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#041022] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Uploaded prescription preview"
                    style={{ width: `${zoomPct}%` }}
                    className="max-w-none mx-auto rounded"
                  />
                </div>
              )}

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ["all", `All (${counts.all})`],
                    ["medication", `Medications (${counts.medication})`],
                    ["topical", `Topical (${counts.topical})`],
                    ["lab", `Lab Tests (${counts.lab})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                      filter === key
                        ? "bg-[#0284c7] text-white"
                        : "bg-white dark:bg-[#0d1b33] border border-[#cbd5e1] dark:border-[#334155] text-[#334155] dark:text-[#cbd5e1]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Extracted OCR Rows */}
            {filteredItems.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[#cbd5e1] dark:border-[#334155] p-6 text-center text-[13px] text-[#64748b] dark:text-[#94a3b8]">
                {isDemo
                  ? "No items match the selected filter."
                  : "Upload a prescription image using Scan New Rx to view extracted medications and dosage lines."}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredItems.map((item) => {
                  const badgeCls =
                    item.badgeTone === "verified"
                      ? "bg-[#ecfdf5] dark:bg-[#052e24] text-[#047857] dark:text-[#6ee7b7] border-[#a7f3d0] dark:border-[#065f46]"
                      : item.badgeTone === "ddi"
                        ? "bg-[#fef2f2] dark:bg-[#2a1215] text-[#b91c1c] dark:text-[#fca5a5] border-[#fca5a5] dark:border-[#7f1d1d]"
                        : item.badgeTone === "ambiguous"
                          ? "bg-[#fffbeb] dark:bg-[#2a1d08] text-[#b45309] dark:text-[#fcd34d] border-[#fcd34d] dark:border-[#92400e]"
                          : "bg-[#eff6ff] dark:bg-[#08223a] text-[#02307d] dark:text-[#38bdf8] border-[#bfdbfe] dark:border-[#1e3a5f]";

                  return (
                    <div
                      key={item.id}
                      className="rounded-[12px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b] p-3.5 flex flex-col gap-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[#02307d] dark:bg-[#0284c7] px-2 py-0.5 text-[11px] font-bold text-white">
                            {item.indexLabel}
                          </span>
                          <span className="font-mono text-[12px] font-semibold text-[#475569] dark:text-[#94a3b8]">
                            {item.rawLine}
                          </span>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeCls}`}
                        >
                          {item.badgeText}
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <p className="text-[14px] font-bold text-[#0f172a] dark:text-white">
                          {item.needsClarification && clarifiedSelection
                            ? `${clarifiedSelection} (Confirmed)`
                            : item.correctedName}
                        </p>
                        <p
                          dir="rtl"
                          className="text-[13px] font-semibold text-[#0284c7] dark:text-[#38bdf8]"
                        >
                          {item.arabicInstruction}
                        </p>
                      </div>

                      {item.needsClarification && item.clarificationOptions && (
                        <div className="pt-1 flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#b45309] dark:text-[#fcd34d]">
                            Confirm form:
                          </span>
                          {item.clarificationOptions.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setClarifiedSelection(opt)}
                              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                                clarifiedSelection === opt
                                  ? "bg-[#059669] border-[#059669] text-white"
                                  : "bg-white dark:bg-[#0d1b33] border-[#fcd34d] dark:border-[#92400e] text-[#92400e] dark:text-[#fde68a]"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right Column: AI Health Companion Chat */}
          <section className="lg:col-span-5 rounded-[16px] border border-[#e2e8f0] dark:border-[#1e3a5f] bg-white dark:bg-[#0d1b33] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-[#0284c7] dark:text-[#38bdf8]" />
                <h2 className="text-[17px] font-bold text-[#0f172a] dark:text-white">
                  AI Health Companion
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ecfdf5] dark:bg-[#052e24] px-2.5 py-0.5 text-[11px] font-bold text-[#047857] dark:text-[#6ee7b7]">
                <ShieldAlert className="size-3" />
                Grounded RAG V2
              </span>
            </div>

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
                  className="rounded-full border border-[#bfdbfe] dark:border-[#1e3a5f] bg-[#eff6ff] dark:bg-[#08223a] px-2.5 py-1 text-[11px] font-semibold text-[#02307d] dark:text-[#38bdf8] hover:opacity-85"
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

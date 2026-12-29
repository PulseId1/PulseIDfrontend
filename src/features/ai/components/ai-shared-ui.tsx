"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Info, ShieldCheck, ArrowRight, BookOpen } from "lucide-react";
import type { RagSourceDto, RagWarningDto } from "@/lib/api/types";
import type { RagSafetyStateId } from "../types";
import type { SafetyStateDefinition } from "../data/demo-ai-data";

/**
 * Maps raw backend `status` string to a UI safety state.
 * Fails closed to "UNVERIFIED" instead of claiming "SUPPORTED_SPL" when unknown or missing.
 */
export function mapBackendStatusToSafetyState(status?: string | null): RagSafetyStateId {
  const norm = (status || "").trim().toUpperCase();
  if (!norm) return "UNVERIFIED";
  if (norm === "EMERGENCY_123" || norm === "EMERGENCY") return "EMERGENCY_123";
  if (norm === "SUPPORTED_SPL" || norm === "SUPPORTED") return "SUPPORTED_SPL";
  if (norm === "NEEDS_CLARIFICATION" || norm === "CLARIFICATION_REQUIRED") return "NEEDS_CLARIFICATION";
  if (norm === "CONSENT_LOCKED" || norm === "FORBIDDEN") return "CONSENT_LOCKED";
  if (norm === "DEGRADED_FALLBACK" || norm === "DEGRADED") return "DEGRADED_FALLBACK";
  if (norm === "INSUFFICIENT_EVIDENCE" || norm === "INSUFFICIENT") return "INSUFFICIENT_EVIDENCE";
  return "UNVERIFIED";
}

export function AiClinicalDisclaimer({ language = "en" }: { language?: "en" | "ar" }) {
  return (
    <div
      role="note"
      className="w-full rounded-[12px] border border-[#cbd5e1] dark:border-[#1e3a5f] bg-[#f8fafc] dark:bg-[#08152b] px-4 py-2.5 flex items-start gap-2.5 text-[12px] text-[#334155] dark:text-[#cbd5e1]"
    >
      <Info className="size-4 text-[#0284c7] dark:text-[#38bdf8] shrink-0 mt-0.5" />
      <p dir={language === "ar" ? "rtl" : "ltr"}>
        {language === "ar"
          ? "تنبيه سريري: هذه الأداة للمساعدة المعلوماتية ودعم القرار فقط ولا تُعد تشخيصًا طبيًا ولا تغني عن مراجعة الطبيب أو الصيدلي المختص."
          : "Clinical Disclaimer: AI outputs are informational decision support only — they do not constitute a medical diagnosis or replace qualified physician or pharmacist judgment."}
      </p>
    </div>
  );
}

export function AiResponseDetails({
  safetyState,
  sources,
  warnings,
  clarificationQuestions,
}: {
  safetyState?: RagSafetyStateId;
  sources?: RagSourceDto[] | null;
  warnings?: RagWarningDto[] | null;
  clarificationQuestions?: string[] | null;
}) {
  const hasSources = Boolean(sources && sources.length > 0);
  const hasWarnings = Boolean(warnings && warnings.length > 0);
  const hasQuestions = Boolean(clarificationQuestions && clarificationQuestions.length > 0);

  return (
    <div className="mt-2 flex flex-col gap-1.5">
      {safetyState === "UNVERIFIED" && (
        <span className="inline-flex items-center gap-1 w-fit rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:text-amber-200">
          <AlertTriangle className="size-3" />
          Unverified / No Grounded Status Returned
        </span>
      )}

      {hasWarnings && (
        <div className="flex flex-col gap-1 mt-1">
          {warnings!.map((w, idx) => (
            <div
              key={`${w.rule_id || "warn"}-${idx}`}
              className="rounded-[8px] border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-2.5 py-1.5 text-[11px] text-red-900 dark:text-red-200"
            >
              <strong className="uppercase">{w.severity || w.type || "Alert"}</strong>
              {w.rule_id ? ` [${w.rule_id}]` : ""}:{" "}
              {w.message_en || w.message || w.message_ar || "Clinical safety alert"}
            </div>
          ))}
        </div>
      )}

      {hasQuestions && (
        <div className="rounded-[8px] border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-2.5 py-1.5 text-[11px] text-amber-900 dark:text-amber-200">
          <p className="font-bold">Clarification Needed:</p>
          <ul className="list-disc list-inside">
            {clarificationQuestions!.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>
        </div>
      )}

      {hasSources && (
        <div className="flex flex-wrap gap-1.5 mt-1">
          {sources!.map((s, idx) => (
            <span
              key={`${s.source_id || "src"}-${idx}`}
              className="inline-flex items-center gap-1 rounded bg-white dark:bg-[#0a1324] border border-[#cbd5e1] dark:border-[#334155] px-2 py-0.5 text-[10px] font-semibold text-[#02307d] dark:text-[#38bdf8]"
            >
              <BookOpen className="size-3" />
              {s.title || s.source_id || "Reference"}
              {s.section ? ` · ${s.section}` : ""}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function Emergency123Banner({
  title = "EGYPT EMERGENCY 123 PRE-LLM GUARDRAIL",
  body = "Experiencing chest pain, severe shortness of breath, stroke symptoms (FAST), or acute overdose? Do not wait for AI analysis — call Egypt Ambulance 123 immediately.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <div className="w-full rounded-[12px] border border-[#fca5a5] dark:border-[#7f1d1d] bg-[#fef2f2] dark:bg-[#2a1215] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dc2626] px-3 py-1 text-[11px] font-bold text-white shrink-0">
          <AlertTriangle className="size-3.5" />
          {title}
        </span>
        <p className="text-[13px] leading-[19px] text-[#7f1d1d] dark:text-[#fecaca]">
          {body}
        </p>
      </div>
      <a
        href="tel:123"
        className="inline-flex items-center justify-center rounded-[8px] bg-[#dc2626] hover:bg-[#b91c1c] px-3.5 py-2 text-[12px] font-bold text-white shrink-0 transition-colors"
      >
        Call 123 Now
      </a>
    </div>
  );
}

export function BackendCompatibilityBanner({
  isDemo,
  liveError,
}: {
  isDemo: boolean;
  liveError?: string | null;
}) {
  if (isDemo) {
    return (
      <div className="w-full rounded-[12px] border border-[#bae6fd] dark:border-[#1e3a5f] bg-[#f0f9ff] dark:bg-[#08223a] px-4 py-2.5 flex items-center justify-between gap-3 text-[12px] text-[#0369a1] dark:text-[#7dd3fc]">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>
            <strong>Demo Mode Active:</strong> Simulated Clinical RAG &amp; OCR preview enabled.
          </span>
        </div>
        <Link href="/ai/safety-states" className="font-semibold underline shrink-0">
          6 Safety States
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full rounded-[12px] border border-[#fcd34d] dark:border-[#92400e] bg-[#fffbeb] dark:bg-[#2a1d08] px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#92400e] dark:text-[#fde68a]">
      <div className="flex items-start sm:items-center gap-2">
        <Info className="size-4 shrink-0 mt-0.5 sm:mt-0" />
        <span>
          <strong>Live Backend Mode:</strong> Connected to{" "}
          <code className="font-mono text-[11px]">/api/v1/AIAssistant/*</code> and{" "}
          <code className="font-mono text-[11px]">/api/v1/OCR/*</code>.{" "}
          {liveError
            ? `Backend response: ${liveError}`
            : "Live requests surface real server responses without mock fallback."}
        </span>
      </div>
      <Link href="/ai/safety-states" className="font-semibold underline shrink-0">
        Safety States
      </Link>
    </div>
  );
}

export function TrustBadgesRow({
  badges,
}: {
  badges: { label: string; tone?: "blue" | "green" | "slate" }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {badges.map((b) => {
        const cls =
          b.tone === "green"
            ? "bg-[#ecfdf5] dark:bg-[#052e24] border-[#a7f3d0] dark:border-[#065f46] text-[#047857] dark:text-[#6ee7b7]"
            : b.tone === "slate"
              ? "bg-[#f1f5f9] dark:bg-[#0f1c34] border-[#cbd5e1] dark:border-[#334155] text-[#334155] dark:text-[#cbd5e1]"
              : "bg-[#eff6ff] dark:bg-[#08223a] border-[#bfdbfe] dark:border-[#1e3a5f] text-[#02307d] dark:text-[#38bdf8]";
        return (
          <span
            key={b.label}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${cls}`}
          >
            <ShieldCheck className="size-3.5" />
            {b.label}
          </span>
        );
      })}
    </div>
  );
}

export function SafetyStateCard({ state }: { state: SafetyStateDefinition }) {
  const isExternal = state.ctaHref?.startsWith("http") || state.ctaHref?.startsWith("tel:");
  return (
    <div
      className={`rounded-[16px] border p-5 flex flex-col justify-between gap-4 ${state.cardBg} ${state.cardBorder}`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold text-white ${state.accentBg}`}
          >
            {state.badge}
          </span>
          <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94a3b8]">
            {state.meta}
          </span>
        </div>
        <h3 className="text-[17px] font-bold text-[#0f172a] dark:text-white leading-snug">
          {state.title}
        </h3>
        <p className="text-[13px] leading-[19px] text-[#334155] dark:text-[#cbd5e1]">
          {state.description}
        </p>
        <div
          className={`rounded-[10px] border bg-white dark:bg-[#0a1324] px-3.5 py-2.5 ${state.previewBorder}`}
        >
          <p
            dir={state.previewRtl ? "rtl" : "ltr"}
            className={`text-[13px] font-medium leading-[20px] text-[#0f172a] dark:text-[#e2e8f0] ${
              state.previewRtl ? "text-right" : "text-left"
            }`}
          >
            {state.previewText}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <span className="text-[11px] font-medium text-[#475569] dark:text-[#94a3b8]">
          {state.footerRule}
        </span>
        {state.ctaHref &&
          (isExternal ? (
            <a
              href={state.ctaHref}
              className="inline-flex items-center gap-1 rounded-[8px] border border-[#cbd5e1] dark:border-[#334155] bg-white dark:bg-[#0a1324] px-3 py-1.5 text-[11px] font-bold text-[#02307d] dark:text-[#38bdf8] hover:opacity-90"
            >
              {state.ctaLabel}
              <ArrowRight className="size-3" />
            </a>
          ) : (
            <Link
              href={state.ctaHref}
              className="inline-flex items-center gap-1 rounded-[8px] border border-[#cbd5e1] dark:border-[#334155] bg-white dark:bg-[#0a1324] px-3 py-1.5 text-[11px] font-bold text-[#02307d] dark:text-[#38bdf8] hover:opacity-90"
            >
              {state.ctaLabel}
              <ArrowRight className="size-3" />
            </Link>
          ))}
      </div>
    </div>
  );
}

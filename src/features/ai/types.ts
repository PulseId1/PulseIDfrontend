import type { RagSourceDto, RagWarningDto } from "@/lib/api/types";

export type RagSafetyStateId =
  | "EMERGENCY_123"
  | "SUPPORTED_SPL"
  | "INSUFFICIENT_EVIDENCE"
  | "NEEDS_CLARIFICATION"
  | "CONSENT_LOCKED"
  | "DEGRADED_FALLBACK"
  | "UNVERIFIED";

export interface OcrLineItem {
  id: string;
  indexLabel: string;
  badgeText: string;
  badgeTone: "verified" | "ddi" | "ambiguous" | "lab";
  category: "medication" | "topical" | "lab" | "imaging" | "other";
  rawLine: string;
  correctedName: string;
  arabicInstruction: string;
  rawInstruction?: string;
  dosageForm?: string;
  drugChanged?: boolean;
  instructionsChanged?: boolean;
  edaNote?: string;
  confidence?: number;
  confidenceLevel?: "high" | "medium" | "low";
  needsClarification?: boolean;
  clarificationOptions?: string[];
  clarificationNote?: string;
  reviewStatus?: "pending" | "accepted" | "rejected";
  manualOverride?: string;
}

export interface DailyMedFlag {
  id: string;
  code: string;
  severity: "CONTRAINDICATED" | "MAJOR INTERACTION" | "RENAL CHECK" | "DUPLICATION";
  title: string;
  summary: string;
  sourceLabel: string;
  setId: string;
  section: string;
}

export interface AiChatEntry {
  id: string;
  sender: "user" | "assistant";
  text: string;
  time: string;
  safetyState?: RagSafetyStateId;
  citations?: { id: string; label: string; detail: string }[];
  sources?: RagSourceDto[] | null;
  warnings?: RagWarningDto[] | null;
  clarificationQuestions?: string[] | null;
  needsClarification?: boolean;
}

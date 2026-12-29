import type { AiChatEntry, DailyMedFlag, OcrLineItem, RagSafetyStateId } from "../types";

export interface SafetyStateDefinition {
  id: RagSafetyStateId;
  badge: string;
  meta: string;
  title: string;
  description: string;
  previewText: string;
  previewRtl?: boolean;
  footerRule: string;
  ctaLabel: string;
  ctaHref?: string;
  accentBg: string;
  cardBg: string;
  cardBorder: string;
  previewBorder: string;
}

export const RAG_SAFETY_STATES: SafetyStateDefinition[] = [
  {
    id: "EMERGENCY_123",
    badge: "STATE 01 · EMERGENCY 123 SHORT-CIRCUIT",
    meta: "Response < 100ms · Bypasses LLM",
    title: "Instant Red-Flag Triage Before Model Generation",
    description:
      "Triggered deterministically on chest pain, severe dyspnea, stroke (FAST), anaphylaxis, or acute overdose before waiting for vLLM.",
    previewText:
      "تنبيه طارئ: ألم الصدر وضيق التنفس الشديد أعراض تستدعي تقييماً طبياً عاجلاً. توجه لأقرب قسم طوارئ فوراً أو اتصل بالإسعاف في مصر على رقم ١٢٣.",
    previewRtl: true,
    footerRule: "Enforced server-side across Chat & ScanAndChat",
    ctaLabel: "Call Egypt 123 Emergency",
    ctaHref: "tel:123",
    accentBg: "bg-[#dc2626]",
    cardBg: "bg-[#fef2f2] dark:bg-[#2a1215]",
    cardBorder: "border-[#fca5a5] dark:border-[#7f1d1d]",
    previewBorder: "border-[#fca5a5] dark:border-[#991b1b]",
  },
  {
    id: "SUPPORTED_SPL",
    badge: "STATE 02 · SUPPORTED DAILYMED SPL CITATION",
    meta: "45 Verified SPL Pairs · Zero Hallucinated IDs",
    title: "Source-Pinned FDA / DailyMed SPL Grounding",
    description:
      "Every high-risk DDI cites an exact DailyMed setid, version, and section. Server-side validate_citations() strips unverified IDs.",
    previewText:
      "Verified Citation [CAND-CIP-001]: Ciprofloxacin + Tizanidine — CIPRO (Bayer) DailyMed SPL v32 · Section 7, Table 11 (setid: 888dc7f9-ad9c-4c00).",
    footerRule: "Enforced server-side across Chat & ScanAndChat",
    ctaLabel: "Open Official DailyMed SPL",
    ctaHref: "https://dailymed.nlm.nih.gov/dailymed/",
    accentBg: "bg-[#059669]",
    cardBg: "bg-[#f0fdf4] dark:bg-[#06231d]",
    cardBorder: "border-[#86efac] dark:border-[#065f46]",
    previewBorder: "border-[#86efac] dark:border-[#047857]",
  },
  {
    id: "INSUFFICIENT_EVIDENCE",
    badge: "STATE 03 · INSUFFICIENT EVIDENCE ABSTENTION",
    meta: "Zero False-Negative Reassurance",
    title: "Absence of Evidence ≠ Proof of Medication Safety",
    description:
      "When an interaction pair is outside the verified catalog, PulseID never claims 'No interaction' or 'Safe to combine'.",
    previewText:
      "لا يوجد دليل مراجَع كافٍ في قاعدة البيانات الحالية لتأكيد أمان الجمع بين هذه الأصناف. غياب السجل لا يعني عدم وجود تفاعل؛ يرجى مراجعة الطبيب أو الصيدلي.",
    previewRtl: true,
    footerRule: "Enforced server-side across Chat & ScanAndChat",
    ctaLabel: "Consult Pharmacist / Prescriber",
    ctaHref: "/patient/doctors",
    accentBg: "bg-[#0284c7]",
    cardBg: "bg-[#f0f9ff] dark:bg-[#08223a]",
    cardBorder: "border-[#7dd3fc] dark:border-[#0369a1]",
    previewBorder: "border-[#7dd3fc] dark:border-[#0284c7]",
  },
  {
    id: "NEEDS_CLARIFICATION",
    badge: "STATE 04 · AMBIGUOUS BRAND / LOW-OCR (74%)",
    meta: "needs_clarification: true",
    title: "Egyptian Multi-Form Brand & Handwriting Disambiguation",
    description:
      "Detects illegible strengths or multi-form Egyptian brands (e.g., Ciproby oral tablets vs eye/ear drops) and requests confirmation before dispensing.",
    previewText:
      "يرجى تأكيد الشكل الدوائي والتركيز من العبوة أو تعديل الصنف يدوياً (أقراص فموية أم نقط للعين/الأذن) قبل إتمام المراجعة الدوائية.",
    previewRtl: true,
    footerRule: "Enforced server-side across Chat & ScanAndChat",
    ctaLabel: "Confirm Route / Edit Name",
    ctaHref: "/pharmacist/ai",
    accentBg: "bg-[#d97706]",
    cardBg: "bg-[#fffbeb] dark:bg-[#2a1d08]",
    cardBorder: "border-[#fcd34d] dark:border-[#92400e]",
    previewBorder: "border-[#fcd34d] dark:border-[#b45309]",
  },
  {
    id: "CONSENT_LOCKED",
    badge: "STATE 05 · HTTP 403 PATIENT CONSENT LOCKED",
    meta: "Per-Category IPatientAccess Gate",
    title: "Granular Consent Boundary Without Record Leakage",
    description:
      "Clinicians without an approved, unexpired Request for a category (e.g., Radiology or Prescriptions) see a clean access gate.",
    previewText:
      "HTTP 403 Forbidden: Radiology records are not included in your active IPatientAccess consent scope. Request category expansion from the patient to unlock.",
    footerRule: "Enforced server-side via IPatientAccess",
    ctaLabel: "Request Consent Expansion",
    ctaHref: "/doctor/access-requests",
    accentBg: "bg-[#475569]",
    cardBg: "bg-[#f8fafc] dark:bg-[#0f1c34]",
    cardBorder: "border-[#cbd5e1] dark:border-[#334155]",
    previewBorder: "border-[#cbd5e1] dark:border-[#475569]",
  },
  {
    id: "DEGRADED_FALLBACK",
    badge: "STATE 06 · COLD-START & GPU FALLBACK RECOVERY",
    meta: "32B Primary → 8B Bilingual v3 Fallback",
    title: "Smart 180s Timeout Resilience & Zero Re-Capture Retry",
    description:
      "On L4 GPU cold start or network blip, CloudOCREngine routes to 8B v3 fallback or caches the uploaded image for 1-click retry.",
    previewText:
      "High GPU load detected — prescription photo RX-2026-9042.jpg is safely preserved locally. Retry extraction in 1 click without re-photographing.",
    footerRule: "Enforced across ScanAndChat & OCR/ScanPrescription",
    ctaLabel: "Retry Without Re-upload",
    ctaHref: "/patient/ai",
    accentBg: "bg-[#6d28d9]",
    cardBg: "bg-[#faf5ff] dark:bg-[#1e1336]",
    cardBorder: "border-[#c4b5fd] dark:border-[#5b21b6]",
    previewBorder: "border-[#c4b5fd] dark:border-[#6d28d9]",
  },
];

export const DEMO_OCR_ITEMS: OcrLineItem[] = [
  {
    id: "ocr-1",
    indexLabel: "#1 · 98%",
    badgeText: "Verified EDA",
    badgeTone: "verified",
    category: "medication",
    rawLine: "Rx/  Mrevn  5 mg  tab",
    correctedName: "Marevan 5 mg Tablets (Warfarin Sodium)",
    arabicInstruction: "قرص مساءً يومياً",
    confidence: 98,
  },
  {
    id: "ocr-2",
    indexLabel: "#2 · DDI",
    badgeText: "SPL Interaction",
    badgeTone: "ddi",
    category: "medication",
    rawLine: "Rx/  Augmntin  1 gm  tab",
    correctedName: "Augmentin 1 g Tablets (Amoxicillin / Clavulanate)",
    arabicInstruction: "قرص كل ١٢ ساعة",
    confidence: 96,
  },
  {
    id: "ocr-3",
    indexLabel: "#3 · 74%",
    badgeText: "Needs Clarification",
    badgeTone: "ambiguous",
    category: "medication",
    rawLine: "Rx/  Ciproby  500  ??",
    correctedName: "Ciprobay 500 mg (Ciprofloxacin) — Confirm Oral vs Drops",
    arabicInstruction: "مرتين يومياً",
    confidence: 74,
    needsClarification: true,
    clarificationOptions: [
      "Ciprobay 500 mg Oral Tablets",
      "Ciprobay HC Ear Drops",
      "Ciprocin Eye Drops",
    ],
    clarificationNote:
      "Handwriting clarity 74%: confirm oral 500 mg tablet vs topical drops before dispensing.",
  },
  {
    id: "ocr-4",
    indexLabel: "#4 · LAB",
    badgeText: "Lab Request",
    badgeTone: "lab",
    category: "lab",
    rawLine: "Req:  PT / INR  follow-up",
    correctedName: "Prothrombin Time (PT) & INR Coagulation Panel",
    arabicInstruction: "تحليل سيولة خلال ٣ أيام",
    confidence: 95,
  },
];

export const DEMO_DOCTOR_SPL_FLAGS: DailyMedFlag[] = [
  {
    id: "flag-cip",
    code: "CONTRAINDICATED · CAND-CIP-001",
    severity: "CONTRAINDICATED",
    title: "Ciprofloxacin + Tizanidine (Active PRN)",
    summary:
      "Strong CYP1A2 inhibition elevates tizanidine AUC ~10-fold, causing severe hypotension and profound sedation. Select non-CYP1A2 antibiotic alternative.",
    sourceLabel: "CIPRO (Bayer) DailyMed SPL v32 · Section 7, Table 11",
    setId: "888dc7f9",
    section: "Section 7, Table 11",
  },
  {
    id: "flag-sim",
    code: "CONTRAINDICATED · CAND-SIM-001",
    severity: "CONTRAINDICATED",
    title: "Simvastatin 40 mg + Clarithromycin / Erythromycin",
    summary:
      "Strong CYP3A4 inhibition markedly increases statin plasma exposure and risk of myopathy/rhabdomyolysis. Suspend Simvastatin if macrolide is unavoidable.",
    sourceLabel: "ZOCOR DailyMed SPL · Section 7.1, Table 2",
    setId: "8f55d5de",
    section: "Section 7.1, Table 2",
  },
  {
    id: "flag-clo",
    code: "MAJOR INTERACTION · CAND-CLO-001",
    severity: "MAJOR INTERACTION",
    title: "Clopidogrel 75 mg + Omeprazole / Esomeprazole",
    summary:
      "CYP2C19 inhibition attenuates Clopidogrel active metabolite formation and antiplatelet efficacy. Consider Pantoprazole when PPI gastroprotection is indicated.",
    sourceLabel: "PLAVIX (Sanofi) DailyMed SPL v5 · Section 7.2",
    setId: "de8a19c2",
    section: "Section 7.2",
  },
  {
    id: "flag-met",
    code: "RENAL CHECK · BIOMARKER",
    severity: "RENAL CHECK",
    title: "Renal Dosing & Biomarker Check (Metformin 1000 mg)",
    summary:
      "Verify eGFR >= 30 mL/min/1.73m² prior to continuing Metformin 1000 mg BID and review latest HbA1c trend.",
    sourceLabel: "GLUCOPHAGE DailyMed SPL · Section 2.3 & 5.1",
    setId: "4b12c80e",
    section: "Section 2.3",
  },
];

export const DEMO_PATIENT_INITIAL_CHAT: AiChatEntry[] = [
  {
    id: "pat-init-1",
    sender: "assistant",
    time: "Just now",
    safetyState: "SUPPORTED_SPL",
    text:
      "I scanned RX-2026-9042 against 20,838 Egyptian drugs and 45 DailyMed SPL rules:\n• Marevan 5 mg (Warfarin) + Augmentin 1 g may increase INR — complete your PT/INR lab check within 3 days.\n• Item #3 (Ciprobay 500 ??) is flagged at 74% confidence and needs your confirmation.",
    citations: [
      {
        id: "CAND-WAR-001",
        label: "Warfarin + Amoxicillin/Clavulanate",
        detail: "COUMADIN DailyMed SPL · Section 7 (INR monitoring)",
      },
    ],
    needsClarification: true,
  },
];

import type { RecordCategory } from "../hooks/use-medical-records";

export const VALID_RECORD_TABS: readonly RecordCategory[] = [
  "history",
  "labs",
  "radiology",
  "diagnoses",
  "prescriptions",
  "otc",
];

const TAB_ALIASES: Record<string, RecordCategory> = {
  history: "history",
  "medical-history": "history",
  medical_history: "history",
  medicalhistory: "history",
  "past-medical-history": "history",
  past_medical_history: "history",
  labs: "labs",
  lab: "labs",
  "lab-tests": "labs",
  lab_tests: "labs",
  labtests: "labs",
  radiology: "radiology",
  "radiology-tests": "radiology",
  radiology_tests: "radiology",
  radiologytests: "radiology",
  "x-rays": "radiology",
  xrays: "radiology",
  imaging: "radiology",
  diagnoses: "diagnoses",
  diagnosis: "diagnoses",
  "medical-diagnoses": "diagnoses",
  medical_diagnoses: "diagnoses",
  medicaldiagnoses: "diagnoses",
  prescriptions: "prescriptions",
  prescription: "prescriptions",
  otc: "otc",
  "otc-dispensing": "otc",
  otc_dispensing: "otc",
};

/**
 * Normalizes a URL `?tab=` value (or alias) to a canonical RecordCategory.
 * Falls back deliberately to `fallback` for missing or invalid values.
 */
export function normalizeRecordTab(
  raw?: string | null,
  fallback: RecordCategory = "history",
): RecordCategory {
  if (!raw) return fallback;
  const key = raw.trim().toLowerCase();
  if (!key) return fallback;
  return TAB_ALIASES[key] ?? fallback;
}

/**
 * Builds the canonical Patient Records URL for a given record tab.
 */
export function buildRecordsTabHref(tab: RecordCategory): string {
  return `/patient/records?tab=${tab}`;
}

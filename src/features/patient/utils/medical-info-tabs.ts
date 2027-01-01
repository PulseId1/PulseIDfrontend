import type { HealthSubcategory } from "../hooks/use-medical-info";

export const VALID_MEDICAL_INFO_TABS: readonly HealthSubcategory[] = [
  "chronic",
  "allergies",
  "medications",
  "surgeries",
];

const TAB_ALIASES: Record<string, HealthSubcategory> = {
  chronic: "chronic",
  "chronic-conditions": "chronic",
  chronic_conditions: "chronic",
  chronicconditions: "chronic",
  allergies: "allergies",
  allergy: "allergies",
  medications: "medications",
  medication: "medications",
  "current-medications": "medications",
  current_medications: "medications",
  currentmedications: "medications",
  surgeries: "surgeries",
  surgery: "surgeries",
  "previous-surgeries": "surgeries",
  previous_surgeries: "surgeries",
  previoussurgeries: "surgeries",
  procedures: "surgeries",
};

/**
 * Normalizes a URL `?tab=` query value (or alias) to a canonical HealthSubcategory.
 * Falls back deliberately to `fallback` for missing or invalid values.
 */
export function normalizeMedicalInfoTab(
  raw?: string | null,
  fallback: HealthSubcategory = "chronic",
): HealthSubcategory {
  if (!raw) return fallback;
  const key = raw.trim().toLowerCase();
  if (!key) return fallback;
  return TAB_ALIASES[key] ?? fallback;
}

/**
 * Builds the canonical Patient Medical Info URL for a given subcategory tab.
 */
export function buildMedicalInfoTabHref(tab: HealthSubcategory): string {
  return `/patient/medical-info?tab=${tab}`;
}

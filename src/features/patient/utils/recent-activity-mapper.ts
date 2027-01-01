import type { RecordCategory } from "../hooks/use-medical-records";
import { buildRecordsTabHref } from "./record-tabs";

export interface StandardActivityMeta {
  readonly category: RecordCategory;
  readonly titleKey:
    | "Medical History"
    | "Lab Tests"
    | "Radiology & X-rays"
    | "Medical Diagnoses"
    | "Prescriptions"
    | "OTC Dispensing";
  readonly href: string;
  readonly iconSrc: string;
  readonly iconWidth: number;
  readonly iconHeight: number;
}

export const STANDARD_ACTIVITY_META: Record<RecordCategory, StandardActivityMeta> = {
  history: {
    category: "history",
    titleKey: "Medical History",
    href: buildRecordsTabHref("history"),
    iconSrc: "/assets/records/sidebar-medical-history.svg",
    iconWidth: 21,
    iconHeight: 21,
  },
  labs: {
    category: "labs",
    titleKey: "Lab Tests",
    href: buildRecordsTabHref("labs"),
    iconSrc: "/assets/patient-home/activity-lab-results.svg",
    iconWidth: 21,
    iconHeight: 21,
  },
  radiology: {
    category: "radiology",
    titleKey: "Radiology & X-rays",
    href: buildRecordsTabHref("radiology"),
    iconSrc: "/assets/patient-home/activity-imaging.svg",
    iconWidth: 21,
    iconHeight: 21,
  },
  diagnoses: {
    category: "diagnoses",
    titleKey: "Medical Diagnoses",
    href: buildRecordsTabHref("diagnoses"),
    iconSrc: "/assets/patient-home/activity-diagnosis.svg",
    iconWidth: 23,
    iconHeight: 23,
  },
  prescriptions: {
    category: "prescriptions",
    titleKey: "Prescriptions",
    href: buildRecordsTabHref("prescriptions"),
    iconSrc: "/assets/patient-home/activity-prescription.svg",
    iconWidth: 21,
    iconHeight: 23,
  },
  otc: {
    category: "otc",
    titleKey: "OTC Dispensing",
    href: buildRecordsTabHref("otc"),
    iconSrc: "/assets/patient-home/activity-prescription.svg",
    iconWidth: 21,
    iconHeight: 23,
  },
};

const RECORD_TYPE_TO_CATEGORY: Record<string, RecordCategory> = {
  pastmedicalhistory: "history",
  "past medical history": "history",
  medicalhistory: "history",
  "medical history": "history",
  history: "history",
  labtests: "labs",
  labtest: "labs",
  "lab tests": "labs",
  labs: "labs",
  radiologytests: "radiology",
  radiologytest: "radiology",
  radiology: "radiology",
  "radiology & x-rays": "radiology",
  imaging: "radiology",
  xray: "radiology",
  "x-ray": "radiology",
  medicaldiagnoses: "diagnoses",
  medicaldiagnosis: "diagnoses",
  "medical diagnoses": "diagnoses",
  diagnoses: "diagnoses",
  diagnosis: "diagnoses",
  prescription: "prescriptions",
  prescriptions: "prescriptions",
  otc: "otc",
  otcdispensing: "otc",
  "otc dispensing": "otc",
};

const DASHBOARD_BUCKETS: ReadonlyArray<readonly [string, RecordCategory]> = [
  ["pastMedicalHistory", "history"],
  ["medicalHistory", "history"],
  ["labTests", "labs"],
  ["radiologyTests", "radiology"],
  ["medicalDiagnoses", "diagnoses"],
  ["diagnoses", "diagnoses"],
  ["prescription", "prescriptions"],
  ["prescriptions", "prescriptions"],
  ["otc", "otc"],
];

/**
 * Maps a backend recordType/category string to one of the 6 standard
 * /patient/records categories, or returns null for non-records categories
 * (e.g. CurrentMedications, ChronicDiseases, AllergyMenu, Consultation).
 */
export function resolveStandardActivityCategory(
  rawType: string | null | undefined,
): RecordCategory | null {
  if (!rawType) return null;
  const normalized = rawType.trim().toLowerCase();
  return RECORD_TYPE_TO_CATEGORY[normalized] ?? null;
}

export interface StandardRecentActivityRow {
  readonly category: RecordCategory;
  readonly meta: StandardActivityMeta;
  readonly entry: Record<string, unknown>;
}

function toTimestamp(value: unknown): number {
  if (!value) return 0;
  const ms = new Date(String(value)).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

/**
 * Extracts only the 6 standard /patient/records categories from a
 * PatientMedicalActivityDashBoard payload (or fallback array), sorted newest-first
 * with at most one representative card per present category.
 */
export function extractStandardRecentActivities(
  payload: unknown,
  limit = 4,
): StandardRecentActivityRow[] {
  const candidates: StandardRecentActivityRow[] = [];
  const seenRecordKeys = new Set<string>();

  const pushCandidate = (category: RecordCategory, raw: Record<string, unknown>) => {
    const idPart = raw.id !== undefined && raw.id !== null ? String(raw.id) : JSON.stringify(raw);
    const dedupeKey = `${category}:${idPart}`;
    if (seenRecordKeys.has(dedupeKey)) return;
    seenRecordKeys.add(dedupeKey);
    candidates.push({
      category,
      meta: STANDARD_ACTIVITY_META[category],
      entry: raw,
    });
  };

  if (Array.isArray(payload)) {
    for (const item of payload) {
      if (!item || typeof item !== "object") continue;
      const raw = item as Record<string, unknown>;
      const category = resolveStandardActivityCategory(
        String(raw.recordType || raw.type || raw.category || ""),
      );
      if (category) pushCandidate(category, raw);
    }
  } else if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;

    for (const key of [
      "recentActivity",
      "result",
      "activities",
      "recentActivities",
      "items",
      "data",
    ]) {
      if (Array.isArray(obj[key])) {
        for (const item of obj[key] as unknown[]) {
          if (!item || typeof item !== "object") continue;
          const raw = item as Record<string, unknown>;
          const category = resolveStandardActivityCategory(
            String(raw.recordType || raw.type || raw.category || ""),
          );
          if (category) pushCandidate(category, raw);
        }
      }
    }

    for (const [bucketKey, category] of DASHBOARD_BUCKETS) {
      if (Array.isArray(obj[bucketKey])) {
        for (const item of obj[bucketKey] as unknown[]) {
          if (!item || typeof item !== "object") continue;
          pushCandidate(category, item as Record<string, unknown>);
        }
      }
    }
  }

  candidates.sort((a, b) => toTimestamp(b.entry.date) - toTimestamp(a.entry.date));

  const perCategory: StandardRecentActivityRow[] = [];
  const seenCategories = new Set<RecordCategory>();
  for (const row of candidates) {
    if (seenCategories.has(row.category)) continue;
    seenCategories.add(row.category);
    perCategory.push(row);
    if (perCategory.length >= limit) break;
  }

  return perCategory;
}

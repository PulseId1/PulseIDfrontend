import type {
  UIAllergyItem,
  UIChronicDiseaseItem,
  UICurrentMedicationItem,
  UIPreviousSurgicalProcedureItem,
} from "@/lib/api/types";

export interface ParsedChronicCondition {
  readonly diagnosisDate: string;
  readonly diseaseStatus: string;
  readonly currentMeds: string;
  readonly severity: string;
  readonly treatingDoctor: string;
  readonly freeformNotes: string;
}

export interface ParsedAllergyRecord {
  readonly reaction: string;
  readonly severity: string;
  readonly firstOccurrenceDate: string;
  readonly lastOccurrenceDate: string;
  readonly notes: string;
}

export interface ParsedSurgeryRecord {
  readonly surgeryDate: string;
  readonly hospital: string;
  readonly surgeon: string;
  readonly reason: string;
  readonly complications: string;
}

export interface ParsedMedicationRecord {
  readonly clinicalStatus: string;
  readonly dosage: string;
  readonly frequency: string;
  readonly instructions: string;
}

function splitNoteSegments(raw?: string | null): string[] {
  if (!raw || !raw.trim()) return [];
  return raw
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Extracts structured clinical fields from backend ChronicDiseasesDTO (and legacy UI aliases).
 * Never fabricates "Active follow-up" when a backend clinicalStatus such as "Controlled" exists.
 */
export function parseChronicConditionRecord(
  item: UIChronicDiseaseItem,
): ParsedChronicCondition {
  let noteStatus = "";
  let noteTherapy = "";
  let notePhysician = "";
  const extraParts: string[] = [];

  for (const part of splitNoteSegments(item.notes)) {
    const statusMatch = part.match(/^status\s*:\s*(.+)$/i);
    if (statusMatch) {
      noteStatus = statusMatch[1].trim();
      continue;
    }
    const therapyMatch = part.match(/^(?:therapy|medications?|current\s+medications?)\s*:\s*(.+)$/i);
    if (therapyMatch) {
      noteTherapy = therapyMatch[1].trim();
      continue;
    }
    const physicianMatch = part.match(/^(?:physician|doctor|treating\s+doctor)\s*:\s*(.+)$/i);
    if (physicianMatch) {
      notePhysician = physicianMatch[1].trim();
      continue;
    }
    extraParts.push(part);
  }

  return {
    diagnosisDate: item.date ? String(item.date) : "",
    diseaseStatus: (item.status || noteStatus || item.clinicalStatus || "").trim(),
    currentMeds: (item.assignedTherapy || noteTherapy || "").trim(),
    severity: (item.severity || "").trim(),
    treatingDoctor: (item.physician || notePhysician || "").trim(),
    freeformNotes: extraParts.join(" | ").trim(),
  };
}

/**
 * Extracts structured allergy fields from backend AllergyMenuDTO (and legacy UI aliases).
 */
export function parseAllergyRecord(item: UIAllergyItem): ParsedAllergyRecord {
  let noteLastOccurrence = "";
  const noteParts: string[] = [];

  for (const part of splitNoteSegments(item.notes)) {
    const lastOccMatch = part.match(/^last\s+occurrence(?:\s+date)?\s*:\s*(.+)$/i);
    if (lastOccMatch) {
      noteLastOccurrence = lastOccMatch[1].trim();
      continue;
    }
    noteParts.push(part);
  }

  const resolvedNotes = (
    item.precautions ||
    item.emergencyWarning ||
    noteParts.join(" | ") ||
    ""
  ).trim();

  return {
    reaction: (item.reactionType || item.reaction || "").trim(),
    severity: (item.severity || "").trim(),
    firstOccurrenceDate: item.firstOccurrenceDate
      ? String(item.firstOccurrenceDate)
      : item.date
        ? String(item.date)
        : "",
    lastOccurrenceDate: (item.lastOccurrenceDate || noteLastOccurrence || "").trim(),
    notes: resolvedNotes,
  };
}

/**
 * Builds the `notes` string for AllergyMenu/Create & Update so optional Last Occurrence Date
 * round-trips cleanly alongside freeform notes without requiring an unimplemented backend column.
 */
export function formatAllergyNotes(
  notes: string,
  lastOccurrenceDate?: string,
): string | undefined {
  const parts: string[] = [];
  const trimmedLast = lastOccurrenceDate?.trim();
  const trimmedNotes = notes.trim();
  if (trimmedLast) parts.push(`Last Occurrence: ${trimmedLast}`);
  if (trimmedNotes) parts.push(trimmedNotes);
  return parts.length > 0 ? parts.join(" | ") : undefined;
}

/**
 * Extracts structured surgical history fields from backend PreviousSurgicalProceduresDTO.
 */
export function parseSurgeryRecord(
  item: UIPreviousSurgicalProcedureItem,
): ParsedSurgeryRecord {
  let noteReason = "";
  let noteComplications = "";
  const extraParts: string[] = [];

  for (const part of splitNoteSegments(item.notes)) {
    const reasonMatch = part.match(/^reason(?:\s+for\s+surgery)?\s*:\s*(.+)$/i);
    if (reasonMatch) {
      noteReason = reasonMatch[1].trim();
      continue;
    }
    const compMatch = part.match(/^complications?\s*:\s*(.+)$/i);
    if (compMatch) {
      noteComplications = compMatch[1].trim();
      continue;
    }
    extraParts.push(part);
  }

  return {
    surgeryDate: item.date ? String(item.date) : "",
    hospital: (item.hospital || item.facilityName || "").trim(),
    surgeon: (item.surgeon || "").trim(),
    reason: (item.reason || noteReason || "").trim(),
    complications: (
      item.complications ||
      item.followUpNotes ||
      noteComplications ||
      extraParts.join(" | ") ||
      ""
    ).trim(),
  };
}

/**
 * Extracts structured medication fields from backend CurrentMedicationsDTO.
 * Preserves null/empty `clinicalStatus` honestly instead of silently fabricating "Active".
 */
export function parseMedicationRecord(
  item: UICurrentMedicationItem,
): ParsedMedicationRecord {
  return {
    clinicalStatus: (item.status || item.clinicalStatus || "").trim(),
    dosage: (item.dosage || "").trim(),
    frequency: (item.frequency || "").trim(),
    instructions: (item.instructions || item.notes || "").trim(),
  };
}

/**
 * Authoritative PulseID Backend Enum Constants
 *
 * Verified against GET /api/v1/Lookups/Values (2026-12-30).
 * Frontend dropdowns must only submit values from these canonical sets.
 */

export const MEDICATION_CLINICAL_STATUSES = ["Active", "Stopped"] as const;
export type MedicationClinicalStatus = (typeof MEDICATION_CLINICAL_STATUSES)[number];

export const CONDITION_CLINICAL_STATUSES = [
  "Active",
  "Controlled",
  "Resolved",
] as const;
export type ConditionClinicalStatus = (typeof CONDITION_CLINICAL_STATUSES)[number];

export const CLINICAL_SEVERITIES = ["Mild", "Moderate", "Severe"] as const;
export type ClinicalSeverity = (typeof CLINICAL_SEVERITIES)[number];

export const PERMISSION_LEVELS = ["Read", "ReadWrite"] as const;
export type PermissionLevel = (typeof PERMISSION_LEVELS)[number];

export const REQUEST_CATEGORIES = [
  "AllergyMenu",
  "ChronicDiseases",
  "CurrentMedications",
  "PastMedicalHistory",
  "PreviousSurgicalProcedures",
  "EmergencyContact",
  "MedicalDiagnoses",
  "MedicalHistory",
  "Prescription",
  "LabTests",
  "RadiologyTests",
  "OTC",
  "Consultation",
] as const;
export type RequestCategory = (typeof REQUEST_CATEGORIES)[number];

export const PRESCRIPTION_STATUS_IDS = {
  Pending: 1,
  Dispensed: 2,
  Cancelled: 3,
  PartiallyDispensed: 4,
} as const;

export const VERIFICATION_STATUS_IDS = {
  Pending: 1,
  Verified: 2,
  Rejected: 3,
} as const;

export const ACCESS_REQUEST_STATUS_IDS = {
  Pending: 1,
  Approved: 2,
  Rejected: 3,
  Revoked: 4,
} as const;

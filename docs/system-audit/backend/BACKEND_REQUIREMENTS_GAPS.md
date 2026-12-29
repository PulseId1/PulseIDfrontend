# PulseID — Backend Requirements Gaps & Business Rules

**Document ID:** `BE-DOC-03`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

## 1. Business Rule Summary (`CONTRACT EVIDENCE` + `LIVE VERIFIED`)
- **Roles (`typeId`):** `1=Patient`, `2=Doctor`, `3=Pharmacist`. Admin (`4` in Figma) **undocumented** despite `Account/PendingVerifications`, `Account/Verify`, `Health/Email`, `Health/Storage` (`BE-008`).
- **Verification Statuses:** `1 Pending`, `2 Verified`, `3 Rejected`.
- **Consent Requests:** `13` canonical CSV tokens (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PastMedicalHistory`, `PreviousSurgicalProcedures`, `EmergencyContact`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`, `LabTests`, `RadiologyTests`, `OTC`, `Consultation`); `permissionLevel`: `Read` / `ReadWrite`; statuses: `1 Pending`, `2 Approved`, `3 Reject`, `4 Revoked` (no `5 Expired` enum even though `expiresAt` exists).
- **Prescription Statuses:** `1 Pending`, `2 Dispensed`, `3 Cancelled`, `4 PartiallyDispensed` (non-monotonic!).
- **Clinical Enums:** `severity`: `Mild`/`Moderate`/`Severe`; `conditionClinicalStatus`: `Active`/`Controlled`/`Resolved`; `medicationClinicalStatus`: `Active`/`Stopped`.
- **Ownership & Soft-Delete:** Ambiguous whether clinician-signed records can be hard-deleted via `delete`/`DeleteList` (`Q-BE-007`).

## 2. Missing Backend API Capabilities (`11` Gaps)

| Priority | Missing Capability | Impact |
| :---: | :--- | :--- |
| **P1** | **Non-Prod Disposable QA / OTP Sandbox Mechanism** | Blocks CI & automated live E2E verification (`BE-AUTH-02`). |
| **P1** | **Multi-Item Prescription Line Items + Partial Dispense Decrement** | Flat `PrescriptionDTO` cannot model per-drug dosages or decrement quantities (`BE-010`). |
| **P1** | **Standalone Drug-Interaction & Allergy Cross-Check Endpoint** | Screening only embedded inside `OCR/ConfirmAndSave`, not Doctor Rx or Pharmacist Dispense. |
| **P2** | **Immutable Audit Log / Change History API** | Needed for Law 151/2020 compliance, Patient transparency, and Admin Zero-PHI feed. |
| **P2** | **Time-Limited Read-Only Record Share Links (`/ShareLinks`)** | Powers patient share-link/QR flows. |
| **P2** | **Pharmacy Organization & Staff Join Requests (`Pharmacy Super Admin`)** | Requested in Figma comment `2008717249` (`REQ-006`). |
| **P2** | **Structured `{id, code, nameEn, nameAr}` Lookup Endpoints** | Replaces string-prefixed arrays (`"1 Pending"`) in `Lookups/Values`. |
| **P2** | **Notification Preferences & Push / SSE Delivery** | Currently polling-only (`Notifications/GetAll`, `UnreadCount`). |
| **P3** | **Public Marketing Endpoints (`Contact`, `Newsletter`)** | Only needed if landing forms persist to DB. |
| **P3** | **SMS OTP Channel + Availability Pre-Check** | Depends on `Q-PO-002` (SMS vs Email OTP). |
| **P3** | **Public Liveness/Readiness Split (`/healthz`, `/readyz`)** | Separates DB health from SMTP/GCS checks for Cloud Run monitoring. |

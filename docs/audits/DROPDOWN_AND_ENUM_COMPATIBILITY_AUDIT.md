# PulseID — Dropdown and Enum Compatibility Audit

**Date:** 2026-12-30  
**Authoritative Backend Source:** `GET /api/v1/Lookups/Values`, `GET /api/v1/Lookups/GenderTypes`, `GET /api/v1/Lookups/UserTypes`, `GET /api/v1/BloodType/GetAll`, `GET /api/v1/Countries/GetAll`, `GET /api/v1/States/GetAll`, `GET /api/v1/Citys/GetAll`  
**Frontend Canonical Constants:** [`src/lib/api/enums.ts`](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/api/enums.ts)

---

## 1. Summary of Findings

Four clinical enum dropdowns previously offered options not accepted by the live backend API:
1. **Medication Clinical Status** (`AddMedicationModal`): offered `PRN`, `Completed`, `Discontinued` — backend rejects anything outside `["Active", "Stopped"]`. **Fixed.**
2. **Chronic Condition Clinical Status** (`AddChronicConditionModal`): offered `Active follow-up`, `Stable`, `In remission` — backend `Lookups/Values.conditionClinicalStatus` is `["Active", "Controlled", "Resolved"]`. **Fixed.**
3. **Allergy Severity** (`AddAllergyModal`): offered `Life-threatening` — backend `Lookups/Values.severity` is `["Mild", "Moderate", "Severe"]`. **Fixed.**
4. **Diagnosis Severity** (`AddDiagnosisModal`): offered `Critical` — backend `Lookups/Values.severity` is `["Mild", "Moderate", "Severe"]`. **Fixed.**

---

## 2. Complete Dropdown Compatibility Matrix

| Control / Screen | UI Label | Display Options (EN / AR) | Submitted Value | Authoritative Backend Contract | Compatibility | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `AddMedicationModal` | Clinical Status | Active / Stopped (`نشط` / `متوقف`) | `"Active" \| "Stopped"` | `Lookups/Values.medicationClinicalStatus`: `["Active", "Stopped"]` | Exact match | **VERIFIED FIXED** |
| `AddChronicConditionModal` | Disease Status | Active, Controlled, Resolved | `"Active" \| "Controlled" \| "Resolved"` | `Lookups/Values.conditionClinicalStatus`: `["Active", "Controlled", "Resolved"]` | Exact match | **VERIFIED FIXED** |
| `AddChronicConditionModal` | Severity | Mild, Moderate, Severe | `"Mild" \| "Moderate" \| "Severe"` | `Lookups/Values.severity`: `["Mild", "Moderate", "Severe"]` | Exact match | **VERIFIED FIXED** |
| `AddAllergyModal` | Severity | Mild, Moderate, Severe | `"Mild" \| "Moderate" \| "Severe"` | `Lookups/Values.severity`: `["Mild", "Moderate", "Severe"]` | Exact match | **VERIFIED FIXED** |
| `AddDiagnosisModal` | Severity | Mild, Moderate, Severe | `"Mild" \| "Moderate" \| "Severe"` | `Lookups/Values.severity`: `["Mild", "Moderate", "Severe"]` | Exact match | **VERIFIED FIXED** |
| `AddPastHistoryModal` | Clinical Status | Resolved, Controlled, Active | `"Resolved" \| "Controlled" \| "Active"` | `Lookups/Values.conditionClinicalStatus`: `["Active", "Controlled", "Resolved"]` | Exact match | **VERIFIED** |
| `PatientRegisterForm` / `EditProfile` / `Onboarding` | Gender | Male / Female (`ذكر` / `أنثى`) | `1 \| 2` (`genderTypeId`) | `GET /api/v1/Lookups/GenderTypes` (`1 Male`, `2 Female`) | Exact match | **VERIFIED** |
| `PatientProfile` / `Onboarding` | Blood Type | Live seeded rows from `BloodType/GetAll` | Numeric `bloodTypeId` | `GET /api/v1/BloodType/GetAll` (blocks fake IDs when unseeded) | Exact match | **VERIFIED** |
| `StateCitySelector` / `CountrySelect` | Country / State / City | Live seeded rows | Numeric IDs | `Countries/GetAll`, `States/GetAll`, `Citys/GetAll` | Exact match | **VERIFIED** |
| `CreatePrescriptionModal` | Unit Type | Tablets, Capsules, Syrup (mL), Drops, Inhaler, Injection, Cream/Ointment, Sachets | Formatted string in regimen text (`results`) | Free-text regimen (`PrescriptionDTO.results` / `description`) | Compatible | **VERIFIED** |
| `Pharmacist OTC` (`/pharmacist/otc`) | Dosage / Quantity | Standard OTC dosages & quantities | Formatted string in `pharmacyDescription` / `description` | `OTCDTO` (`pharmacyDescription`, `description`, `note`) | Compatible | **VERIFIED** |
| `DoctorChartModals` (`Access Request`) | Permission Level & Categories | Read / Read & Write; 13 categories | `"Read" \| "ReadWrite"`, `REQUEST_CATEGORIES` | `Lookups/Values.permissionLevels` & `requestCategories` | Exact match | **VERIFIED** |
| `DoctorPatientDetail` / `Pharmacist` | Prescription / Verification Statuses | Pending, Dispensed, Cancelled, Partially Dispensed; Pending, Verified, Rejected | `1..4` / `1..3` | `Lookups/Values.prescriptionStatus` & `verificationStatus` | Exact match | **VERIFIED** |
| `UploadReportModal` | Target Record | Existing records in active category | `recordType` + `recordId` | `POST /api/v1/Attachments/Upload` | Exact match | **VERIFIED** |

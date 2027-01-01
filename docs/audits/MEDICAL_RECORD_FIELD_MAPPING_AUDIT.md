# PulseID — Medical Record Field Mapping & Persistence Audit

**Date:** 2026-12-30  
**Scope:** End-to-end trace across Form Input → Request DTO → Backend POST → GET Response → Frontend Mapper → Display Card → Edit Modal.

---

## 1. Radiology (`RadiologyTests`) — `ass 1`..`ass 6` Root Cause & Fix

| UI Field | Form State (`AddRadiologyModal`) | POST DTO (`RadiologyTests/Create`) | GET Response (`RadiologyTests/GetAll`) | Mapper (`use-medical-records.ts`) | Display (`RadiologyCard`) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Examination Name * | `examName` (`ass 1`) | `name` | `rad.name` | `title` | Card heading (`ass 1`) | **Present in Figma & Backend** |
| Body Part | `bodyPart` (`ass 2`) | `radiologyDescription` | `rad.radiologyDescription` | `bodyPart` | Summary box (`ass 4 • ass 2`) | **Present in Figma & Backend** |
| Requesting Doctor | `requestingDoctor` (`ass 3`) | Dropped if `performedBy` is also set (`radiologyDoctorName` is singular) | Not returned separately | N/A | N/A | **Present in Figma, missing separate column in Backend (`BE-DTO-03`)** |
| Performed By (Radiologist / Tech) | `performedBy` (`ass 4`) | `radiologyDoctorName` & `radiologyCenterName` | `rad.radiologyDoctorName`, `rad.radiologyCenterName` | `doctor`, `performedBy`, `facility` | Header meta & summary box (`ass 4`) | **Present in Figma & Backend** |
| Examination Date * | `examDate` | `date` (ISO) | `rad.date` | `date` | Header meta (`15 Dec 2026`) | **Present in Figma & Backend** |
| Findings / Results * | `results` (`ass 5`) | `results` | `rad.results` | `findings` | Summary box (`ass 5`) | **Present in Figma & Backend** |
| Additional Notes | `notes` (`ass 6`) | `note` & `description` | `rad.note`, `rad.description` | Previously discarded when `rad.results` existed; **now mapped to `instructions`** | Rendered under `Instructions` (`ass 6`) | **VERIFIED FIXED (Frontend mapper)** |
| Upload Radiology Images / Report | `attachedFiles` | `Attachments/Upload` (`RadiologyTests`, `recordId`) | `Attachments/GetByRecord` | Attachment URL / PDF | `Open PDF` / `Download Study` | **Present in Figma & Backend** |

---

## 2. All Medical Entities Lifecycle Matrix

| Entity | Persisted Backend Fields (`GET`) | Frontend Mapper / Parser | Edit Initialization | Known Backend Schema Gaps |
| :--- | :--- | :--- | :--- | :--- |
| **Chronic Diseases** | `id`, `name`, `date`, `clinicalStatus`, `severity`, `notes` | `parseChronicConditionRecord` extracts `Status`, `Therapy`, `Physician`, `freeformNotes` | Pre-populates all fields via `parseChronicConditionRecord` | Lacks native `therapy` & `physician` columns (`BE-DTO-01`) |
| **Allergies** | `id`, `name`, `date`, `reaction`, `severity`, `notes` | `parseAllergyRecord` extracts `reaction`, `lastOccurrenceDate`, `notes` | Pre-populates all fields via `parseAllergyRecord` | Lacks native `lastOccurrenceDate` column (`BE-DTO-01`) |
| **Current Medications** | `id`, `name`, `date`, `clinicalStatus`, `dosage`, `frequency`, `notes` | `parseMedicationRecord` preserves exact backend fields without fabricating `"Active"` on null | Pre-populates via `parseMedicationRecord`; status restricted to `Active \| Stopped` | None |
| **Previous Surgeries** | `id`, `name`, `date`, `providerName`, `surgeon`, `notes` | `parseSurgeryRecord` extracts `hospital`, `surgeon`, `reason`, `complications` | Pre-populates all fields via `parseSurgeryRecord` | Lacks native `reason` & `complications` columns (`BE-DTO-01`) |
| **Past Medical History** | `id`, `name`, `date`, `clinicalStatus`, `notes` | Rendered in `history` tab & onboarding sync | Create / Update / Delete via `PastMedicalHistory/*` | None |
| **Lab Tests** | `id`, `name`, `date`, `labName`, `labDoctorName`, `labDescription`, `results`, `note`, `statusId` | Mapped in `use-medical-records.ts` including `instructions: lab.note !== lab.results` | Create + Attachment upload | Swagger marks `Results` optional despite runtime enforcement (`BE-DTO-02`) |
| **Radiology** | `id`, `name`, `date`, `radiologyCenterName`, `radiologyDoctorName`, `radiologyDescription`, `results`, `note`, `description`, `statusId` | Mapped in `use-medical-records.ts` including `instructions: rad.note !== rad.results` | Create + Attachment upload | Lacks separate `requestingDoctorName` column (`BE-DTO-03`) |
| **Medical Diagnoses** | `id`, `name`, `date`, `description`, `results`, `note`, `severity`, `followUpDate`, `clinicName`, `doctorId` | Mapped in `use-medical-records.ts` & `DiagnosisCard` | Create (`Doctor` live; `Patient` returns `403` on backend) | Patient self-entry per Figma `1005:8810` blocked by `403` (`BE-PERM-02`) |
| **Prescriptions** | `id`, `name`, `date`, `description`, `results`, `note`, `statusId`, `doctorId`, `pharmacyName` | `derivePrescriptionMeta` & `PrescriptionsPanel` | Create (`Doctor` live; `Patient` returns `403` on backend) | Patient self-entry per Figma `1006:9557` / `1006:9889` blocked by `403` (`BE-PERM-02`) |
| **OTC** | `id`, `name`, `date`, `description`, `pharmacyDescription`, `results`, `note`, `statusId` | Mapped in `use-medical-records.ts` & `/pharmacist/otc` | Create via `OTC/Create` | None |
| **Consultations** | `id`, `name`, `description`, `note`, `notes`, `followUpDate`, `date`, `doctorId` | `DoctorVisitsFollowupTab` & `VisitDetailsModal` | Doctor Create (ReadWrite consent) | None |
| **Attachments** | `id`, `fileName`, `contentType`, `recordType`, `recordId` | `AttachmentsService` + `UploadReportModal` | Upload / Download | None |

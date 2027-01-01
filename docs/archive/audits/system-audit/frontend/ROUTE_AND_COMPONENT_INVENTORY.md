# PulseID — Route & Component Inventory

**Document ID:** `FE-DOC-02`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Total Next.js Routes:** **`48` `page.tsx`** (`41` static + `7` dynamic PPR `◐`; `next build` emits `52/52` pages incl. `/_not-found` & `/icon.svg`)

## 1. Public, Legal & Auth (`15` Routes)

| Group | Route | Guard | Status / Notes |
| :--- | :--- | :---: | :--- |
| Public/Legal (8) | `/`, `/about`, `/awards`, `/contact`, `/data-protection`, `/privacy`, `/spark`, `/terms` | None | `connects-everyone-section.tsx` (`quote-card-665.svg`) **fixed (`FE-011`)**; `Header.tsx` (603 lines), `legal-views.tsx` (565 lines) |
| Auth (7) | `/auth`, `/auth/role`, `/auth/login`, `/auth/register`, `/auth/register/info`, `/auth/info`, `/auth/verify` | None | **Duplicate:** `/auth/info` ≡ `/auth/register/info`; `LoginForm.tsx` exposes Demo Mode in prod (`FE-002`) & ignores `?target=demo` (`QA-009`); `PatientRegisterForm.tsx:545-599` holds optional Photo (`bugs.md` #2); `StateCitySelector.tsx` **fixed (`FE-012`)**; Demo OTP 5-digit mismatch **fixed (`FE-003`)** |

## 2. Patient Portal (`14` Routes — `RoleGuard: ["patient"]`)

| Route | Type | Purpose / Notes |
| :--- | :---: | :--- |
| `/patient` | Static | Home dashboard, quick actions, `ai-assistant-modal.tsx` (links to `/patient/ai`) |
| `/patient/profile`, `/patient/profile/edit` | Static | Digital Medical ID, edit profile (744 lines), avatar upload (`BE-STR-01` `500`) |
| `/patient/medical-info` | Static | `medical-info-panels.tsx` (**2,676 lines** — Chronic, Allergies, Meds, Surgeries) |
| `/patient/records` | Static | Labs, Radiology, Diagnoses, Prescriptions, OTC; `upload-report-modal.tsx` is dead UI (`QA-004`); `upload-prescription-modal.tsx` bypasses `ConfirmAndSave` (`AI-002`) |
| `/patient/access-requests`, `/patient/access-requests/history` | Static | Pending/Approved/Rejected/Revoked consent + history |
| `/patient/ai` | Static | *New uncommitted* `PatientAiWorkspace` (594 lines); blob/timer cleanup **fixed (`FE-016`)**; ignores live `ocrResult` (`AI-008`) |
| `/patient/doctor`, `/patient/doctors`, `/patient/doctor/[id]`, `/patient/doctors/[id]` | Static/Dyn | **Duplicate singular/plural alias routes (`FE-015`)** |
| `/patient/pharmacist/[id]`, `/patient/pharmacists/[id]` | Dyn | **Duplicate alias (`FE-015`)**; `/patient/pharmacists` list page **missing** |

## 3. Doctor Portal (`7` Routes — `RoleGuard: ["doctor"]`)

| Route | Type | Purpose / Notes |
| :--- | :---: | :--- |
| `/doctor` | Static | Dashboard stats & recent patients |
| `/doctor/find-patient` | Static | Patient directory search + access request creation |
| `/doctor/access-requests` | Static | Sent requests & cancellation |
| `/doctor/patient/[id]`, `/doctor/patients/[id]` | Dyn | **Duplicate alias (`FE-015`)**; `patient-medical-records-workspace.tsx` (810 lines; omits `categories`/`permissionLevel` `QA-006`); `doctor-ai-assistant-panel.tsx` passes `patientId` |
| `/doctor/profile` | Static | `use-doctor-profile.ts` (1,028 lines); `uploadVerificationDocuments()` **unwired (`QA-002`)** |
| `/doctor/ai` | Static | *New uncommitted* `DoctorAiWorkbench`; omits `patientId`, hardcodes consent (`AI-005`, `AI-007`) |

## 4. Pharmacist Portal (`10` Routes — `RoleGuard: ["pharmacist"]`)

| Route | Type | Purpose / Notes |
| :--- | :---: | :--- |
| `/pharmacist` | Static | Home overview, quick actions, pending Rx preview |
| `/pharmacist/patient`, `/pharmacist/patient/[id]` | Static/Dyn | `pharmacist/patient/page.tsx` (669 lines); dynamic `[id]` **fixed (`FE-004`)**; sends `permissionLevel: "View"` (`QA-006`) |
| `/pharmacist/access-requests` | Static | Access requests & cancellation (`pharmacist-join-requests-section.tsx` 508 lines) |
| `/pharmacist/prescriptions` | Static | Incoming Rx queue (1,058 lines) |
| `/pharmacist/dispense` | Static | **1,982 lines** — **P1 `QA-001`:** Confirm Dispense **never calls `PharmacyService.dispense()`** in Live Mode! |
| `/pharmacist/otc` | Static | OTC log & create (859 lines; `BE-VAL-01` `pharmacyDoctorName`) |
| `/pharmacist/activities` | Static | Dispensing history & detail modals (516 lines) |
| `/pharmacist/profile` | Static | Profile CRUD & avatar upload |
| `/pharmacist/ai` | Static | *New uncommitted* `PharmacistAiGate`; omits `patientId`, no OCR upload, local `gateStatus` |

## 5. Standalone AI / Admin Routes (`2` Routes — **UNGUARDED**)

| Route | Guard | Notes |
| :--- | :---: | :--- |
| `/admin/ai` | **NONE (`FE-001` / `AI-003` / `QA-007`)** | *New uncommitted* `AdminAiConsole`; exposes Cloud Run revisions, GPU/model names, `pharmacist_review_queue.csv`; misuses `BloodType/GetAll` |
| `/ai/safety-states` | **NONE (`FE-001` / `QA-007`)** | *New uncommitted* `RagSafetyStatesView`; renders `6/11` Figma states (omits V3 row `1289:7748`) |

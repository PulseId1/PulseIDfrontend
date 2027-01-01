# PulseID — Doctor Role Backend API & Frontend Compatibility Audit

**Date of Testing:** 2026-12-19  
**Target API:** `https://pulseid-api-566271518532.europe-west1.run.app` (`Swagger v1 — Clincs Plus API V1`)  
**Cross-Role Infrastructure Reference:** See [general-backend-audit.md](general-backend-audit.md) for shared Auth/OTP/Registration defects, global missing `[Authorize]` exposures, CORS on `HTTP 500`, unseeded reference data, and `0/147` OpenAPI response schemas.

---

## Executive Summary

### What Works
- **Route & HTTP method alignment:** All active Doctor calls across `doctor-service.ts`, `dashboard-service.ts`, `requests-service.ts`, `patient-service.ts`, `medical-service.ts`, `prescription-service.ts`, `tests-service.ts`, and `diagnoses-service.ts` match live Swagger v1 routes and query parameter casing (`id` lowercase on `GetDoctorsDashBoard` & `Doctor/getById`; `Id` PascalCase on `GetDoctorsPatients`, `GetDoctorsPatientsRequets`, `DoctorsRequestsStatusTypeCount`).
- **Auth enforcement on selected Doctor Dashboard endpoints:** Live `2026-12-19` probes verified `GET /api/v1/DashBoard/GetDoctorsPatients`, `GET /api/v1/DashBoard/GetDoctorsPatientsRequets`, `GET /api/v1/DashBoard/DoctorsRequestsStatusTypeCount`, `GET /api/v1/Patient/GetAll`, and `POST /api/v1/Prescription/Create` return `HTTP 401` with valid CORS headers when unauthenticated.
- **Core backend CRUD surface exists:** Swagger provides CRUD endpoints for Requests, Prescriptions, Lab Tests, Radiology, Diagnoses, Medical Info, and Doctor deletion (`POST /api/v1/Doctor/delete`).

### What Does Not Work
- **P0 Security Exposures (Live Verified 2026-12-19):**
  - `GET /api/v1/Doctor/GetAll` returns `HTTP 200` **without authentication**, exposing `email`, `nationalId`, `userName`, and **`password`** for 24 clinician accounts.
  - `GET /api/v1/DashBoard/GetDoctorsDashBoard` returns `HTTP 200` **without authentication** (`{ totalPatient, pendingRequests, recentlyAccessed }`).
  - `GET /api/v1/Doctor/getById` returns `HTTP 500` **without CORS headers** when unauthenticated/invalid instead of `401`/`404`.
  - 12 clinical `GetAll` and all 13 clinical `getById` endpoints return `HTTP 200` **without authentication** (zero server-side consent enforcement evident).
- **P0 Clinical Safety & Broken Core Flows in Frontend:**
  - `Activity History` tab (`use-doctor-patient-chart.ts:160`) leaks **fake demo audit entries** into Live Mode and never calls `PatientMedicalActivityDashBoard`.
  - `RadiologyDetailsModal` renders **hardcoded fake clinical observations ("Dr. Tarek Al-Husseini"), "No acute cardiopulmonary abnormality", stock chest X-ray PNGs, and `RAD-2025-0842` in Live Mode**.
  - `use-doctor-find-patient.ts:266-273` post-filters live search results against masked National IDs & English-only names, causing **14-digit National ID, phone, and Arabic-name searches to return 0 results**!
  - All 5 clinical record/history creation modals **omit `doctorId`** (and `MedicalHistory/Create` omits non-nullable `statusId`).
  - `RequestsService.create` and `RequestsService.delete` failures are silently ignored across chart & requests flows (showing false success toasts!).
- **Broken Doctor Profile & Update Contract:** `POST /api/v1/Doctor/Update` accepts JSON-only (`UserAddUpdateDoctorDTO`), yet declares `binary` `medicalLicense`/`professionalID` and omits `specialization`, `clinic_Hospital`, `profileImage`/`profileImageName`, and `countryId`. Frontend also maps `licenseNumber` into `medicalLicenseName` instead of `license`, drops `birthDate`/`genderTypeId`, sends empty `{id, typeId: 2}` for Verification Documents, and ignores `res.success` on document edits.

### Biggest Blockers
1. **[P0] Unauthenticated `Doctor/GetAll` (`password`/PII leak), unauthenticated `DashBoard/GetDoctorsDashBoard`, and unauthenticated clinical record endpoints** + missing server-side doctor–patient consent enforcement.
2. **[P0] Live Mode clinical data fabrication** (fake audit trail + fake chest X-ray & "No acute abnormality" note in `RadiologyDetailsModal`).
3. **[P0] Broken National ID / phone / Arabic patient search**, omitted `doctorId` on all 5 record creates, and unchecked `RequestsService.create`/`.delete` failures.
4. **[P1] Incompatible `POST /api/v1/Doctor/Update` JSON schema** (cannot persist avatar, verification documents, `specialization`, or `clinic_Hospital`) and missing `License` field on `Registration/Registration`.
5. **[P1] Missing Consultation/Visit creation (`POST`), binary diagnostic attachments/DICOM, Notifications, and AI Assistant endpoints**, plus `0/147` response schemas.

### Most Important Next Actions
1. **[P0 — Backend]** Enforce `[Authorize]`, role validation, and doctor–patient consent checks on `Doctor/GetAll`, `Doctor/getById`, `DashBoard/GetDoctorsDashBoard`, `Patient/getById`, `Patient/GetAll`, and all 13 clinical controllers; strip `password` from `Doctor/GetAll`; fix `Doctor/getById` `500` (no CORS).
2. **[P0 — Frontend]** Purge Live Mode demo leaks (`use-doctor-patient-chart.ts:160`, `radiology-details-modal.tsx`, `doctor-chart-modals.tsx:237`); gate `Patient/getById` behind consent check; remove client-side re-filtering on live patient search; pass `doctorId` on all 5 clinical creates; check `RequestsService.create`/`.delete` return values.
3. **[P1 — Backend]** Convert `POST /api/v1/Doctor/Update` to `multipart/form-data` (or add upload endpoints) with `Specialization`, `Clinic_Hospital`, `ProfileImage`, `CountryId`, `MedicalLicense`, `ProfessionalID`; add `License` to `Registration/Registration`; paginate `Patient/GetAll` & strip unauthorized PII; document response schemas.
4. **[P1 — Frontend]** Fix `use-doctor-profile.ts` payload mappings (`license`, `birthDate`, `genderTypeId`, full DTO merge, check `res.success`), wire `CurrentMedications/Update` & `MedicalHistory/GetAll`, fix Doctor 401 redirect (`/auth/login?role=patient`) & broken `/patient/*` links inside Doctor records, and wire `GetDoctorsDashBoard` + `"My Patients"` directory.

---

## Audit Metadata & Test Scope

- **Test Account / Role Used:** Unauthenticated live probes (`2026-12-19`) using safe dummy GUIDs (`00000000-0000-0000-0000-000000000000`) and non-existent IDs (`99999999`). Zero real patient records or doctor profiles were mutated.
- **Authenticated Live Doctor Flows (`Untested`):** End-to-end authenticated Doctor login → dashboard → patient search → request access → patient approval → authorized chart & record creation could not be safely run on `2026-12-19` because no disposable non-compromised Doctor + Patient test account pair with Email OTP inbox access was available.

---

## 1. Supported Features & Endpoint Lifecycle Matrix

| Feature Area | Read / List | Create | Update | Delete | Search / Filter / Pagination | File Upload | Lifecycle Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Doctor Profile & Docs** | `Doctor/getById`, `Doctor/GetAll` (mixed roles) | `Registration/Registration` (missing `License`) / `Doctor/Create` (unused) | `Doctor/Update` (JSON-only; missing `specialization`, `clinic_Hospital`, `profileImage`) | `POST Doctor/delete`, `DeleteList` | `UsersFilter` is `{}` (cannot filter `typeId=2`) | **Broken/Missing** (`Registration` 500; `Update` JSON-only) | **Broken** |
| **Doctor Dashboard** | `GetDoctorsDashBoard`, `GetDoctorsPatients`, `GetDoctorsPatientsRequets`, `DoctorsRequestsStatusTypeCount` | N/A | N/A | N/A | `StatusId` mandatory on `GetDoctorsPatientsRequets` | N/A | **Partial** (1 unauth; 2 unused in FE) |
| **Patient Search** | `Patient/GetAll?SearchWord=` | N/A | N/A | N/A | `SearchWord` only (**no pagination**) | N/A | **Broken** (FE post-filter wipes matches) |
| **Access Requests** | `GetDoctorsPatientsRequets` (by `StatusId`); `Requests/GetAll` (`PatientId` only) | `POST Requests/Create` | `POST Requests/Update` | `POST Requests/delete` | No `DoctorId` filter on `Requests/GetAll`; no `Revoked` status | N/A | **Partial** |
| **Patient Chart & Medical Info** | `Patient/getById` + 5 Medical Info `GetAll`s | All 5 `Create` | All 5 `Update` (FE falsely blocks Meds edit) | All 5 `delete` (**no FE UI**) | `PatientId`, Page | N/A | **Partial** (consent & DTO gaps) |
| **Medical Records (Rx/Lab/Rad/Diag/OTC)** | All 5 `GetAll`, `getById` | Rx/Lab/Rad/Diag `Create` (FE omits `doctorId`) | All `Update` (**no FE UI**) | All `delete` (**no FE UI**) | `PatientId`, Page (FE fixed `20`) | **Missing** (JSON-only) | **Partial** |
| **Visits & Consultations** | `PatientsDoctorVisits`, `PatientsDoctorVisitsCount` | **Missing** (`POST` visit) | **Missing** | **Missing** | `PatientId` + `DoctorId` | N/A | **Broken** *(historical)* / **Missing** write |
| **Notifications, AI Assistant, Share Links** | **Missing** | **Missing** | **Missing** | **Missing** | **Missing** | **Missing** | **Missing** |

---

## 2. Tested Endpoints & Results (2026-12-19)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/Doctor/GetAll?PageNumber=1&PageSize=10` (unauthenticated) | Broken | **[P0] Returns `HTTP 200` (`totalCount: 24`, `itemCount: 10`) without auth**, exposing `email`, `nationalId`, `userName`, **`password`**, and license/ID file paths. | Enforce `[Authorize]`, strip `password`/`nationalId`/`userName` from list responses, and add `TypeId` filter to `UsersFilter`. |
| `GET /api/v1/Doctor/getById?id=00000000-...` (unauthenticated) | Broken | **[P0] Returns `HTTP 500` (`text/html`, empty body, `ACAO: null`)** instead of `401` (or `404` when authenticated). | Add `[Authorize]`, fix null-reference exception, and preserve CORS on errors. |
| `GET /api/v1/DashBoard/GetDoctorsDashBoard?id=00000000-...` (unauthenticated) | Broken | **[P0] Returns `HTTP 200`** (`{"code":200,"data":{"totalPatient":...,"pendingRequests":...,"recentlyAccessed":...}}`) with **zero authentication**. | Add `[Authorize]` and verify caller is the requested Doctor. |
| `GET /api/v1/DashBoard/GetDoctorsPatients`, `GetDoctorsPatientsRequets`, `DoctorsRequestsStatusTypeCount`, `Patient/GetAll`, `POST /api/v1/Prescription/Create` (unauthenticated) | Working | **[Auth Check]** All 5 returned `HTTP 401` (`WWW-Authenticate: Bearer`) with valid CORS headers on `2026-12-19`. | Keep `[Authorize]`; verify authenticated response shapes & role checks. |
| 12 Clinical `GetAll` + 13 Clinical `getById` endpoints (unauthenticated) | Broken | **[P0]** Returned `HTTP 200` without auth on `2026-12-19` (see [general-backend-audit.md](general-backend-audit.md)). | Enforce `[Authorize]` + doctor–patient approved consent check server-side. |
| Authenticated Doctor flows (`Doctor/Update`, `Doctor/delete`, `Patient/GetAll`, `Requests/Create`, `Requests/delete`, clinical record creates, `PatientsDoctorVisits`) | Untested | **[Auth Blocked]** Could not be safely executed on `2026-12-19` without a clean disposable Doctor JWT. | Run authenticated E2E test suite once clean test accounts and backend auth fixes are deployed. |

**Failed Live Reproductions (2026-12-19):**
- `GET /api/v1/DashBoard/GetDoctorsDashBoard?id=00000000-0000-0000-0000-000000000000` (no `Authorization`) -> `HTTP 200` with `data: { totalPatient, pendingRequests, recentlyAccessed }`.
- `GET /api/v1/Doctor/getById?id=00000000-0000-0000-0000-000000000000` (`Origin: http://localhost:3000`, no `Authorization`) -> `HTTP 500`, `Access-Control-Allow-Origin: <absent>`, empty body.

---

## 3. Doctor Dashboard Deep Dive (`src/app/doctor/page.tsx` & `dashboard-service.ts`)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/DashBoard/GetDoctorsDashBoard` & `DoctorsRequestsStatusTypeCount` (`dashboard-service.ts:16,105`) | Mismatch | **[P2 — Unused Backend / Dead Code]** Both endpoints exist in Swagger and `DashboardService` (and `GetDoctorsDashBoard` returns `{ totalPatient, pendingRequests, recentlyAccessed }`), yet **zero Doctor UI components call them**. | **Backend:** Secure `GetDoctorsDashBoard` (`[Authorize]`) and publish OpenAPI response schemas for both. **Frontend:** Wire KPI cards directly to these summary endpoints. |
| Stat Card 1 (`Total Patients`) & `GET /api/v1/DashBoard/GetDoctorsPatients` (`use-doctor-access-requests.ts:227`, `dashboard-service.ts:33`) | Mismatch | **[P2 — Frontend Bug]** Discards `totalCount` when unwrapping `d.result`, so `pats.length` only counts page 1. Also only recognizes raw array or `d.result` (silently returns `[]` for other keys). | Preserve `totalCount` (or use `GetDoctorsDashBoard.totalPatient`). |
| Stat Card 2 (`Pending Requests`) & `GET /api/v1/DashBoard/GetDoctorsPatientsRequets` (`dashboard-service.ts:51-99`) | Mismatch | **[P2 — Backend + Frontend]** Mandatory `StatusId` forces 3 parallel calls (`1, 2, 3`), blind to `StatusId >= 4` (`Revoked`). If backend ignores `StatusId` and returns overlapping rows, `seenIds` deduplication (`L83-88`) lets `StatusId=1` win and misclassifies approved/rejected requests as Pending. | **Backend:** Make `StatusId` optional or support `Revoked`; verify filtering. **Frontend:** Use `DoctorsRequestsStatusTypeCount` + `RequestsStatusType/GetAll`. |
| Stat Card 3 (`Recently Accessed`) (`use-doctor-access-requests.ts:229`) | Mismatch | **[P2 — Frontend Bug + Missing Field]** Literally displays `pats.slice(0, 4).length` (`Math.min(totalPatients, 4)`) because `GetDoctorsPatients` has no documented `lastAccessedAt` timestamp. | Wire `GetDoctorsDashBoard.recentlyAccessed` and return `lastAccessedAt` on patient list items. |
| `"My Patients"` Navigation Loop (`doctor-dashboard-sections.tsx:313`, `Header.tsx:125`, `find-patient/page.tsx:120`) | Mismatch | **[P2 — Frontend Bug]** Dashboard & Header `"My Patients"` link to `/doctor/find-patient`, while `/doctor/find-patient` links `"My Patients"` back to `/doctor`. Authorized patients beyond index 3 (`pats.slice(0, 4)`) have **no directory page**. | Add a dedicated authorized `"My Patients"` view/tab showing all `GetDoctorsPatients` entries. |
| Dashboard Hero, Recent Patients & Pending Requests Rendering (`page.tsx:15-65`, `use-doctor-access-requests.ts:231-275`) | Mismatch | **[P2 — Frontend Bugs]** Hero ignores `userNameAr` in Arabic; Recent Patients prefers `nameEn` in Arabic and hardcodes `"Authorized"` pills; Pending Requests hardcodes `patientAge: "Verified"`, `patientSex: "Patient"`, and stock demo PNG; `requestId` vs `id` mismatch breaks delete (`"req-0"`); null `patientId` builds `/doctor/patient/%E2%80%94`. | Localize hero & patient names via `language`, drop stock PNG/placeholder strings in Live Mode, and guard null IDs. |
| Notifications Bell (`Header.tsx:444-508`) | Missing | **[P2 — Missing Backend]** Hardcodes `unreadCount = 0` and `"No live notifications"` in Live Mode. | Add Notifications API if required. |

---

## 4. Patient Access & Consent Workflow

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| Patient Search (`GET /api/v1/Patient/GetAll?SearchWord=`, `use-doctor-find-patient.ts:151-198,266-273`) | Broken | **[P0 — Frontend Bug + Backend Defect]** (1) Frontend masks `nationalId` to `"•••• •••• ••1234"` and stores English-only `name`, then **post-filters `livePatients` against `activeQuery`**, deleting backend matches for 14-digit National IDs, phone numbers, and Arabic names (showing 0 results!). (2) Backend `Patient/GetAll` has **no pagination** and may return full PII over the wire before masking. (3) `/doctor/access-requests` fires un-debounced `Patient/GetAll` on every keystroke and hardcodes `hasAccess: false`. (4) URL `?q=`/`?id=` never auto-searches. | **Frontend:** Remove client-side post-filter on live search results, debounce `/doctor/access-requests` search, cross-check `hasAccess`, trigger mount search for `?q=`, compute age from `birthDate`, resolve blood type name. **Backend:** Paginate `Patient/GetAll` and return minimal non-PII discovery DTOs. |
| Access Request Create & Cancel (`POST /api/v1/Requests/Create`, `POST /api/v1/Requests/delete`) | Broken | **[P0 — Frontend Bug + Contract Mismatch]** (1) `RequestsService.create` & `.delete` catch errors without throwing; chart & requests call sites (`use-doctor-patient-chart.ts:413,490`, `patient-medical-records-workspace.tsx:200,225`, `use-doctor-access-requests.ts:381`) **ignore the return value and show false success toasts on failure**! (2) `use-doctor-access-requests.ts:352` stores synthetic `"req-201"` instead of returned `id`, breaking immediate Cancel (`NaN`). (3) `RequestsDTO` lacks `permissionLevel`, `categories[]`, `expiresAt`, `reason` -> regex-packed into `note` (empty reason renders raw `[Permission: View] Categories: ...` as Reason). | **Frontend:** Check `{ success }` / `boolean` return values everywhere, use returned backend `id` (or `refreshLive`), fix empty-reason parsing. **Backend:** Add structured consent fields on `RequestsDTO` and `DoctorId` filter on `Requests/GetAll`. |
| Consent Enforcement on Patient Chart (`use-doctor-patient-chart.ts:233-258,285-295`, `patient-medical-records-workspace.tsx:113`) | Broken | **[P0 — Security Defect (Backend + Frontend)]** (1) `Patient/getById` is fetched **before** authorization check and renders name/age/blood type even when unauthorized. (2) Backend clinical endpoints lack `[Authorize]` and documented consent checks, allowing URL manipulation to bypass consent. (3) `grantedScope.categories` is display-only (never restricts tabs). (4) Contradictory permission rule: `canEditMedicalInfo` can be `true` while Records `isViewOnly` is also `true`. | **Backend:** Enforce doctor–patient approved consent & scope server-side on `Patient/getById` and all clinical endpoints. **Frontend:** Verify authorization before fetching/displaying chart data, enforce category scope, and unify view/edit rules. |

---

## 5. Medical Records, Medical Info & Visit Functionality

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| Activity History Tab (`use-doctor-patient-chart.ts:160,171-191`) | Broken | **[P0 — Frontend Clinical Safety Bug]** Initializes `auditEntries` with **hardcoded demo audit data ("Dr. Sherif Mansour · Mild Hypertension · Jan 2025") in Live Mode** and never clears it or calls `GET /api/v1/Patient/PatientMedicalActivityDashBoard`. | Initialize `[]` in Live Mode and wire `PatientService.getMedicalActivityDashboard(patientId)` (after backend fixes empty `{}` response). |
| Radiology Details & DICOM Viewer (`radiology-details-modal.tsx:71-80,206-347`, `doctor-chart-modals.tsx:234-240`) | Broken | **[P0 — Frontend Clinical Safety Bug + Missing Backend]** In Live Mode, displays hardcoded fake `"Dr. Tarek Al-Husseini"` observation, **`"Impression: No acute cardiopulmonary abnormality detected."`**, stock chest X-ray PNGs, `"PulseID Verified (#V89-OK)"`, and `RAD-2025-0842` for **every real patient study**! Saving a clinical note is local-only (never calls `RadiologyTests/Update`). | Strictly guard all demo observations/images/IDs behind `isDemo`; wire note saving to `RadiologyTests/Update`; backend to add DICOM/image storage. |
| Clinical Record & History Creation (`CreatePrescriptionModal`, `AddLabTestModal`, `AddRadiologyModal`, `AddDiagnosisModal`, `DoctorMedicalInfoTab:86-91`) | Broken | **[P0 — Frontend Bug + Backend DTO Defects]** All 5 creation payloads **omit `doctorId`** (`DoctorMedicalInfoTab` also omits non-nullable `statusId` on `MedicalHistoryDTO`). `AddRadiologyModal` drops `requestingDoctor` when `performedBy` is entered; `AddLabTestModal` duplicates `performedBy`; `MedicalDiagnosesDTO`/`MedicalHistoryDTO` have copy-pasted pharmacy columns; `PrescriptionDTO` lacks `statusId` (always shows `"pending"`). `PatientMedicalRecordsWorkspace:767,777,787` swallows `fileNotice` warnings. | **Frontend:** Inject `doctorId: userId` (and `statusId`) on all 5 creates, surface `fileNotice`, fix field mappings. **Backend:** Fix `MedicalDiagnosesDTO`/`MedicalHistoryDTO` copy-paste fields and add `statusId` to `PrescriptionDTO`. |
| Medical Info Tab (`use-medical-info.ts:79-111,141-187`, `doctor-medical-info-tab.tsx:117,412-486`) | Mismatch | **[P1 — Frontend Bugs + Contract Mismatch]** (1) `useMedicalInfo` **never fetches `MedicalHistory/GetAll`** (relies solely on `Patient/getById`). (2) **Medication editing is falsely blocked** claiming PUT is missing, even though `POST /api/v1/CurrentMedications/Update` & `MedicalService.updateCurrentMedication` exist! (3) 401 expiry redirects Doctors to **`/auth/login?role=patient&expired=true`**. (4) Ignores `onSaved(notice)`, hiding silent field loss on 4-field Medical Info DTOs. (5) `use-doctor-patient-chart.ts:301-365` redundantly fetches 7 clinical lists into unused `liveStats`. | Fetch `MedicalHistory/GetAll`, wire `updateCurrentMedication`, make 401 redirect role-aware, surface notices, and delete duplicate unused `liveStats` fetch. |
| Broken `/patient/*` Links, Pagination, Arabic Sort & Dead UI (`patient-medical-records-workspace.tsx`, shared record cards) | Mismatch | **[P1 — Frontend Bugs]** Reused record cards link to `/patient/doctors/{id}` and `/patient/pharmacists/{slug}` (rejected by `/patient` `RoleGuard`, kicking Doctor back to `/doctor`). `Date.parse` on localized Arabic strings breaks sorting. Records silently cap at `PageSize=20`; zero Edit/Delete UI; `UploadReportModal` is a dead stub; `create-new-prescription-form.tsx` is dead code with `"Save diagnosis"` button. | Make record card links role-aware, sort by raw ISO dates, add pagination & Edit/Delete UI, and remove dead stubs/files. |
| Visits & Consultations (`PatientsDoctorVisits`, `PatientsDoctorVisitsCount`, `use-doctor-patient-chart.ts:430-436`) | Broken | **[P1 — Backend Defect + Missing Write Endpoint]** Both read endpoints have `0` response schema and historically returned access-request rows / `data: null`. No `POST` consultation endpoint exists (UI lets doctors fill the full modal before rejecting on Save). `ClinicalFollowupTab` shows Patient-facing text (*"in the Patient App"*). | **Backend:** Fix `PatientsDoctorVisits`/`Count` responses and add Consultation `POST`/`Update` endpoints. **Frontend:** Disable unavailable write form before entry and fix copy. |

---

## 6. Frontend Compatibility Audit: Doctor Profile, Registration, AI & Share

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/Doctor/Update` (`UserAddUpdateDoctorDTO`) vs `use-doctor-profile.ts` | Broken | **[P1 — Backend Defect + Frontend Bugs]** **Backend:** JSON-only endpoint erroneously declares `binary` `medicalLicense`/`professionalID` and omits `specialization`, `clinic_Hospital`, `profileImage`/`profileImageName`, `countryId`. **Frontend:** (1) `handleSavePersonal` drops `birthDate` & `genderTypeId`. (2) `handleSaveProfessional:556` writes `licenseNumber` into **`medicalLicenseName`** instead of **`license`**, and silently drops specialty/hospital while toasting success. (3) Clobbers `nameAr`/`nameEn` with single string. (4) `handleSaveDocument:731` sends partial 1–2 field payloads (risking DB wipes) and sends empty `{id, typeId: 2}` for `"Verification Documents"`. (5) `handleSaveViewDocumentChanges:831` ignores `{ success }` return value! (6) Avatar passes raw `profileImageName` without URL normalization and falls back to demo stock photo. | **Backend:** Convert `Doctor/Update` to multipart (or add upload endpoints) and include `Specialization`, `Clinic_Hospital`, `ProfileImage`, `CountryId`. **Frontend:** Map `licenseNumber` -> `license`, send `birthDate`/`genderTypeId` merged with cached DTO, stop empty updates, check `res.success`, and resolve avatar URL safely. |
| `POST /api/v1/Registration/Registration` (`doctor-service.ts:85-112`) | Mismatch | **[P1 — Contract Mismatch]** Appends `License`, `MedicalLicenseName`, `ProfessionalIDName`, which exist on unused `POST /api/v1/Doctor/Create` but are **absent from Swagger's `Registration/Registration` schema** (risking silent drop of license number on signup). File uploads also crash `500` *(historical)*. | Backend to align `Registration/Registration` fields with `Doctor/Create` (add `License`) and fix multipart file storage. |
| AI Medical Assistant & Share Record Modal (`doctor-ai-assistant-panel.tsx`, `doctor-chart-modals.tsx:243-287`) | Missing | **[P2 — Missing Backend + Frontend Bugs]** No AI or expiring share-link APIs exist. Live AI panel attaches `"Chart-Grounded"` badge to the unavailable message and stays clickable while unauthorized; Share Modal's `"Link Validity"` selector (`24h`/`7d`/`Single Consultation`) does nothing and copies raw `window.location.href`. | Remove `"Chart-Grounded"` badge on unavailable reply, disable AI toggle when unauthorized, and remove fake expiry dropdown until backend tokenized share links exist. |

---

## 7. Missing Backend Capabilities (Doctor Role)

**Feature:** Doctor Profile Picture & Verification Document Upload Vault  
**Missing:** `POST /api/v1/Doctor/Update` is JSON-only despite declaring `binary` fields, omits `specialization`/`clinic_Hospital`/`profileImage`/`countryId`, and has no document metadata (`issuingAuthority`, `issueDate`, `expiryDate`, `verificationStatus`) or multi-file vault.  
**Required:** Provide authenticated `multipart/form-data` upload/update endpoints for Doctor avatar and verification documents, returning persisted URLs and verification status.  
**Frontend impact:** Doctors cannot change their profile picture, upload verification PDFs/images, or persist specialty/hospital affiliation after registration.

**Feature:** Clinical Consultation / Visit Creation & Update  
**Missing:** Swagger provides read-only `PatientsDoctorVisits` and `PatientsDoctorVisitsCount` (both historically broken) with no `POST`/`Update` visit endpoint.  
**Required:** Repair read endpoints with documented schemas and add `POST /api/v1/Visits/Create` (capturing symptoms, clinical findings, treatment plan, follow-up recommendations, next appointment, and linked prescriptions).  
**Frontend impact:** Doctors cannot document consultations or follow-ups in Live Mode.

**Feature:** Diagnostic File Attachments & DICOM Study Storage + Annotations  
**Missing:** `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, and `Prescription` endpoints are JSON-only with no binary file storage, DICOM URLs, or radiology annotation tables.  
**Required:** Add authenticated attachment upload/retrieval endpoints linked to clinical record IDs.  
**Frontend impact:** Doctors cannot upload or review real lab PDFs, diagnostic scans, or DICOM studies.

**Feature:** Server-Enforced Consent Scopes & Doctor-Scoped Request Queries  
**Missing:** `RequestsDTO` lacks `permissionLevel`, `categories[]`, `expiresAt`, and `reason`; `Requests/GetAll` lacks `DoctorId`; `RequestsStatusType` lacks `Revoked`; `Patient/GetAll` lacks pagination and PII stripping.  
**Required:** Add structured consent columns, enforce consent server-side across `Patient/getById` and all clinical controllers, paginate/redact `Patient/GetAll`, and support `Revoked`.  
**Frontend impact:** Consent scope enforcement is currently client-only and search exposes unpaginated/unmasked rows.

**Feature:** Doctor Notifications, AI Medical Assistant & Tokenized Share Links  
**Missing:** Zero endpoints in Swagger v1.  
**Required:** Confirm roadmap scope and provide dedicated endpoints where intended for production.  
**Frontend impact:** Notifications bell, AI Medical Assistant panel, and expiring Share Record links cannot function live.

---

## 8. Recommended Actions (Prioritized)

| Priority | Owner | Action |
| :--- | :--- | :--- |
| **P0** | Backend | Add `[Authorize]`, role validation, and doctor–patient consent enforcement on `Doctor/GetAll`, `Doctor/getById`, `DashBoard/GetDoctorsDashBoard`, `Patient/getById`, `Patient/GetAll`, and all 13 clinical controllers; strip `password` from `Doctor/GetAll`; fix `Doctor/getById` `500` (no CORS). |
| **P0** | Frontend | Remove Live Mode demo audit leak (`use-doctor-patient-chart.ts:160`) and fake radiology notes/X-rays (`radiology-details-modal.tsx`, `doctor-chart-modals.tsx:237`); gate `Patient/getById` behind consent check; remove client-side search post-filter breaking National ID/phone/Arabic search; inject `doctorId` on all 5 clinical creates (plus `statusId` on `MedicalHistory`); check `RequestsService.create`/`.delete` return values. |
| **P1** | Backend | Fix `Doctor/Update` (multipart + `Specialization`, `Clinic_Hospital`, `ProfileImage`, `CountryId`), add `License` to `Registration/Registration`, repair `PatientsDoctorVisits`/`Count` + add Visit creation, fix `MedicalDiagnosesDTO`/`MedicalHistoryDTO` copy-paste columns, add `statusId` to `PrescriptionDTO`, and paginate/redact `Patient/GetAll`. |
| **P1** | Frontend | Fix `use-doctor-profile.ts` (`license` mapping, `birthDate`/`genderTypeId`, full DTO merge, check `res.success`, avatar URL); wire `CurrentMedications/Update` and `MedicalHistory/GetAll`; fix Doctor 401 redirect (`/auth/login?role=doctor`) and `/patient/*` links inside Doctor records; surface swallowed `fileNotice` warnings; fix Arabic date sort; debounce `/doctor/access-requests` search. |
| **P2** | Backend | Publish OpenAPI response schemas; add `TypeId` filter on `Doctor/GetAll`; add structured consent scopes & `Revoked` status; add clinical attachment/DICOM upload APIs; confirm Notifications/AI/Share-link scope. |
| **P2** | Frontend | Wire `GetDoctorsDashBoard` & `DoctorsRequestsStatusTypeCount`; build full `"My Patients"` directory; enforce category-level `grantedScope` & unify `canEditMedicalInfo`/`isViewOnly`; remove redundant `liveStats` fetch; add Edit/Delete/Pagination UIs; remove dead stubs (`create-new-prescription-form.tsx`, `UploadReportModal`). |
| **P3** | Frontend | Clean up misleading AI/Share/Follow-up copy and hardcoded `"Verified"` / stock PNG placeholders in Live Mode. |

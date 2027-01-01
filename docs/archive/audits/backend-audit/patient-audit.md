# PulseID — Patient Role Backend API & Frontend Compatibility Audit

**Date of Testing:** 2026-12-19  
**Target API:** `https://pulseid-api-566271518532.europe-west1.run.app` (`Swagger v1 — Clincs Plus API V1`)  
**Cross-Role Infrastructure Reference:** See [general-backend-audit.md](general-backend-audit.md) for shared Auth/OTP/Registration defects, global missing `[Authorize]` exposures, CORS on `HTTP 500`, unseeded reference data (`BloodType`, `Countries`, `States`, `Citys`, `Places`, `PlacesType`, `RequestsStatusType`), and `0/147` OpenAPI response schemas.

---

## Executive Summary

### What Works
- **Route & HTTP verb alignment:** Every active Patient API call site across `patient-service.ts`, `medical-service.ts`, `emergency-contact-service.ts`, `requests-service.ts`, `prescription-service.ts`, `tests-service.ts`, `diagnoses-service.ts`, and `otc-service.ts` matches live Swagger v1 paths and HTTP methods (`DELETE /api/v1/Patient/delete` vs `POST` on sub-resource deletes, plus `lang` header injection).
- **Auth enforcement on core Patient controller:** Live `2026-12-19` probes confirmed all `10` tested `Patient/*` and Patient-scoped `DashBoard/*` endpoints properly reject unauthenticated requests with `HTTP 401` and valid CORS headers (`AllergyMenu/GetAll` also returns `401`).
- **Broad CRUD endpoint availability:** Backend exposes `GetAll`, `getById`, `Create`, `Update`, `delete`, and `DeleteList` across all 12 clinical/medical-info controllers.

### What Does Not Work
- **P0 Security Gap on Patient Medical Records:** `12` of `13` clinical `GetAll` endpoints (everything except `AllergyMenu/GetAll`) and **all `13` clinical `getById` endpoints** return `HTTP 200` with **no authentication** (see [general-backend-audit.md](general-backend-audit.md)).
- **Broken Patient Backend Endpoints (Historical Verified):** `PatientMedicalActivityDashBoard` returned an empty object; `PatientsDoctorVisits` returned access-request rows instead of clinical visits; `PatientsDoctorVisitsCount` returned `data: null`; `PatientRequestDetailById` takes `PatientId` instead of `RequestId` and returned `{}`; `Patient/getById` omitted `phone` and double-prefixed avatar paths.
- **Patient Dashboard is mostly static/unwired:** Only `RecentMedicalActivity` queries the backend in Live Mode (and has a provider-name corruption bug + oldest-first fallback bug). Notifications, Upload Prescription OCR, AI Assistant, Health Rewards, and Newsletter have no backend APIs; Mobile drawer vitals always show `"Not recorded"`.
- **Silent clinical data loss & live demo leaks in Frontend:** Profile Edit/Onboarding never calls `AllergyMenu`/`ChronicDiseases`/`CurrentMedications` `GetAll`; Medical Info modals require fields (`severity`, `reactionType`, `diseaseStatus`, `hospitalName`, `surgeonName`, `reason`) that Swagger's 4-field DTOs drop; `DiagnosisCard` hides `note` when `description` exists; `DICOMViewerModal` and Access Request cards/modals leak hardcoded demo clinical notes and stock photos in Live Mode.

### Biggest Blockers
1. **[P0] Unauthenticated read exposure on 12 clinical `GetAll` + 13 clinical `getById` endpoints** (patient PHI readable without JWT).
2. **[P0] Unseeded `BloodType` catalog** + onboarding check creating an infinite onboarding loop when no real blood types exist.
3. **[P1] Broken Patient dashboard/visit/request endpoints** (`PatientMedicalActivityDashBoard`, `PatientsDoctorVisits`, `PatientsDoctorVisitsCount`, `PatientRequestDetailById`) + `0/147` response schemas.
4. **[P1] Missing `Revoked` request status** (`Revoke Access` sends `RequestStatusId=3` `Reject`, leaving the Revoked tab permanently `0`) and missing granular consent fields on `RequestsDTO`.
5. **[P1] Missing file upload/storage APIs** for Patient profile photo, lab PDFs, radiology/DICOM studies, and prescription OCR uploads.

### Most Important Next Actions
1. **[P0 — Backend]** Add `[Authorize]` + patient-ownership/consent enforcement on all 13 clinical controllers (`GetAll` & `getById`); fix `Registration` file uploads and OTP login ([general-backend-audit.md](general-backend-audit.md)).
2. **[P1 — Backend]** Fix `Patient/getById` (`phone`, clean `profileImageName`), `PatientMedicalActivityDashBoard`, `PatientsDoctorVisits`, `PatientsDoctorVisitsCount`, `PatientRequestDetailById` (`RequestId` param), `MedicalDiagnosesDTO`/`MedicalHistoryDTO` copy-pasted pharmacy columns, and add `Revoked` (`4`) to `RequestsStatusType` + seed `BloodType`.
3. **[P1 — Frontend]** Fix Profile/Onboarding collection fetches, partial-retry duplicate baseline bug, and empty `birthDate` submission; fix `RecentMedicalActivity` provider corruption; fix Prescription/OTC `doctorId` & Diagnosis `note` rendering; purge all Live Mode demo leaks (`DICOMViewerModal`, access-request modals/cards, `ai-assistant-modal`).
4. **[P2 — Backend + Frontend]** Either expand the 4-field Medical Info DTOs (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`) or align frontend forms so patients are not forced to enter discarded fields; add Edit/Delete/Pagination UIs for existing backend CRUD endpoints.

---

## Audit Metadata & Test Scope

- **Test Account / Role Used:** Unauthenticated live probes (`2026-12-19`) with safe dummy IDs (`00000000-0000-0000-0000-000000000000`, `99999999`). No real patient records were accessed or modified, and previously exposed patient tokens were **never** reused.
- **Authenticated Live Patient Flows (`Untested`):** End-to-end authenticated Patient login → profile read/update → medical info CRUD → records creation → access request approval could not be re-executed today because no non-compromised disposable patient account with live Email OTP inbox access was available. Prior live observations from `2026-12-17` (`todo/manual-test.md`) and `2026-12-19` (`todo/todo6.md`) are explicitly labeled *(Historical)*.

---

## 1. Supported Features & Endpoint Lifecycle Matrix

| Feature Area | Read / List | Create | Update | Delete | Search / Filter / Pagination | File Upload | Lifecycle Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Patient Profile** | `Patient/getById` | `Registration/Registration` | `Patient/Update` (JSON) | `DELETE Patient/delete` | N/A | **Missing** on Update; Broken on Register | **Partial** |
| **Emergency Contacts** | `EmergencyContact/GetAll`, `getById` | `Create` | `Update` | `delete`, `DeleteList` | `PatientId`, Page (FE fixed `50`) | N/A | **Partial** (unauth read) |
| **Allergies / Chronic / Meds / Surgeries** | `GetAll`, `getById` | `Create` | `Update` | `delete`, `DeleteList` (**no FE UI**) | `PatientId`, Page (FE fixed `50`) | N/A | **Partial** (4-field DTO only) |
| **Medical History vs Past Medical History** | Both `GetAll`, `getById` | Both `Create` | Both `Update` | Both `delete`, `DeleteList` | `PatientId`, Page | **Missing** | **Mismatch** (FE splits them) |
| **Prescriptions, Labs, Radiology, Diagnoses** | `GetAll`, `getById` | `Create` | `Update` (**no FE UI**) | `delete`, `DeleteList` (**no FE UI**) | `PatientId`, Page (FE fixed `20`) | **Missing** (JSON-only) | **Partial** |
| **OTC Records (Patient View)** | `OTC/GetAll`, `getById` | Read-only for Patient | N/A | N/A | `PatientId`, Page (FE fixed `20`) | N/A | **Partial** (broken pharmacist link) |
| **Access Requests & Consent** | `GetPatientsRequetsAll`, `PatientsRequetsHistory`, `GetPatientsRequets`, `Requests/GetAll` | Doctor creates | `DashBoard/PatientsRequetsApprove` | `Requests/delete` | StatusId `1/2/3` (**no `Revoked`**) | N/A | **Partial** |
| **Doctor Visits & Follow-up** | `PatientsDoctorVisits`, `PatientsDoctorVisitsCount` | **Missing** | **Missing** | **Missing** | `PatientId` + `DoctorId` | N/A | **Broken** *(historical)* |
| **Notifications, OCR, AI, Rewards, Newsletter** | **Missing** | **Missing** | **Missing** | **Missing** | **Missing** | **Missing** | **Missing** |

---

## 2. Tested Endpoints & Results (2026-12-19)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/Patient/getById`, `PatientMedicalActivityDashBoard`, `GetPatientsRequetsAll`, `PatientsRequetsHistory`, `PatientRequestDetailById`, `PatientsDoctorVisits`, `PatientsDoctorVisitsCount` (unauthenticated) | Working | **[Auth Check]** All 7 returned `HTTP 401` (`WWW-Authenticate: Bearer`) with valid CORS headers on `2026-12-19`. Authenticated payloads are **Untested** today; *(Historical — 2026-12-17)* showed `Patient/getById` missing `phone` + prefixed avatar, `PatientMedicalActivityDashBoard` returning `{}`, `PatientsDoctorVisits` returning access requests, `PatientsDoctorVisitsCount` returning `data: null`, and `PatientRequestDetailById` returning `{}`. | Fix the 5 historical response defects and re-verify with a clean authenticated patient test account. |
| `GET /api/v1/DashBoard/PatientRequestsStatusTypeCount`, `GET /api/v1/DashBoard/GetPatientsRequets`, `POST /api/v1/DashBoard/PatientsRequetsApprove` (unauthenticated) | Working | **[Auth Check]** All 3 properly returned `HTTP 401` with CORS on `2026-12-19`. Authenticated behavior is **Untested** today. | Verify authenticated counts/filtering and add `Revoked` (`4`) support. |
| `GET /api/v1/AllergyMenu/GetAll` vs `GET /api/v1/AllergyMenu/getById` | Broken | **[P0]** `GetAll` properly returned `401`, **but `AllergyMenu/getById?id=99999999` returned `HTTP 200 {"code":200,"data":null}` without a JWT**. | Add `[Authorize]` + ownership check to `AllergyMenu/getById`. |
| 12 Clinical `GetAll` + 12 Clinical `getById` endpoints (`ChronicDiseases`, `CurrentMedications`, `EmergencyContact`, `LabTests`, `MedicalDiagnoses`, `MedicalHistory`, `PastMedicalHistory`, `PreviousSurgicalProcedures`, `Prescription`, `OTC`, `RadiologyTests`, `Requests`) | Broken | **[P0]** All 24 read endpoints returned `HTTP 200` without authentication on `2026-12-19` (dummy IDs used so zero real PHI was retrieved). See [general-backend-audit.md](general-backend-audit.md). | Add `[Authorize]` and patient-ownership/consent enforcement across all 12 controllers immediately. |
| Authenticated Patient CRUD (`Patient/Update`, `Patient/delete`, `EmergencyContact/*`, `AllergyMenu/*`, `ChronicDiseases/*`, `CurrentMedications/*`, `PreviousSurgicalProcedures/*`, `MedicalHistory/*`, `Prescription/Create`, `LabTests/Create`, `RadiologyTests/Create`, `MedicalDiagnoses/Create`) | Untested | **[Auth Blocked]** Could not be safely executed on `2026-12-19` without a non-compromised disposable patient token + Email OTP access. | Run full authenticated E2E regression once a dedicated test account and backend fixes are ready. |

---

## 3. Patient Dashboard Deep Dive (`src/app/patient/page.tsx`)

The Patient Dashboard has **no summary KPI cards, no pending access-requests widget, no patient vitals summary, and no live notifications**. Of 6 top-level sections + 2 modals, **only `RecentMedicalActivity` calls the backend in Live Mode**.

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/Patient/PatientMedicalActivityDashBoard` (`recent-medical-activity.tsx`) | Broken | **[P1 — Backend + Frontend]** Backend has no OpenAPI schema and historically returned `{}`. Frontend fallback calls 5 `GetAll` endpoints with `PageNumber=1, PageSize=10` **without `OrderByValue`** (returning the **oldest** 10 items, not newest) and omits `MedicalHistory`/`PastMedicalHistory`. Worse, `L283-287` calls `getLocalizedName(entry, language, providerRaw)` which checks `entry.nameEn`/`nameAr`/`patientName` *before* `providerRaw`, corrupting the provider label with the record title or patient's own name! Also lacks a loading skeleton (`L360`). | **Backend:** Return populated recent activities with documented schema + default descending sort. **Frontend:** Fix provider precedence (`providerRaw` first) and add loading state. |
| Pending Access Requests Badge (`quick-actions.tsx` & `Header.tsx`) | Mismatch | **[P2 — Frontend Gap]** Dashboard never calls existing `GET /api/v1/DashBoard/PatientRequestsStatusTypeCount?PatientId={id}`; Quick Action card and Notification bell show no pending request count. | Wire `PatientRequestsStatusTypeCount` to show pending consent count on dashboard and header. |
| Desktop Avatar & Mobile Drawer Vitals (`Header.tsx`, `mobile-patient-header.tsx:62-76,258-280`) | Mismatch | **[P2 — Frontend Bug]** Header never loads `Patient/getById` (ignores `profileImageName`); `patient-navbar.tsx` never passes `bloodType` or DOB to `MobilePatientHeader`, so mobile drawer always renders `"Not recorded"` in Live Mode. | Fetch/cache lightweight patient profile summary in shared patient context and wire avatar, blood type, and DOB. |
| Upload Prescription OCR (`upload-prescription-modal.tsx:125-132`) | Missing | **[P2 — Missing Backend + Frontend Bug]** No backend OCR/upload API exists. In Live Mode, selecting a file runs a fake 1200 ms `"Extracting Prescription Telemetry..."` animation before displaying empty meds and making zero API calls on Save. | Either implement backend prescription file upload + OCR or disable the fake progress simulation in Live Mode. |
| AI Health Assistant (`ai-assistant-modal.tsx:28,96-141,161-163`) | Missing | **[P2 — Missing Backend + Frontend Bug]** No AI endpoint in Swagger. Live modal still shows a green `"Verified EHR Sync"` badge (`L161-163`) and leaves chat input active, answering every prompt with a canned error after an 800 ms fake typing delay. (Demo mode also hardcodes `"Sara"` instead of `"Ahmed Hassan"`.) | Hide `"Verified EHR Sync"` and disable chat input when no AI backend exists; fix demo greeting name. |
| Notifications Bell, Health Reward Banner & Footer Newsletter | Missing | **[P3 — Missing Backend + Frontend Bug]** Zero backend endpoints for notifications, step rewards (`health-reward-banner.tsx`), or newsletter (`Footer.tsx:14-20`, which fakes `"Subscribed"` locally). | Remove fake newsletter success state; confirm whether rewards/notifications/newsletter are planned backend features. |

---

## 4. Frontend Compatibility Audit (Patient Flows)

### 4.1 Profile, Onboarding & Emergency Contacts (`/patient/profile`, `/patient/profile/edit`)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| Profile Edit & Onboarding collections (`use-patient-profile.ts`, `profile/edit/page.tsx`, `sync-medical-profile.ts:270-283`) | Mismatch | **[P1 — Frontend Bug + Contract Mismatch]** Never calls `AllergyMenu/GetAll`, `ChronicDiseases/GetAll`, or `CurrentMedications/GetAll`. Assumes `Patient/getById` embeds those arrays (undocumented in Swagger `UserAddUpdateDTO`). If omitted by backend, existing items load blank and baseline IDs become `[]`. | Fetch all sub-domain collections via `MedicalService` on load and post-save reload. |
| Onboarding Partial-Retry Duplicates (`patient-health-info-onboarding.tsx:61-77,284-300`) | Mismatch | **[P1 — Frontend Bug]** `baseline` is frozen in `useState` on mount and never updated after partial sync success; retrying Save re-creates duplicate negative-ID items. | Mirror `profile/edit/page.tsx:266-282` by updating baseline state after partial progress. |
| `POST /api/v1/Patient/Update` (`profile/edit/page.tsx:248-254`, `patient-service.ts:115-136`) | Mismatch | **[P1 — Frontend Bug + Contract Mismatch]** (1) Sends `"birthDate": ""` when empty to non-nullable Swagger `date-time` -> `400`. (2) Echoes `profile.password` and full-URL `profileImageName` verbatim (risking password corruption and double-prefixed avatar URLs). (3) `<select value={profile.genderTypeId \|\| 1}>` visually defaults to Male without updating state. (4) `countryId`/`stateId`/`cityId` are never editable in UI. | Require valid ISO `birthDate`, omit `password` unless changing it, strip base URL prefix from `profileImageName`, fix gender select binding, and expose geo selectors once backend seeds reference data. |
| Infinite Onboarding Loop on Unseeded Blood Types (`patient-health-info-onboarding.tsx:244`, `patient-mappers.ts:141-146`) | Broken | **[P0 — Backend + Frontend]** When `BloodType/GetAll` returns no valid ABO/Rh types, onboarding disables the blood type select and allows saving without `bloodTypeId`, yet `isPatientHealthProfileIncomplete` still requires `hasBloodType`, trapping users in onboarding. | **Backend:** Seed standard blood types. **Frontend:** Guard completion check when reference catalog is unavailable. |
| `POST /api/v1/EmergencyContact/Create` (`use-patient-profile.ts:209`) | Mismatch | **[P2 — Frontend Bug]** Assigns `id: Date.now()` (13-digit ms timestamp > `int32` max) if `Create` omits numeric `id`, breaking subsequent `Update`/`delete`. Hardcoded `PageSize=50`. | Re-fetch `EmergencyContact/GetAll` if `Create` returns no numeric `id`. |
| `MedicalHistory` vs `PastMedicalHistory` Split (`sync-medical-profile.ts:106,200-264`) | Needs clarification | **[P2 — Contract Mismatch]** Live onboarding/profile writes to `MedicalHistory/{Create,Update,delete}` (duplicating text into `name` & `description`, `statusId: 0`) and never writes to `PastMedicalHistory` (which Demo mode uses and whose Swagger DTO uses `userId` instead of `patientId`). | Backend to confirm which controller owns patient-entered medical history; align both Live and Demo modes. |

### 4.2 Medical Info (`/patient/medical-info`)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures` DTOs vs Modals | Mismatch | **[P1 — Contract Mismatch + Frontend Bug]** All 4 Swagger DTOs only store `{ id, name, patientId, date }`, yet modals enforce **required** validation on discarded fields (`diseaseStatus`, `severity`, `reactionType`, `hospitalName`, `surgeonName`, `reason`). Editing a live allergy/surgery forces users to invent dummy data just to save a rename. `AddChronicConditionModal:149` skips the data-loss warning when `diseaseStatus`/`severity` are dropped, and `chronic-conditions-panel.tsx:110` hardcodes `"Active follow-up"`. Medications Add fakes `dosage` in local state; Edit overwrites original `date` with `now()`. | **Backend:** Add structured clinical columns if intended. **Frontend:** Make unsupported fields optional (or hide in Live Mode) and preserve original `date` on medication edit. |
| Missing Delete UI & Pagination (`medical-info/page.tsx`) | Mismatch | **[P2 — Frontend Gap]** Backend supports `delete` & `DeleteList` on all 4 controllers, yet `/patient/medical-info` exposes zero Delete buttons (surgeries cannot be deleted anywhere) and truncates silently at `PageSize=50`. | Wire Delete actions and pagination; remove dead 2,676-line `medical-info/medical-info-panels.tsx`. |
| Toolbar `"Share Record"` & `"Export PDF"` (`use-medical-info.ts:199-203`) | Missing | **[P3 — Frontend Bug]** Copies raw `window.location.href` while toasting `"Encrypted clinical summary copied!"`; Export PDF just calls `window.print()`. | Correct toast copy or build backend tokenized sharing / PDF export. |

### 4.3 Medical Records (`/patient/records`)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `use-medical-records.ts:133-160` Sync Double-Fetch | Mismatch | **[P2 — Frontend Bug]** `syncRecords()` fetches 5 `GetAll` endpoints, discards all 5 responses, then bumps `reloadTick` to re-fetch all 8 endpoints (13 calls per click). | Remove the redundant pre-fetch and rely on `reloadTick` only. |
| `Prescription` Mapping & `PrescriptionDTO` (`use-medical-records.ts:244-257`, `prescription-details-modal.tsx:94-135`) | Mismatch | **[P1 — Backend + Frontend]** Swagger `PrescriptionDTO` lacks `statusId`, `pharmacistId`, `pharmacyName`, `medications[]`. Frontend omits `description` and `doctorId` on mapped items, breaking regimen parsing (`quantity`/`frequency`/`duration` become `"—"`), breaking Doctor Profile links, misclassifying every live Rx as `"doctor / pending"`, and hiding `rx.results` whenever `rx.note` is non-empty. | **Backend:** Add `statusId`, `pharmacistId`, `pharmacyName`, structured items. **Frontend:** Preserve `description`, `doctorId`, and display `rx.results` alongside `rx.note`. |
| `MedicalDiagnoses` Copy-Paste DTO & Card Drop (`diagnoses-service.ts`, `diagnosis-card.tsx:38,139-145`) | Broken | **[P1 — Backend + Frontend]** Swagger `MedicalDiagnosesDTO` has copy-pasted `pharmacyName`/`pharmacyDescription`/`pharmacyDoctorName` instead of clinic/doctor/severity/follow-up. `DiagnosisCard` computes `record.description \|\| record.findings`, completely hiding `diag.note` (Severity + Follow-up + Notes) whenever `diag.description` is set, and hardcodes `statusBadge: "Active"`. | **Backend:** Replace pharmacy columns on `MedicalDiagnosesDTO`. **Frontend:** Render both `description` and `findings` (`note`) and map `statusId`. |
| `RadiologyTests` & `DICOMViewerModal` Live Contamination (`dicom-viewer-modal.tsx:163-165,215,290,438`) | Broken | **[P0 — Frontend Bug + Missing Backend]** Swagger `RadiologyTestsDTO` has no DICOM/image URLs. In Live Mode, `DICOMViewerModal` still hardcodes `"— Chest X-ray · PA & lateral"`, pre-fills fake demo clinical notes (`"Bilateral lung fields clear..."`), and prompts users to upload scans that `handleUploadImages` rejects. `AddRadiologyModal` drops `requestingDoctor` when `performedBy` is entered. Duplicate dead copy exists at `records/dicom-viewer-modal.tsx`. | Guard all demo strings/notes behind `isDemo`; preserve `requestingDoctor`; delete duplicate modal file; backend to add diagnostic attachment storage. |
| `LabTests` Mapping & Missing Attachments (`add-lab-test-modal.tsx:155-164`) | Partial | **[P2 — Frontend Bug + Missing Backend]** Duplicates `performedBy` into both `labDescription` and `labName`, omitting `description` and `results`; no backend PDF/file storage exists. | Map `labName` vs `labDoctorName` cleanly; add backend file attachment API. |
| `OTC` Broken Pharmacist Links & Arabic Date Filter (`use-medical-records.ts:330-346`, `records-list-panel.tsx:33-43,532-622`) | Mismatch | **[P1 — Frontend Bug]** Omits `doctorId` on mapped OTC items, causing cards to link to `/patient/pharmacists/<slugified-name>` (breaking `Doctor/getById`). `toComparableDate` parses localized date strings via `new Date(...)`, yielding `Invalid Date` in Arabic and filtering out **100% of OTC records** whenever a date filter is applied! | Pass `doctorId` on OTC items and store raw ISO `rawDate` for date filtering/sorting. |
| `UploadReportModal`, Silent History Errors, Missing Edit/Delete & Pagination | Mismatch | **[P2 — Frontend Bugs/Gaps]** `UploadReportModal` has no `onChange`/submit handler (dead UI); `MedicalHistory`/`PastMedicalHistory` errors are silently swallowed; no Edit/Delete UI despite full Swagger CRUD; silently truncates at `PageSize=20`/`50`. | Remove or disable dead `UploadReportModal`, surface history errors, and add pagination + Edit/Delete controls. |

### 4.4 Access Requests, Doctors & Pharmacists (`/patient/access-requests`, `/patient/doctors`, `/patient/pharmacists`)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| Revoke Access (`POST /api/v1/DashBoard/PatientsRequetsApprove`, `use-access-requests.ts:407-410`) | Broken | **[P1 — Backend + Frontend]** Backend `RequestsStatusType` has only `1=Pending, 2=Approved, 3=Reject`. Clicking `"Revoke Access"` sends `RequestStatusId=3` (`Reject`), contradicting UI copy (`"marked Revoked"`) and leaving the History `Revoked` tab permanently `0`. | **Backend:** Add `4=Revoked` to `RequestsStatusType` and support it in `PatientsRequetsApprove`. **Frontend:** Consume `RequestsStatusType/GetAll` dynamically instead of hardcoding `1/2/3/4`. |
| `GET /api/v1/Patient/PatientRequestDetailById` | Broken | **[P1 — Backend Defect]** Swagger declares `PatientId:string*` instead of `RequestId:integer*`; historically returned `{}` and is unused by UI. | Change parameter to `RequestId:int32` and return full request detail payload. |
| Access Request Live Demo Leakage & Merge Bugs (`use-access-requests.ts:246`, `access-request-card.tsx`, `review-approve-modal.tsx`, `reject-request-modal.tsx`) | Mismatch | **[P1 — Frontend Bugs]** (1) Bucket merge overwrites populated fields with `null`/`undefined`. (2) Missing `avatarUrl` falls back to hardcoded demo doctor PNGs in Live Mode. (3) Modals hardcode `"Only the 5 records listed below"`, `"Ends Recent, 11:59 PM (Cairo)"`, and `"view and edit permission"` regardless of live request data. (4) `/patient/access-requests` never renders `isLoading`. | Strip nullish keys before merging, use initials avatar fallback in Live Mode, render dynamic consent copy from real request fields, and add loading skeleton. |
| Doctor Directory & Visits (`/patient/doctors`, `/patient/doctors/[id]`, `/patient/doctor`) | Broken | **[P1 — Backend + Frontend]** (1) `/patient/doctor/page.tsx` re-exports `[id]/page` with no `[id]`, rendering an empty shell forever. (2) `/patient/doctors` hardcodes `totalVisits: 0`, displays access request date as `lastVisitDate`, and fetches unpaginated `Doctor/GetAll?PageSize=100` (mixed roles). (3) `/patient/doctors/[id]` never sorts `visits` descending (breaking `"Newest first"` and `ClinicalFollowupTab`'s `visits[0]` assumption). (4) `UserAddUpdateDoctorDTO` lacks `specialization`, `clinic_Hospital`, `profileImageName`. (5) Historical `PatientsDoctorVisits` returned access requests and `PatientsDoctorVisitsCount` returned `null`. | **Backend:** Fix `PatientsDoctorVisits`/`Count` and add `specialization`/`clinic_Hospital`/`profileImageName` to Doctor response DTO. **Frontend:** Redirect `/patient/doctor` -> `/patient/doctors`, sort visits by ISO timestamp descending, and call `PatientsDoctorVisitsCount`. |
| Pharmacist Profile (`/patient/pharmacists/[id]`) | Broken | **[P1 — Backend + Frontend]** Because `PrescriptionDTO` has no `pharmacistId`/`pharmacyName` and no pharmacist-dispensing-history endpoint exists, page relies on brittle substring matching in `rx.results`/`rx.note` (truncated at `PageSize=20`), maps `dto.address` into `pharmacyName` (ignoring `Places/GetAll`), and breaks completely when navigated via slugified OTC links. | **Backend:** Add `pharmacistId`/`pharmacyName` on `PrescriptionDTO` and a Patient–Pharmacist dispensing history endpoint. **Frontend:** Pass real pharmacist ID from OTC cards and resolve pharmacy metadata via `Places`. |

---

## 5. Missing Backend Capabilities (Patient Role)

**Feature:** Authenticated Patient Profile Picture Upload  
**Missing:** `POST /api/v1/Patient/Update` accepts JSON only (`UserAddUpdateDTO`) with no binary upload; registration file upload returns `500`.  
**Required:** Provide an authenticated `multipart/form-data` profile image upload endpoint (or convert `Patient/Update`) and return a clean relative path/URL without double prefixing.  
**Frontend impact:** Patients cannot upload or change their profile picture in Live Mode via the avatar `+` button.

**Feature:** Clinical File Attachments (Lab PDFs, Radiology/DICOM Images, Prescription Scans & OCR)  
**Missing:** `LabTestsDTO`, `RadiologyTestsDTO`, `MedicalDiagnosesDTO`, and `PrescriptionDTO` are JSON-only with zero file/attachment fields, and no prescription OCR endpoint exists.  
**Required:** Add attachment upload/download endpoints linked to record IDs (and confirm whether Prescription OCR is in scope).  
**Frontend impact:** Patients cannot attach or view real lab PDFs, DICOM scans, or uploaded prescription images; `DICOMViewerModal` and `UploadPrescriptionModal` cannot function live.

**Feature:** Granular Access Consent Model & Dedicated `Revoked` Status  
**Missing:** `RequestsDTO` lacks `permissionLevel`, `categories[]`, `expiresAt`, and `revokedAt`; `RequestsStatusType` lacks `Revoked` (`4`).  
**Required:** Add `Revoked` status (`4`) and structured consent-scope + expiration fields on `Requests` with server-side enforcement.  
**Frontend impact:** Revoking a doctor marks them as `Rejected`, `Revoked` history is always `0`, and granular scope choices in the Approve modal are not enforced by the API.

**Feature:** Structured Medical Information Fields  
**Missing:** `AllergyMenuDTO`, `ChronicDiseasesDTO`, `CurrentMedicationsDTO`, and `PreviousSurgicalProceduresDTO` only persist `{ id, name, patientId, date }`.  
**Required:** Extend DTOs with severity, reaction type, clinical status, dosage/frequency, hospital/surgeon, and notes (or confirm 4-field minimal schema so frontend removes unsupported inputs).  
**Frontend impact:** Patients enter clinical details in required modal inputs that are silently discarded on save.

**Feature:** Patient–Pharmacist Dispensing History & Prescription Dispense Attribution  
**Missing:** `PrescriptionDTO` lacks `pharmacistId`, `pharmacyName`, and `statusId`, and no endpoint lists prescriptions/OTC records dispensed by a given pharmacist to a patient.  
**Required:** Add dispensing attribution fields to `PrescriptionDTO` and expose a query filter by `PharmacistId` / `DoctorId`.  
**Frontend impact:** `/patient/pharmacists/[id]` cannot reliably show prescriptions dispensed by that pharmacist.

**Feature:** Patient Notifications, AI Health Assistant, Health Rewards & Newsletter  
**Missing:** No endpoints exist in Swagger v1 for any of these four features.  
**Required:** Confirm roadmap scope and provide dedicated endpoints for any features targeted for production.  
**Frontend impact:** Header notifications, AI Health Assistant modal, Rewards banner, and Footer newsletter remain non-functional in Live Mode.

---

## 6. Recommended Actions (Prioritized)

| Priority | Owner | Action |
| :--- | :--- | :--- |
| **P0** | Backend | Add `[Authorize]` + patient-ownership/consent enforcement across all 12 clinical `GetAll` and all 13 clinical `getById` endpoints. |
| **P0** | Backend | Seed standard ABO/Rh blood types in `BloodType` and resolve registration file upload `500` + OTP login failures ([general-backend-audit.md](general-backend-audit.md)). |
| **P0** | Frontend | Purge Live Mode demo contamination in `DICOMViewerModal` (fake Chest X-ray & clinical notes) and guard onboarding completion when `BloodType` catalog is empty. |
| **P1** | Backend | Fix `Patient/getById` (`phone`, avatar URL), `PatientMedicalActivityDashBoard`, `PatientsDoctorVisits`, `PatientsDoctorVisitsCount`, `PatientRequestDetailById` (`RequestId`), `MedicalDiagnosesDTO` pharmacy columns, and add `Revoked` (`4`) to `RequestsStatusType`. |
| **P1** | Frontend | Fetch sub-domain medical lists in Profile/Onboarding + fix partial-retry baseline & empty `birthDate`; fix `RecentMedicalActivity` provider corruption; preserve `description`/`doctorId` on Prescriptions & OTC; stop `DiagnosisCard` hiding `note`; fix Arabic OTC date filtering; strip live demo PNG/copy leaks in Access Request modals; sort doctor visits descending; redirect `/patient/doctor`. |
| **P2** | Backend | Publish OpenAPI response schemas; add avatar & clinical attachment upload APIs; extend Medical Info & `RequestsDTO` schemas; clarify `MedicalHistory` vs `PastMedicalHistory`. |
| **P2** | Frontend | Align Medical Info modal required fields with actual DTOs; add Edit/Delete/Pagination UIs on Medical Info & Records; wire `PatientRequestsStatusTypeCount` & `RequestsStatusType/GetAll`; fix `syncRecords` double-fetch and mobile drawer vitals; delete dead files (`medical-info-panels.tsx`, `records/dicom-viewer-modal.tsx`, `prescriptions-tests-tab.tsx`, `upload-report-modal.tsx`). |
| **P3** | Frontend | Fix misleading Share/Export/Newsletter/AI Live badges and remove dead Demo `"Sara"` greeting. |

# PulseID — Backend Developer Handoff

## 1. Date & Environment
- **Date:** `2026-12-31`
- **Backend API Base:** `https://pulseid-api-566271518532.europe-west1.run.app`
- **OpenAPI `v1` (`swagger/v1/swagger.json`):** `209` paths / `209` operations / `201` schemas
- **Deployed Frontend:** `https://pulseideg.com`
- **Verification Scope:** Revalidation at `2026-12-31T17:00Z` checked live OpenAPI `v1`, codebase contracts, and unauthenticated live HTTP probes; authenticated re-probes were blocked at `POST /api/v1/Users/SignIn` pending email OTPs (prior refresh tokens returned `401`), so same-day `2026-12-31` live Patient API evidence is cited alongside `17:00Z` checks where relevant.

---

## 2. Critical & High Confirmed Findings

### `BE-PERM-04` · Critical · `CONFIRMED OPEN`
- **Endpoint:** `POST /api/v1/OTC/Create`
- **Actual:** On `2026-12-31`, an authenticated Patient (`typeId: 1`) succeeded with `200 OK` (`876ms`), creating an OTC record with `addedByRole: "Patient"`. Live Swagger `v1` (`17:00Z`) defines `OTCDTO` (`required: []`) with no role restriction documented on `OTC/Create`.
- **Expected:** `OTC/Create` must be Pharmacist-only (`typeId: 3`); Patients (`1`) and Doctors (`2`) must receive `403 Forbidden`.
- **Repro / Evidence:** Authenticate as Patient (`typeId: 1`) and `POST /api/v1/OTC/Create` with a valid OTC payload; returns `200 OK` instead of `403` (QA record deleted afterward).
- **Acceptance Criteria:** `POST /api/v1/OTC/Create` returns `403 Forbidden` for `typeId: 1` and `typeId: 2`, and `200 OK` only for authorized `typeId: 3` callers.

### `AUTHZ-01` · Critical · `CONFIRMED OPEN`
- **Endpoint:** `POST /api/v1/Requests/Create`
- **Actual:** Passing `categories: ""` or omitting `categories` acts as a silent wildcard granting all medical categories, including `Consultation`. Live Swagger `v1` (`17:00Z`) still defines `RequestsDTO.categories` as `string | null` with `required: []` and no rejection of blank categories.
- **Expected:** Empty or omitted `categories` must be rejected (`400 Bad Request`) or require an explicit, Patient-confirmed full-access flag rather than silently granting all categories.
- **Repro / Evidence:** Verified `2026-12-29` (live `403` message instructed *"leave Categories empty for all"*, and empty `categories` granted all categories incl. `Consultation`); `17:00Z` Swagger confirms `RequestsDTO.categories` remains optional/nullable.
- **Acceptance Criteria:** `POST /api/v1/Requests/Create` with `categories: ""` or `null` returns `400 Bad Request` (unless an explicit consent-scoped full-access flag is agreed), never silently granting `Consultation`.

### `AI-01` · Critical · `CONFIRMED OPEN`
- **Endpoints:** `POST /api/v1/AIAssistant/Chat`, `POST /api/v1/AIAssistant/ScanAndChat`, `POST /api/v1/OCR/ScanPrescription`, `POST /api/v1/OCR/ConfirmAndSave` (plus legacy unversioned `/api/AIAssistant/chat`, `/api/OCR/scan` routes)
- **Actual:** On `2026-12-31`, live Patient `Chat` (EN/AR/no-`patientId`) and `ScanAndChat` requests hung `65s–120s+` and timed out while creating empty backend session rows (`messages.length === 0`); `ScanPrescription` took `34.9s`; `ConfirmAndSave` returned Arabic validation text despite `lang: en`. Live Swagger `v1` (`17:00Z`) still publishes `OCR/ScanPrescription` `200` as untyped `ObjectSuccessResponse`.
- **Expected:** `Chat`, `ScanAndChat`, and `ScanPrescription` complete in `<15s` without leaving orphan empty sessions on failure; `lang: en` returns English messages; OpenAPI publishes concrete DTO schemas.
- **Repro / Evidence:** `2026-12-31` live Patient `Chat` (`"Hello"`, `lang: en`) hung `>65s–120s` leaving empty sessions; `17:00Z` Swagger shows `#/components/schemas/ObjectSuccessResponse` on `OCR/ScanPrescription`.
- **Acceptance Criteria:** `Chat`, `ScanAndChat`, and `ScanPrescription` respond `<15s` with `200 OK` (or clean `503`/`504` with no orphan empty sessions); `lang: en` returns English errors; Swagger defines typed DTOs and removes/deprecates unversioned aliases.

### `BE-PERM-03` · High · `CONFIRMED OPEN`
- **Endpoints:** `POST /api/v1/OCR/ScanPrescription`, `POST /api/v1/OCR/ConfirmAndSave`, `POST /api/v1/AIAssistant/ScanAndChat`
- **Actual:** Backend does not block Patients (`typeId: 1`). On `2026-12-31`, Patient `OCR/ScanPrescription` returned `200 OK` (`34.9s`), `OCR/ConfirmAndSave` (`{ items: [] }`) ran validation (`400 Bad Request`) instead of `403`, and `AIAssistant/ScanAndChat` proceeded to upstream hang (`>65s`) without `403`.
- **Expected:** Clinician/pharmacist-only OCR endpoints must reject `Patient` (`typeId: 1`) server-side with `403 Forbidden` before DTO validation or upstream execution.
- **Repro / Evidence:** `2026-12-31` live Patient requests to `OCR/ScanPrescription` (`200 OK`), `OCR/ConfirmAndSave` (`{ items: [] }` → `400` in Arabic), and `AIAssistant/ScanAndChat` (no `403`).
- **Acceptance Criteria:** All three endpoints immediately return `403 Forbidden` for `Patient` (`typeId: 1`), including empty/malformed payloads.

### `BE-02` · High · `CONFIRMED OPEN`
- **Endpoint:** Cloud Run CORS configuration (`OPTIONS` across `/api/v1/*`)
- **Actual:** CORS preflight requests with `Origin: https://pulseideg.com` or `Origin: https://www.pulseideg.com` return `HTTP 204` without `Access-Control-Allow-Origin` or `Access-Control-Allow-Credentials`, breaking direct browser API/mobile web clients.
- **Expected:** `WithOrigins(...)` includes `https://pulseideg.com` and `https://www.pulseideg.com` and emits `Access-Control-Allow-Origin` + `Access-Control-Allow-Credentials: true`.
- **Repro / Evidence:** Live `2026-12-31T16:59Z` `OPTIONS /api/v1/States/GetAll` and `OPTIONS /api/v1/Users/Login` with `Origin: https://pulseideg.com` and `https://www.pulseideg.com` returned `204` with `Access-Control-Allow-Origin: null` and `Access-Control-Allow-Credentials: null`.
- **Acceptance Criteria:** `OPTIONS` preflight from `https://pulseideg.com` and `https://www.pulseideg.com` returns matching `Access-Control-Allow-Origin` and `Access-Control-Allow-Credentials: true`.

### `BE-07` · High · `CONFIRMED OPEN`
- **Endpoints:** Auth JWT (`UserType=4`), `GET /api/v1/Lookups/UserTypes`, `GET /api/v1/Account/PendingVerifications`, `POST /api/v1/Account/Verify`, and API HTTP headers (`GET /api/v1/Health`)
- **Actual:** `Account/Verification` now accepts optional `userId` in Swagger (`17:00Z`), **but**: (1) `Lookups/UserTypes` only lists `1 Patient, 2 Doctor, 3 Pharmacist` (Admin `UserType=4` auth/claims undocumented); (2) `Account/PendingVerifications` lacks a `StatusId` filter for `Approved`/`Rejected` lists; (3) `GET /api/v1/Health` (`16:59Z`) returned `strict-transport-security: null`, `x-frame-options: null`, `x-content-type-options: null`, `content-security-policy: null`, `referrer-policy: null`.
- **Expected:** Document/enable Admin (`UserType=4`) auth and claims, add optional `StatusId` (`1`/`2`/`3`) filtering to `PendingVerifications`, and emit standard HTTP security headers on API responses.
- **Repro / Evidence:** Live `2026-12-31T16:59Z` `GET /api/v1/Health` (`200`, `214ms`) lacked all 5 headers; `17:00Z` Swagger confirms `PendingVerifications` accepts only `PageNumber`/`PageSize` and `Lookups/UserTypes` omits `4 Admin`.
- **Acceptance Criteria:** Admin `UserType=4` auth/claims are documented and testable; `PendingVerifications` supports optional `StatusId`; responses include `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` (or `SAMEORIGIN`), and `Referrer-Policy`.

### `BE-PERM-02` · High · `CONFIRMED OPEN` *(Pending Product Alignment)*
- **Endpoints:** `POST /api/v1/MedicalDiagnoses/Create`, `POST /api/v1/Prescription/Create`
- **Actual:** Patient (`typeId: 1`) receives `403 Forbidden` on both endpoints (`2026-12-31` live probes: `721ms` and `790ms`), even though `PrescriptionDTO` in live Swagger (`17:00Z`) now exposes `addedByName` and `addedByRole`.
- **Expected:** If Patient self-entry is approved, permit `Patient` (`typeId: 1`) to create self-scoped records (`patientId === callerUserId`) tagged with `addedByRole = "Patient"` and `addedByName`, while keeping `OTC/Create` Pharmacist-only.
- **Repro / Evidence:** `2026-12-31` live Patient `POST` to `MedicalDiagnoses/Create` (`403`, `721ms`) and `Prescription/Create` (`403`, `790ms`); `17:00Z` Swagger shows `addedByName`/`addedByRole` on `PrescriptionDTO`.
- **Acceptance Criteria:** Confirmed product rule is enforced: either self-scoped Patient `Create` returns `200` with author provenance (`403` for other `patientId`), or product formally confirms clinician-only entry.

---

## 3. Other Confirmed Bugs

### `AUTHZ-02` / `BE-05` · Medium · `PARTIALLY VERIFIED` (`lang: en` Defect `CONFIRMED OPEN`)
- **Endpoints:** `POST /api/v1/MedicationReminders/ProcessDue`, `POST /api/v1/OCR/ConfirmAndSave`
- **Actual:** Unauthenticated `ProcessDue` now enforces `403 Forbidden` at runtime (`2026-12-31T16:59Z`, `467ms`), **but** Swagger `v1` still omits a `security` scheme on `ProcessDue`, and `ProcessDue` ignored `lang: en` by returning Arabic (`"غير مصرح بتشغيل مجدول التذكيرات."`) — matching `2026-12-31` `ConfirmAndSave` returning Arabic `400` with `lang: en`.
- **Expected:** Document the required auth/cron-secret `security` scheme on `ProcessDue` in OpenAPI `v1`, and honor `lang: en` / `Accept-Language: en` on all error/validation responses.
- **Repro / Evidence:** Live `2026-12-31T16:59Z` `POST /api/v1/MedicationReminders/ProcessDue` with `lang: en` and `{}` returned `403` in Arabic; `17:00Z` Swagger shows `security` undefined on `ProcessDue`.
- **Acceptance Criteria:** `ProcessDue` declares `security` in Swagger `v1`; `ProcessDue` `403` and `ConfirmAndSave` `400` return English text when `lang: en` is sent.

### `BE-DTO-01` · Medium · `CONFIRMED OPEN`
- **Endpoints:** `ChronicDiseases/*`, `AllergyMenu/*`, `PreviousSurgicalProcedures/*`
- **Actual:** Live Swagger `v1` (`17:00Z`) schemas still omit dedicated fields: `ChronicDiseasesDTO` lacks `therapy` and `physician`; `AllergyMenuDTO` lacks `lastOccurrenceDate`; `PreviousSurgicalProceduresDTO` lacks `reason` and `complications`.
- **Expected:** Persist and return dedicated nullable properties on each DTO rather than relying on callers packing metadata into `notes`.
- **Repro / Evidence:** `2026-12-31T17:00Z` inspection of `components.schemas` in `swagger/v1/swagger.json`.
- **Acceptance Criteria:** All 5 nullable fields exist in Swagger `v1`, persist on `Create`/`Update`, and return on `GetAll`/`getById`.

### `BE-DTO-02` · Medium · `CONFIRMED OPEN`
- **Endpoints:** `LabTests/Create`, `RadiologyTests/Create`, `MedicalDiagnoses/Create`, `Prescription/Create`, `OTC/Create`
- **Actual:** Live Swagger `v1` (`17:00Z`) declares `required: []` on `LabTestsDTO`, `RadiologyTestsDTO`, `MedicalDiagnosesDTO`, `PrescriptionDTO`, and `OTCDTO`, despite live backend validation rejecting missing fields (`results`, `labDescription`, `note`, `pharmacyDescription`).
- **Expected:** OpenAPI `required` arrays match controller/FluentValidation rules.
- **Repro / Evidence:** `2026-12-31T17:00Z` OpenAPI `v1` schema inspection shows `required: []` on all 5 DTOs.
- **Acceptance Criteria:** Swagger `required` arrays on all 5 DTOs match actual runtime validation rules.

### `BE-DTO-03` · Medium · `CONFIRMED OPEN`
- **Endpoints:** `POST /api/v1/RadiologyTests/Create`, `GET /api/v1/RadiologyTests/GetAll`, `GET /api/v1/RadiologyTests/getById`
- **Actual:** `RadiologyTestsDTO` exposes only `radiologyDoctorName` and `radiologyCenterName`, with no separate `requestingDoctorName` field.
- **Expected:** Persist and return `requestingDoctorName` separately from `radiologyDoctorName`.
- **Repro / Evidence:** `2026-12-31T17:00Z` Swagger `RadiologyTestsDTO` schema inspection.
- **Acceptance Criteria:** `RadiologyTestsDTO` accepts optional `requestingDoctorName` on `Create`/`Update` and returns it independently of `radiologyDoctorName`.

### `BE-08` · Medium · `CONFIRMED OPEN` *(Needs Product Alignment)*
- **Endpoints:** `Prescription/*`, `GET /api/v1/Places/GetAll`
- **Actual:** `GET /api/v1/Places/GetAll?PageNumber=1&PageSize=20` returns `200 OK` with `totalCount: 0, result: []` (`2026-12-31T16:59Z`, `420ms`); `PrescriptionDTO` remains flat (`name`, `description`, `note`, `results`, `pharmacyDescription`) with no structured medication line items.
- **Expected:** Finalize structured line-item vs flat `PrescriptionDTO` (`PD-04`) and seed `Places/GetAll` if clinic/pharmacy locations are required.
- **Repro / Evidence:** Live `2026-12-31T16:59Z` `Places/GetAll` (`totalCount: 0`); `17:00Z` Swagger `PrescriptionDTO` check.
- **Acceptance Criteria:** `PrescriptionDTO` contract is agreed and `Places/GetAll` is seeded or confirmed optional.

### `AUTHZ-04` · Low · `PARTIALLY VERIFIED`
- **Endpoint:** `POST /api/v1/Requests/Update`
- **Actual:** Live Swagger `v1` (`17:00Z`) summary states *"Changes the note only. The status changes through DashBoard/PatientsRequetsApprove."*, but `requestBody` still binds full `#/components/schemas/RequestsDTO` (`statusId`, `categories`, `expiresAt`).
- **Expected:** Bind a dedicated note-only DTO (`id`, `note`) in OpenAPI and reject or ignore non-`note` fields server-side.
- **Repro / Evidence:** `2026-12-31T17:00Z` Swagger `Requests/Update` `requestBody` inspection. *(Live mutation check blocked on OTP.)*
- **Acceptance Criteria:** `Requests/Update` uses a narrow note-only schema in Swagger and never alters `statusId`, `categories`, or `expiresAt`.

---

## 4. Unverified Findings Requiring Follow-Up (`UNVERIFIED — REQUIRES CHECK`)

- **`BE-04` / `BE-PERM-01` (`UNVERIFIED — REQUIRES CHECK`):** Server-side `Requests/*` `expiresAt` expiration enforcement (`403`), `Read`-only consent blocking clinical writes (`Create`/`Update`/`Attachments/Upload`), distinct `403` error codes, and whether unverified clinicians (`verificationStatusId === 1`) are blocked from clinical writes and dispensing.
- **Cross-Role & IDOR Negative Matrix (`UNVERIFIED — REQUIRES CHECK`):** Authenticated negative probes for `Attachments/Download?id=` and `Attachments/GetAll` across unrelated patients (IDOR), `Patient` `403` on `Patient/getById?Id=<other>`, `Pharmacist` `403` on `Consultation/Create` and `MedicalDiagnoses/Create`, and `Doctor` `403` on `Pharmacy/Dispense` *(unauthenticated `Attachments/Download?id=1` returned `401` at `17:00Z`; authenticated pairs blocked on OTPs)*.
- **`BE-DEL-01` (`UNVERIFIED — REQUIRES CHECK`):** Soft-delete + audit trail (`deletedBy`/`deletedAt`), strict record ownership on `*/delete`, and `403`/`409` protection on dispensed `Prescription`, `OTC`, and signed `Consultation` records.
- **`BE-06` (`UNVERIFIED — REQUIRES CHECK`):** `POST /api/v1/Users/SignIn` OTP retry allowance (Swagger `Users/ResetPassword` documents a 5-attempt limit, whereas `Users/SignIn` documents only `"400 wrong, used or expired code"`).
- **`BE-07` Admin Live Flow (`UNVERIFIED — REQUIRES CHECK`):** Live `UserType=4` login, `Account/PendingVerifications`, `Account/Verification?userId=`, `Account/Verify`, `Health/Email`, and `Health/Storage` execution.
- **`BE-05` `AIAssistant/Sessions/{id}/Delete` (`UNVERIFIED — REQUIRES CHECK`):** Fresh live re-check of empty-body `POST /api/v1/AIAssistant/Sessions/{id}/Delete` (`200 OK` reported earlier on `2026-12-31`, blocked on OTP at `17:00Z`).
- **`AI-CL-01..04` (`UNVERIFIED — REQUIRES CHECK`):** Cloud Run internal IAM, clinical validation manifest, PHI redaction, and latency/rate SLOs (not inspectable from public API or Swagger `v1`).

---

## 5. Questions Requiring Backend Clarification

1. **`AUTHZ-01`:** Should empty/omitted `categories` on `POST /api/v1/Requests/Create` return `400 Bad Request` (preferred) or require an explicit Patient-confirmed full-access flag?
2. **`BE-PERM-02`:** Should Patients (`typeId: 1`) be allowed to self-enter `MedicalDiagnoses` and `Prescription` records scoped to `patientId === callerUserId` with `addedByRole: "Patient"`, while keeping `OTC/Create` Pharmacist-only?
3. **`BE-PERM-01` / `BE-04`:** Should clinicians with `verificationStatusId === 1` (Pending) be blocked (`403`) from clinical writes and pharmacy dispensing?
4. **`BE-08` / `PD-04`:** Will `PrescriptionDTO` remain flat or gain a structured medication line-items array, and should `Places/GetAll` be seeded?
5. **`BE-DEL-01`:** Is record deletion implemented as soft-delete with `deletedBy`/`deletedAt`, and are dispensed `Prescription`, `OTC`, and signed `Consultation` records blocked (`403`/`409`) from deletion?
6. **`BE-07` / `PD-06`:** How does Admin (`UserType=4`) authenticate and obtain JWT claims, and will `Account/PendingVerifications` add an optional `StatusId` filter?
7. **`BE-PHARM-DEL`:** Does `POST /api/v1/Doctor/delete` intentionally delete Pharmacist (`TypeId=3`) accounts (`/api/v1/Pharmacy/delete` is absent from Swagger `v1`), or should `/api/v1/Pharmacy/delete` be added?
8. **`BE-06` / `PD-02`:** Should `POST /api/v1/Users/SignIn` adopt the 5-attempt OTP retry limit documented on `Users/ResetPassword`?

---

## 6. Acceptance Checklist

- [ ] Block `Patient` (`1`) and `Doctor` (`2`) on `POST /api/v1/OTC/Create` (`403 Forbidden`) (`BE-PERM-04`)
- [ ] Reject empty/omitted `categories` (`400`) or require explicit Patient confirmation on `Requests/Create` (`AUTHZ-01`)
- [ ] Restore `<15s` AI/OCR latency without orphan empty sessions, enforce `lang: en`, and publish typed `OCR/ScanPrescription` schema (`AI-01`)
- [ ] Enforce `403 Forbidden` for Patients on `OCR/ScanPrescription`, `OCR/ConfirmAndSave`, and `AIAssistant/ScanAndChat` (`BE-PERM-03`)
- [ ] Align `MedicalDiagnoses/Create` and `Prescription/Create` Patient self-entry per product decision (`BE-PERM-02`)
- [ ] Add `https://pulseideg.com` and `https://www.pulseideg.com` to CORS `WithOrigins(...)` (`BE-02`)
- [ ] Document/enable Admin `UserType=4`, add `StatusId` filter on `PendingVerifications`, and emit HTTP security headers (`BE-07`)
- [ ] Add `security` on `MedicationReminders/ProcessDue`, honor `lang: en` on `403`/`400`, and fix `BE-DTO-01/02/03`, `BE-08`, and `AUTHZ-04`
- [ ] Complete negative `BE-04`/`BE-PERM-01`, cross-role/IDOR, `BE-DEL-01`, `BE-06`, Admin `BE-07`, and `Sessions/{id}/Delete` live checks once OTPs/Admin token are available

# PulseID — Backend Requirements & Change-Request Specification

**Document ID:** `PID-BCR-HANDOFF-2026-11`  
**Version:** `1.0 (Final Handoff Specification)`  
**Date:** `2026-11-26`  
**Target API:** `Clincs Plus API V1` (`https://pulseid-api-566271518532.europe-west1.run.app`)  
**Swagger / OpenAPI Spec Audited:** `/swagger/v1/swagger.json` (`22` tags, `127` operations, `24` DTO schemas)  
**Frontend Target:** PulseID Web Application (`Next.js 16.4.3`, `React 19.3.0`, `TypeScript 5.9.3`)  
**Design Source of Truth:** Figma `F-Pulse ID (Copy - Copy)`  
**Primary Audit Evidence:** `docs/full-audit/00`–`09_TEST_EVIDENCE.json` (Live probe tag: `Audit_1795689928`) & `docs/backend-audit/AUTHENTICATION_AND_REGISTRATION_AUDIT.md`

---

## Document Classification & Tagging Legend

Throughout this specification, every requirement, change, and gap is explicitly classified using the following tags so engineering and product teams can distinguish verified runtime behavior from design-driven proposals:

- **`[CONFIRMED DEFECT]`** — Behavior directly observed and reproduced against the live Swagger/Cloud Run deployment or live frontend API integration (for example HTTP `500` crashes, missing CORS headers, unauthenticated data exposure, missing `[Authorize]`, or broken filters).
- **`[MODIFICATION REQUIRED]`** — Existing endpoint or DTO exists in Swagger, but its schema, validation, HTTP verb, authorization rule, or query contract must be updated to support Figma-designed product workflows.
- **`[PROPOSED NEW ENDPOINT]`** — Capability required by Figma designs and frontend components that does not exist in `Clincs Plus API V1`. Routes marked `[PROPOSED]` are recommended REST contracts and may follow your team's controller naming conventions provided the contract semantics, payloads, and security rules are preserved.
- **`[REQUIRES BUSINESS CONFIRMATION]`** — Area where design or product intent admits two valid domain interpretations and requires product owner confirmation before schema lock-in.

> **Security Hygiene Note:** All sample payloads in this specification use strictly synthetic values (`example.com`, redacted tokens `<JWT_REDACTED>`, `<PASSWORD_REDACTED>`). Production systems must never expose raw credentials, plaintext passwords, or real patient PII in API responses, logs, or Swagger examples.

---

## Table of Contents

1. [Executive Summary](#section-1--executive-summary)
2. [Existing Usable Endpoints Inventory](#section-2--existing-usable-endpoints-inventory)
3. [Critical Backend Fixes Required Immediately (`P0` / `P1` Defect Register)](#section-3--critical-backend-fixes-required-immediately)
4. [Registration, Login & Auth Contracts (Patient, Doctor & Pharmacist)](#section-4--registration-login--auth-contracts)
5. [Patient Medical Information DTO & CRUD Specification](#section-5--patient-medical-information-dto--crud-specification)
6. [Medical Records & Clinical Workflows Specification](#section-6--medical-records--clinical-workflows-specification)
7. [Access Requests, Granular Permissions & Sharing Workflows](#section-7--access-requests-granular-permissions--sharing-workflows)
8. [Doctor & Pharmacist Dashboards & Directory Contracts](#section-8--doctor--pharmacist-dashboards--directory-contracts)
9. [Missing Backend Capabilities & Proposed New Contracts](#section-9--missing-backend-capabilities--proposed-new-contracts)
10. [Filters, Search, Pagination & Sorting Specification](#section-10--filters-search-pagination--sorting-specification)
11. [Redundant Endpoints & Consolidation Plan](#section-11--redundant-endpoints--consolidation-plan)
12. [Final Endpoint Action Matrix](#section-12--final-endpoint-action-matrix)
13. [Prioritized Delivery Plan & Dependency Sequence](#section-13--prioritized-delivery-plan--dependency-sequence)
14. [Acceptance Criteria & Backend Handover Checklist](#section-14--acceptance-criteria--backend-handover-checklist)

---

## Section 1 — Executive Summary

An end-to-end audit across the Figma designs (`F-Pulse ID`), the Next.js frontend codebase (`src/`), the live OpenAPI schema (`127` operations, `24` schemas), and live runtime HTTP probes (`Audit_1795689928`) established that **the current backend (`Clincs Plus API V1`) cannot support the production PulseID web application as-is**.

Frontend integration is currently blocked not by UI work, but by **critical security vulnerabilities, missing CORS configuration, unhandled `500` server exceptions, broken filtering/pagination, unseeded reference tables, overly narrow DTO schemas, and major missing clinical/pharmacy domains**. Because all user roles (`Patient`, `Doctor`, `Pharmacist`) depend on real database persistence, cross-role consent gating, and browser-accessible endpoints, resolving backend blockers must precede live frontend wiring.

### 1.1 Implementation Status Overview

#### A. Already Implemented & Baseline Usable (With Documented Caveats)
- **Role-Based Account Registration (`POST /api/v1/Registration/Registration`):** Successfully creates ASP.NET Identity users and profile rows for Patient (`TypeId = 1`), Doctor (`TypeId = 2`), and Pharmacist (`TypeId = 3`) when `GenderTypeId`, `BloodTypeId`, and binary file fields (`MedicalLicense`, `ProfessionalID`) are omitted (`200 OK`).
- **Centralized Authentication (`POST /api/v1/Users/Login`):** Issues valid `HS256` JWT tokens and returns user identity (`userId`, `nameEn`, `nameAr`, `typeId`) when supplied with valid `loginType` and matching role credential (`Phone` for Patient `loginType=1`; `Email` for Doctor `loginType=2` / Pharmacist `loginType=3`).
- **Profile Read & Update (`GET /api/v1/Patient/getById`, `GET /api/v1/Doctor/getById`):** Return hydrated profile records (`200 OK`) when queried by valid GUID.
- **Simple Medical Info CRUD (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`):** All four entities support full `Create`, `GetAll`, `getById`, `Update`, `delete`, and `DeleteList` lifecycle (`200 OK`) on their minimal 4-field schemas (`id`, `name`, `patientId`, `date`).
- **Reference States & Cities Read (`GET /api/v1/States/GetAll`, `GET /api/v1/Citys/GetAll`):** Endpoints respond `200 OK`, though test/placeholder rows exist and `Citys` carries `stateId: 0`.

#### B. Currently Broken (`[CONFIRMED DEFECT]`)
1. **Complete Absence of CORS Headers:** Requests carrying `Origin: https://pulseideg.com`, `https://pulseidfrontend-566271518532.europe-west1.run.app`, and `http://localhost:3000` return `Access-Control-Allow-Origin: null` across `Login`, `Registration`, `Patient/GetAll`, `Prescription/GetAll`, and `States/GetAll`. Browser `fetch`/`XHR` calls fail before reaching application code.
2. **Unauthenticated Login Backdoor (`POST /api/Patient/AuthenticatUser`):** Responds HTTP `200 OK` even when probed with invalid credentials (`userName=AUDIT_UNAUTH_PROBE&password=INVALID_PASSWORD`) without any Bearer token.
3. **Unauthenticated Data & Write Exposure Across Protected Routes:** All `16` tested `GetAll` endpoints (`Patient/GetAll` returning `totalCount: 24`, `Doctor/GetAll` returning `totalCount: 24`, `AllergyMenu`, `ChronicDiseases`, `LabTests`, `Prescription`, `Requests`, `DashBoard/GetPatients`, etc.) returned HTTP `200 OK` both **without an `Authorization` header** and **with `Authorization: Bearer INVALID_JWT_TOKEN`**. Unauthenticated `POST /Create` succeeded with `200 OK` on `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, and `PreviousSurgicalProcedures`.
4. **Password Leakage, Duplicate Registration & Broken Error Semantics:**
   - `POST /api/v1/Registration/Registration` returns the user's **plaintext password** in `data.password` and sets `data.userId: null`.
   - Duplicate registration with existing Patient email/phone/nationalId returns HTTP `200 OK` instead of `409 Conflict`, with `birthDate: "0001-01-01T00:00:00"`.
   - `POST /api/v1/Users/Login` returns `data.email: null`, `data.userName: null`, omits standard JWT `sub`, `role`, `iss`, and `aud` claims, and returns **HTTP `400` wrapping `{ "code": 404, "error": "user not found" }`** for wrong passwords, missing `loginType`, or valid Patient emails.
5. **Account `Update` Resets `userId` to `null`:** Calling `POST /api/v1/Patient/Update` or `POST /api/v1/Doctor/Update` overwrites/returns `data.userId = null` even when `Patient/getById` / `Doctor/getById` previously held the valid GUID.
6. **Unhandled HTTP `500` Crashes on Valid Payloads:**
   - `POST /api/v1/Registration/Registration` crashes `500` when passing `GenderTypeId: 1` and `BloodTypeId: 1`.
   - `POST /api/v1/Registration/Registration` crashes `500` when uploading binary PDF files in `MedicalLicense` and `ProfessionalID` (breaking Doctor & Pharmacist KYC).
   - `POST /api/v1/PastMedicalHistory/Create` crashes `500` (both authenticated and unauthenticated).
   - `POST /api/v1/EmergencyContact/Create` crashes `500` (both authenticated and unauthenticated).
   - `GET /api/v1/DashBoard/GetDoctorsDashBoard` crashes `500`.
   - `OrderByValue: []` triggers EF Core HTTP `500`.
7. **Silent Filter Bypass & Pagination Corruption:** Passing `Filter.PatientId` or `Filter.StateId` returns `pageNumber: 0`, `pageSize: 0` AND returns unfiltered records from other patients/states (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures` all returned `totalCount: 2` instead of `1`; `States/GetAll?Filter.CountryId=1` returned all rows with `pageNumber: 0, pageSize: 0`).
8. **Role Scopes Mix Doctors, Patients & Pharmacists & Block Clinical Writes:** `Patient/GetAll` and `Doctor/GetAll` both return identical `totalCount: 24` un-filtered across user types; meanwhile authenticated Doctor/Pharmacist test accounts receive `403 Forbidden` across `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `MedicalHistory`, `OTC`, `Prescription`, and `Requests/Create`.
9. **Unseeded Lookups & Missing `/api/v1/BloodType/GetAll`:** `Countries/GetAll` (`totalCount: 0`), `RequestsStatusType/GetAll` (`totalCount: 0`), `States` contains dummy `"string"` row (`id: 2`), `Citys` contains dummy `"string"` (`stateId: 0`), and `GET /api/v1/BloodType/GetAll` returns HTTP `404`.
10. **Unsafe State Mutation & Inconsistent Error Contracts:** `DashBoard/PatientsRequetsApprove` mutates database state over HTTP `GET`; `getById` on deleted/non-existent IDs returns HTTP `200 { code: 200, data: null }` instead of `404`; `delete` returns `"Sucsess"` typo string.

#### C. Missing Entirely from Swagger (Required by Figma)
- SMS OTP send/verify & password recovery (`OtpVerification`, Forgot Password).
- `BloodType` and `GenderType` lookup endpoints.
- Medical Document, KYC Certificate & DICOM `.dcm` file storage/signed download endpoints.
- Doctor Clinical Consultations / Visit History (`VIS-*`), Follow-up Care Plans, and Consultation creation.
- Multi-medication Prescriptions (`1 header -> N line items`) with Rx expiration, fulfillment status, and **Pharmacist Dispensing Transactions** (including partial dispensing and drug-allergy alert acknowledgment).
- Granular **Patient Consent & Access Permissions** (`View` vs `Edit`, per-category scopes, subset approvals, expiration, revocation) and **Expiring Record Share Links**.
- Dedicated **Pharmacist Dashboards**, Incoming Prescriptions filters, Patient Pharmacy Overview, and (pending business confirmation) **Pharmacist Join Requests**.
- Consent-grounded **AI Medical Assistant** endpoint, **Prescription OCR**, and public **Contact Us** / **Newsletter Subscribe** handlers.

#### D. Existing Contracts Requiring Schema Modification
- **Patient Medical Info (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`):** Currently contain only `{ id, name, patientId, date }` vs rich clinical cards in Figma (severity, reaction type, emergency warning, dosage, frequency, surgeon, hospital, connected telemetry readings, verification source).
- **Medical Diagnoses & Medical History:** Both DTOs carry copy-pasted pharmacy properties (`pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`) and lack ICD-10 codes, clinical status (`Active`/`Resolved`), treatment, and recovery status.
- **Emergency Contacts & Past Medical History:** `EmergencyContactDTO` has field typo `relationShip` and lacks `isPrimary`/`email`; `PastMedicalHistoryDTO` uses `userId` instead of `patientId`.
- **Requests:** Currently has `{ id, patientId, doctorId, statusId, note, date }` with no `permissionLevel`, `requestedCategories[]`, `approvedCategories[]`, `expiresAt`, or `rejectionReason`.

---

## Section 2 — Existing Usable Endpoints Inventory

> **Scope Discipline:** Only endpoints directly verified in `Clincs Plus API V1` Swagger and `09_TEST_EVIDENCE.json` are listed below. Unused legacy aliases (`Patient/Create`, `Doctor/Create`, `Patient/Login`, `/api/Users`, `/api/Patient`) are excluded from usable targets and covered in **Section 11**. Endpoints marked **Blocked (`403`/null)** require fixes before use.

### 2.1 Verified Working / Partially Usable Endpoints

| Tag | Method & Path | Intended Consumer | Auth Observed | Params / Request Contract | Verified Runtime Behavior & Caveats | Readiness |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Registration** | `POST /api/v1/Registration/Registration` | Public signup (Patient `1`, Doctor `2`, Pharmacist `3`) | Anonymous (`AllowAnonymous`) | `multipart/form-data`: `NameAr`, `NameEn`, `BirthDate`, `TypeId`, `Email`, `NationalId`, `Phone`, `UserName`, `Password` (`Address`, `GenderTypeId`, `BloodTypeId`, `CountryId`, `CityId`, `StateId`, `MedicalLicense`, `ProfessionalID`) | Returns `200` with created GUID (`id`) when `GenderTypeId`, `BloodTypeId`, and files are omitted. **[DEFECTS]:** Crashes `500` with `GenderTypeId`/`BloodTypeId` or binary files; returns plaintext `password` & `userId: null`; returns `200` on duplicate email/phone; lacks `License`, `Specialty`, `HospitalAffiliation`. | **Needs Urgent Fix** |
| **Users** | `POST /api/v1/Users/Login` | Public login (all 3 roles) | Anonymous (`AllowAnonymous`) | `application/json`: `LoginParamterDTO` `{ loginType, userName, password }` | Returns `200` + `HS256` JWT for Patient (`loginType=1` + Phone), Doctor (`loginType=2` + Email), Pharmacist (`loginType=3` + Email). **[DEFECTS]:** Returns `email: null`, `userName: null`; rejects Patient email/username (`400/{code:404}`); bad password returns HTTP `400` (`code:404`); JWT omits `sub`, `role`, `iss`, `aud`. | **Needs Urgent Fix** |
| **Patient** | `GET /api/v1/Patient/getById` | Patient (own), Authorized Doctor/Pharmacist | **Unauthenticated `200` observed** (MUST require `[Authorize]`) | Query: `id` (string GUID, required) | Returns `200` with full user profile & hydrated medical arrays (`userId` populated properly here). Returns `200 { code: 200, data: null }` when missing. | **Usable After Auth + `404` Fix** |
| **Patient** | `POST /api/v1/Patient/Update` | Patient (own profile) | Unverified write gate | `application/json`: `UserAddUpdateDTO` | Returns `200` updating `nameEn`, `address`, etc. **[DEFECT]:** Resets/returns `userId: null`; `bloodTypeId`/`genderTypeId` untested non-null due to FK seed gap. | **Needs `userId` & Auth Fix** |
| **Patient** | `POST /api/v1/Patient/delete` & `DeleteList` | Account Owner / Admin | Unverified write gate | Query `id` (string GUID) / JSON `string[]` | Single `delete` returned `200 { code: 200, data: "Sucsess" }` and deleted synthetic patient cleanly. | **Needs Auth + Ownership Check** |
| **DoctorAndPharmacy** | `GET /api/v1/Doctor/getById` | Doctor/Pharmacist (own), Patient (viewing doctor) | **Unauthenticated `200` risk** (MUST require `[Authorize]`) | Query: `id` (string GUID, required) | Returns `200` for both Doctor (`typeId: 2`) and Pharmacist (`typeId: 3`) with `userId` populated. Does not expose specialty/clinic phone/license metadata properly. | **Usable After Auth + Role Split** |
| **DoctorAndPharmacy** | `POST /api/v1/Doctor/Update` | Doctor / Pharmacist (own profile) | Unverified write gate | `application/json`: `UserAddUpdateDoctorDTO` | Returns `200` updating scalar profile fields. **[DEFECTS]:** Resets `userId: null`; binary `IFormFile`/bytes fields in JSON DTO are impractical; no `CountryId`. | **Needs Fix + Separate File Upload** |
| **DoctorAndPharmacy** | `POST /api/v1/Doctor/delete` & `DeleteList` | Account Owner / Admin | Unverified write gate | Query `id` (string GUID) / JSON `string[]` | Single `delete` returned `200 { code: 200, data: "Sucsess" }` for both synthetic Doctor and Pharmacist. | **Needs Auth + Ownership Check** |
| **States** | `GET /api/v1/States/GetAll` & `getById` | Public Registration & Profile Dropdowns | Anonymous read appropriate | Query: `PageNumber`, `PageSize`, `Filter.CountryId`, `OrderByValue` | Returns `200` (`totalCount: 2`: Cairo `#1` + dummy `"string"` `#2`). Supports `lang` header (`en`/`ar`). **[DEFECT]:** `Filter.CountryId=1` returns `pageNumber: 0, pageSize: 0` without filtering; test row `#2` exists. | **Usable After Seeding & Filter Fix** |
| **Citys** | `GET /api/v1/Citys/GetAll` & `getById` | Public Registration & Profile Dropdowns | Anonymous read appropriate | Query: `PageNumber`, `PageSize`, `Filter.StateId`, `OrderByValue` | Returns `200` (`totalCount: 1`: dummy `"string"` with `stateId: 0`). **[DEFECT]:** Needs full Egyptian cities seeded per `StateId`; `Filter.StateId` returns `pageNumber: 0, pageSize: 0`. | **Usable After Seeding & Filter Fix** |
| **Countries** | `GET /api/v1/Countries/GetAll` & `getById` | Registration & Profile Dropdowns | Anonymous read appropriate | Query: `PageNumber`, `PageSize`, `Filter`, `OrderByValue` | Returns `200` with `totalCount: 0` (empty table). `getById?id=1` returns `200 { data: null }`. | **Seed Required (`Egypt`, etc.)** |
| **RequestsStatusType** | `GET /api/v1/RequestsStatusType/GetAll` & `getById` | Access Requests Status Lookup | Authenticated | Query: `PageNumber`, `PageSize`, `Filter`, `OrderByValue` | Returns `200` with `totalCount: 0`, `pageNumber: 0, pageSize: 0`. Empty lookup table. | **Seed Required (`1..5`)** |
| **AllergyMenu** | `GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList` | Patient & Authorized Doctor | **ZERO AUTH (`200` on unauth Create & GetAll!)** | `AllergyMenuDTO` `{ id, name, patientId, date }` + `Filter.PatientId` | Full CRUD + `DeleteList` (`int[]`) work (`200 OK`). **[DEFECTS]:** No `[Authorize]`; `Filter.PatientId` returns unfiltered rows + `pageNumber: 0`; missing severity, reaction, warning fields. | **Usable Baseline; Expand DTO + Secure** |
| **ChronicDiseases** | `GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList` | Patient & Authorized Doctor | **ZERO AUTH (`200` on unauth Create & GetAll!)** | `ChronicDiseasesDTO` `{ id, name, patientId, date }` + `Filter.PatientId` | Full CRUD works (`200 OK`). **[DEFECTS]:** No `[Authorize]`; `Filter.PatientId` unfiltered + `pageNumber: 0`; missing ICD-10, physician, status, therapy/device fields. | **Usable Baseline; Expand DTO + Secure** |
| **CurrentMedications** | `GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList` | Patient & Authorized Doctor | **ZERO AUTH (`200` on unauth Create & GetAll!)** | `CurrentMedicationsDTO` `{ id, patientId, name, date }` + `Filter.PatientId` | Full CRUD works (`200 OK`). **[DEFECTS]:** No `[Authorize]`; `Filter.PatientId` unfiltered + `pageNumber: 0`; missing dosage, frequency, instructions, prescriber, pharmacy fields. | **Usable Baseline; Expand DTO + Secure** |
| **PreviousSurgicalProcedures** | `GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList` | Patient & Authorized Doctor | **ZERO AUTH (`200` on unauth Create & GetAll!)** | `PreviousSurgicalProceduresDTO` `{ id, name, patientId, date }` + `Filter.PatientId` | Full CRUD works (`200 OK`). **[DEFECTS]:** No `[Authorize]`; `Filter.PatientId` unfiltered + `pageNumber: 0`; missing hospital, surgeon, reason, recovery status fields. | **Usable Baseline; Expand DTO + Secure** |

### 2.2 Implemented in Swagger — Blocked or Failing in Live Probes (Not Yet Usable)

These controllers exist in Swagger, **must NOT be treated as working**, and require fixes before frontend wiring:

| Controller / Operation | Observed Live Probe Status | Observed Blocking Behavior |
| :--- | :--- | :--- |
| **`PastMedicalHistory/*`** | `GetAll: 200 (0 rows)` (no auth); **`Create: 500`** | Crashes `500` on valid JSON payload; DTO uses `userId` instead of `patientId`; overlaps `MedicalHistory`. |
| **`EmergencyContact/*`** | `GetAll: 200 (0 rows)` (no auth); **`Create: 500`** | Crashes `500` on valid JSON payload; DTO typo `relationShip`. |
| **`LabTests/*`, `RadiologyTests/*`, `MedicalDiagnoses/*`, `MedicalHistory/*`, `Prescription/*`, `OTC/*`** | `GetAll: 200 (0 rows)` (no auth!); **`Create: 403 Forbidden`** | Fresh authenticated Doctor & Pharmacist accounts receive HTTP `403` on every `Create`; DTO schemas miss structured biomarkers, attachments, multi-med items, ICD-10, and pharmacy fields. |
| **`Requests/*`** | `GetAll: 200 (0 rows)` (no auth!); **`Create: 403 Forbidden`** | Fresh authenticated Doctor receives `403` on `Create`; DTO lacks permissions & categories. |
| **`DashBoard/GetDoctorsDashBoard`** | **`500 Internal Server Error`** | Crashes `500` on valid doctor GUID. |
| **`DashBoard/GetPatients`, `GetPatientDetailsById`, `GetDoctorsPatients`, `GetDoctorsPatientsRequets`, `DoctorsRequestsStatusTypeCount`** | `200 { code: 200, data: null }` (and **`GetPatients` `200` unauthenticated!**) | Return `data: null` for newly created Doctor/Patient accounts; `GetPatients` has zero auth protection; `GetPatientDetailsById` ignores consent gating. |
| **`DashBoard/PatientsRequetsApprove`** | **Untested due to `Requests/Create` `403`** | Dangerously exposed as **`HTTP GET`** accepting `?id=&StatusId=`; lacks consent validation and requester vs owner check. |

---

## Section 3 — Critical Backend Fixes Required Immediately

Fixes are ordered by risk and unblocking impact (`P0` = Blocking Launch / Security Breach / Server Crash; `P1` = Core Functional & Contract Correctness).

### `BCR-001` [`P0` — `[CONFIRMED DEFECT]`]: Enable CORS Policy Before Authentication Middleware
- **Evidence:** All `20` live CORS `OPTIONS`/cross-origin probes across `https://pulseideg.com`, `https://pulseidfrontend-566271518532.europe-west1.run.app`, and `http://localhost:3000` returned `Access-Control-Allow-Origin: null`, `Access-Control-Allow-Methods: null`, `Access-Control-Allow-Headers: null`.
- **Required Fix:**
  - Configure ASP.NET Core `AddCors` allowlist explicitly via environment configuration (never wildcard `*` if `AllowCredentials()` is used; support `https://pulseideg.com`, `https://www.pulseideg.com`, `https://pulseidfrontend-566271518532.europe-west1.run.app`, `http://localhost:3000`, `https://localhost:3000`).
  - Allow methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`.
  - Allow headers: `Authorization`, `Content-Type`, `Accept`, `lang`, `X-Requested-With`.
  - Place `app.UseCors("PulseIdCors")` **strictly before** `app.UseAuthentication()` and `app.UseAuthorization()` in `Program.cs`. Ensure `OPTIONS` preflight always returns `204` or `200` with CORS headers, and ensure `401`/`403`/`404`/`500` error responses also carry CORS headers.
- **Verification:** Browser `OPTIONS` preflight to `/api/v1/Users/Login`, `/api/v1/Registration/Registration`, `/api/v1/Patient/GetAll`, `/api/v1/States/GetAll` returns `204/200` with exact matching `Access-Control-Allow-Origin` and `Access-Control-Allow-Headers`.

### `BCR-002` [`P0` — `[CONFIRMED DEFECT]`]: Remove Critical Authentication Bypass (`AuthenticatUser`)
- **Evidence:** `POST /api/Patient/AuthenticatUser?userName=AUDIT_UNAUTH_PROBE&password=INVALID_PASSWORD` returned HTTP `200 OK` unauthenticated.
- **Required Fix:** **Delete** `/api/Patient/AuthenticatUser` immediately from the controller and OpenAPI surface (do not leave it `[AllowAnonymous]`). If any internal legacy service still requires an endpoint there temporarily, return `410 Gone` or restrict to internal service-to-service IAM.
- **Verification:** Calling `POST /api/Patient/AuthenticatUser` returns `404 Not Found` / `410 Gone`.

### `BCR-003` [`P0` — `[CONFIRMED DEFECT]`]: Enforce `[Authorize]` and Object-Level Ownership / Consent Across All Protected Endpoints
- **Evidence:** Unauthenticated requests (`no_auth_status = 200`) and malformed tokens (`Authorization: Bearer INVALID_JWT_TOKEN` -> `invalid_token_status = 200`) succeeded on all `16` tested `GetAll` endpoints (`Patient/GetAll` exposed `24` accounts, `DashBoard/GetPatients`, `Prescription/GetAll`, `LabTests/GetAll`, `Requests/GetAll`, etc.) AND unauthenticated `POST /Create` succeeded `200 OK` on `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, and `PreviousSurgicalProcedures`.
- **Required Fix:**
  - Configure JWT Bearer middleware with `ValidateIssuerSigningKey = true`, `ValidateIssuer = true`, `ValidateAudience = true`, `ValidateLifetime = true`, `ClockSkew = TimeSpan.FromMinutes(1)`.
  - Apply a **default fallback authorization policy** (`FallbackPolicy = RequireAuthenticatedUser`) or class-level `[Authorize]` on **all** controllers except explicit `[AllowAnonymous]` routes (`Users/Login`, `Registration/Registration`, OTP send/verify, password reset, public lookups `Countries/States/Citys/BloodType/GenderType`, public `Contact`/`Newsletter`).
  - Enforce **IDOR / BOLA ownership & role checks**:
    - Never trust `patientId` / `doctorId` passed in request bodies or query strings alone without checking the authenticated JWT `UserId` (`sub`) + `Role`.
    - Patients can only read/write their own profile & medical info (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`, `EmergencyContact`, `MedicalHistory`) and approve/reject/revoke their own `Requests`.
    - Doctors and Pharmacists can read/write a patient's records **only when an active, non-expired, non-revoked approved consent grant (`Requests`) covers both the specific record category and the requested action (`View` vs `Edit`)**.
    - Directory endpoints (`/api/v1/Patient/GetAll`, `/api/v1/Doctor/GetAll`) must NOT dump sensitive PII (`NationalId`, full clinical arrays, home address) anonymously; `Patient/GetAll` should be Admin-only or strictly replaced for doctors/pharmacists by `DashBoard/GetPatients` minimal lookup!
- **Verification:** Missing/invalid Bearer tokens return `401 Unauthorized`; cross-patient IDOR or unconsented clinical reads return `403 Forbidden`.

### `BCR-004` [`P0` — `[CONFIRMED DEFECT]`]: Remediate JWT Claims, Password Hygiene & Auth Error Responses
- **Evidence:**
  - `Registration/Registration` returns `"password": "<PLAINTEXT>"` and `"userId": null` in `200` response.
  - Duplicate `Registration` returns HTTP `200 OK` with empty `birthDate: "0001-01-01T00:00:00"` instead of `409 Conflict`.
  - `Users/Login` JWT contains custom claim names (`UserId, TypeId, Email, NationalId...`) with **missing `sub` (`NameIdentifier`), `role` (`ClaimTypes.Role`), `iss`, and `aud`**, and returns `data.email = null`, `data.userName = null` in the login response body.
  - Failed logins (wrong password, missing `loginType`, email on patient login) all return **HTTP `400`** with `{ "code": 404, "error": "user not found" }`.
- **Required Fix:**
  1. Never store plaintext passwords and **never** return `password` (even hashed) in `Registration`, `Login`, `getById`, `GetAll`, or `Update` DTOs. Omit or hardcode `password` out of response DTOs completely.
  2. Fix `Registration` to populate `data.userId` with the created Identity/Domain GUID immediately, and enforce uniqueness on `Email`, `Phone`, `NationalId`, and `UserName` -> return **HTTP `409 Conflict`** with specific conflicting field code (`DUPLICATE_EMAIL`, `DUPLICATE_PHONE`, `DUPLICATE_NATIONAL_ID`).
  3. Include standard JWT claims on Login: `sub` / `ClaimTypes.NameIdentifier` (GUID), `role` / `ClaimTypes.Role` (`"Patient" | "Doctor" | "Pharmacist"`), `TypeId` (`"1" | "2" | "3"`), `jti`, `iat`, `iss`, `aud`, `exp`.
  4. Populate non-null `email`, `userName`, `typeId`, `role`, `verificationStatus`, and `profileCompleted` on `Login` response `data`.
  5. Return HTTP `401 Unauthorized` for bad credentials, HTTP `400 Bad Request` for malformed/missing `loginType`, and consistent JSON envelope (`code`, `message`, `errorCode`, `errors`).

### `BCR-005` [`P0` — `[CONFIRMED DEFECT]`]: Fix `Registration` `500` Crashes (FKs & Binary Files) & `Update` `userId: null` Overwrite
- **Evidence:**
  - `Registration/Registration` returned HTTP `500` when sending `GenderTypeId: 1, BloodTypeId: 1` (FK violation / unseeded reference IDs).
  - `Registration/Registration` returned HTTP `500` when sending multipart `MedicalLicense` and `ProfessionalID` PDF files (`Doctor` & `Pharmacist` KYC onboarding completely broken).
  - `POST /api/v1/Patient/Update` and `POST /api/v1/Doctor/Update` returned `data.userId: null`, wiping the value returned by `getById`.
- **Required Fix:**
  - Seed valid `GenderType` (`1=Male, 2=Female`) and `BloodType` (`1..8`), validate incoming IDs cleanly with `400` validation errors if nonexistent (never `500`), and fix EF Core entity FK save logic during registration.
  - Fix multipart `IFormFile` ingestion in `Registration/Registration` (handle Cloud Storage / volume path write safely without null reference or missing directory exceptions, validate MIME/extension PDF/PNG/JPG + `<= 10 MB`, persist `MedicalLicenseName`, `MedicalLicenseNamePath`, `ProfessionalIDName`, `ProfessionalIDNamePath`).
  - Fix `Patient/Update` & `Doctor/Update` AutoMapper / EF Core update logic so `userId` and Identity fields (`UserName`, `PasswordHash`, `SecurityStamp`, `TypeId`) are preserved untouched rather than overwritten with `null` defaults from request DTOs.

### `BCR-006` [`P0` — `[CONFIRMED DEFECT]`]: Fix HTTP `500` Crashes in `PastMedicalHistory`, `EmergencyContact`, `GetDoctorsDashBoard`, and `OrderByValue`
- **Evidence:** Valid authenticated JSON payloads returned HTTP `500`:
  - `POST /api/v1/PastMedicalHistory/Create` -> `500`
  - `POST /api/v1/EmergencyContact/Create` -> `500`
  - `GET /api/v1/DashBoard/GetDoctorsDashBoard?id={docId}` -> `500`
  - `GetAll` with `OrderByValue: []` -> `500` (documented EF Core dynamic LINQ crash)
- **Required Fix:**
  - Inspect & fix EF Core schema / AutoMapper / null reference / required navigation faults inside `PastMedicalHistory`, `EmergencyContact`, and `DashBoard/GetDoctorsDashBoard`. Notice `GetDoctorsDashBoard` must return zeros/empty collections (`{ totalPatients: 0, ... }`) rather than crashing when a doctor has zero patients or requests.
  - Guard `OrderByValue` handler against empty or null collections/strings and validate sort column names against a strict whitelist instead of passing raw user strings to dynamic SQL/LINQ expressions.

### `BCR-007` [`P1` — `[CONFIRMED DEFECT]`]: Fix Ignored Query Filters & Zeroed Pagination Metadata
- **Evidence:** Calling `GET /api/v1/AllergyMenu/GetAll?PageNumber=1&PageSize=50&Filter.PatientId={patId}` returned `pageNumber: 0, pageSize: 0, totalCount: 2` (returning other patients' allergies alongside the created one). Same defect confirmed on `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`, `States/GetAll?Filter.CountryId=1`, and `Citys/GetAll?Filter.StateId=1`.
- **Required Fix:**
  - Ensure all repository `GetAll` implementations apply `.Where(...)` filtering for `Filter.PatientId`, `Filter.DoctorId`, `Filter.StatusId`, `Filter.CountryId`, `Filter.StateId`, `Filter.TypeId`, search text, and date ranges **before** counting `totalCount` and applying `.Skip((pageNumber - 1) * pageSize).Take(pageSize)`.
  - Ensure `Patient/GetAll` filters strictly by `TypeId == 1` and `Doctor/GetAll` filters strictly by `TypeId == 2` (currently both return identical `totalCount: 24`).
  - Always echo requested `pageNumber >= 1` and `pageSize >= 1` in `PaginatedResult` (never reset to `0`).

### `BCR-008` [`P1` — `[CONFIRMED DEFECT]`]: Seed Missing Reference Tables & Clean Placeholder `"string"` Records
- **Evidence:** Live `reference_lookups` revealed:
  - `Countries/GetAll` -> `totalCount: 0`.
  - `RequestsStatusType/GetAll` -> `totalCount: 0`.
  - `States/GetAll` -> `id: 1 ("cairo" / "القاهرة")`, `id: 2 ("string" / "string")`.
  - `Citys/GetAll` -> `id: 1 ("string" / "string", stateId: 0)`.
  - `GET /api/v1/BloodType/GetAll` -> `404 Not Found`.
- **Required Fix:**
  - Idempotent startup/migration seeder for:
    - `Countries` (`Egypt` #1, GCC/regional options as needed).
    - `States` (all 27 Egyptian Governorates linked to `CountryId = 1` with proper `nameEn` & `nameAr`, deleting dummy `"string"` row #2).
    - `Citys` (major cities/districts per governorate linked to valid non-zero `StateId`, fixing/removing `"string"` `stateId: 0`).
    - `RequestsStatusType` (`1=Pending`, `2=Approved`, `3=Rejected`, `4=Revoked`, `5=Expired`).
    - `BloodTypes` (`1=A+`, `2=A-`, `3=B+`, `4=B-`, `5=AB+`, `6=AB-`, `7=O+`, `8=O-`) + expose `GET /api/v1/BloodType/GetAll`.
    - `GenderTypes` (`1=Male`, `2=Female`) + expose `GET /api/v1/GenderType/GetAll`.

### `BCR-009` [`P1` — `[CONFIRMED DEFECT]`]: Fix `403` Role Gate Root Cause on Clinical & Consent Controllers
- **Evidence:** Newly registered, authenticated `Doctor` (`typeId: 2`) and `Pharmacist` (`typeId: 3`) received `403 Forbidden` across `Requests/Create`, `LabTests/Create`, `RadiologyTests/Create`, `MedicalDiagnoses/Create`, `MedicalHistory/Create`, `Prescription/Create`, and `OTC/Create`.
- **Required Fix:**
  - Align `[Authorize(Roles = "...")]` policy attributes with the exact `role` claims issued in the JWT (`Doctor`, `Pharmacist`, `Patient`).
  - Clarify practitioner verification gating: if unverified newly registered practitioners are intentionally blocked from issuing clinical records until KYC admin approval, return an explicit machine-readable `403` error code (`ACCOUNT_PENDING_KYC_VERIFICATION` vs `MISSING_PATIENT_CONSENT`) AND allow creating test/staging verified practitioners (or auto-verified flag in staging) so clinical workflows can be tested end-to-end.

### `BCR-010` [`P1` — `[CONFIRMED DEFECT]`]: Replace `GET DashBoard/PatientsRequetsApprove` With `POST` & Patient-Only Auth
- **Evidence:** Swagger defines `GET /api/v1/DashBoard/PatientsRequetsApprove?id={reqId}&StatusId={statusId}`. Using `GET` for state modification violates HTTP semantics, exposes CSRF/prefetch mutation risk, and lacks explicit role separation.
- **Required Fix:** Remove/deprecate `GET PatientsRequetsApprove` and replace with `POST /api/v1/Requests/{id}/approve` and `POST /api/v1/Requests/{id}/reject` restricted strictly to `Patient` matching `request.patientId == currentUser.Id`.

### `BCR-011` [`P1` — `[CONFIRMED DEFECT]`]: Standardize Error Codes, `404` Handling & Response Envelope
- **Evidence:** `getById` for missing/deleted records returns `200 { code: 200, data: null }`; `delete` returns `{ code: 200, data: "Sucsess" }` (misspelled); ASP.NET ModelState returns RFC 9110 `ProblemDetails`, whereas login returns `{ code: 404, error: "user not found", errors: null }`.
- **Required Fix:**
  - Missing `getById` / `delete` target ID must return **HTTP `404 Not Found`** with structured error envelope `{ code: 404, message: "Resource not found", errorCode: "NOT_FOUND", errors: null }`.
  - Standardize `delete` / `DeleteList` response payload: `200 { code: 200, message: "Deleted successfully", data: { deletedCount: N, ids: [...] } }` (fix `"Sucsess"`).
  - Standardize all `400`, `401`, `403`, `404`, `409`, `500` errors under consistent envelope keys (`code`, `message`, `errorCode`, `errors`).

### `BCR-012` [`P1` — `[CONFIRMED DEFECT]`]: Remove Hardcoded Client-Generated `Id` on `Create` Routes
- **Evidence:** `POST /api/v1/Patient/Create` and `POST /api/v1/Doctor/Create` both failed HTTP `400` with `errors: { "Id": ["The Id field is required."] }` because ASP.NET validation requires the client to invent an entity GUID instead of the server generating it.
- **Required Fix:** Generate primary `Id` (`Guid.NewGuid().ToString()`) server-side on every user/account creation route (ignore client `Id` or auto-assign if omitted).

---

## Section 4 — Registration, Login & Auth Contracts

### 4.1 Role Model & Registration Separation

Figma designs (`353:11434`, `353:11437`, `609:12249`) and frontend role selection (`/auth/role` -> `/auth/verify` -> `/auth/register/info`) treat the three roles cleanly:
- **Patient (`typeId = 1`):** Phone/OTP-verified healthcare consumer; self-registers with identity, demographics, national ID, and location; no uploaded licenses.
- **Doctor (`typeId = 2`):** Licensed physician; requires all personal/location fields **plus** Medical Syndicate License Number, optional/profile Specialty & Hospital Affiliation, and binary KYC uploads (`MedicalLicense`, `ProfessionalID`). Requires `verificationStatus` (`Pending` -> `Verified` -> `Rejected`).
- **Pharmacist (`typeId = 3`):** Licensed pharmacist; requires personal/location fields **plus** Pharmacy Syndicate License Number, Pharmacy Name/Type/Address (`RegistrationId`), and binary KYC uploads (`PharmacyLicense` / `MedicalLicense`, `ProfessionalID`).
  - **`[MODIFICATION REQUIRED]`:** Currently `Doctor/Create` mixes `TypeId=2` and `TypeId=3`, and `Registration/Registration` omits `License`, `Specialty`, and `HospitalAffiliation` while `Doctor/Create` omits `CountryId`!
  - **Recommended Contract Structure:** Either keep unified `POST /api/v1/Registration/Registration` supporting all role-conditional fields **OR** provide clean role endpoints `[PROPOSED]`: `POST /api/v1/Auth/Register/Patient`, `POST /api/v1/Auth/Register/Doctor`, `POST /api/v1/Auth/Register/Pharmacist` and deprecate `Patient/Create` + `Doctor/Create` for public signup. Crucially, `Doctor/GetAll` MUST return only `TypeId = 2` and a separate `Pharmacist/GetAll` (`[PROPOSED]`) must serve `TypeId = 3`.

### 4.2 Registration Fields Specification

#### A. Patient Registration (`TypeId = 1`) — `application/json` or `multipart/form-data`
| Field | Type | Required | Description & Validation | Source | Current Backend Status & Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `nameEn` | `string` | **Yes** | Full legal name in English (min 2 chars) | `PatientRegisterForm` (`fullName`) | Exists in `Registration` -> Keep |
| `nameAr` | `string` | Optional* | Full name in Arabic (*make optional or derive if FE only has single `Full Name` input) | `Registration DTO` / bilingual app | Currently **[REQ]** in Swagger `Registration`! Relax or update FE to capture/fallback cleanly |
| `email` | `string` | **Yes** | Unique valid email address | `PatientRegisterForm`, Figma `353:9785` | Exists -> Add unique `409` check |
| `phone` | `string` | **Yes** | Unique 11-digit Egyptian mobile (`010/011/012/015...`) normalized consistently (`+20` / `01...`) | `PhoneInput`, `PatientRegisterForm` | Exists -> Normalize + unique `409` + verify OTP token |
| `password` | `string` | **Yes** | Min 8 chars (frontend min 6; align rules); hashed with ASP.NET Identity | `PatientRegisterForm`, Figma `353:9785` | Exists -> **NEVER echo in response** |
| `nationalId` | `string` | **Yes** | Unique 14-digit Egyptian National ID (`^\d{14}$`) | `PatientRegisterForm`, Figma `353:9785` | Exists -> Validate 14 digits + unique `409` |
| `birthDate` | `string(date-time)` | **Yes** | ISO-8601 date of birth in the past | `PatientRegisterForm`, Profile | Exists (`DateTime`) -> Enforce `< today` |
| `genderTypeId` | `integer` | **Yes** | `1` (Male) or `2` (Female) | `PatientRegisterForm`, Figma `353:9785` | **CRASHES `500` -> Fix FK & seed lookup** |
| `bloodTypeId` | `integer` | Optional | `1..8` (`A+`..`O-`); editable in Profile/Quick Health Modal | `PatientHealthInfoModal`, `Profile` | **CRASHES `500` -> Fix FK & seed lookup** |
| `countryId` | `integer` | **Yes** | Country ID from `/api/v1/Countries/GetAll` | Figma `Egypt` (`CountrySelect`) | Exists -> Seed countries + validate FK |
| `stateId` | `integer` | **Yes** | Governorate ID from `/api/v1/States/GetAll` | `StateCitySelector`, Figma `353:9785` | Exists -> Seed all 27 + validate FK |
| `cityId` | `integer` | **Yes** | City ID from `/api/v1/Citys/GetAll` | `StateCitySelector`, Figma `353:9785` | Exists -> Seed cities per state |
| `address` | `string` | Optional | Street/district address | `PatientRegisterForm` | Exists -> Keep nullable |
| `userName` | `string` | Optional | Defaults server-side to `phone` or `email` if omitted | `Registration DTO` | Exists -> Auto-derive if omitted |
| `typeId` | `integer` | **Yes** | Strictly `1` for Patient (or implied by route) | `auth-service.ts` | Exists -> Validate against enum `{1,2,3}` |
| `otpVerificationToken` | `string` | Recommended | Signed proof returned by `POST /api/v1/Auth/Otp/Verify` `[PROPOSED]` | `OtpVerification.tsx`, Figma `353:9742` | **Missing -> Add in OTP phase** |
| `agreedToTerms` | `boolean` | **Yes** | Explicit consent acceptance (`true`) + stored UTC timestamp | `PatientRegisterForm`, Law 151/2020 | **Missing -> Persist acceptance timestamp** |

#### B. Doctor Registration (`TypeId = 2`) — `multipart/form-data` Additional / Overridden Fields
Inherits all identity, address, and password fields above with `typeId = 2`, plus:
| Field | Type | Required | Description & Validation | Source | Current Backend Status & Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `license` | `string` | **Yes** | Egyptian Medical Syndicate License Number (e.g., `EMS-884201`) | `DoctorRegisterForm`, `doctor/profile` | Exists in `Doctor/Create` ONLY; **MISSING in `Registration/Registration`** -> Add! |
| `specialty` | `string` | **Yes** | Medical Specialty (e.g., `Cardiology`, `Endocrinology`) | `DoctorRegisterForm` (`L30`), `doctor/profile` | **MISSING in Swagger DTOs** -> Add |
| `professionalTitle` | `string` | Optional | Title e.g. `Consultant Cardiologist` | `doctor/profile` (`L1390`) | **MISSING in Swagger DTOs** -> Add |
| `hospitalAffiliation` | `string` | Optional | Primary Hospital / Clinic Affiliation | `DoctorRegisterForm` (`L31`), `doctor/profile` | **MISSING in Swagger DTOs** -> Add |
| `clinicPhone` | `string` | Optional | Clinic contact number shown to patients | Figma `583:5512` (`CLINIC CONTACT`) | **MISSING in Swagger DTOs** -> Add |
| `medicalLicense` | `file(binary)` | **Yes** | Uploaded PDF/PNG/JPG (`<= 10 MB`) | Figma `353:9639`, `DoctorRegisterForm` | **CRASHES `500` in `Registration/Registration`** -> Fix stream storage + return URL/path |
| `professionalID` | `file(binary)` | **Yes** | Syndicate ID card PDF/PNG/JPG (`<= 10 MB`) | Figma `353:9639`, `DoctorRegisterForm` | **CRASHES `500` in `Registration/Registration`** -> Fix stream storage + return URL/path |
| `medicalLicenseName` / `professionalIDName` | `string` | Optional | Original filenames | `Doctor/Create` schema | Exists -> Populate from `IFormFile.FileName` if omitted |
| `verificationStatus` | `string` (read-only) | Server-set | `Pending` \| `Verified` \| `Rejected` | `doctor/profile` (`Unverified` pill) | **MISSING in response DTO** -> Add server-managed field |

#### C. Pharmacist Registration (`TypeId = 3`) — `multipart/form-data` Additional Fields
Inherits Patient personal/location/password fields with `typeId = 3`, plus:
| Field | Type | Required | Description & Validation | Source | Current Backend Status & Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `license` | `string` | **Yes** | Syndicate / Ministry of Health Pharmacist License No. | `PharmacistService`, `ProfessionalInfoCard` | Exists in `Doctor/Create` -> Move to Pharmacist contract |
| `pharmacyName` | `string` | **Yes** | Affiliated Pharmacy Name (e.g., `Al Shifa Clinical Pharmacy`) | `ProfessionalInfoCard` (`609:12364`), `dispense` | **MISSING in Swagger DTOs** -> Add |
| `pharmacyType` | `string` | Optional | e.g., `Hospital & Community Clinical Dispensary` | `ProfessionalInfoCard` (`609:12364`) | **MISSING in Swagger DTOs** -> Add |
| `registrationId` | `string` | Optional | Pharmacy establishment registration ID (`PID-PHARM-...`) | `ProfessionalInfoCard` (`609:12364`) | **MISSING in Swagger DTOs** -> Add |
| `pharmacyAddress` | `string` | Optional | Branch street address (distinct from home address) | `ProfessionalInfoCard`, Patient OTC card | **MISSING in Swagger DTOs** -> Add |
| `pharmacyLicense` (or `medicalLicense`) | `file(binary)` | **Yes** | Pharmacy practice license PDF/PNG/JPG (`<= 10 MB`) | `PharmacistService`, `353:9639` | Fix `500` upload crash & store securely |
| `professionalID` | `file(binary)` | **Yes** | Pharmacist Syndicate ID PDF/PNG/JPG (`<= 10 MB`) | `PharmacistService`, `353:9639` | Fix `500` upload crash & store securely |

### 4.3 Unified Login Contract (`POST /api/v1/Users/Login`)

**Current Defect:** Live probes proved Patient login requires `loginType: 1` with **Phone** (Email and UserName fail HTTP `400 { code: 404 }`), while Doctor & Pharmacist require `Email` (`Phone` fails HTTP `400 { code: 404 }`), and `email`/`userName` return `null` inside `data`. Meanwhile `auth-service.ts` fails to pass `loginType` at all!

**Required Modification (`[MODIFICATION REQUIRED]`):**
- Support **Phone OR Email** in `userName` (or `identifier`) cleanly for **all roles** (`Patient`, `Doctor`, `Pharmacist`), OR keep `loginType` (`1=Patient, 2=Doctor, 3=Pharmacist`, optional if inferred or validated cleanly if provided) and resolve against normalized phone OR email!
- **Required Response `data` Shape (never return `password`):**
  ```json
  {
    "code": 200,
    "message": "Authenticated successfully",
    "data": {
      "userId": "215bf436-8084-47cb-8efd-d25983179c11",
      "pulseId": "PID-DOC-8842",
      "typeId": 2,
      "role": "Doctor",
      "nameEn": "Dr. Sherif Mansour",
      "nameAr": "د. شريف منصور",
      "email": "sherif.mansour@example.com",
      "phone": "01012345678",
      "userName": "sherif.mansour@example.com",
      "birthDate": "1985-04-12T00:00:00Z",
      "genderTypeId": 1,
      "bloodTypeId": 7,
      "nationalId": "28504120101234",
      "address": "Cairo Medical District, Egypt",
      "verificationStatus": "Verified",
      "specialty": "Cardiology",
      "license": "EMS-884201",
      "hospitalAffiliation": "Dar Al Fouad Hospital",
      "token": "<JWT_REDACTED>",
      "expiresAt": "2026-11-27T10:45:28Z"
    }
  }
  ```
- **Example Doctor Registration (`POST /api/v1/Registration/Registration`, `multipart/form-data`) & Fixed Response:**
  - Form Parts: `NameEn="Dr. Laila Mostafa"`, `NameAr="د. ليلى مصطفى"`, `Email="laila.mostafa@example.com"`, `Phone="01011223344"`, `Password="<PASSWORD_REDACTED>"`, `NationalId="28805120101234"`, `BirthDate="1988-05-12T00:00:00Z"`, `TypeId="2"`, `GenderTypeId="2"`, `CountryId="1"`, `StateId="1"`, `CityId="10"`, `License="EMS-284761"`, `Specialty="Endocrinology"`, `HospitalAffiliation="Dar Al Fouad Hospital"`, `AgreedToTerms="true"`, `MedicalLicense=@license.pdf`, `ProfessionalID=@syndicate_id.pdf`.
  ```json
  {
    "code": 200,
    "message": "Registered successfully",
    "data": {
      "id": "215bf436-8084-47cb-8efd-d25983179c11",
      "userId": "215bf436-8084-47cb-8efd-d25983179c11",
      "pulseId": "PID-DOC-2847",
      "typeId": 2,
      "role": "Doctor",
      "nameEn": "Dr. Laila Mostafa",
      "email": "laila.mostafa@example.com",
      "phone": "01011223344",
      "verificationStatus": "Pending",
      "license": "EMS-284761",
      "specialty": "Endocrinology",
      "medicalLicenseName": "license.pdf",
      "medicalLicenseNamePath": "/api/v1/Files/file_lic_991/download",
      "professionalIDName": "syndicate_id.pdf",
      "professionalIDNamePath": "/api/v1/Files/file_pid_992/download"
    }
  }
  ```
- **Required HTTP Error Examples:**
  - Bad password or unknown account -> **`401 Unauthorized`**:
    ```json
    { "code": 401, "errorCode": "INVALID_CREDENTIALS", "message": "Invalid phone/email or password.", "errors": null }
    ```
  - Duplicate account during registration -> **`409 Conflict`**:
    ```json
    { "code": 409, "errorCode": "DUPLICATE_EMAIL", "message": "An account with this email already exists.", "errors": { "email": ["Already registered"] } }
    ```

### 4.4 Practitioner Profile, Verification Documents & Account Deletion
- **`GET /api/v1/Doctor/getById?id={id}` & `[PROPOSED] GET /api/v1/Pharmacist/getById?id={id}`:**
  - Must return full profile fields (`userId`, `pulseId`, `specialty`, `professionalTitle`, `license`, `hospitalAffiliation`, `clinicPhone`, `verificationStatus`, and for pharmacists `pharmacyName`, `pharmacyType`, `registrationId`, `pharmacyAddress`), plus an array `verificationDocuments[]` (`{ documentId, documentType, title, fileName, fileSizeBytes, status, referenceCode, notes, uploadedAt, downloadUrl }`) needed by `/doctor/profile` (`DEFAULT_DOCTOR_DOCS`).
- **Update Endpoints (`POST /api/v1/Patient/Update`, `POST /api/v1/Doctor/Update`, `[PROPOSED] POST /api/v1/Pharmacist/Update`):**
  - Preserve `userId`, `typeId`, `passwordHash`, and KYC documents when scalar profile fields are updated (`Personal Information`, `Contact Information`, `Professional Information`). File uploads/replacements should use dedicated **Section 9** document endpoints rather than stuffing raw binary fields into JSON DTOs (`UserAddUpdateDoctorDTO` currently puts `string($binary)` inside `application/json`!).
- **Self-Service Account Deletion (`[PROPOSED] DELETE /api/v1/Account` or existing `/delete`):**
  - Both `/doctor/profile` (`Figma 353:11290` / `423:5484`) and `/pharmacist/profile` include a "Delete Account" confirmation modal. Backend must enforce authenticated self-ownership (optionally password re-confirmation) and document soft-delete / anonymization policy under Egyptian Law `151/2020` (preserving signed clinical prescriptions/diagnoses issued to patients while deactivating practitioner login and revoking active consent/tokens).

---

## Section 5 — Patient Medical Information DTO & CRUD Specification

Currently, all four active patient medical info tables (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`) share the exact same 4-column DTO (`id`, `name`, `patientId`, `date`). Meanwhile Figma screens (`299:1643`, `299:2392`, `567:2221`, `299:3002`) require structured clinical attributes, plus `EmergencyContact` crashes `500`, and `BloodType`/`GenderType` lookups are missing/crashing.

### 5.1 Allergies (`AllergyMenu` -> `AllergyMenuDTO`)

| Field | Type | Required | Description | Source (Figma / FE / BE) | Backend Action Required |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `integer(int32)` | Auto (Req on Update) | Record PK | Current `AllergyMenuDTO` | Keep |
| `patientId` | `string(guid)` | **Yes** (Server-bound for Patient) | Owning Patient GUID | Current `AllergyMenuDTO` | Enforce ownership / consent + fix `Filter.PatientId` |
| `name` | `string` | **Yes** | Allergen name (e.g., `Penicillin`, `Dust Mites`) | `AllergyMenuDTO`, Figma `299:2549` | Keep + non-empty validation |
| `allergyCategory` | `string` | Optional (Recommended) | `Drug` \| `Food` \| `Environmental` \| `Other` | Figma `299:2552` (`Drug allergy`) | **[MODIFICATION REQUIRED]** Add |
| `reactionType` | `string` | Optional | Short reaction tag (`Anaphylaxis`, `Hives`, `Rhinitis`) | Figma `299:2558` (`REACTION TYPE`), `Pharmacist` | **[MODIFICATION REQUIRED]** Add |
| `reactionDescription` | `string` | Optional | Symptom description (`Breathing difficulty, swelling and hives.`) | Figma `299:2559` | **[MODIFICATION REQUIRED]** Add |
| `severity` | `string` | **Yes** (Default `Moderate`) | `Mild` \| `Moderate` \| `Severe` \| `Life-threatening` | `PatientHealthInfoModal`, Figma `299:2562` | **[MODIFICATION REQUIRED]** Add |
| `emergencyWarning` | `string` | Optional | Explicit contraindication warning callout | Figma `299:2564` (`Do not administer penicillin`) | **[MODIFICATION REQUIRED]** Add |
| `clinicalStatus` | `string` | Optional | `Confirmed` \| `Suspected` \| `Resolved` | Figma `299:2552` | **[MODIFICATION REQUIRED]** Add |
| `verificationSource` | `string` | Optional | `Patient-reported` \| Clinician/Facility name | Figma `299:2392` (`Source`, `Review`) | **[MODIFICATION REQUIRED]** Add |
| `date` | `string(date-time)` | **Yes** | Documented / onset date | `AllergyMenuDTO` | Keep (fix `0001-01-01` defaults) |
| `updatedAt` / `updatedByRole` | `string` | Read-only (Server-set) | Audit metadata for history button (`View History`) | Figma `299:2554` | **[MODIFICATION REQUIRED]** Add audit fields |

- **Example Request (`POST /api/v1/AllergyMenu/Create`):**
```json
{
  "patientId": "186bf449-5ffe-4072-bb74-e87c8961c6f5",
  "name": "Penicillin",
  "allergyCategory": "Drug",
  "reactionType": "Anaphylaxis",
  "reactionDescription": "Breathing difficulty, swelling and hives.",
  "severity": "Severe",
  "emergencyWarning": "Do not administer penicillin and penicillin-class antibiotics.",
  "clinicalStatus": "Confirmed",
  "verificationSource": "Dr. Sherif Mansour • Confirmed in clinical record",
  "date": "2025-01-10T00:00:00Z"
}
```

### 5.2 Chronic Conditions (`ChronicDiseases` -> `ChronicDiseasesDTO`)

| Field | Type | Required | Description | Source (Figma / FE / BE) | Backend Action Required |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | Auto | Record PK | `ChronicDiseasesDTO` | Keep |
| `patientId` | `string(guid)` | **Yes** | Owning Patient GUID | `ChronicDiseasesDTO` | Enforce auth + `Filter.PatientId` |
| `name` | `string` | **Yes** | Condition name (`Mild Hypertension`, `Asthma (Mild Intermittent)`) | `ChronicDiseasesDTO`, Figma `299:1803` | Keep |
| `clinicalStatus` | `string` | **Yes** | `Active Follow-up` \| `Seasonal Trigger` \| `Controlled` \| `Remission` | `PatientHealthInfoModal`, Figma `299:1806` | **[MODIFICATION REQUIRED]** Add |
| `diagnosedDate` (or `date`) | `string(date-time)` | **Yes** | Diagnosis date (`Jan 2025`) | Figma `299:1808`, `ChronicDiseasesDTO.date` | Keep `date` + alias/clarity |
| `primaryPhysician` | `string` | Optional | Managing physician (`Dr. Sherif Mansour`) | Figma `299:1808` | **[MODIFICATION REQUIRED]** Add |
| `assignedTherapy` | `string` | Optional | Linked therapy summary (`Lisinopril 10mg — 1 tablet daily`) | Figma `299:1836` | **[MODIFICATION REQUIRED]** Add |
| `triggers` | `string[]` | Optional | Trigger tags (`["Cold Weather", "Dust & Pollen", "Vigorous Cardio"]`) | Figma `299:1643` | **[MODIFICATION REQUIRED]** Add JSON/child table |
| `emergencyProtocol` | `string` | Optional | Emergency/relief action (e.g., `Ventolin Inhaler 100mcg...`) | Figma `299:1643` | **[MODIFICATION REQUIRED]** Add |
| `latestReadingValue` | `string` | Optional | Latest home/clinical metric (`128/82`) `[REQUIRES BUSINESS CONFIRMATION]` | Figma `299:1817` (`LATEST READING`) | Add nullable OR separate `VitalReadings` table if live device telemetry is planned |
| `latestReadingUnit` | `string` | Optional | Metric unit (`mmHg`) | Figma `299:1822` | Add nullable |
| `latestReadingStatus` | `string` | Optional | `Normal Controlled` \| `Elevated` | Figma `299:1826` | Add nullable |
| `connectedDeviceName` | `string` | Optional | Telemetry device name (`Omron Evolv BP7000`) | Figma `299:1827` | Add nullable (`[REQUIRES BUSINESS CONFIRMATION]` for hardware sync scope) |
| `verificationSource` | `string` | Optional | Registry / diagnostic center verification string | Figma `299:1643` (`Verified through: Spirometry...`) | **[MODIFICATION REQUIRED]** Add |

- **Example Response (`GET /api/v1/ChronicDiseases/GetAll?Filter.PatientId=...`):**
```json
{
  "code": 200,
  "data": {
    "pageNumber": 1,
    "pageSize": 20,
    "totalCount": 1,
    "result": [
      {
        "id": 15,
        "patientId": "186bf449-5ffe-4072-bb74-e87c8961c6f5",
        "name": "Mild Hypertension",
        "clinicalStatus": "Active Follow-up",
        "date": "2025-01-15T00:00:00Z",
        "primaryPhysician": "Dr. Sherif Mansour",
        "assignedTherapy": "Lisinopril 10mg (1 tablet daily, Morning)",
        "triggers": [],
        "emergencyProtocol": null,
        "latestReadingValue": "128/82",
        "latestReadingUnit": "mmHg",
        "latestReadingStatus": "Normal Controlled",
        "connectedDeviceName": "Omron Evolv BP7000",
        "verificationSource": "Clinic Cardiology Record"
      }
    ]
  }
}
```

### 5.3 Current Medications (`CurrentMedications` -> `CurrentMedicationsDTO`)

| Field | Type | Required | Description | Source | Backend Action Required |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | Auto | Record PK | `CurrentMedicationsDTO` | Keep |
| `patientId` | `string(guid)` | **Yes** | Owning Patient GUID | `CurrentMedicationsDTO` | Enforce auth + `Filter.PatientId` |
| `name` | `string` | **Yes** | Drug name (`Lisinopril`, `Ventolin Inhaler`) | `CurrentMedicationsDTO`, Figma `567:2372` | Keep |
| `dosage` | `string` | **Yes** | Strength & form (`10 mg tablet`, `100 mcg per puff`) | `types.ts`, Figma `567:2387` | **[MODIFICATION REQUIRED]** Add |
| `dosePerUse` | `string` | Optional | Amount per dose (`1 tablet per dose`, `2 puffs per dose`) | Figma `567:2389` | **[MODIFICATION REQUIRED]** Add |
| `frequency` | `string` | **Yes** | Schedule (`Once daily • Morning`, `PRN • As needed`) | `types.ts`, Figma `567:2394` | **[MODIFICATION REQUIRED]** Add |
| `route` | `string` | Optional | `Oral` \| `Inhaled` \| `Topical` \| `Injection` | Figma `567:2377` (`Oral medication`) | **[MODIFICATION REQUIRED]** Add |
| `indication` | `string` | Optional | Associated condition (`Mild hypertension`) | Figma `567:2377` | **[MODIFICATION REQUIRED]** Add |
| `therapyType` | `string` | Optional | `Long-Term Maintenance` \| `PRN Relief` \| `Acute Course` | Figma `567:2375` | **[MODIFICATION REQUIRED]** Add |
| `administrationInstructions` | `string` | Optional | Detailed dosing guidance (`Take 1 tablet daily with a meal.`) | Figma `567:2401` | **[MODIFICATION REQUIRED]** Add |
| `prescribingDoctor` | `string` | Optional | Assigned physician name | Figma `567:2405` | **[MODIFICATION REQUIRED]** Add |
| `dispensingPharmacy` | `string` | Optional | Last synced pharmacy (`El-Ezaby Pharmacy`) | Figma `567:2405` | **[MODIFICATION REQUIRED]** Add |
| `prescriptionStatus` | `string` | Optional | `Ongoing` \| `Auto-Renewing` \| `Completed` \| `Stopped` | Figma `567:2415` | **[MODIFICATION REQUIRED]** Add |
| `linkedPrescriptionId` | `integer?` | Optional | FK to `Prescription.id` if originating from e-Rx | System traceability | Add nullable FK |
| `date` | `string(date-time)` | **Yes** | Start / recorded date | `CurrentMedicationsDTO` | Keep |

- **Example Request (`POST /api/v1/CurrentMedications/Create`):**
```json
{
  "patientId": "186bf449-5ffe-4072-bb74-e87c8961c6f5",
  "name": "Lisinopril",
  "dosage": "10 mg tablet",
  "dosePerUse": "1 tablet per dose",
  "frequency": "Once daily • Morning",
  "route": "Oral",
  "indication": "Mild hypertension",
  "therapyType": "Long-Term Maintenance",
  "administrationInstructions": "Take 1 tablet daily with a meal.",
  "prescribingDoctor": "Dr. Sherif Mansour",
  "prescriptionStatus": "Ongoing",
  "date": "2025-01-15T00:00:00Z"
}
```

### 5.4 Previous Surgical Procedures (`PreviousSurgicalProcedures` -> `PreviousSurgicalProceduresDTO`)

| Field | Type | Required | Description | Source | Backend Action Required |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | Auto | Record PK | `PreviousSurgicalProceduresDTO` | Keep |
| `patientId` | `string(guid)` | **Yes** | Owning Patient GUID | `PreviousSurgicalProceduresDTO` | Enforce auth + `Filter.PatientId` |
| `name` | `string` | **Yes** | Procedure name (`Appendectomy`) | Figma `299:3159` | Keep |
| `date` | `string(date-time)` | **Yes** | Exact procedure date (`18 Jun 2018`) | Figma `299:3162` | Keep |
| `surgicalTechnique` | `string` | Optional | e.g., `Laparoscopic surgery` | Figma `299:3162` | **[MODIFICATION REQUIRED]** Add |
| `hospitalName` | `string` | Optional | Performing facility (`Cairo University Hospitals`) | Figma `299:3168` | **[MODIFICATION REQUIRED]** Add |
| `hospitalDepartment` | `string` | Optional | City / Department (`Cairo, Egypt • General Surgery`) | Figma `299:3169` | **[MODIFICATION REQUIRED]** Add |
| `operatingSurgeon` | `string` | Optional | Surgeon name (`Dr. Mohamed Adel`) | Figma `299:3172` | **[MODIFICATION REQUIRED]** Add |
| `surgeonTitle` | `string` | Optional | Title (`Consultant General Surgeon`) | Figma `299:3173` | **[MODIFICATION REQUIRED]** Add |
| `reasonForSurgery` | `string` | Optional | Primary indication (`Acute appendicitis`) | Figma `299:3177` | **[MODIFICATION REQUIRED]** Add |
| `recoveryStatus` | `string` | Optional | `Fully recovered` \| `Complications` \| `Ongoing rehab` | Figma `299:3161` | **[MODIFICATION REQUIRED]** Add |
| `recoveryNotes` | `string` | Optional | Post-op summary & follow-up status | Figma `299:3183`, `299:3186` | **[MODIFICATION REQUIRED]** Add |

- **Example Request (`POST /api/v1/PreviousSurgicalProcedures/Create`):**
```json
{
  "patientId": "186bf449-5ffe-4072-bb74-e87c8961c6f5",
  "name": "Appendectomy",
  "date": "2018-06-18T00:00:00Z",
  "surgicalTechnique": "Laparoscopic surgery",
  "hospitalName": "Cairo University Hospitals",
  "hospitalDepartment": "Cairo, Egypt • General Surgery",
  "operatingSurgeon": "Dr. Mohamed Adel",
  "surgeonTitle": "Consultant General Surgeon",
  "reasonForSurgery": "Acute appendicitis",
  "recoveryStatus": "Fully recovered",
  "recoveryNotes": "Post-operative review completed. Wounds healed."
}
```

### 5.5 Emergency Contacts (`EmergencyContact` -> `EmergencyContactDTO`)

**Confirmed Defect:** `POST /api/v1/EmergencyContact/Create` currently crashes with HTTP **`500`** on valid input. Also DTO property `relationShip` has camelCase typo.

| Field | Type | Required | Description | Source | Backend Action Required |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | Auto | Contact PK | `EmergencyContactDTO` | Fix `500` crash on Create |
| `patientId` | `string(guid)` | **Yes** | Owning Patient GUID | `EmergencyContactDTO` | Enforce Patient ownership + fix `Filter.PatientId` |
| `name` | `string` | **Yes** | Contact full name | `emergency-contact-modal.tsx` | Validate non-empty |
| `phoneNumber` | `string` | **Yes** | Valid phone number (Egyptian mobile or landline) | `emergency-contact-modal.tsx` | Validate format |
| `relationship` (`relationShip`) | `string` | **Yes** | `Parent` \| `Spouse` \| `Sibling` \| `Child` \| `Friend` \| `Other` | Figma `299:6539` (`Relationship choices`) | Support canonical `relationship` (accept `relationShip` alias during transition) |
| `isPrimary` | `boolean` | Optional (Default `false`) | Primary emergency contact flag | Profile UX | Add |
| `date` | `string(date-time)` | **Yes** (Server-default `UtcNow` if omitted) | Created/updated timestamp | `EmergencyContactDTO` | Default server-side if omitted |

- **Example Request (`POST /api/v1/EmergencyContact/Create`):**
```json
{
  "patientId": "186bf449-5ffe-4072-bb74-e87c8961c6f5",
  "name": "Mona Hassan",
  "phoneNumber": "01099887766",
  "relationship": "Spouse",
  "isPrimary": true
}
```

### 5.6 Blood Type & Gender Reference Endpoints & Quick-Health Sync Rule
- **`[PROPOSED] GET /api/v1/BloodType/GetAll`:** Called by `reference-service.ts` (`getBloodTypes()`) and currently `404 Not Found`. Return `BloodTypeDTO[]`: `{ id, nameAr, nameEn, code }` seeded for `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`.
- **`[PROPOSED] GET /api/v1/GenderType/GetAll`:** Return `{ id, nameAr, nameEn }` for `1=Male/ذكر`, `2=Female/أنثى`.
- **Important Behavioral Constraint on Nested Medical Collections in `Patient/Update`:** Frontend `PatientHealthInfoModal` allows quick-editing `birthDate`, `bloodTypeId`, and adding/removing tags for conditions/allergies/medications. Backend `Patient/Update` must **NOT** accidentally wipe existing clinical child tables if `allergyMenu`/`chronicDiseases`/etc. are omitted (`null`) in a partial profile update — only replace collections if an explicit `syncMedicalCollections` endpoint is called, OR prefer individual entity CRUD (`AllergyMenu/*`, `ChronicDiseases/*`, etc.) for medical items and keep `Patient/Update` focused on demographic/profile columns!

---

## Section 6 — Medical Records & Clinical Workflows Specification

### 6.1 Lab Tests & Biomarkers (`/api/v1/LabTests`)

**Current Backend Gap:** `LabTestsDTO` is flat (`{ id, patientId, doctorId, name, description, note, results, statusId, labName, labDescription, labDoctorName, date }`), returning `403` to Doctors, and cannot store multi-marker panels (`HbA1c`, `CBC`, `Lipid Profile` rows with values, reference intervals, and Abnormal/Borderline flags) or signed PDF reports seen in Figma `568:3272` and `652:2496`.

| Field | Type | Required | Description | Source | Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | Auto | PK | `LabTestsDTO` | Keep |
| `recordCode` | `string` | Server-set | e.g., `LAB-2025-0212` or `REQ-1028-01` | `patient-medical-records-workspace.tsx`, `583:6369` | Add |
| `patientId` | `string(guid)` | **Yes** | Patient GUID | `LabTestsDTO` | Enforce consent & `Filter.PatientId` |
| `doctorId` | `string(guid)` | **Yes** (from JWT) | Requesting Doctor GUID | `LabTestsDTO`, `652:2496` | Bind from JWT; fix `Filter.DoctorId` |
| `name` | `string` | **Yes** | Test / Panel title (`HbA1c + Comprehensive Metabolic Panel`) | `652:2496` (`Tests / biomarkers *`) | Keep |
| `priority` | `string` | **Yes** | `Routine` \| `Priority` \| `STAT` | `652:2496` (`Priority *`) | **[MODIFICATION REQUIRED]** Add |
| `clinicalIndication` (`description`) | `string` | **Yes** (Order) | Reason / symptoms / diagnosis for testing | `652:2496` (`Clinical indication *`) | Rename/alias `description` |
| `labName` | `string` | Optional | Preferred or performing lab (`Al Borg Diagnostics`) | `LabTestsDTO`, `652:2496` | Keep |
| `labBranch` (`labDescription`) | `string` | Optional | Facility branch / details (`Maadi Branch`) | Figma `568:3272` | Keep/clarify |
| `labDoctorName` | `string` | Optional | Pathologist / verifying lab clinician | `LabTestsDTO` | Keep |
| `status` / `statusId` | `integer` / `enum` | **Yes** | `1=Pending` \| `2=InProgress` \| `3=Final/Completed` \| `4=Cancelled` | Figma `583:6369`, `544:1433` | Seed status enum clearly |
| `orderedAt` (`date`) | `string(date-time)` | **Yes** | Order timestamp | `LabTestsDTO` | Keep |
| `collectedAt` | `string(date-time)?` | Optional | Specimen collection timestamp | Figma `544:1433` | Add |
| `dueByDate` | `string(date-time)?` | Optional | Requested completion date (e.g., `By 21 Jan 2027`) | Figma `583:6369` | Add |
| `results` | `string?` | Optional | Overall summary string (backward compatible) | `LabTestsDTO` | Keep |
| `biomarkers` | `LabBiomarkerDTO[]` | Optional | Child panel lines: `{ markerName, resultValue, numericValue?, unit, referenceRange, flag: "Normal"\|"Borderline"\|"Abnormal" }` | Figma `568:3272`, `544:1433` | **[MODIFICATION REQUIRED]** Add child collection |
| `attachments` | `AttachmentRefDTO[]` | Optional | Uploaded signed lab PDF file references | Figma `568:3272` (`PDF`) | **[MODIFICATION REQUIRED]** Link `Files` service |

- **Example Request (`POST /api/v1/LabTests/Create` — Doctor Lab Order):**
```json
{
  "patientId": "186bf449-5ffe-4072-bb74-e87c8961c6f5",
  "name": "HbA1c + Comprehensive Metabolic Panel",
  "priority": "Routine",
  "clinicalIndication": "Quarterly glycemic control review for Type 2 diabetes.",
  "labName": "Al Borg Laboratories",
  "labBranch": "Maadi Branch",
  "statusId": 1,
  "dueByDate": "2027-01-21T00:00:00Z",
  "note": "Fasting not strictly required for HbA1c; fast 8h if glucose included."
}
```

### 6.2 Radiology & Imaging (`/api/v1/RadiologyTests`)

**Current Backend Gap:** `RadiologyTestsDTO` lacks `modality`, `bodyArea`, `priority`, separate `findings` vs `impression`, facility verification hash, radiologist license, and attachments for **both signed PDF reports and `.dcm` DICOM imaging studies** (`666:3126`, `544:2292`).

| Field | Type | Required | Description | Source | Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | Auto | PK | `RadiologyTestsDTO` | Keep |
| `studyCode` | `string` | Server-set | e.g., `RAD-2025-0842` / `XR-2024-884` | Figma `666:3126` | Add |
| `patientId` | `string(guid)` | **Yes** | Patient GUID | `RadiologyTestsDTO` | Enforce consent & `Filter.PatientId` |
| `doctorId` | `string(guid)` | **Yes** (from JWT) | Requesting Doctor GUID | `RadiologyTestsDTO` | Bind from JWT & fix `Filter.DoctorId` |
| `modality` | `string` | **Yes** | `X-ray (DR)` \| `Ultrasound with Doppler` \| `CT Scan` \| `MRI` | `544:2292` (`Imaging modality *`) | **[MODIFICATION REQUIRED]** Add |
| `bodyArea` (`name`) | `string` | **Yes** | Body region/view (`Chest · PA & lateral`, `Lumbar Spine`) | `544:2292` (`Body area / examination *`) | Map cleanly to `name` / `bodyArea` |
| `priority` | `string` | **Yes** | `Routine` \| `Urgent` \| `STAT` | `544:2292` (`Priority *`) | **[MODIFICATION REQUIRED]** Add |
| `clinicalIndication` (`description`) | `string` | **Yes** | Clinical indication & contrast/safety notes | `544:2292` | Rename/alias `description` |
| `radiologyCenterName` | `string` | Optional | Imaging center (`Cairo Scan Diagnostic Imaging`) | `RadiologyTestsDTO`, `666:3126` | Keep |
| `radiologyDescription` | `string` | Optional | Center branch / address | `RadiologyTestsDTO`, `666:3126` | Keep |
| `radiologyDoctorName` | `string` | Optional | Reporting radiologist (`Dr. Nadia Ali`) | `RadiologyTestsDTO`, `666:3126` | Keep |
| `radiologistLicense` | `string` | Optional | e.g., `RAD-7821` | Figma `666:3126` | Add |
| `findings` | `string?` | Optional | Detailed radiologist anatomical findings | Figma `666:3126` | Separate from `results` |
| `impression` (`results`) | `string?` | Optional | Final clinical impression | Figma `666:3126` | Keep `results` alias |
| `statusId` | `integer` | **Yes** | `1=Ordered/Pending` \| `2=Completed` \| `3=Final` | Figma `666:3126` | Seed status enum |
| `examinationTimestamp` (`date`) | `string(date-time)` | **Yes** | Study date/time | `RadiologyTestsDTO`, `666:3126` | Keep |
| `reportFinalizedAt` | `string(date-time)?` | Optional | Report sign-off timestamp | Figma `666:3126` | Add |
| `attachments` | `AttachmentRefDTO[]` | Optional | Signed PDF report + DICOM `.dcm` studies + gallery images | Figma `666:3126` (`380 KB PDF`, `14.2 MB .dcm`) | **[MODIFICATION REQUIRED]** Link `Files` service + Add Comment / Upload Images |

### 6.3 Medical Diagnoses (`/api/v1/MedicalDiagnoses`)

**`[CONFIRMED DEFECT / SCHEMA CONTAMINATION]`:** `MedicalDiagnosesDTO` contains completely wrong copy-pasted properties: `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`! Meanwhile Figma (`544:3152`) requires ICD-10 code, clinical status (`Active` vs `Resolved`), diagnosing clinician, clinic/hospital facility, and assessment/treatment/follow-up plan.

| Field | Type | Required | Description | Source | Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | Auto | PK | `MedicalDiagnosesDTO` | Keep |
| `diagnosisCode` | `string` | Server-set | e.g., `DX-2025-01` | `workspace.tsx` | Add |
| `patientId` | `string(guid)` | **Yes** | Patient GUID | `MedicalDiagnosesDTO` | Enforce consent & `Filter.PatientId` |
| `doctorId` | `string(guid)` | **Yes** (from JWT) | Diagnosing doctor GUID | `MedicalDiagnosesDTO`, `544:3152` | Bind from JWT & fix `Filter.DoctorId` |
| `name` | `string` | **Yes** | Diagnosis title (`Mild hypertension`, `Type 2 diabetes mellitus`) | `MedicalDiagnosesDTO`, `544:3152` | Keep |
| `icd10Code` | `string` | Optional (Strongly Recommended) | Standard ICD-10 code (e.g., `E11.9`, `I10`) | `544:3152` (`Diagnosis / ICD code *`), `patient/[id]` | **[MODIFICATION REQUIRED]** Add |
| `clinicalStatus` (`statusId`) | `integer` / `string` | **Yes** | `1=Active` \| `2=Resolved` | `544:3152` (`Clinical status *`) | Map cleanly to `Active`/`Resolved` |
| `diagnosingDoctorName` | `string` | Server-hydrated | Clinician full name (`Dr. Sherif Mansour`) | `544:3152`, `workspace.tsx` | Hydrate from `doctorId` |
| `facilityName` | `string` | Optional | Hospital / clinic name | `workspace.tsx` | **[MODIFICATION REQUIRED]** Replace `pharmacyName`! |
| `assessmentAndNotes` (`note`) | `string` | **Yes** | Assessment, treatment & follow-up rationale | `544:3152` | Alias/keep `note` |
| `followUpPlan` (`results`) | `string` | Optional | Follow-up timing (`Review in 3 months.`) | `workspace.tsx`, `544:3152` | Clarify `followUpPlan` |
| `date` | `string(date-time)` | **Yes** | Diagnosis date | `544:3152` (`Diagnosis date *`) | Keep |
| `linkedVisitId` | `integer?` | Optional | Linked consultation ID (`VIS-*`) | `VisitHistoryTab` | Add nullable FK |
| ~~`pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`~~ | — | **REMOVE** | Erroneous copy-paste from `OTC` controller | Live Swagger `MedicalDiagnosesDTO` | **DEPRECATE / REMOVE** |

### 6.4 Medical History Consolidation (`MedicalHistory` vs `PastMedicalHistory`)

**`[CONFIRMED DEFECT + OVERLAP]`:** Two overlapping controllers exist for prior resolved illnesses (`Pneumonia`, `Concussion` in Figma `299:3677`):
1. `PastMedicalHistory` uses `userId` (instead of `patientId`), has only `{ id, name, userId, date }`, and **crashes `500`** on `Create`.
2. `MedicalHistory` returns `403` and also contains erroneous `pharmacyName/pharmacyDescription/pharmacyDoctorName`.

- **Required Consolidation:**
  - Standardize on `/api/v1/MedicalHistory/*` (and **deprecate** `PastMedicalHistory` once `Patient.pastMedicalHistory` maps cleanly).
  - `[REQUIRES BUSINESS CONFIRMATION]`: Confirm whether patients may self-add historical episodes (`authoredByRole = Patient`, e.g., via `PatientHealthInfoModal`) vs only clinicians recording verified episodes (`299:3677` shows `Dr. Omar Farouk • Internal Medicine`). Supporting `doctorId` as **nullable** (`authoredByRole: Patient | Doctor`) cleanly accommodates both flows!
  - **Cleaned `MedicalHistoryDTO` Fields:** `id`, `patientId`, `doctorId` (nullable), `clinicianName`, `specialty`, `conditionName` (`name`), `conditionSummary` (`description`, e.g., right lower-lobe pneumonia), `treatmentSummary`, `recoverySummary`, `status` (`Recovered` | `Resolved` | `Monitoring`), `startDate`, `endDate`, `attachments[]` (uploaded PDF). Remove `pharmacy*` fields.

### 6.5 Doctor Visits / Clinical Consultations & Follow-Ups (`[PROPOSED]`)

Currently **100% missing** from Swagger, blocking `VisitHistoryTab` (`583:5639`), `ClinicalFollowupTab` (`583:6260`), and `New Clinical Consultation` modal (`550:1659` / `666:3403`).

- **Proposed Endpoints:**
  - `GET /api/v1/Consultations/GetAll?Filter.PatientId=...&Filter.DoctorId=...`
  - `GET /api/v1/Consultations/getById?id=...`
  - `POST /api/v1/Consultations/Create` (Doctor with active `Edit` consent)
  - `GET /api/v1/FollowUps/GetAll?Filter.PatientId=...&Filter.DoctorId=...` (or embedded inside `Consultations`)
- **`ConsultationDTO` Schema:**
  - `id` (`int`), `visitCode` (`VIS-1028`), `patientId` (`guid`), `doctorId` (`guid`), `doctorName` (`string`), `facilityName` (`string`), `consultationType` (`In-person Follow-up Visit` | `Initial Comprehensive Consultation` | `Telehealth Diagnostic Review`), `visitDateTime` (`date-time`), `chiefComplaintSymptoms` (`string`), `diagnosisSummary` (`string`), `icd10Code` (`string`), `clinicalNotes` (`string`), `recommendations` (`string`), `nextAppointmentDateTime` (`date-time?`), `footerSummary` (`string`), `signedAt` (`date-time`), `linkedPrescriptionIds` (`int[]`), `linkedOrderIds` (`object[]`).
- **`FollowUpItemDTO` Schema (for `ClinicalFollowupTab`):**
  - `id` (`int`), `patientId` (`guid`), `doctorId` (`guid`), `linkedVisitId` (`int?`), `category` (`NextConsultation` | `PendingLab` | `MonitoringInstruction` | `Surveillance`), `badgeLabel`, `title`, `description`, `targetRange`, `dueByDate` (`date-time?`), `status` (`Active` | `Completed` | `Overdue`).

### 6.6 Multi-Item Prescriptions (`/api/v1/Prescription`)

**Current Backend Gap:** `PrescriptionDTO` only stores a single flat string `name` + `description` + `note` + `results`, zero medication array, zero expiration date, zero fulfillment status (`Pending` | `PartiallyDispensed` | `Dispensed` | `Expired`), and zero link to dispensing events.

- **`[MODIFICATION REQUIRED]` — Redesigned `PrescriptionDTO` (Header + Child Medications):**

| Field | Type | Required | Description | Source |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | Auto | PK | `PrescriptionDTO` |
| `rxNumber` | `string` | Server-set | Human-readable Rx reference (`RX-2026-9042`) | Figma `609:10893`, `564:1662` |
| `patientId` | `string(guid)` | **Yes** | Patient GUID | `PrescriptionDTO` |
| `doctorId` | `string(guid)` | **Yes** (from JWT) | Prescribing Doctor GUID | `PrescriptionDTO`, `584:7348` |
| `doctorName` / `doctorSpecialty` / `clinicName` | `string` | Server-hydrated | Displayed in Patient & Pharmacist views | Figma `584:7348`, `609:10893` |
| `issueDate` (`date`) | `string(date-time)` | **Yes** | Prescription date | `584:7348` (`Prescription date *`) |
| `expirationDate` | `string(date-time)` | **Yes** (e.g., `+30 days` default) | Rx validity expiry | Figma `609:10893` |
| `status` | `string` | Server-managed | `Pending` \| `PartiallyDispensed` \| `Completed` \| `Expired` \| `Cancelled` | Figma `609:10815` tabs |
| `linkedVisitId` | `integer?` | Optional | Linked consultation `VIS-*` | Figma `583:5512` (`Related visit`) |
| `generalNotes` (`note`) | `string?` | Optional | Overall Rx clinical note | `PrescriptionDTO` |
| `medications` | `PrescriptionItemDTO[]` | **Yes** (`>= 1` item) | Nested medication line items | `CreateNewPrescriptionForm` |

- **`PrescriptionItemDTO` Fields (per item):**
  - `lineItemId` (`int`), `medicationName` (`string`, req), `activeIngredient` (`string?`), `dosage` (`string`, req — e.g. `500 mg` or `1 capsule`), `quantity` (`number` or `string`, req — e.g. `21`), `quantityUnit` (`string`, req — e.g. `capsules`), `frequency` (`string`, req — e.g. `Three times daily`), `duration` (`string`, req — e.g. `7 days`), `instructions` (`string`, req), `dispensedQuantity` (`number`, server-updated), `remainingQuantity` (`number`, computed), `lineStatus` (`Pending` | `PartiallyDispensed` | `Dispensed`).

- **Example Multi-Item Create Request (`POST /api/v1/Prescription/Create`):**
```json
{
  "patientId": "186bf449-5ffe-4072-bb74-e87c8961c6f5",
  "issueDate": "2026-11-12T09:00:00Z",
  "expirationDate": "2026-12-12T23:59:59Z",
  "linkedVisitId": 1028,
  "medications": [
    {
      "medicationName": "Amoxicillin 500 mg",
      "dosage": "1 capsule",
      "quantity": 21,
      "quantityUnit": "capsules",
      "frequency": "Three times daily",
      "duration": "7 days",
      "instructions": "Take after food. Complete the prescribed course."
    },
    {
      "medicationName": "Potassium chloride 10 mEq",
      "dosage": "1 tablet",
      "quantity": 14,
      "quantityUnit": "tablets",
      "frequency": "Once daily",
      "duration": "14 days",
      "instructions": "Take with food and a full glass of water. Do not crush."
    }
  ]
}
```

### 6.7 Prescription Dispensing (`[PROPOSED]`) & OTC Dispensing (`/api/v1/OTC`)

#### A. Prescription Dispensing Transactions (`[PROPOSED] POST /api/v1/Dispensing/Prescriptions`)
Required by `/pharmacist/dispense` Steps 0–2 (`609:11294`, `609:11520`, `609:11720`):
- **Request Fields:**
  - `prescriptionId` (`int`, req)
  - `alertsAcknowledged` (`boolean`, **MUST be `true`** when interaction/allergy warnings exist; pharmacist accountability!)
  - `safetyReviewNotes` (`string?`)
  - `items[]` (`>= 1` line): `{ lineItemId, action: "Dispense" | "Exclude", dispensedQuantity: number, exclusionReason?: string }`
- **Server Behavior:**
  - Extracts `dispensingPharmacistId` and `pharmacyName`/`pharmacyAddress` from the authenticated Pharmacist account (never spoofing a `doctorId`).
  - Validates `dispensedQuantity <= remainingQuantity` on non-expired prescriptions (`status != Expired`).
  - Updates `PrescriptionItemDTO.dispensedQuantity` & recalculates `Prescription.status` (`PartiallyDispensed` when any remaining > 0; `Completed` when all prescribed items fulfilled or formally closed).
  - Returns immutable Dispensing Receipt (`dispensingRef`, `prescriptionCreatorName`, `actualDispensingPharmacistName`, `pharmacistLicense`, `pharmacyName`, `dispensedAt`, `totalUnitsDispensed`, `safetyAlertsAcknowledged`).

#### B. OTC Dispensing (`/api/v1/OTC` -> `OTCDTO`)
Required by `/pharmacist/otc` (`609:10742`) and Patient OTC History (`526:10081`):
- **Confirmed Gaps:** Frontend `otc/page.tsx` currently sends `"patientId": "PT-10482"` and `"doctorId": "phm-current"` because no pharmacist search or `pharmacistId` field exists! Moreover `OTCDTO` uses `doctorId` instead of `pharmacistId`, lacks brand vs active ingredient, strength/form, counseling notes, symptoms, pharmacy address, and transaction reference.
- **Required Modifications to `OTCDTO`:**
  - Replace/augment `doctorId` with `pharmacistId` (`guid`, bound server-side from JWT!) and `dispensedByStaffName` / `staffRole` / `supervisingPharmacistLicense`.
  - Include `transactionReference` (`OTC-2026-...`), `medicationName` (`name`), `activeIngredient`, `strengthDosageForm`, `dispensedQuantity` (`number`), `quantityUnit`, `dosageInstructions`, `patientSymptoms`, `reasonForDispensing`, `counselingNotes`, `interactionAlertReviewed` (`boolean`), `pharmacyName`, `pharmacyAddress`, `pharmacyPhone`, `dispensedAt` (`date`).
  - Support multi-medication OTC orders (`items[]` matching `+ Add Another Medication` in `otc/page.tsx`!).

### 6.8 Medical Document & Binary Attachment Storage (`[PROPOSED]`)
All clinical uploads (`patient-medical-records-workspace.tsx` Modal C, Lab PDFs, Radiology PDFs & DICOM `.dcm`, Patient Medical History PDF, Doctor/Pharmacist KYC Verification Docs) require real storage:
- `[PROPOSED] POST /api/v1/Files/Upload` (`multipart/form-data`: `file`, `category`: `kyc_license | kyc_id | kyc_bundle | lab_report | radiology_pdf | radiology_dicom | medical_history | other`, optional `patientId`, `entityId`). Returns `{ fileId, fileName, contentType, sizeBytes, sha256Checksum, uploadedAt }`.
- `[PROPOSED] GET /api/v1/Files/{fileId}/download`: Validates caller auth + ownership or active patient consent covering the parent record's category before streaming file bytes or redirecting to short-lived signed Cloud Storage URL (`60–300s`). Enforce allowlist MIME check (`application/pdf`, `image/png`, `image/jpeg`, `application/dicom` / `.dcm`).

---

## Section 7 — Access Requests, Granular Permissions & Sharing Workflows

Currently `RequestsDTO` is only `{ id, patientId, doctorId, statusId, note, date }`. Figma (`423:4714`, `583:4969`, `583:5457`, `review-approve-modal.tsx`, `reject-request-modal.tsx`) requires fine-grained, enforceable patient consent aligned with **Egyptian Personal Data Protection Law No. 151/2020**.

### 7.1 Granular `Requests` Data Contract (`[MODIFICATION REQUIRED]`)

| Field | Type | Required | Description | Source (Figma / FE / BE) |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `integer` | Auto | Request PK | `RequestsDTO` |
| `requestReference` | `string` | Server-set | e.g., `REQ-2026-1042` | `review-approve-modal`, `583:4969` |
| `patientId` | `string(guid)` | **Yes** | Target Patient GUID | `RequestsDTO` |
| `requesterId` | `string(guid)` | **Yes** (from JWT) | Requesting Doctor or Pharmacist GUID (replace/alias `doctorId` to allow Pharmacist access requests too!) | `RequestsDTO` + `Patient Overview` |
| `requesterRole` | `string` | Server-set | `Doctor` \| `Pharmacist` | Role separation |
| `requesterName`, `requesterSpecialty`, `requesterHospital` | `string` | Server-hydrated | Provider identity shown to Patient | Figma `583:4969`, `review-approve-modal` |
| `permissionLevel` | `string` | **Yes** | `View` (read-only) \| `Edit` (view + add/update/upload in approved categories) | Figma `423:4741`, `583:4969`, `423:6554` |
| `requestedCategories` | `string[]` | **Yes** (`>= 1`) | Category keys: `conditions`, `allergies`, `medications`, `surgeries`, `lab_tests`, `radiology`, `prescriptions`, `diagnoses`, `medical_reports`, `otc_dispensing`, `consultations` | Figma `423:4714`, `workspace.tsx` |
| `approvedCategories` | `string[]` | Set on Approve | Subset of categories actually approved by Patient (`review-approve-modal`) | `review-approve-modal.tsx` |
| `approvedPermissionLevel` | `string?` | Set on Approve | Final level granted (`View` \| `Edit` — patient may downgrade `Edit` -> `View`!) | Security / least privilege |
| `reason` (`note`) | `string` | **Yes** | Clinical justification visible to patient | Figma `423:4714` |
| `statusId` / `status` | `integer` / `string` | Server-managed | `1=Pending` \| `2=Approved` \| `3=Rejected` \| `4=Revoked` \| `5=Expired` | `RequestsStatusType` + `RevokeAccessModal` |
| `rejectionReason` | `string?` | Optional (on Reject) | Patient's optional reason shown in `RejectRequestModal` | `reject-request-modal.tsx` |
| `decisionNote` | `string?` | Optional | Audit note upon approve/revoke | `doctor/access-requests` |
| `expiresAt` | `string(date-time)?` | Optional | Optional consent expiry window | `review-approve-modal.tsx` |
| `requestedAt` (`date`), `respondedAt`, `revokedAt` | `string(date-time)` | Server-set | Lifecycle audit timestamps | Figma `423:4714`, `583:5457` |

### 7.2 Consent Lifecycle Endpoints

| Action | Method & Endpoint | Caller Authorization | Validation & Side Effects |
| :--- | :--- | :--- | :--- |
| **Create Request** | `POST /api/v1/Requests/Create` | `Doctor` or `Pharmacist` (Verified) | Sets `requesterId` from JWT, forces `statusId = 1 (Pending)` (**never allow caller to self-approve `statusId = 2` on Create!**). Prevents duplicate open Pending requests for same requester+patient. |
| **List Requests** | `GET /api/v1/Requests/GetAll` | Patient (`patientId == me`) OR Doctor/Pharmacist (`requesterId == me`) | Filter strictly by caller identity + `Filter.StatusId`, `Filter.PermissionLevel`, `Filter.Search`, pagination. |
| **Approve Request** | `[PROPOSED] POST /api/v1/Requests/{id}/approve` | **Target Patient ONLY** | Replaces `GET PatientsRequetsApprove`. Body: `{ approvedCategories[], permissionLevel?, expiresAt?, decisionNote? }`. Requires status `== Pending`. |
| **Reject Request** | `[PROPOSED] POST /api/v1/Requests/{id}/reject` | **Target Patient ONLY** | Body: `{ rejectionReason? }`. Requires status `== Pending`. |
| **Revoke Access** | `[PROPOSED] POST /api/v1/Requests/{id}/revoke` | **Target Patient ONLY** | Body: `{ reason? }`. Requires status `== Approved`. Immediately cuts off provider read/write access on subsequent API calls. |
| **Cancel Request** | `[PROPOSED] POST /api/v1/Requests/{id}/cancel` | **Originating Requester ONLY** | Cancels a `Pending` request (`status = Cancelled/Deleted`). Matches Figma `423:6548` ("Cancel request"). |

- **Example Create Request (`POST /api/v1/Requests/Create` — Doctor) & Partial Patient Approval (`POST /api/v1/Requests/42/approve`):**
```json
// Request 1: Doctor submits access request
{
  "patientId": "186bf449-5ffe-4072-bb74-e87c8961c6f5",
  "permissionLevel": "Edit",
  "requestedCategories": ["lab_tests", "radiology", "prescriptions"],
  "reason": "Review recent laboratory findings and medication history before follow-up consultation."
}

// Request 2: Patient approves subset ("View" on lab_tests & radiology only)
{
  "approvedPermissionLevel": "View",
  "approvedCategories": ["lab_tests", "radiology"],
  "expiresAt": "2026-12-26T23:59:59Z",
  "decisionNote": "Approved diagnostic viewing only."
}
```

### 7.3 Consent Enforcement & Immutable Audit Log
- **Server-Side Consent Gate:** Every clinical read (`LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`, `OTC`, `Consultations`, `Files/download`, `DashBoard/GetPatientDetailsById`, `AiAssistant/Query`) MUST resolve active grants (`statusId == Approved AND (expiresAt == null OR expiresAt > UtcNow)`). If a doctor has approval ONLY for `["lab_tests", "radiology"]`, calling `Prescription/GetAll?Filter.PatientId=...` MUST return `403 Forbidden` (`CONSENT_CATEGORY_NOT_GRANTED`) — never leak unconsented categories!
- **Record Mutation Audit (`Figma 423:6585`):** When an `Edit`-authorized Doctor creates/updates a record, store `actorUserId`, `actorRole`, `reasonForChange`, `previousValueJson`, `newValueJson`, and `timestampUtc` so `"Earlier versions remain available"` and audit logs (`patient/[id]` Medical Activity History) are real.

### 7.4 Temporary Expiring Record Share Links (`[PROPOSED]`)
Figma & Doctor Detail `showShareModal` generate expiring read-only share links (`24 hours`, `7 days`, `30 days`) instead of raw unauthenticated URLs:
- `POST /api/v1/ShareLinks/Create` (Authenticated Patient, or Doctor with active `View`/`Edit` share scope): `{ patientId, ttlHours: 24 | 168 | 720, includedCategories[] }` -> returns `{ shareId, shareToken (high-entropy 256-bit), shareUrl, expiresAt }`.
- `GET /api/v1/ShareLinks/{shareToken}` (`AllowAnonymous` or PIN-gated): returns read-only subset ONLY while unrevoked and `UtcNow < expiresAt` (`410 Gone` once expired/revoked).
- `POST /api/v1/ShareLinks/{shareId}/revoke` (Owner Patient / creator): immediate invalidation.

---

## Section 8 — Doctor & Pharmacist Dashboards & Directory Contracts

### 8.1 Doctor Dashboards & Find Patient

1. **`GET /api/v1/DashBoard/GetDoctorsDashBoard?id={doctorId}` (Fix `500` Crash):**
   - Must validate `doctorId == jwt.UserId` (`Doctor` only) and return safe structured stats (zeros on new accounts, never `500` or `data: null`):
   ```json
   {
     "code": 200,
     "data": {
       "totalAuthorizedPatients": 12,
       "newPatientsThisMonth": 3,
       "pendingRequestsCount": 2,
       "approvedRequestsCount": 10,
       "rejectedRequestsCount": 1,
       "recentlyAccessedCount24h": 4,
       "recentPatients": [],
       "pendingRequestsPreview": []
     }
   }
   ```
2. **`GET /api/v1/DashBoard/GetPatients` (Doctor & Pharmacist Patient Lookup):**
   - **Fix Security:** Require `[Authorize(Roles = "Doctor,Pharmacist")]` (was returning `200` unauthenticated!).
   - **Search Behavior:** Accept `SearchWord` (exact 14-digit `NationalId`, exact `PulseId` `PID-...` or GUID, or partial `NameEn`/`NameAr`), `PageNumber`, `PageSize`.
   - **Privacy-by-Default Return DTO (`DashBoardPatientLookupDTO`):** Until patient consent is approved, return **ONLY minimum identity confirmation fields** (`patientId`, `pulseId`, `fullNameEn`, `fullNameAr`, `age`, `gender`, `maskedNationalId` e.g. `292********234`, `consentStatus`: `None | Pending | Approved`, `activeRequestId`), **never** exposing phone, home address, email, or clinical records pre-consent!
3. **`GET /api/v1/DashBoard/GetDoctorsPatients`:**
   - Returns paginated list of patients where caller doctor has active `Approved` consent (plus `lastVisitDate`, `approvedCategories[]`, `permissionLevel`, `consentExpiresAt`, `search` & `sort` support).
4. **`GET /api/v1/DashBoard/GetPatientDetailsById?Id={patientId}`:**
   - Must enforce active consent and return **strictly only** the categories present in `approvedCategories[]`, returning `null` / empty metadata with `sharedCategories: []` for unshared sections. Include patient header demographics (`name`, `age`, `pulseId`, `bloodType`, `lastSyncAt`) + visit summary counts (`totalVisits`, `firstVisitDate`, `lastVisitDate`, `totalPrescriptions`, `totalDiagnoses`).

### 8.2 Pharmacist Workspace & Join Requests (`[PROPOSED]` Missing Backend Domain)

Currently **zero dedicated Pharmacist dashboard/dispensing endpoints** exist in Swagger. All Pharmacist Figma screens (`609:3674`) require dedicated contracts:

| Capability | Proposed Endpoint | Required Behavior & Response Fields |
| :--- | :--- | :--- |
| **Pharmacist Home Overview** | `[PROPOSED] GET /api/v1/PharmacistDashboard/Overview` | KPIs (`pendingPrescriptionsCount`, `partiallyDispensedCount`, `dispensedTodayCount`, `otcTodayCount`), `recentAuthorizedPatients[]`, `pendingPrescriptionsQueue[]`. |
| **Pharmacist Patient Clinical Overview (`609:10593`)** | `[PROPOSED] GET /api/v1/PharmacistDashboard/Patients/{patientId}/Summary` | Consent-checked pharmacy summary: `{ patientIdentity (masked National ID), bloodType, knownAllergies[], chronicDiseases[], currentMedications[], recentMedicalHistorySummary[], prescriptionsCount, consentBadge }`. |
| **Incoming Prescriptions Queue (`609:10815`)** | `GET /api/v1/Prescription/GetAll` (enhanced) or `[PROPOSED] GET /api/v1/PharmacistDashboard/Prescriptions` | Filters by `status` (`all` \| `pending` \| `partial` \| `completed` \| `expired`), `search` (`patientName`, `rxNumber`, `medicationName`), `dateFrom`/`dateTo` (`Today`, `7d`, `30d`), `sort` (`newest`/`oldest`), pagination. Returns full nested `medications[]`, `dispensedStatus`, `expirationDate`, `doctorName`. |
| **Pharmacist Join Requests (`609:12396`)** | `[PROPOSED] GET /api/v1/Pharmacy/JoinRequests`, `POST .../approve`, `POST .../reject` | **`[REQUIRES BUSINESS CONFIRMATION]`:** Clarify product ownership model — whether Pharmacists register as individual accounts linking to a **Pharmacy Organization/Branch** (`PharmacyManager` approves/rejects staff join requests as shown in `/pharmacist/profile` -> `PharmacistJoinRequestsSection`: `requestId, applicantName, pulseId, licenseNumber, specialty, status, submittedAt, decidedAt, attachments[]`), OR if this is Admin pharmacy-directory onboarding. Until confirmed, do not merge with patient-doctor consent `Requests`! |

---

## Section 9 — Missing Backend Capabilities & Proposed New Contracts

Every capability below is absent from `Clincs Plus API V1` (`swagger.json` v1) and required by Figma / frontend components:

| # | Capability | Proposed Route(s) & Verbs | Request / Response Summary | Priority |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **SMS Phone OTP Verification & Resend** | `[PROPOSED]` `POST /api/v1/Auth/Otp/Send` (`{ phone, purpose: "register"\|"reset_password" }`), `POST /api/v1/Auth/Otp/Verify` (`{ phone, code, purpose }` -> `{ verified: true, verificationToken }`) | Enforce `4–6` digit TTL (`3–5 min`), cooldown `50s` matching UI countdown, rate limit (`max 5/hr` per phone/IP), attempt lockout (`max 5` wrong codes). | `P1` |
| 2 | **Password Recovery** | `[PROPOSED]` `POST /api/v1/Auth/Password/Forgot`, `POST /api/v1/Auth/Password/Reset` | Token/OTP-verified password update; invalidates existing active sessions. | `P2` |
| 3 | **BloodType & GenderType Lookups** | `[PROPOSED]` `GET /api/v1/BloodType/GetAll`, `GET /api/v1/GenderType/GetAll` | Unauthenticated cached lookup lists (`id, nameEn, nameAr, code`). Fixes `404` in `reference-service.ts`. | `P1` |
| 4 | **Document & DICOM Attachment Storage** | `[PROPOSED]` `POST /api/v1/Files/Upload`, `GET /api/v1/Files/{id}`, `GET /api/v1/Files/{id}/download`, `DELETE /api/v1/Files/{id}` | Multipart upload -> Cloud Storage bucket (`PDF/PNG/JPG` <= 10 MB; `.dcm` DICOM <= 100 MB), SHA-256 hash, consent-checked download streaming / signed URLs. | `P1` |
| 5 | **Consultations & Clinical Follow-Up Plans** | `[PROPOSED]` `GET/POST /api/v1/Consultations/*`, `GET/POST /api/v1/FollowUps/*` | Full visit timeline (`VIS-*`), symptoms, diagnosis, clinical notes, recommendations, next appointment, structured follow-up action cards. | `P2` |
| 6 | **Prescription Dispensing Receipts** | `[PROPOSED]` `POST /api/v1/Dispensing/Prescriptions`, `GET /api/v1/Dispensing/History` | Multi-item fulfillment, partial dispensing quantities, excluded items w/ reason, drug-allergy acknowledgment audit, dispensing pharmacist & pharmacy stamp. | `P2` |
| 7 | **Temporary Record Share Links** | `[PROPOSED]` `POST /api/v1/ShareLinks/Create`, `GET /api/v1/ShareLinks/{token}`, `POST .../revoke` | High-entropy opaque share links with `24h` / `7d` / `30d` expiration & category scoping. | `P2` |
| 8 | **Pharmacist Workflows & Join Requests** | `[PROPOSED]` `GET /api/v1/PharmacistDashboard/*`, `/api/v1/Pharmacy/JoinRequests/*` | Overview KPIs, patient pharmacy clinical summary, Rx queue filtering, staff join approval workflow (`[REQUIRES BUSINESS CONFIRMATION]`). | `P2` |
| 9 | **Consent-Grounded AI Medical Assistant** | `[PROPOSED]` `POST /api/v1/AiAssistant/Query` (`{ patientId, conversationId?, question }`) | Executes RAG **strictly across records covered by caller's active patient consent**! Returns `{ answerMarkdown, citations: [{ sourceType, recordId, label, date }], missingInformationFlags[], restrictedCategoriesNotice?, disclaimer }` (matches Figma `423:6415` & Pharmacist AI drawer). | `P3` |
| 10 | **Prescription / Document OCR Extraction** | `[PROPOSED]` `POST /api/v1/Ocr/Extract` (`multipart/form-data`: `file`, `documentType`) | Extracts structured candidate medications, lab markers, or diagnoses with confidence scores for human review before saving (`medical-info`, landing AI specs). | `P3` |
| 11 | **Immutable Audit Log Reader** | `[PROPOSED]` `GET /api/v1/AuditLogs?patientId=...` | Powers patient & doctor "Medical Activity History" audit tables (`timestamp`, `actionEvent`, `actorProvider`, `previousValue`, `newValue`, `status`). | `P2` |
| 12 | **Public Contact Us & Newsletter Subscribe** | `[PROPOSED]` `POST /api/v1/Public/Contact` (`{ name, email, role, subject, message }`), `POST /api/v1/Public/Newsletter/Subscribe` (`{ email }`) | Persists/routes to support inbox (`Admin@pulseideg.com`), validates email format, rate-limits / CAPTCHA-ready (`[AllowAnonymous]`). Currently static fake state in `contact/page.tsx` & `Footer.tsx`. | `P3` |

---

## Section 10 — Filters, Search, Pagination & Sorting Specification

### 10.1 Standard Request & Response Pagination Contract
**Confirmed Bug Fix:** Replace zeroed pagination (`pageNumber: 0, pageSize: 0`) when filters are applied.

- **Query Parameters Standard (`GET`):**
  - `pageNumber`: `integer`, default `1`, minimum `1`.
  - `pageSize`: `integer`, default `20`, minimum `1`, maximum `100` (clamp server-side so callers cannot request `PageSize=100000` and DoS memory).
  - `sortBy`: `string` enum allowlist per endpoint (replaces fragile `OrderByValue` complex-object array binding on HTTP `GET` which crashed `500` when empty!).
  - `sortDir`: `asc` | `desc` (default `desc` for chronological clinical entities, `asc` for reference dropdowns).
  - `search`: `string`, trimmed, max `120` chars.
  - `dateFrom`, `dateTo`: ISO-8601 UTC datetimes (inclusive range).
- **Boolean Filter Combination Semantics:**
  - All distinct filter criteria combine using logical **`AND`** (e.g., `patientId = X AND status = Pending AND date >= dateFrom`).
  - Within `search`, terms match case-insensitively across designated columns using logical **`OR`** (wrapped in parentheses so `AND` boundaries stay intact!).
- **Standard Paginated Envelope:**
```json
{
  "code": 200,
  "message": "Success",
  "data": {
    "pageNumber": 1,
    "pageSize": 20,
    "totalCount": 42,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPreviousPage": false,
    "result": []
  }
}
```

### 10.2 Screen-by-Screen Filter & Sort Matrix

| Screen / Endpoint | Supported Query Parameters | Search Matching Rules (`OR` within `search`) | Allowed `sortBy` Fields (Whitelist) | Required Backend Change |
| :--- | :--- | :--- | :--- | :--- |
| **Doctor Find Patient** (`/api/v1/DashBoard/GetPatients`) | `search`, `pageNumber`, `pageSize` | Exact match `NationalId` (`14` digits) OR exact/partial `PulseId` OR case-insensitive contains `NameEn` / `NameAr` | `nameEn`, `pulseId` | Add `[Authorize]`, search query, pagination, consent-safe DTO |
| **Doctor My Patients** (`/api/v1/DashBoard/GetDoctorsPatients`) | `search`, `permissionLevel`, `consentStatus`, `sortBy`, `sortDir`, `pageNumber`, `pageSize` | `NameEn`, `NameAr`, `PulseId`, `NationalId` (if consented) | `lastVisitDate`, `approvedAt`, `nameEn` | Support pagination, search, filters |
| **Access Requests (Patient & Doctor)** (`/api/v1/Requests/GetAll`) | `Filter.PatientId` / caller-bound, `Filter.StatusId`, `permissionLevel`, `search`, `dateFrom`, `dateTo`, `sortBy`, `sortDir`, `pageNumber`, `pageSize` | `RequestReference`, counterpart Doctor/Patient Name, `PulseId`, `Reason` | `requestedAt`, `respondedAt`, `statusId` | Fix broken filters, add `permissionLevel` & `search`, replace `PageNumber:0` |
| **Patient Medical Records (`Labs`, `Radiology`, `Diagnoses`, `History`, `OTC`)** | `patientId`, `doctorId`, `statusId`, `priority` / `modality` (type-specific), `search`, `dateFrom`, `dateTo`, `sortBy`, `sortDir`, `pageNumber`, `pageSize` | `name` / test title, `recordCode`, facility/lab/center name, doctor name, `icd10Code` (Diagnoses) | `date`, `name`, `statusId` (newest/oldest dropdown in Figma `workspace.tsx`) | Enforce `Where` predicates + consent filtering + `sortBy` whitelist |
| **Pharmacist Prescriptions Queue** (`/api/v1/Prescription/GetAll`) | `patientId`, `doctorId`, `status` (`Pending`\|`PartiallyDispensed`\|`Completed`\|`Expired`), `dateFrom`, `dateTo`, `search`, `sortBy`, `sortDir`, `pageNumber`, `pageSize` | `rxNumber`, `Patient.Name`, `Doctor.Name`, nested `Medications[].medicationName` | `issueDate`, `expirationDate`, `status` | Add status tab filtering, date presets, Rx/med search, nested `medications[]` |
| **Patient Medical Info Lists** (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`, `EmergencyContact`) | `patientId`, `search`, `status` / `severity` (entity-specific), `sortBy`, `sortDir`, `pageNumber`, `pageSize` | `name`, clinician/hospital/reaction summary | `date`, `name`, `id` | Fix ignored `Filter.PatientId` & `0` pagination bug! |
| **Geographic Lookups** (`States/GetAll`, `Citys/GetAll`) | `Filter.CountryId` (States), `Filter.StateId` (Citys), `search`, `pageNumber`, `pageSize` + header `lang: en\|ar` | `nameEn`, `nameAr` | `id`, `nameEn` | Actually filter by `CountryId`/`StateId`! Seed real data! |

---

## Section 11 — Redundant Endpoints & Consolidation Plan

`Clincs Plus API V1` exposes significant route duplication that causes frontend-backend drift (`auth-service.ts` calls `Patient/Create` & `Doctor/Create`, while Swagger proves `Registration/Registration` was later added as the real signup handler) and introduces security exposure (`AuthenticatUser`).

| Group | Duplicate / Overlapping Endpoints | Observed Evidence & Issues | Consolidation Recommendation | Migration / Compatibility Policy |
| :--- | :--- | :--- | :--- | :--- |
| **1. Authentication & Login (5 endpoints)** | • `POST /api/v1/Users/Login` *(Canonical)*<br>• `POST /api/Users`<br>• `POST /api/v1/Patient/Login`<br>• `POST /api/Patient`<br>• `POST /api/Patient/AuthenticatUser` *(Backdoor!)* | `Users/Login`, `Patient/Login`, `/api/Users`, and `/api/Patient` all duplicate identical `LoginParamterDTO` login logic; `/api/Patient/AuthenticatUser` returns `200` on invalid unauthenticated creds (`AUDIT_UNAUTH_PROBE`). | **Keep ONLY `POST /api/v1/Users/Login`** (or `/api/v1/Auth/Login`). **Immediately delete `AuthenticatUser`**. Deprecate `/api/v1/Patient/Login`, `/api/Patient`, and `/api/Users`. | Remove `AuthenticatUser` immediately (`P0`). Return `Deprecation: true` / `Sunset` header on legacy login clones for 1 release, then remove. |
| **2. Registration vs User Create** | • `POST /api/v1/Registration/Registration`<br>• `POST /api/v1/Patient/Create`<br>• `POST /api/v1/Doctor/Create` | `Patient/Create` & `Doctor/Create` fail `400` requiring client-generated `Id`; `Patient/Create` uses JSON (`no files`), `Doctor/Create` uses `multipart` (`no CountryId`), while `Registration/Registration` has `CountryId` (`no License`). Frontend `auth-service.ts` was pointing at `Patient/Create` & `Doctor/Create`! | **Consolidate public self-registration** under `/api/v1/Registration/*` (either role-typed `/Register/Patient`, `/Register/Doctor`, `/Register/Pharmacist` or complete `Registration` with `License` & working file/FK persistence). Restrict `Patient/Create` & `Doctor/Create` to `[Authorize(Roles="Admin")]` or deprecate. | Update Swagger + notify frontend once unified Registration fixes `GenderTypeId`, `BloodTypeId`, `License`, and `IFormFile` upload. |
| **3. Mixed `DoctorAndPharmacy` Controller** | • `GET /api/v1/Doctor/GetAll`<br>• `GET /api/v1/Doctor/getById`<br>• `POST /api/v1/Doctor/Create` (both `TypeId=2` and `3`) | `Patient/GetAll` and `Doctor/GetAll` both return identical `totalCount: 24` (neither filters by `TypeId`!). Pharmacists are forced into the Doctor controller without pharmacy fields (`pharmacyName`, `registrationId`). | Filter `Patient/*` strictly by `TypeId == 1`, `Doctor/*` strictly by `TypeId == 2`, and introduce dedicated **`Pharmacist` controller (`TypeId == 3`)**. | Keep `Doctor/getById` restricted to `TypeId == 2` once `Pharmacist/getById` is live. |
| **4. Medical History Overlap** | • `/api/v1/MedicalHistory/*`<br>• `/api/v1/PastMedicalHistory/*` | `PastMedicalHistory` uses `userId`, has only 4 columns, and crashes `500`. `MedicalHistory` uses `patientId/doctorId` + wrong `pharmacy*` columns and returns `403`. | **Consolidate into `/api/v1/MedicalHistory/*`** (expanded DTO without `pharmacy*` fields, supporting clinician & optional patient self-entry). | Fix `500` or deprecate `PastMedicalHistory` route cleanly with Swagger `deprecated: true`. |
| **5. Request Approval Overlap** | • `POST /api/v1/Requests/Update`<br>• `GET /api/v1/DashBoard/PatientsRequetsApprove` | `PatientsRequetsApprove` uses `GET` to mutate consent state; `Requests/Update` lets fields be arbitrarily overwritten instead of enforcing transition rules. | **Remove `GET PatientsRequetsApprove`**. Use explicit workflow endpoints: `POST /api/v1/Requests/{id}/approve`, `/reject`, `/revoke`, `/cancel` + restrict `Requests/Update`. | Immediate `GET` removal (`P1`) after `/approve` & `/reject` are deployed. |
| **6. Public Write Exposure on Lookups** | `Countries/*`, `States/*`, `Citys/*`, `RequestsStatusType/*` (`Create/Update/delete/DeleteList`) | Dictionary tables expose unauthenticated/unrestricted `Create/Update/delete` in Swagger (`"string"` test pollution already visible in `States` #2 & `Citys` #1!). | Restrict all dictionary mutation endpoints (`Create`, `Update`, `delete`, `DeleteList`) strictly to `[Authorize(Roles = "Admin")]`. | Immediate RBAC lock (`P0/P1`) + DB cleanup of test `"string"` rows. |

---

## Section 12 — Final Endpoint Action Matrix

| Feature | Existing Endpoint | Current Status | Required Action | New Endpoint? | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CORS Preflight & Headers** | Global ASP.NET Middleware | Broken (`ACAO: null` across all origins) | Configure explicit `AllowOrigins` + `UseCors` before `UseAuthentication` | No | `P0` |
| **Auth Bypass Closure** | `POST /api/Patient/AuthenticatUser` | Critical flaw (`200` on invalid unauth creds) | Remove endpoint completely | No (Delete) | `P0` |
| **Global Auth & IDOR Protection** | All Clinical, Patient, Doctor, Dashboard & Consent routes | Broken (`GetAll` & 4 `Create` routes `200` unauthenticated) | Add `[Authorize]` globally + enforce JWT + Patient ownership / Consent check | No | `P0` |
| **Unified Login** | `POST /api/v1/Users/Login` | Partial (`200` phone/email split; omits JWT `role`/`sub`/`iss`/`aud`; returns `email:null`; `400/{code:404}` error) | Populate full DTO + standard JWT claims; return `401` on invalid creds; support phone OR email cleanly across roles | No | `P0` |
| **Registration (Patient, Doctor, Pharmacist)** | `POST /api/v1/Registration/Registration` | Partial/Broken (`500` on Gender/Blood FK & binary files; returns plaintext password & `userId:null`; `200` on duplicate; missing `License`, `Specialty`, `PharmacyName`) | Strip password; populate `userId`; return `409` on duplicate; fix FK `500` & `IFormFile` upload `500`; add Doctor/Pharmacist fields (or split per-role) | Optional split `[PROPOSED] /Auth/Register/{Role}` | `P0` |
| **OTP Phone Verification & Password Reset** | None | Missing (Client-side simulation only) | Implement SMS OTP send/verify (`ttl`, rate-limit, verification token) & forgot/reset password | **Yes `[PROPOSED]`**: `/api/v1/Auth/Otp/*`, `/Auth/Password/*` | `P1` |
| **Lookup Tables (`Countries`, `States`, `Citys`, `RequestsStatusType`)** | `GET /api/v1/{Lookup}/GetAll` | Unseeded/Corrupt (`Countries:0`, `Status:0`, `"string"` rows, `Filter.StateId` ignored & zeroed pagination) | Seed Egypt + 27 governorates + cities + statuses `1..5`; delete dummy rows; fix `Filter` & pagination; lock writes to Admin | No | `P1` |
| **BloodType & GenderType Lookups** | `/api/v1/BloodType/GetAll` (`404`) | Missing (`404`) | Implement & seed BloodType (`1..8`) and GenderType (`1..2`) | **Yes `[PROPOSED]`**: `/api/v1/BloodType/GetAll`, `/GenderType/GetAll` | `P1` |
| **Profile Read / Update / Delete** | `Patient` & `Doctor` (`getById`, `Update`, `delete`) | Partial (`Update` wipes `userId:null`; Doctor missing specialty/hospital/docs; mixes Pharmacists) | Preserve `userId`; add role isolation (`TypeId` filter); add specialty/pharmacy/docs fields; self-deletion cascade check | **Yes `[PROPOSED]`**: `/Pharmacist` (`getById`, `Update`) | `P1` |
| **Allergies, Chronic Conditions, Current Meds, Surgeries** | `/api/v1/{AllergyMenu, ChronicDiseases, CurrentMedications, PreviousSurgicalProcedures}/*` | Partial (`200` CRUD, but NO auth, `Filter.PatientId` ignored + `Page:0`, missing clinical fields) | Enforce `[Authorize]` + consent; fix `Filter.PatientId` & pagination; expand DTOs per Section 5 | No (Modify) | `P1` |
| **Emergency Contacts** | `/api/v1/EmergencyContact/*` | Broken (**`Create: 500`**, `relationShip` typo, no auth) | Fix `500` crash; enforce auth & `Filter.PatientId`; rename/alias `relationship` + add `isPrimary` | No (Modify) | `P0` |
| **Document, PDF & DICOM File Storage** | None (Broken binary fields inside Registration/Update DTOs) | Missing / Crashes `500` | Implement multipart upload, virus/MIME/size checks, Cloud Storage persistence & consent-checked signed download | **Yes `[PROPOSED]`**: `/api/v1/Files/Upload`, `/Files/{id}/download` | `P1` |
| **Access Requests & Consent Enforcement** | `/api/v1/Requests/*` & `GET DashBoard/PatientsRequetsApprove` | Broken (`Create: 403`; flat DTO with no categories/permission; unsafe `GET` approve) | Fix `403`; add `permissionLevel`, `requestedCategories`, `approvedCategories`, `expiresAt`, `rejectionReason`; replace `GET` approve with `POST`; enforce consent middleware | **Yes `[PROPOSED]`**: `/Requests/{id}/approve`, `/reject`, `/revoke`, `/cancel` | `P1` |
| **Lab Tests & Biomarkers** | `/api/v1/LabTests/*` | Broken (`403` create; flat DTO lacks panel markers, priority, indication, attachments) | Fix `403` + `Filter.PatientId/DoctorId`; add `priority`, `recordCode`, `dueByDate`, `biomarkers[]`, `attachments[]` | No (Modify) | `P1` |
| **Radiology & Imaging** | `/api/v1/RadiologyTests/*` | Broken (`403` create; flat DTO lacks modality, bodyArea, priority, DICOM+PDF attachments) | Fix `403` + filters; add `modality`, `bodyArea`, `priority`, `findings`, `impression`, `radiologistLicense`, `attachments[]` | No (Modify) | `P1` |
| **Medical Diagnoses** | `/api/v1/MedicalDiagnoses/*` | Broken (`403` create; contains wrong `pharmacy*` fields; lacks ICD-10 & Active/Resolved) | Fix `403` + filters; remove `pharmacy*`; add `icd10Code`, `clinicalStatus`, `facilityName`, `followUpPlan`, `linkedVisitId` | No (Modify) | `P1` |
| **Medical History (Past Illnesses)** | `/api/v1/MedicalHistory/*` & `/PastMedicalHistory/*` | Broken (`PastMedicalHistory` `500` + `userId`; `MedicalHistory` `403` + wrong `pharmacy*` cols) | Consolidate into `MedicalHistory`; remove `pharmacy*`; support treatment, recovery status, dates, PDF report; deprecate duplicate | No (Consolidate) | `P1` |
| **Consultations / Visits & Follow-ups** | None | Missing entirely | Create Consultations (`VIS-*`) & Follow-ups contracts matching Figma Visit History & Clinical Follow-up tabs | **Yes `[PROPOSED]`**: `/api/v1/Consultations/*`, `/api/v1/FollowUps/*` | `P2` |
| **Prescriptions (Multi-Item)** | `/api/v1/Prescription/*` | Broken (`403` create; single flat string only; lacks `medications[]`, `rxNumber`, `expirationDate`, status) | Fix `403` + filters; support header (`rxNumber`, `expirationDate`, `status`) + child `medications[]` + status/date filtering | No (Modify) | `P1` |
| **Prescription Dispensing Receipts** | None | Missing entirely | Add Pharmacist dispensing workflow supporting partial dispensing, item exclusions, & alert acknowledgment audit | **Yes `[PROPOSED]`**: `/api/v1/Dispensing/*` | `P2` |
| **OTC Dispensing** | `/api/v1/OTC/*` | Broken (`403` create; misuses `doctorId` for pharmacist; lacks active ingredient, instructions, counseling, symptoms) | Fix `403`; bind `pharmacistId` from JWT; expand fields per Section 6.7B; support multi-item OTC orders | No (Modify) | `P2` |
| **Doctor Dashboard & Directory** | `/api/v1/DashBoard/*` | Broken (`GetDoctorsDashBoard: 500`; rest `200 data: null`; `GetPatients` unauthenticated!) | Fix `500` crash & nulls; secure `GetPatients`; return safe pre-consent lookup summary; enforce consent slices on `GetPatientDetailsById` | No (Modify) | `P1` |
| **Pharmacist Dashboards & Join Requests** | None | Missing entirely | Add Pharmacist Overview KPIs, Patient Pharmacy Summary, & (pending confirmation) Pharmacy Join Requests | **Yes `[PROPOSED]`**: `/PharmacistDashboard/*`, `/Pharmacy/JoinRequests/*` | `P2` |
| **Temporary Expiring Share Links & Audit Logs** | None | Missing entirely | Opaque TTL share tokens (`24h`/`7d`/`30d`) + immutable Medical Activity / Consent audit feed | **Yes `[PROPOSED]`**: `/api/v1/ShareLinks/*`, `/api/v1/AuditLogs` | `P2` |
| **AI Medical Assistant & OCR** | None | Missing entirely | Consent-grounded Clinical RAG Assistant + Prescription/Lab OCR parser | **Yes `[PROPOSED]`**: `/api/v1/AiAssistant/*`, `/api/v1/Ocr/Extract` | `P3` |
| **Public Contact & Newsletter** | None | Missing (Client-only state) | Persist inquiries / email signups & forward to `Admin@pulseideg.com` | **Yes `[PROPOSED]`**: `/api/v1/Public/Contact`, `/Public/Newsletter/Subscribe` | `P3` |

---

## Section 13 — Prioritized Delivery Plan & Dependency Sequence

To unblock frontend integration incrementally without breaking contracts mid-sprint, deliver backend work strictly across these dependency-ordered phases:

```
[Phase P0: Security, CORS, Auth Hygiene & Crash Fixes]
        │
        ▼
[Phase P1: Seeded Lookups, Filters/Pagination, Profile/File Uploads, Medical Info & Consent Core]
        │
        ▼
[Phase P2: Clinical Workflows Expansion (Multi-Med Rx, Labs/Radiology, Consultations, Dispensing, ShareLinks)]
        │
        ▼
[Phase P3: AI Assistant RAG, OCR, Public Contact/Newsletter]
        │
        ▼
[Phase P4: Legacy Route Sunset & Swagger v1.1/v2 Contract Cleanup]
```

### Phase `P0` — Security Gate & Blocker Unblock (Immediate — Days 1–3)
1. Configure **CORS** (`BCR-001`) before Auth middleware.
2. Delete **`AuthenticatUser`** (`BCR-002`) & enforce **`FallbackPolicy` / `[Authorize]` + IDOR ownership** (`BCR-003`).
3. Fix **JWT standard claims (`sub`, `role`, `iss`, `aud`)**, remove plaintext `password` leaks, fix `userId: null` on Registration & Update, enforce `409` duplicate registration & `401` login failures (`BCR-004`, `BCR-005`).
4. Fix **`Registration` `500` crashes** (Gender/BloodType FK & binary KYC files) + **`EmergencyContact`**, **`PastMedicalHistory`**, **`DashBoard/GetDoctorsDashBoard`**, and **`OrderByValue=[]` `500` crashes** (`BCR-005`, `BCR-006`).

### Phase `P1` — Core Platform Connectivity & Consent Enforcement (Sprint 1)
1. Seed **`Countries`, `States` (27), `Citys`, `RequestsStatusType` (`1..5`), `BloodType` (`1..8`), `GenderType` (`1..2`)**; delete `"string"` test rows (`BCR-008`).
2. Fix **`Filter.PatientId` / `Filter.DoctorId` / `Filter.StateId` / `TypeId`**, pagination (`1`-based), and `404` / delete envelope consistency (`BCR-007`, `BCR-011`, `BCR-012`).
3. Implement **File Storage service (`/api/v1/Files/*`)** + **SMS OTP verify endpoints (`/api/v1/Auth/Otp/*`)**.
4. Expand **`Requests`** (permissions, categories, subset approval, revoke, `POST approve/reject`) + replace `GET PatientsRequetsApprove` (`BCR-010`) + enforce **Consent Middleware** across clinical & dashboard endpoints (`Section 7`).
5. Fix Doctor/Pharmacist `403` role gate (`BCR-009`), separate Pharmacist `TypeId=3` directory, and expand **Medical Info DTOs** (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`, `EmergencyContact`) + **`LabTests`**, **`RadiologyTests`**, **`MedicalDiagnoses`**, **`MedicalHistory`**, **`Prescription`** core updates.

### Phase `P2` — Clinical Visits, Multi-Item Rx & Pharmacy Dispensing (Sprint 2)
1. Build **Consultations (`VIS-*`) & Follow-ups** (`/api/v1/Consultations/*`, `/api/v1/FollowUps/*`).
2. Build **Prescription Dispensing (`Dispensing/Prescriptions`)** with partial fulfillment, exclusion tracking, and allergy acknowledgment audit + expanded **OTC Dispensing** + **Pharmacist Dashboards**.
3. Resolve **`Pharmacist Join Requests`** business confirmation & implement `/api/v1/Pharmacy/JoinRequests/*`.
4. Implement **ShareLinks** (`24h`/`7d`/`30d` TTL) and **AuditLogs** reader.

### Phase `P3` — Intelligence & Public Capture (Sprint 3)
1. Implement **Consent-Grounded AI Medical Assistant** (`POST /api/v1/AiAssistant/Query` enforcing active consent scopes & strict source citations).
2. Implement **OCR Document Extraction** (`POST /api/v1/Ocr/Extract`).
3. Implement public **`POST /api/v1/Public/Contact`** & **`POST /api/v1/Public/Newsletter/Subscribe`**.

### Phase `P4` — Consolidation & Cleanup
- Remove deprecated `/api/v1/Patient/Login`, `/api/Patient`, `/api/Users`, `GET PatientsRequetsApprove`, `PastMedicalHistory`, and deprecated `pharmacy*` columns on `MedicalDiagnoses`/`MedicalHistory`.

---

## Section 14 — Acceptance Criteria & Backend Handover Checklist

Every fix and feature will be verified by running an automated black-box contract & security suite against the deployed staging URL before greenlighting frontend API integration.

### 14.1 Functional & Security Verification Criteria

1. **CORS & Auth Gate:**
   - `OPTIONS` preflight from `https://pulseideg.com`, `https://pulseidfrontend-566271518532.europe-west1.run.app`, and `http://localhost:3000` returns `204/200` with matching `Access-Control-Allow-Origin` + `Allow-Headers: Authorization, Content-Type, lang`. Untrusted origin `https://untrusted-origin.example.com` does NOT receive wildcard/matching `ACAO`.
   - Every clinical, patient, doctor, pharmacist, consent, and dashboard endpoint returns **`401 Unauthorized`** with no header or with `Bearer INVALID_JWT_TOKEN`.
   - `POST /api/Patient/AuthenticatUser` returns `404`/`410`.
2. **Registration & Login:**
   - Registering Patient (`1`), Doctor (`2` + `License` + `MedicalLicense.pdf` + `ProfessionalID.pdf`), and Pharmacist (`3` + pharmacy license/ID) with `GenderTypeId=1, BloodTypeId=1` returns **`200`** with non-null `userId`, zero `password` field in response, and populated file download URLs/paths.
   - Re-registering same email/phone/nationalId returns **`409 Conflict`**.
   - Valid Login returns **`200`** with populated `email`, `userName`, `role`, `typeId`, and decoded JWT containing valid `sub`, `role`, `iss`, `aud`, `exp`. Bad password / unknown user returns **`401 Unauthorized`**.
   - Calling `Patient/Update` or `Doctor/Update` preserves `userId` (never becomes `null`).
3. **RBAC, IDOR & Consent Enforcement:**
   - Patient A cannot read/modify Patient B (`403`).
   - Verified Doctor without patient consent receives **`403`** on `GetPatientDetailsById` and `LabTests/GetAll?patientId=A`.
   - Doctor creating `Requests` cannot approve it themselves (`403`); Patient A approving **only `["lab_tests"]`** with `View` permission allows Doctor to read `LabTests` (`200`) while blocking `Prescription` (`403`) and blocking `LabTests/Create` (`403`). Patient revoking access immediately restores `403`.
4. **CRUD, Zero `500` & Filtering:**
   - `EmergencyContact/Create`, `MedicalHistory/Create`, `DashBoard/GetDoctorsDashBoard`, and `OrderByValue=[]` execute with zero `500` errors.
   - `GetAll?Filter.PatientId=A` returns **strictly Patient A's records only** and `pageNumber >= 1, pageSize >= 1`.
   - `Patient/GetAll` returns only `TypeId == 1`; `Doctor/GetAll` returns only `TypeId == 2`; `Citys/GetAll?Filter.StateId=1` filters strictly to State 1.
   - `getById` for missing/deleted IDs returns **`404 Not Found`**.

### 14.2 Deliverables Expected from Backend Developer Upon Completion

- [ ] **Updated OpenAPI / Swagger (`/swagger/v1/swagger.json`):** Typed response schemas (`responses.200.content.application/json.schema`) populated across endpoints (no empty `resp200=[]` blocks), deprecated routes annotated `deprecated: true`, updated `OrderByValue`/pagination query definitions.
- [ ] **Environment & Deployment Notes:** Updated Cloud Run CORS env vars (`AllowedOrigins`), JWT Issuer/Audience settings, Cloud Storage bucket config, and SMS OTP provider credentials/sandbox bypass code for staging QA.
- [ ] **Seeded Staging Database:** Clean geographic hierarchy (`Egypt`, all `27` Governorates, representative Cities — zero `"string"` rows), `BloodTypes` (`1..8`), `GenderTypes` (`1..2`), `RequestsStatusTypes` (`1..5`), plus verified staging test accounts (1 Patient, 1 Doctor, 1 Pharmacist).
- [ ] **Smoke Test Verification Report:** Curl / Postman / pytest execution log demonstrating `200`/`201`, `401`, `403`, `404`, `409`, and zero `500` responses across every item in Section 14.1.

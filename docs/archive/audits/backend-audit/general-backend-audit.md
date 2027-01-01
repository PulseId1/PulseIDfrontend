# PulseID — General Backend API Audit & Cross-Role Assessment

**Date of Testing:** 2026-12-19  
**Target API:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Swagger / OpenAPI Spec:** `v1` (`Clincs Plus API V1` — 25 controllers, 147 operations, 30 schemas, `0/147` documented response schemas)  
**Audit Scope:** Cross-cutting backend infrastructure, security, authentication, CORS, shared reference data, OpenAPI contracts, validation, file handling, shared dashboard patterns, and shared frontend client compatibility.  
**Role-Specific Reports:** [patient-audit.md](patient-audit.md) | [doctor-audit.md](doctor-audit.md) | [pharmacist-audit.md](pharmacist-audit.md)

---

## Executive Summary

### What Works
- **Live deployment & OpenAPI availability:** Cloud Run deployment is reachable, responsive (~65–220 ms), and serves `/swagger/v1/swagger.json` (`188,161` bytes).
- **Path & HTTP method alignment:** All `100` active API call sites across `src/lib/api/*.ts` exactly match live Swagger v1 route paths and HTTP methods (including backend route spelling).
- **CORS on normal & handled responses:** `OPTIONS` preflight (`204`), `200`, `400`, `401`, and `404` responses include `Access-Control-Allow-Origin: http://localhost:3000` and `Access-Control-Allow-Credentials: true`.
- **Auth enforcement on selected controllers:** `Patient/*`, `AllergyMenu/GetAll`, `DashBoard/GetDoctorsPatients`, `DashBoard/GetDoctorsPatientsRequets`, `DashBoard/DoctorsRequestsStatusTypeCount`, `DashBoard/PatientRequestsStatusTypeCount`, `DashBoard/GetPatientsRequets`, and tested write operations (`BloodType/Create`, `RequestsStatusType/Create`, `Prescription/Create`, `DashBoard/PatientsRequetsApprove`) properly reject unauthenticated requests with `HTTP 401`.
- **Selected lookup pagination & filtering:** `States/GetAll?PageNumber=1&PageSize=1` paginates properly; `Places/GetAll?TypeId=99999` filters cleanly to `[]`.

### What Does Not Work
- **Severe missing authorization (`[Authorize]`) across 27 private/clinical read endpoints:** `GET /api/v1/Doctor/GetAll`, `GET /api/v1/DashBoard/GetDoctorsDashBoard`, `12` clinical `GetAll` endpoints, and **all `13` clinical `getById` endpoints** (including `AllergyMenu/getById`) return `HTTP 200` with **no authentication**. `Doctor/GetAll` publicly leaks `email`, `nationalId`, `userName`, and `password` fields for 24 clinician accounts.
- **Broken `POST /api/v1/Users/ResendOTp`:** Calling with a non-existent dummy GUID (`00000000-0000-0000-0000-000000000000`) and no auth returns `HTTP 200`, leaks an unrelated real user's `userId`, and triggers an unsolicited OTP email to that user.
- **Unhandled `HTTP 500` responses drop CORS headers:** `PlacesType/GetAll`, `PlacesType/getById`, `Places/getById`, `Doctor/getById` (unauthenticated/missing), and registration file uploads (historical) return empty `500 text/html` without `Access-Control-Allow-Origin`, causing browsers to surface misleading CORS failures.
- **Unseeded / broken reference data & filters:** `BloodType` has only `"C"`; `Countries`, `Citys`, and `Places` contain placeholder `"string"`/`"ff"` rows; `States` puts Arabic text in `nameEn`; `Filter.CountryId` (`States`) and `Filter.StateId` (`Citys`) are ignored and reset `pageNumber: 0, pageSize: 0`; `PlacesType/GetAll` returns `500`; `RequestsStatusType` lacks `Revoked` and Arabic names.
- **Zero OpenAPI response schemas (`0/147`):** Every response contract is undocumented, forcing brittle multi-key guessing across all frontend services and hooks.

### Biggest Blockers
1. **[P0] Unauthenticated PII, password & clinical record exposure** (`Doctor/GetAll`, `DashBoard/GetDoctorsDashBoard`, 12 clinical `GetAll`, 13 clinical `getById`).
2. **[P0] `Users/ResendOTp` ignores `UserId`**, leaks an unrelated real user's GUID, and sends unsolicited OTPs.
3. **[P0] Broken registration file uploads & missing input/uniqueness validation** (duplicate emails across roles break `Users/Login` OTP routing; file uploads return `500` without CORS; registration returns `password` and `userId: null`).
4. **[P0] Missing CORS headers on `HTTP 500` responses** and absent global JSON exception handler.
5. **[P1] Unseeded reference catalogs (`BloodType`, `Countries`, `States`, `Citys`, `Places`, `PlacesType`, `RequestsStatusType`)** and broken geo filters.

### Most Important Next Actions
1. **[P0 — Backend]** Apply `[Authorize]` and strict role/ownership/consent authorization across all clinical, dashboard, and user-directory controllers immediately; strip `password` from every response DTO (including `Doctor/GetAll` and `Registration/Registration`).
2. **[P0 — Backend]** Fix `POST /api/v1/Users/ResendOTp` to strictly look up the supplied `UserId` (returning `404` if not found) and apply rate limiting.
3. **[P0 — Backend]** Add global exception-handling middleware that preserves CORS headers and returns structured JSON errors instead of bare `500 text/html`.
4. **[P0 — Backend]** Fix `POST /api/v1/Registration/Registration` multipart file storage, input validation, unique email/National ID/username enforcement, and `userId` return value.
5. **[P1 — Backend]** Seed valid localized reference tables (`BloodType` ABO/Rh, `Countries`, `States`, `Citys`, `PlacesType`, `Places`, `RequestsStatusType` + `Revoked`), fix `States`/`Citys` filters, and publish OpenAPI response schemas + standard `http` Bearer security definition.
6. **[P1 — Frontend]** Fix email-login role fallback (`auth-service.ts:122-126,182`), stop clearing the entire session on any single-endpoint `401` (`client.ts:621-628`), and add `{ skipAuth: true }` to remaining public reference lookups (`reference-service.ts`).

---

## Audit Metadata & Testing Transparency

| Dimension | Details |
| :--- | :--- |
| **Live Tests Executed (2026-12-19)** | **79 safe, read-only / negative HTTP probes** against Cloud Run (`64` structured probes across reference data, auth boundaries, CORS preflight, and negative auth validation + `15` unauthenticated `getById` boundary probes using non-existent dummy IDs `99999999` / `00000000-0000-0000-0000-000000000000`). Zero existing user records were read for real patients, modified, or deleted. |
| **Static Inspection (2026-12-19)** | Full live OpenAPI JSON (`/swagger/v1/swagger.json`) parsed programmatically + full source audit of `src/lib/api/*.ts`, `src/lib/auth/*`, and all Patient, Doctor, and Pharmacist routes/hooks/components. |
| **Prior Historical Evidence (Not Re-executed Today)** | Where noted as *(Historical — 2026-12-17 / 2026-12-19)*, findings cite prior verified outputs from `todo/manual-test.md` and `todo/todo6.md`. Previously exposed JWTs were **never** reused. |
| **Blocked / Untested Scope** | **Authenticated live workflows (Patient, Doctor, Pharmacist reads/writes, full register → OTP → sign-in → CRUD flows, cross-role 403 isolation tests)** are marked **`Untested`** because no non-compromised disposable test accounts with live Email OTP inbox access were available, and safety rules prohibit mutating real accounts, reusing compromised tokens, or creating uncleaned stray users. |

---

## Complete API Inventory Overview

Live OpenAPI JSON (`Clincs Plus API V1`, OpenAPI `3.0.1`) exposes **25 controller tags**, **147 operations**, and **30 component schemas**:

| Scope | Controllers | Ops | Notes |
| :--- | :--- | ---: | :--- |
| **Auth & Onboarding (Shared)** | `Login` (`/api/v1/Users/*`), `Registration` (`/api/v1/Registration/Registration`) | 4 | No refresh token, logout, password reset, or `/me` endpoint. |
| **User Directories & Profiles** | `Patient` (13), `DoctorAndPharmacy` (`/api/v1/Doctor/*`, 6) | 19 | **No dedicated Pharmacist controller** (shares `/api/v1/Doctor/*` via `typeId: 3`). |
| **Dashboards** | `DashBoard` (4 Doctor ops) + 4 `DashBoard/*` routes nested under `Patient` tag | 8 | **No Pharmacist dashboard endpoints.** |
| **Clinical Records & Medical Info (Shared)** | `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `EmergencyContact`, `LabTests`, `MedicalDiagnoses`, `MedicalHistory`, `OTC`, `PastMedicalHistory`, `Prescription`, `PreviousSurgicalProcedures`, `RadiologyTests`, `Requests` (6 ops each) | 78 | Standard pattern: `GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList`. |
| **Shared Reference / Geo Data** | `BloodType`, `Countries`, `States`, `Citys`, `Places`, `PlacesType`, `RequestsStatusType` (6 ops each) | 42 | `GetAll`/`getById` are public (except broken `PlacesType`); mutations require auth. |
| **Frontend Integration Coverage** | `100` active call sites across `src/lib/api/*.ts` | 91 unique / 56 unused | Unused 56 ops: all `22` `DeleteList` batch endpoints, `25` reference CRUD/getById ops, `Doctor/Create`, and `8` clinical `getById` ops (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `MedicalHistory`, `PastMedicalHistory`, `PreviousSurgicalProcedures`, etc.). |

---

## 1. Authentication, Authorization & Security Concerns

### Live Auth-Boundary Audit Results (2026-12-19)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/Doctor/GetAll` | Broken | **[P0] Unauthenticated PII & password leak.** Returns `HTTP 200` with `totalCount: 24` (`itemCount: 10`) and no JWT, exposing `userId`, `nameAr`, `nameEn`, `birthDate`, `email`, `nationalId`, `address`, `userName`, **`password`**, `medicalLicenseName`, `professionalIDName`, and file paths. | Enforce `[Authorize]` + role filtering; remove `password`, `nationalId`, and `userName` from list/directory DTOs; verify passwords use one-way hashing (bcrypt/Argon2/PBKDF2), never reversible encryption. |
| `GET /api/v1/DashBoard/GetDoctorsDashBoard` | Broken | **[P0] Unauthenticated dashboard access.** Calling with `?id=00000000-...` and no JWT returned `HTTP 200` with `{ totalPatient, pendingRequests, recentlyAccessed }` instead of `401`. | Add `[Authorize]` and validate caller identity/role matches requested doctor ID. |
| 12 Clinical `GetAll` endpoints (`ChronicDiseases`, `CurrentMedications`, `EmergencyContact`, `LabTests`, `MedicalDiagnoses`, `MedicalHistory`, `PastMedicalHistory`, `PreviousSurgicalProcedures`, `Prescription`, `OTC`, `RadiologyTests`, `Requests`) | Broken | **[P0] Missing `[Authorize]` on clinical records.** All 12 returned `HTTP 200 {"code":200,"data":{"pageNumber":1,"pageSize":10,"totalCount":0,"result":[]}}` with zero authentication when probed safely with dummy `PatientId=00000000-...`. Any caller who knows or enumerates a `PatientId` can read private medical records without a token. (Only `AllergyMenu/GetAll` returned `401`.) | Add `[Authorize]` globally across all clinical controllers and enforce strict patient-ownership or approved-request consent checks server-side. |
| All 13 Clinical `getById` endpoints (including `AllergyMenu/getById`) | Broken | **[P0] Missing `[Authorize]` on every clinical `getById`.** All 13 controllers returned `HTTP 200 {"code":200,"data":null}` without a JWT when probed with `id=99999999`. Because IDs are sequential `int32` integers, records are trivially enumerable without login. | Add `[Authorize]` and verify the authenticated caller owns or has active consent for the record's `patientId`. |
| `POST /api/v1/Users/ResendOTp?UserId=...` | Broken | **[P0] Ignores `UserId`, leaks real user GUID, spams unsolicited OTP.** Live probe with dummy `UserId=00000000-...` and no auth returned `HTTP 200` with `success: true` and an unrelated existing user's GUID, emailing them an OTP. | Validate `UserId` strictly (`404` when absent), never fall back to an arbitrary account, stop returning raw `userId` on unauthenticated calls, and add per-user/IP rate limiting. |
| `POST /api/v1/Registration/Registration` | Broken | **[P0] File uploads fail (`500` without CORS); weak validation; leaks `password`; returns `userId: null`.** *(Historical — 2026-12-17 / 2026-12-19)*: Accepting any `ProfileImage`/`MedicalLicense`/`ProfessionalID` returns `500` (no CORS). Accepts duplicate emails across roles (breaking `Users/Login`), duplicate `UserName`/`NationalId`, invalid `TypeId` (`0`, `99`), and future `BirthDate`. Response returns `userId: null` and echoes `password`. | Fix multipart storage; enforce unique email/username/National ID and valid `TypeId` (1/2/3); validate DOB/phone/email/FKs with `400`/`409`; return created `userId`; remove `password` from response. |
| `POST /api/v1/Users/Login` & `POST /api/v1/Users/SignIn` | Partial | **[P0] Negative probes work, but duplicate-email routing & newly registered OTP login are broken.** Live `2026-12-19` negative probes return `400 {"code":404,"error":"user not found"}` / `{"code":404,"error":"Otp not found"}` (with CORS). Empty body returns RFC 9110 `400 problem+json` requiring `Password` & `UserName` (does not validate `LoginType`). *(Historical — 2026-12-17 / 2026-12-19)*: Duplicate email across `TypeId` routes OTP only to the first account; newly registered accounts failed OTP sign-in. Full live login flow is **Untested** today. | Enforce unique email across users (or require `typeId` on login), guarantee OTP persistence/verification for newly registered users, and standardize HTTP status (`401`/`404` instead of `400` wrapping `code: 404`). |
| Swagger Security Scheme (`bearer`) | Mismatch | **[P1] OpenAPI declares `type: "apiKey"` instead of `type: "http", scheme: "bearer"`.** Live probe proved raw `Authorization: <token>` is ignored (`WWW-Authenticate: Bearer`), whereas `Authorization: Bearer <token>` is parsed (`WWW-Authenticate: Bearer error="invalid_token"`). Also all 147 operations—including public `Login`/`SignIn`/`Registration`—incorrectly declare `security: [{"bearer":[]}]`. | Change OpenAPI security definition to `type: "http", scheme: "bearer", bearerFormat: "JWT"` and remove security requirements from anonymous auth/reference endpoints. |
| `SortModel.pairAsSqlExpression` on all `GetAll` endpoints | Needs clarification | **[P0] Potential SQL-injection vector in query contract.** Every `GetAll` endpoint exposes `OrderByValue[].pairAsSqlExpression: string?`. Frontend omits `OrderByValue` because empty arrays previously triggered EF Core `HTTP 500`. | Confirm `pairAsSqlExpression` is strictly allowlisted or remove raw SQL expression acceptance from public query models entirely. |
| Password reset, token refresh, logout, `/me` session endpoint | Missing | **[P2] Incomplete auth lifecycle.** Swagger exposes only `Users/Login`, `Users/SignIn`, `Users/ResendOTp`, and `Registration/Registration`. No forgot-password, change-password, refresh-token, token-revocation/logout, or current-user profile endpoint exists. | Add password reset/change, refresh-token rotation/logout, and `/api/v1/Users/Me` (or document planned timeline). |
| Cross-role isolation (`403 Forbidden`) | Untested | **[P0] Cannot verify role isolation live without clean multi-role test tokens.** Given missing `[Authorize]` on 27 read endpoints and lack of server-side consent verification in DTOs, cross-role access isolation is high risk. | Backend team must audit & test Patient/Doctor/Pharmacist role claims and ownership/consent checks on every endpoint before release. |

### Key Failed Live Reproductions (2026-12-19, Redacted)

1. **Unauthenticated `Doctor/GetAll` exposing PII + `password`:**
   - **Request:** `GET /api/v1/Doctor/GetAll?PageNumber=1&PageSize=10` (Headers: `Origin: http://localhost:3000`, `lang: en`, **no `Authorization`**)
   - **Actual Response:** `HTTP 200 OK` (`5,214` bytes), `totalCount: 24`, returning 10 accounts with keys: `userId, nameAr, nameEn, birthDate, genderTypeId, typeId, email, nationalId, address, bloodTypeId, userName, password, medicalLicenseName, professionalIDName, medicalLicenseNamePath, professionalIDNamePath, genderType, userType, state, city, id`.
2. **Unauthenticated `Users/ResendOTp` leaking unrelated user & emailing OTP:**
   - **Request:** `POST /api/v1/Users/ResendOTp?UserId=00000000-0000-0000-0000-000000000000` (**no `Authorization`**)
   - **Actual Response:** `HTTP 200 OK` -> `{"success":true,"message":"Email Otp Sent Successfully.","userId":"<redacted-unrelated-existing-user-guid>"}`
3. **Unauthenticated `DashBoard/GetDoctorsDashBoard`:**
   - **Request:** `GET /api/v1/DashBoard/GetDoctorsDashBoard?id=00000000-0000-0000-0000-000000000000` (**no `Authorization`**)
   - **Actual Response:** `HTTP 200 OK` -> `{"code":200,"data":{"totalPatient":...,"pendingRequests":...,"recentlyAccessed":...}}`

---

## 2. CORS Behavior (Including Error Responses)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `OPTIONS` preflight (`Registration`, `Patient/delete`) | Working | Returns `HTTP 204` with `Access-Control-Allow-Origin: http://localhost:3000` and `Access-Control-Allow-Credentials: true`. | No action for preflight. |
| Handled responses (`200`, `400`, `401`, `404`) | Working | All tested `200`, `400` (validation & business), `401`, and `404` responses include valid CORS headers. | No action. |
| Unhandled `HTTP 500` responses (`PlacesType/GetAll`, `PlacesType/getById`, `Places/getById`, `Doctor/getById`, registration file uploads) | Broken | **[P0] Missing CORS headers on every `500` response.** Live `2026-12-19` probes returned `HTTP 500`, `content-type: text/html`, `content-length: 0`, and **`Access-Control-Allow-Origin: null`**. Browsers block JS from reading the `500` and report a misleading CORS error. | Register `UseCors(...)` ahead of global exception handling and return a JSON error body with CORS headers intact on all `500` responses. |

**Reproduction (`2026-12-19`):**
- `GET /api/v1/PlacesType/GetAll?PageNumber=1&PageSize=50` (`Origin: http://localhost:3000`) -> `HTTP 500`, `content-type: text/html`, `body: ""`, `Access-Control-Allow-Origin: <absent>`.
- `GET /api/v1/Doctor/getById?id=00000000-0000-0000-0000-000000000000` (`Origin: http://localhost:3000`, no auth) -> `HTTP 500`, `content-type: text/html`, `body: ""`, `Access-Control-Allow-Origin: <absent>`.

---

## 3. Shared Reference Data & Geographic Lookups (Live Verified 2026-12-19)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/BloodType/GetAll` | Broken | **[P1] Incomplete/corrupt seed data.** Returns only 1 row (`{ id: 2, nameAr: "C", nameEn: "C" }`) for both `lang: en` and `lang: ar`. All 8 standard ABO/Rh types (`O+`, `O-`, `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`) are missing. `BloodType/Create` requires admin auth (`401` unauthenticated; previously returned `401` on user account). | Seed the 8 standard ABO/Rh blood types and clarify migration of legacy `"C"` (`id: 2`). |
| `GET /api/v1/Countries/GetAll` | Broken | **[P1] Placeholder data only.** Returns `[{ id: 1, nameAr: "string", nameEn: "string" }]`. `CountriesFilter` is empty `{}`. | Seed real localized countries (e.g., Egypt `مصر` / `Egypt`) and remove placeholder row. |
| `GET /api/v1/States/GetAll` | Broken | **[P1] Broken `Filter.CountryId` & missing English names.** Returns `[{ id: 1, nameAr: "الدقهلية", nameEn: "الدقهلية" }, { id: 2, nameAr: "الشرقية", nameEn: "الشرقية" }]` (Arabic in `nameEn`; `StatesDTO` lacks `countryId`). Passing `Filter.CountryId=99999` ignores the filter, returns both rows, and corrupts pagination metadata (`pageNumber: 0, pageSize: 0`). | Seed localized governorates with proper English `nameEn`, expose `countryId` on `StatesDTO`, fix `Filter.CountryId` filtering, and preserve `pageNumber`/`pageSize`. |
| `GET /api/v1/Citys/GetAll` | Broken | **[P1] Placeholder data & broken `Filter.StateId`.** Returns `[{ id: 2, stateId: 1, nameAr: "ff", nameEn: "ff" }]`. Passing `Filter.StateId=99999` ignores the filter, returns `id: 2`, and corrupts metadata (`pageNumber: 0, pageSize: 0`). | Seed real localized cities mapped to valid `stateId`s, remove `"ff"`, and fix `Filter.StateId` + pagination metadata. |
| `GET /api/v1/Places/GetAll` & `getById` | Partial | **[P2] Placeholder data, dangling FK, non-paginated response shape, `getById` `500`.** Returns `data: [...]` raw array (NOT `PaginatedResult`) with 1 placeholder `"string"` row pointing to nonexistent `cityId: 1` (`cityNameAr: null`). `TypeId=99999` filters cleanly to `[]`. `Places/getById?id=99999999` crashes with `500` (no CORS). | Normalize `GetAll` to `PaginatedResult`, fix `getById` to return `404`/`null` safely, and seed valid clinics/hospitals/pharmacies. |
| `GET /api/v1/PlacesType/GetAll` & `getById` | Broken | **[P1] Endpoint completely broken (`HTTP 500`, no CORS).** Both `GetAll` and `getById?id=99999999` return empty `500 text/html` without CORS headers. | Fix server exception and seed valid place types (Clinic, Hospital, Pharmacy, Lab, Radiology Center). |
| `GET /api/v1/RequestsStatusType/GetAll` | Partial | **[P1] Missing `Revoked` status & Arabic translations.** Returns `1=Pending`, `2=Approved`, `3=Reject` with English text in `nameAr`. `RequestsStatusType/Create` returned `401` unauthenticated (and user reported `401` when attempting to add `Revoked`). | Add `Revoked` status (`4`), localize `nameAr` (`قيد الانتظار`, `مقبول`, `مرفوض`, `ملغي`), and confirm `POST /api/v1/DashBoard/PatientsRequetsApprove` accepts it. |
| Gender, User Type & Specialization Lookups | Missing | **[P2] No lookup endpoints or Swagger enums.** Frontend hardcodes `GenderTypeId` (`1/2`), `TypeId` (`1/2/3`), and clinical specializations. | Expose read-only lookup endpoints or formally document fixed enum values in OpenAPI. |

---

## 4. Common API Contracts, Validation & File Handling

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| OpenAPI Response Schemas (`0/147`) | Broken | **[P1] Zero operations declare response DTOs** (`200:no-schema`, `401:no-schema`, `403:no-schema`). Causes widespread defensive guessing and silent mismatches across all 3 portals. | Annotate all controller actions with `[ProducesResponseType(typeof(...), 200)]` so Swagger emits full response schemas. |
| Copy-pasted DTO schemas (`MedicalDiagnosesDTO`, `MedicalHistoryDTO`, `PrescriptionDTO`) | Broken | **[P1] Fields placed on wrong entities.** `MedicalDiagnosesDTO` and `MedicalHistoryDTO` contain `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, while **`PrescriptionDTO` lacks `statusId` and all three pharmacy fields** needed for dispensing! | Move `statusId` and pharmacy/dispensing fields onto `PrescriptionDTO`; replace copy-pasted pharmacy fields on Diagnoses/MedicalHistory with clinical fields (clinic/doctor/severity/follow-up). |
| Inconsistent HTTP verbs, param casing, field names & typos | Mismatch | **[P2]** `Patient/delete` uses `DELETE`, while all 22 other controllers use `POST .../delete`; query IDs alternate `id` vs `Id`; `PastMedicalHistoryDTO` uses `userId` while `GetAll` queries `PatientId`; routes contain typos (`Citys`, `ResendOTp`, `GetPatientsRequets`, `GetPatientsRequetsAll`, `PatientsRequetsHistory`, `PatientsRequetsApprove`, `GetDoctorsPatientsRequets`, `relationShip`). | Document canonical conventions and fix typos via versioned aliases (avoid breaking current frontend routes without coordinated rollout). |
| Inconsistent error envelopes & `getById` missing-record semantics | Mismatch | **[P2]** Business errors return `HTTP 400` wrapping `"code": 404`; model validation returns RFC 9110 `400 problem+json`; missing `getById` returns `200 {"code":200,"data":null}` on 14 controllers vs `500` on `Doctor`, `Places`, `PlacesType`. | Standardize a single error envelope and return proper HTTP `404` on missing resources. |
| Empty Filter Schemas (`UsersFilter`, `BloodTypeFilter`, `CountriesFilter`, `PlacesTypeFilter`, `RequestsStatusTypeFilter`) | Mismatch | **[P2]** `Doctor/GetAll` (`UsersFilter`) cannot filter by `TypeId` server-side, forcing frontend to fetch mixed roles and filter client-side (breaking pagination). `Patient/GetAll` has no `PageNumber`/`PageSize`. | Add `TypeId` / `SearchWord` filters to `UsersFilter` and add pagination to `Patient/GetAll`. |
| File Upload & Attachment Handling (`ProfileImage`, `MedicalLicense`, `ProfessionalID`, clinical attachments) | Broken | **[P0] No working file upload or persistence across the entire API.** `Registration/Registration` crashes (`500`) when files are attached *(historical)*; `Patient/Update` & `Doctor/Update` are JSON-only (`UserAddUpdateDoctorDTO` erroneously puts `binary` fields inside an `application/json` body!); `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `Prescription` have zero file/attachment fields; `Patient/getById` previously double-prefixed avatar URLs. | Fix cloud/object storage for registration uploads; add authenticated `multipart/form-data` endpoints for profile avatars, clinician verification documents, and clinical record attachments (PDF/images/DICOM) returning clean relative paths or signed URLs. |
| Date Formats & Time Zones | Needs clarification | **[P3]** Swagger uses `date-time` ISO strings; non-nullable `birthDate` on `UserAddUpdateDTO`/`UserAddUpdateDoctorDTO` rejects `""`, while some JWT claims previously used locale date strings (`MM/dd/yyyy HH:mm:ss`). | Enforce ISO-8601 UTC (`YYYY-MM-DDTHH:mm:ssZ`) across all inputs, outputs, and claims. |

---

## 5. Shared Dashboard Problems & Cross-Role Frontend Compatibility

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| Cross-Role Dashboard Parity | Missing | **[P1]** Patient has `PatientMedicalActivityDashBoard` (previously returned empty `{}`), Doctor has 4 `DashBoard/*` endpoints (2 unused in UI; 1 exposed without auth), and **Pharmacist has 0 dashboard endpoints**. | Define documented, authenticated dashboard summary contracts for all three roles. |
| Shared Email Login Role Misrouting (`src/lib/api/auth-service.ts:122-126,182`, `LoginForm.tsx:70-83`) | Mismatch | **[P1 — Frontend Bug]** `parseUserSessionData(response.data, loginType, ...)` passes `loginType` (`2` = email) as `fallbackTypeId` (`2` = Doctor). Whenever `Users/Login` returns an OTP challenge without `typeId`, Patients and Pharmacists logging in via email get routed with `role=doctor` on `/auth/verify`! | Pass `selectedRole` (or explicit `undefined`) instead of `loginType` as the role fallback; backend should also return `typeId` on `Users/Login`. |
| Aggressive Global Logout on Any `401` (`src/lib/api/client.ts:621-628`) | Mismatch | **[P2 — Frontend Bug]** Any single `401` from any sub-endpoint immediately clears `TokenStorage` and fires `AUTH_UNAUTHORIZED_EVENT`, terminating the entire user session even if a single restricted endpoint returns `401`. | Distinguish expired/invalid JWTs from endpoint-specific authorization failures before clearing session tokens. |
| Missing `{ skipAuth: true }` on Public Lookups (`src/lib/api/reference-service.ts:50,85,97,112,128`) | Mismatch | **[P3 — Frontend Bug]** `BloodType`, `Countries`, `RequestsStatusType`, `Places`, and `PlacesType` omit `{ skipAuth: true }` (unlike `States` and `Citys`), attaching unnecessary auth headers and blocking preview/unauthenticated calls. | Add `{ skipAuth: true }` to all public reference `GetAll` calls. |
| Shared Notifications & AI Assistant Capabilities | Missing | **[P2]** All three portals render Notifications bells and AI Assistant panels, but Swagger v1 contains **zero** notification or AI/LLM endpoints. | Confirm roadmap or add dedicated Notifications and AI endpoints (and align frontend UX to avoid misleading live badges). |

---

## 6. General Backend Requirements (Missing Capabilities)

**Feature:** Global authentication, consent, and role-based access control (RBAC)  
**Missing:** `[Authorize]` is absent on 27 read endpoints (`Doctor/GetAll`, `DashBoard/GetDoctorsDashBoard`, 12 clinical `GetAll`, 13 clinical `getById`), and no server-side consent verification contract is documented.  
**Required:** Enforce JWT authentication on all non-public endpoints, validate caller role and patient ownership/approved-request consent server-side, and remove `password` from all serialized DTOs.  
**Frontend impact:** Patient medical records and clinician credentials are publicly exposed; consent restrictions in Doctor/Pharmacist portals are currently UI-only.

**Feature:** Persistent file upload & retrieval (Avatars, Licenses, Clinical Reports/DICOM)  
**Missing:** Working storage for `Registration/Registration` files and authenticated multipart upload endpoints for profile images, clinician documents, and medical record attachments.  
**Required:** Fix cloud storage on registration and expose authenticated upload/download endpoints returning stable URLs or object keys.  
**Frontend impact:** Users cannot upload avatars, verification documents, lab PDFs, radiology scans, or prescription images in Live Mode.

**Feature:** Complete OpenAPI response schemas & standard Bearer definition  
**Missing:** `0/147` operations define response DTOs; Bearer auth is defined as `apiKey` instead of `http/bearer`.  
**Required:** Add typed response schemas across all 25 controllers and switch Swagger security to standard `http` Bearer.  
**Frontend impact:** Frontend services must guess wrapper keys and field names, causing silent empty screens and mapping bugs.

**Feature:** Auth lifecycle completeness (Password Reset, Refresh Token, Logout, `/me`)  
**Missing:** No endpoints exist to reset/change passwords, refresh expired tokens, revoke sessions, or validate the current JWT cleanly.  
**Required:** Add forgot/reset/change password, refresh/logout, and `/api/v1/Users/Me`.  
**Frontend impact:** Sessions cannot be renewed or validated server-side on route navigation, and users cannot recover passwords.

# PulseID — Backend Integration Audit Report (Dec 24 Re-Audit)

**Re-Audit Date:** 2026-12-24 (UTC)  
**Target Live Backend:** `https://pulseid-api-566271518532.europe-west1.run.app` (`Clincs Plus API V1`)  
**Baseline Comparisons:** Nov 23 (`AUTHENTICATION_AND_REGISTRATION_AUDIT.md`), Nov 28 (`PULSEID_BACKEND_RE_AUDIT.md`), Dec 19 (`general-backend-audit.md`, `patient-audit.md`, `doctor-audit.md`, `pharmacist-audit.md`)  
**Methodology:** Programmatic diff of live `/swagger/v1/swagger.json` (`726,833` bytes; **`186` paths / `178` schemas / `182` typed 200 response schemas**) plus `89` safe read-only / negative HTTP probes (zero real patient records read, modified, or deleted; zero compromised JWTs reused).

---

## 1. Executive Summary & OpenAPI Delta

| Metric | Nov 28 | Dec 19 | Dec 24 (Live) | Delta vs Dec 19 |
| :--- | :---: | :---: | :---: | :--- |
| **OpenAPI Paths / Operations** | `140` | `147` | **`186`** | `+39` new operations |
| **Component Schemas** | `30` | `30` | **`178`** | `+148` typed DTO & envelope schemas |
| **Typed `200` Response Schemas** | `0` | `0` | **`182 / 186`** | Fixed (`4` delete/MarkRead return empty `200`) |
| **Security Scheme Type** | `apiKey` | `apiKey` | **`http` (`bearer`, JWT)** | Fixed; anonymous routes declare `security: []` |
| **Auth Boundary (`62` protected probes)** | Mixed (`200` leaks) | `27` unauth `200` leaks | **`62 / 62` -> `HTTP 401`** | All verified locked down |

---

## 2. Issue-by-Issue Status Comparison

### A. Security, Auth & CORS

| Previous Issue | Endpoint / Area | Status | Dec 24 Empirical Evidence |
| :--- | :--- | :---: | :--- |
| Unauthenticated `Doctor/GetAll` PII & password leak | `GET /api/v1/Doctor/GetAll` | **FIXED** | Returns `HTTP 401` with CORS; Swagger response schema switched to PII-safe `ClinicianDirectoryDTO` with `Filter.TypeId`, `SearchWord`, `Specialization`, `CountryId`, `StateId`, `CityId`. |
| Unauthenticated `Doctor/getById` `500` (no CORS) | `GET /api/v1/Doctor/getById` | **FIXED** | Returns `HTTP 401` with `Access-Control-Allow-Origin: http://localhost:3000`. |
| Unauthenticated `DashBoard/GetDoctorsDashBoard` | `GET /api/v1/DashBoard/GetDoctorsDashBoard` | **FIXED** | Returns `HTTP 401` with CORS. |
| Unauthenticated 12 clinical `GetAll` + 13 clinical `getById` | All 13 clinical controllers | **FIXED** | **26/26** probed endpoints returned `HTTP 401` with CORS. |
| Legacy backdoors & aliases | `POST /api/Login/send`, `/api/Patient/AuthenticatUser`, `/api/v1/Patient/Login` | **FIXED** | All 3 return `HTTP 404` JSON `FailureResponse`. |
| `Users/ResendOTp` ignores `UserId` & leaks real user GUID | `POST /api/v1/Users/ResendOTp?UserId=00000000-...` | **FIXED** | Returns `HTTP 404 {"code":404,"error":"User not found."}` with CORS. |
| Login invalid credentials status code (`400` wrapping `404`) | `POST /api/v1/Users/Login` | **FIXED** | Non-existent user returns `HTTP 401 {"code":401,"error":"Invalid user name or password."}`; empty body returns `HTTP 400` `FailureResponse`. |
| Dummy OTP / refresh token handling | `POST /api/v1/Users/SignIn`, `RefreshToken` | **FIXED** | Dummy OTP -> `HTTP 400 {"code":400,"error":"The OTP is not valid."}`; dummy refresh -> `HTTP 401`. |
| OpenAPI `securitySchemes` mismatch | Swagger `bearer` | **FIXED** | Changed to `type: "http", scheme: "bearer", bearerFormat: "JWT"`. |
| `SortModel.pairAsSqlExpression` SQLi vector | All `GetAll` endpoints | **FIXED** | Removed from `SortModel`. Live probe: `ColId=id&Sort=desc` -> `200`; `ColId=1;DROP TABLE` -> `400 {"code":400,"error":"Cannot sort by '1;DROP TABLE'."}`. |
| Missing Auth Lifecycle (`/Me`, `RefreshToken`, `Logout`, `Forgot/Reset/ChangePassword`) | `/api/v1/Users/*` | **FIXED (Contract) / UNVERIFIED (Auth Flow)** | All 6 endpoints present in Swagger v1; `Users/Me`, `Logout`, `ChangePassword` return `401` unauthenticated; authenticated flow requires disposable test account + OTP inbox. |
| **CORS wildcard origin reflection with credentials** | All endpoints (`OPTIONS` & `GET`) | **NOT FIXED** | `[P1]` Request with `Origin: https://evil-untrusted.example.com` returns `204`/`200` echoing `Access-Control-Allow-Origin: https://evil-untrusted.example.com` alongside `Access-Control-Allow-Credentials: true`. |
| Authenticated `Login` -> OTP `SignIn` -> `Users/Me` -> `RefreshToken` | `/api/v1/Users/*` | **UNVERIFIED** | Blocked: no authorized disposable test credentials + live Email OTP inbox available. |
| Registration file upload (`500`), `userId: null`, duplicate `409`, password echo | `POST /api/v1/Registration/Registration` | **PARTIALLY FIXED / UNVERIFIED** | Contract updated (`License`, `Specialization`, `Clinic_Hospital`, `PharmacyName`, `409` response documented; negative `TypeId=99` empty payload returns `400` `FailureResponse` with CORS). Full multipart upload & `409` runtime behavior **UNVERIFIED** without creating stray production users. |
| Cross-role RBAC & consent enforcement (`403`) | All clinical & role endpoints | **UNVERIFIED** | All 62 endpoints return `401` unauthenticated, confirming `[Authorize]`. Authenticated cross-role `403` isolation requires clean multi-role QA accounts. |

### B. Reference Data & Lookups (Live Verified 2026-12-24)

| Endpoint | Status | Live Empirical Evidence |
| :--- | :---: | :--- |
| `GET /api/v1/BloodType/GetAll` | **FIXED** | `200 OK` (`361ms`), `8` ABO/Rh rows with **IDs `3..10`** (`O+`, `O-`, `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`). Placeholder `"C"` removed. |
| `GET /api/v1/Countries/GetAll` | **FIXED** | `200 OK` (`269ms`), `2` real rows (`2: Saudi Arabia`, `3: Egypt`). Placeholder `"string"` removed. |
| `GET /api/v1/States/GetAll` | **FIXED** | `200 OK` (`312ms`), `40` localized rows (`27` Egypt via `Filter.CountryId=3`, `13` Saudi via `Filter.CountryId=2`); `Filter.CountryId=99999` -> `totalCount: 0, pageNumber: 1, pageSize: 50, result: []`. |
| `GET /api/v1/Citys/GetAll` | **FIXED** | `200 OK` (`279ms`), `107` localized cities; `Filter.StateId=1` -> `3` Dakahlia cities; `Filter.StateId=99999` -> `totalCount: 0`. |
| `GET /api/v1/PlacesType/GetAll` & `getById` | **FIXED** | `200 OK` (`277ms`), `4` types (`1:Clinic, 2:Pharmacy, 3:Lab, 4:Hospital`); missing `getById` -> `HTTP 404` with CORS. |
| `GET /api/v1/Places/GetAll` & `getById` | **PARTIALLY FIXED** | Pagination normalized (`PaginatedResult`) and missing `getById` returns `404` with CORS (no more `500`), **but table has `0` seeded facilities (`totalCount: 0`)**. |
| `GET /api/v1/RequestsStatusType/GetAll` | **FIXED** | `200 OK` (`553ms`), `4` localized rows (`1:Pending/قيد الانتظار`, `2:Approved/مقبول`, `3:Reject/مرفوض`, `4:Revoked/ملغي`). |
| `GET /api/v1/Lookups/{GenderTypes,Specializations,UserTypes,Values}` | **FIXED** | All 4 return `200 OK` (`231–288ms`): `2` genders, `32` bilingual specializations, `3` user types, and enum values (`requestCategories`, `permissionLevels`, `severity`, `conditionClinicalStatus`, `medicationClinicalStatus`, `prescriptionStatus`, `verificationStatus`). |
| Omitted `PageNumber`/`PageSize` on `GetAll` | **FIXED** | Defaults cleanly to `pageNumber: 1, pageSize: 50` on `BloodType` and `States`. |

### C. Patient, Doctor, Pharmacist & Newly Added Endpoints

| Area / Endpoint | Status | Notes |
| :--- | :---: | :--- |
| Medical Info DTOs (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`, `PastMedicalHistory`) | **FIXED (Contract) / UNVERIFIED (Auth Runtime)** | Expanded with `reaction`, `severity`, `clinicalStatus`, `dosage`, `frequency`, `facilityName`, `surgeon`, `notes`, and fixed `PastMedicalHistoryDTO.patientId`. |
| `MedicalDiagnosesDTO` & `MedicalHistoryDTO` copy-paste `pharmacy*` fields | **FIXED (Contract)** | Removed `pharmacy*`; `MedicalDiagnosesDTO` adds `severity`, `clinicName`, `followUpDate`. |
| `PrescriptionDTO` dispensing metadata | **FIXED (Contract)** | Added `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, `pharmacistId`, `dispensedDate`, `receiptNumber`, `dispensingNotes`. |
| `RequestsDTO` & `PatientRequestDetailById` | **FIXED (Contract)** | Added `permissionLevel`, `categories`, `expiresAt`, `reason`, `RequestsCountDTO.revoked/allRequests`, `Requests/GetAll?DoctorId=&StatusId=`, `PatientRequestDetailById?RequestId=`. |
| `Patient/CompleteProfile` & `Patient/GetAll` pagination | **FIXED (Contract) / `401` Verified** | Added `POST /api/v1/Patient/CompleteProfile` and `PageNumber`/`PageSize` on `Patient/GetAll`; `UserListDTO2` adds `isProfileCompleted`, `profileCompletedAt`, `verificationStatusId`, `profileImageUrl`. |
| `Doctor/Update` multipart + profile fields | **FIXED (Contract)** | Changed from JSON to `multipart/form-data` with `ProfileImage`, `MedicalLicense`, `ProfessionalID`, `License`, `Specialization`, `Clinic_Hospital`, `PharmacyName`, `CountryId`. |
| `Account/*` (ProfileImage upload/delete & Verification) | **FIXED (Contract) / `401` Verified** | 7 endpoints added; authenticated runtime **UNVERIFIED**. |
| `Attachments/*` (Upload/Download/GetAll/delete) | **FIXED (Contract) / `401` Verified** | 4 endpoints added; authenticated runtime **UNVERIFIED**. |
| `Consultation/*` (CRUD) | **FIXED (Contract) / `401` Verified** | 5 endpoints added; authenticated runtime **UNVERIFIED**. |
| `Pharmacy/*` (`Dashboard`, `IncomingPrescriptions`, `Dispense`, `OtcHistory`, `PatientSummary`) | **FIXED (Contract) / `401` Verified** | 5 endpoints added; authenticated runtime **UNVERIFIED**. |
| `Notifications/*` (`GetAll`, `UnreadCount`, `MarkRead`, `MarkAllRead`) | **FIXED (Contract) / `401` Verified** | 4 endpoints added; authenticated runtime **UNVERIFIED**. |
| `AIAssistant/{Chat,ScanAndChat}` & `OCR/ScanPrescription` | **FIXED (Contract) / `401` Verified** | 3 endpoints added; authenticated runtime **UNVERIFIED**. |
| `FailureResponse.errors` shape (`string[]` vs `Record<string,string[]>`) | **NEW ISSUE (Contract Change)** | Resolved in frontend `ApiClient.handleHttpError` so validation/business messages never render as single character `"T"`. |
| Route/DTO spelling typos (`Citys`, `ResendOTp`, `GetPatientsRequets`, `PatientsRequetsApprove`, `relationShip`, `firistVisits`, `LoginParamterDTO`, `SignInParamterDTO`) | **NOT FIXED** | `[P3]` Cosmetic/consistency debt; frontend matches current paths. |
| Contact Us, Newsletter, Expiring Share Links, Pharmacist Join Requests, Drug-Interaction Screening | **NOT FIXED (Still Missing)** | Not present in Swagger v1 (`186` paths). |

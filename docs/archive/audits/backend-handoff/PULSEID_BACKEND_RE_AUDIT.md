# PulseID — Live Backend Re-Audit & Comparison Report

**Re-Audit Date:** 2026-11-28 (UTC)  
**Target Live Backend:** `https://pulseid-api-566271518532.europe-west1.run.app` (`Clincs Plus API V1`)  
**Baseline Reference:** Nov 26, 2026 Audit (`docs/full-audit/00_EXECUTIVE_SUMMARY.md`, `03_SWAGGER_ENDPOINT_INVENTORY.md`, `05_API_RUNTIME_TEST_RESULTS.md`, `09_TEST_EVIDENCE.json`)  
**Re-Audit Methodology:** Automated live Swagger/OpenAPI diff (`140` paths, `30` component schemas, `25` unique operation tags) plus live HTTP/CORS/auth/RBAC/CRUD probes (`reaudit_evidence_v2.json`, `probe_v2_*`, and `scripts/seed-test-data.mjs --check`). Zero source code modification was possible on the backend because no backend repository is present in the workspace.

---

## 1. Executive Summary

Between **Nov 26, 2026** and **Nov 28, 2026**, the backend team deployed meaningful structural, security, and API contract improvements—most notably **CORS headers (`204` preflight, credentials allowed)**, removal of the unauthenticated `AuthenticatUser` backdoor and redundant login/create aliases, **`[Authorize]` enforcement (`401`) on writes and `Patient/*`/`DashBoard/*` reads**, changing **`DashBoard/PatientsRequetsApprove` from `GET` to `POST`**, fixing **`PatientId` query isolation** across clinical `GetAll` endpoints, and adding `BloodType`, `Places`, `PlacesType`, `MedicalHistory`, and new patient/doctor dashboard endpoints.

However, **live end-to-end authentication (`POST /api/v1/Users/Login`) is completely failing in the deployed Cloud Run container**:
- Unmatched user lookups return HTTP **`400`** (`code: 404`) with unhandled `NullReferenceException`: `"Object reference not set to an instance of an object."`
- Matched user lookups (observed on `loginType=1` Patient Phone, `loginType=2` Doctor Email, `loginType=3` Pharmacist Email) fail either with the same `"Object reference not set to an instance of an object."` or with a **SQL Server connectivity failure**: `"A network-related or instance-specific error occurred while establishing a connection to SQL Server... (provider: TCP Provider, error: 35)"`.
- Because `Users/Login` issues zero JWTs and `Registration/Registration` returns `userId: null`, authenticated CRUD writes and JWT-protected workflows remain blocked until SQL Server connectivity and the `Users/Login` null-reference path are fixed on Cloud Run.

---

## 2. OpenAPI Specification Delta (Nov 26 vs. Nov 28)

| Metric / Area | Nov 26 Baseline | Nov 28 Re-Audit | Delta / Observation |
| :--- | :--- | :--- | :--- |
| **OpenAPI Paths** | `127` operations | **`140` paths / `140` ops** | `+13` paths after additions & removals |
| **Unique Operation Tags** | `22` tags | **`25` tags** | Added `BloodType`, `Places`, `PlacesType` (`MedicalHistory` merged cleanly) |
| **Component Schemas** | `24` schemas | **`30` schemas** | Added `BloodTypeDTO/Filter`, `PlacesDTO`, `PlacesTypeDTO/Filter`, `MedicalHistoryDTO`, `SendEmailRequest` |
| **Removed Legacy / Backdoor Routes** | Present (`200`/broken) | **`404 Not Found`** | `/api/Patient/AuthenticatUser`, `/api/Patient`, `/api/Users`, `/api/v1/Patient/Login`, `/api/v1/Patient/Create`, `DashBoard/GetPatients`, `DashBoard/GetPatientDetailsById` removed |
| **Patient & Dashboard Additions** | Missing | **Added (`401` unauth)** | `GET /api/v1/Patient/GetAll?SearchWord=`, `GET /api/v1/Patient/GetPatientsRequetsAll`, `GET /api/v1/Patient/PatientMedicalActivityDashBoard`, `DELETE /api/v1/Patient/delete`, `POST /api/v1/DashBoard/PatientsRequetsApprove` |
| **Clinical `GetAll` Filter Parameter** | `Filter.PatientId` (leaked all rows) | **`PatientId` (required top-level query param)** | Missing `PatientId` now returns `400 The PatientId field is required`; valid fake GUID returns `totalCount: 0` |
| **Clinical `Create` / `Update` / `delete` Auth** | Unauthenticated or broken | **`401 Unauthorized`** | Requires Bearer JWT (`[Authorize]`) |
| **CORS Preflight (`OPTIONS`)** | Missing headers (`Access-Control-*` absent) | **`204 No Content` + headers** | Echoes Origin (`http://localhost:3000`, `https://pulseideg.com`, Cloud Run frontend), `ACAC: true`, `ACAH: Authorization,Content-Type,lang` |
| **Email Relay Route** | Not exposed | **`POST /api/Login/send`** (`SendEmailRequest`) | **CRITICAL:** Unauthenticated `200 {"success":true,"message":"Email sent successfully."}` even on empty `{}` |

---

## 3. Verification Matrix — Fixed vs. Still Broken vs. Newly Discovered Issues

### A. Verified Fixed / Improved

| Item | Empirical Evidence (Nov 28 Re-Audit) |
| :--- | :--- |
| **CORS Preflight & Origin Echo** | `OPTIONS /api/v1/Users/Login`, `Registration/Registration`, `Patient/GetAll`, `BloodType/GetAll` all return `204`, `Access-Control-Allow-Origin` matching requester origin, `Access-Control-Allow-Credentials: true`, `Access-Control-Allow-Headers: Authorization,Content-Type,lang`. Verified live inside headless Edge (`0` browser CORS console errors). |
| **Removed Backdoor & Alias Login Routes** | `POST /api/Patient/AuthenticatUser`, `/api/Patient`, `/api/Users`, `/api/v1/Patient/Login`, `/api/v1/Patient/Create`, `DashBoard/GetPatients`, `DashBoard/GetPatientDetailsById` all return `404` (`185–218ms`). |
| **Consent Mutation HTTP Method** | `GET /api/v1/DashBoard/PatientsRequetsApprove` returns `405 Method Not Allowed`; `POST /api/v1/DashBoard/PatientsRequetsApprove` is active (`401` unauthenticated). |
| **Patient Search & Profile Auth Guards** | `GET /api/v1/Patient/GetAll`, `Patient/getById`, `Patient/GetPatientsRequetsAll`, `Patient/PatientMedicalActivityDashBoard`, `DashBoard/GetDoctorsPatients`, `DashBoard/GetDoctorsPatientsRequets`, `DashBoard/DoctorsRequestsStatusTypeCount` all return `401 Unauthorized` without JWT. |
| **Clinical `GetAll?PatientId=` Tenant Filtering** | Probed on `AllergyMenu`, `EmergencyContact`, `Prescription`, `Requests`: existing seeded Patient GUID returns exact `1`/`2` rows (`200`), non-existent GUID returns `totalCount: 0`, omitting `PatientId` returns `400 The PatientId field is required`. |
| **Gender FK & Request Status Seeded** | `Registration/Registration` with `GenderTypeId=1` returns `200 OK` (`208.2ms`); `RequestsStatusType/GetAll?PageNumber=1&PageSize=50` returns 3 rows (`1: Pending`, `2: Approved`, `3: Reject`). |
| **Write Endpoint Auth** | `BloodType/Create`, `Countries/Create`, `States/Create`, `Citys/Create`, `RequestsStatusType/Create`, `Places/Create`, `PlacesType/Create`, `Doctor/Create`, `Doctor/delete`, `Patient/delete`, and all 13 clinical `Create` endpoints return `401` unauthenticated. |

### B. P0 / P1 Blockers Still Failing

| Priority | Defect | Observed Empirical Response |
| :--- | :--- | :--- |
| **P0** | **`POST /api/v1/Users/Login` Non-Functional** | Unmatched candidates return `400` (`code: 404`) `"Object reference not set to an instance of an object."` Matched candidates (`loginType=1` Phone, `loginType=2` Email, `loginType=3` Email) also return `"Object reference not set..."` or `"A network-related or instance-specific error occurred while establishing a connection to SQL Server... (provider: TCP Provider, error: 35)"`. `0` JWTs could be minted. |
| **P0** | **Unauthenticated PII & Password Hash Exposure on `Doctor/GetAll` & `Doctor/getById`** | `GET /api/v1/Doctor/GetAll?PageNumber=1&PageSize=100` returns `200 OK` without a JWT, exposes `21` total rows (`15` `typeId=1` Patients, `3` `typeId=2` Doctors, `3` `typeId=3` Pharmacists—ignoring `TypeId` filter), and leaks non-null ASP.NET Identity password hashes (`leakedPasswordFieldCount: 21`, `"userId": null` on all rows). |
| **P0** | **Unauthenticated Clinical `GetAll` & `getById` Reads** | All 13 clinical `GetAll?PatientId=...` (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PastMedicalHistory`, `MedicalHistory`, `PreviousSurgicalProcedures`, `EmergencyContact`, `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `Prescription`, `OTC`, `Requests`) and `getById?id=1` return `200 OK` without JWT, allowing cross-tenant Enumeration via GUID/integer ID. |
| **P0** | **Unauthenticated Open Email Relay `POST /api/Login/send`** | Accepts empty JSON `{}` without JWT and returns `200 {"success":true,"message":"Email sent successfully."}` (`2900ms`). Immediate abuse / spam vector. |
| **P1** | **CORS Wildcard Origin Reflection with Credentials** | Backend echoes arbitrary `Origin` headers (including `https://evil-untrusted.example.com`) alongside `Access-Control-Allow-Credentials: true`. Restrict allow-list strictly to known frontend origins (`https://pulseideg.com`, Cloud Run frontend URL, and dev `localhost`). |
| **P1** | **SQL Connectivity / Crash on `DashBoard/GetDoctorsDashBoard`, `Places/GetAll`, `PlacesType/GetAll`** | `DashBoard/GetDoctorsDashBoard` and `PlacesType/GetAll?PageNumber=1&PageSize=50` return `500`. `Places/GetAll?PageNumber=1&PageSize=50` stalls for `15,095ms–15,204ms` before returning `{ code: 200, data: null }`. |
| **P1** | **Registration File Uploads & Duplicate Checks** | Uploading multipart files (`MedicalLicense` / `ProfessionalID`) returns `500` (`207ms`). Passing `BloodTypeId=1` returns `500` because `BloodType` only contains placeholder row `id: 2` (`"C"`). Duplicate registrations still return `200` with a new GUID instead of `409 Conflict`, and `Registration` leaves `userId: null`. |
| **P2** | **Reference Data Contains Test Placeholders / Unseeded Rows** | `Countries`: `id=1` (`"string"`/`"string"`). `Citys`: `id=2` (`"ff"`/`"ff"`). `BloodType`: `id=2` (`"C"`/`"C"`). `States`: `id=1` `"الدقهلية"`, `id=2` `"الشرقية"` (`nameEn` populated in Arabic). Missing `PageNumber=1` parameter on some `GetAll` calls triggers `500`. |
| **P2** | **DTO Schema Bugs & Copy-Paste Fields** | `MedicalDiagnosesDTO` and `MedicalHistoryDTO` still contain `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`. `EmergencyContactDTO` uses camelCase typo `relationShip`. `PastMedicalHistoryDTO` uses `userId` instead of `patientId`. |
| **P2** | **`OrderByValue=[]` Still Blocked / Missing Workflows** | Sending `OrderByValue` on search endpoints fails without explicit allowed column rules. Dedicated endpoints are still absent from Swagger v1 (`140` paths) for: Consultations/Visits, Follow-ups, Audit Logs, AI Clinical Assistant, OCR, File/DICOM upload & download, ShareLinks, OTP Verification, Forgot/Reset Password, Pharmacist Join Request moderation, Prescription partial-dispensing quantity decrement, Contact Us, and Newsletter. |

---

## 4. Recommended Backend Action Sequence (Priority Order)

1. **Fix Cloud Run SQL Server Connection Pool & `Users/Login` NullReferenceException (`P0`)**:
   - Verify Cloud SQL / SQL Server VPC connector, firewall, and connection string stability (`TCP Provider, error: 35` & `15.1s` stalls on `Users/Login`, `Places/GetAll`, `PlacesType/GetAll`, `DashBoard/GetDoctorsDashBoard`).
   - Add null guards + return clean `401 Unauthorized` when user/password fails instead of `Object reference not set to an instance of an object`, and ensure `Registration/Registration` persists a valid non-null AspNetUsers `userId`.
2. **Lock Down Unauthenticated Routes Immediately (`P0`)**:
   - Add `[Authorize]` to `Doctor/GetAll`, `Doctor/getById`, all 13 clinical `GetAll` and `getById` endpoints, and `POST /api/Login/send` (remove public access or bind to authenticated OTP reset flow).
   - Strip `password` from `Doctor/*` and `Registration` API response DTOs; filter `Doctor/GetAll` strictly by `TypeId` (`2` for doctors, `3` for pharmacists).
3. **Restrict CORS Allow-List (`P1`)**:
   - Validate `Origin` against an explicit config allow-list rather than reflecting arbitrary origins with `AllowCredentials: true`.
4. **Seed Real Reference Lookups & Fix Registration File Uploads (`P1–P2`)**:
   - Populate clean English/Arabic `Countries`, `States` (all 27 governorates), `Citys`, `BloodType` (all 8 ABO/Rh types starting from clean IDs), and `PlacesType`/`Places`.
   - Fix file storage configuration in `Registration/Registration` (`500` on `MedicalLicense` / `ProfessionalID` upload) and return `409 Conflict` on duplicate phone/email/National ID.

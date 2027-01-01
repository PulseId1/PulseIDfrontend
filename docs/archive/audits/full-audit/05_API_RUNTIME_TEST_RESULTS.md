# 05 — Live API Runtime Test Results & Security Evidence

**Test Harness:** [audit_full_api.py](file:///e:/Technology/GitHub%20REPOS/PulseID/docs/full-audit/scripts/audit_full_api.py)  
**Evidence Log (Sanitized):** [09_TEST_EVIDENCE.json](file:///e:/Technology/GitHub%20REPOS/PulseID/docs/full-audit/09_TEST_EVIDENCE.json) (`Audit_1795689928`, executed `2026-11-26T10:45:28Z`–`10:46:45Z`)  
**Safety Compliance:** Synthetic accounts/records only (`Audit_*`); zero modifications to existing production data; all synthetic accounts (`Patient`, `Doctor`, `Pharmacist`) and synthetic clinical test records cleaned up with HTTP `200` and verified `0` remaining; all passwords and raw JWT strings redacted.

---

## 1. CORS & Transport Preflight Tests

| Origin Tested | Endpoint | HTTP Method | Status | `Access-Control-Allow-Origin` | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `https://pulseideg.com`, `https://pulseidfrontend-566271518532.europe-west1.run.app`, `http://localhost:3000`, `https://untrusted-origin.example.com` | `/api/v1/Users/Login` | `OPTIONS` | `415` | **`null` (missing)** | **FAIL — Blocked in browsers** |
| Same 4 origins | `/api/v1/Registration/Registration` | `OPTIONS` | `400` | **`null` (missing)** | **FAIL — Blocked in browsers** |
| Same 4 origins | `/api/v1/Patient/GetAll`, `/Prescription/GetAll`, `/States/GetAll` | `OPTIONS` | `200` | **`null` (missing)** | **FAIL — Blocked in browsers** |

> **Impact:** `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, and `Access-Control-Allow-Headers` are **completely absent across all tested endpoints and origins** (`20/20` preflight checks failed). Any direct browser XHR/Fetch from Next.js (`localhost:3000`, `pulseideg.com`, Cloud Run frontend) will fail CORS unless a BFF proxy is used or ASP.NET CORS middleware is enabled before authorization/routing.

---

## 2. Reference Lookup Runtime Matrix

| Endpoint | HTTP Status | Envelope & Live Dataset Observed | Verdict |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/BloodType/GetAll` | **`404`** | Route does not exist | **FAIL** (Frontend calls this!) |
| `GET /api/v1/Countries/GetAll` | `200` | `{ code: 200, data: { totalCount: 0, result: [] } }` (Unseeded) | **PARTIAL** (Empty DB table) |
| `GET /api/v1/States/GetAll` (`lang=en` vs `ar`) | `200` | `{ totalCount: 2, result: [{id:1, nameAr:"القاهرة", nameEn:"cairo"}, {id:2, nameAr:"string", nameEn:"string"}] }`; `lang` header makes zero difference | **PARTIAL** (Test junk rows only; `Filter.CountryId=1` returns `pageNumber:0, pageSize:0` unfiltered) |
| `GET /api/v1/Citys/GetAll` | `200` | `{ totalCount: 1, result: [{id:1, nameAr:"string", nameEn:"string", stateId:0}] }`; `Filter.StateId=1` still returns `stateId:0`! | **FAIL** (Filter broken + unseeded DB) |
| `GET /api/v1/RequestsStatusType/GetAll` | `200` | `{ totalCount: 0, result: [] }` (Unseeded) | **PARTIAL** |
| `GET /api/v1/{Countries,States,Citys,RequestsStatusType}/getById?id=1` | `200` | `{ code: 200, data: null }` (even for `States` id=1 / `Citys` id=1) | **FAIL** |

---

## 3. Registration & Authentication Runtime Matrix

| Test Case | Endpoint | HTTP Status | Observed Behavior | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| Patient Reg (omitting `GenderTypeId` / `BloodTypeId` & files) | `POST /api/v1/Registration/Registration` | **`200`** | Created user (`userId` == `id` UUID), stored `BirthDate` cleanly | **PASS** (with omissions) |
| Doctor Reg (`TypeId=2`, no files/unseeded FKs) | `POST /api/v1/Registration/Registration` | **`200`** | Created user (`userId` == `id`), issues JWT on login | **PASS** (without files) |
| Pharmacist Reg (`TypeId=3`, no files/unseeded FKs) | `POST /api/v1/Registration/Registration` | **`200`** | Created user (`userId` == `id`), issues JWT on login | **PASS** (without files) |
| Doctor Reg **WITH `MedicalLicense` & `ProfessionalID` files** | `POST /api/v1/Registration/Registration` | **`500`** | **Unhandled server exception when uploading multipart files** | **FAIL (`P0`)** |
| Reg **WITH `GenderTypeId=1, BloodTypeId=1`** | `POST /api/v1/Registration/Registration` | **`500`** | **FK constraint crash (unseeded lookup tables)** | **FAIL (`P0`)** |
| Reg Empty FormData | `POST /api/v1/Registration/Registration` | `400` | RFC9110 validation errors (`NameAr`, `NameEn`, ...) | **PASS** |
| Duplicate Patient Reg (same email/phone/NID) | `POST /api/v1/Registration/Registration` | **`200`** | **Returns `200` with `userId: null`, `birthDate: "0001-01-01"` instead of `409 Conflict`** | **FAIL (`P1`)** |
| Frontend `Patient/Create` (without `Id`) | `POST /api/v1/Patient/Create` | **`400`** | `"errors": {"Id": ["The Id field is required."]}` | **FAIL (`P0`)** |
| Frontend `Doctor/Create` (without `Id`) | `POST /api/v1/Doctor/Create` | **`400`** | `"errors": {"Id": ["The Id field is required."]}` | **FAIL (`P0`)** |
| Login **WITHOUT `loginType`** (how frontend calls it!) | `POST /api/v1/Users/Login` | **`400`** | Strictly rejects missing/0 `loginType` | **FAIL (`P0`)** |
| Patient Login (`loginType=1`): Phone vs Email vs Username | `POST /api/v1/Users/Login` | Phone **`200`**, Email/Username `400 (code:404)` | Expects **Phone only** when `loginType=1` | **PARTIAL** |
| Doctor (`loginType=2`) & Pharmacist (`loginType=3`) Login | `POST /api/v1/Users/Login` | Email **`200`**, Phone/Username `400 (code:404)` | Expects **Email only** when `loginType=2/3` | **PARTIAL** |
| Wrong password (`Users/Login`) | `POST /api/v1/Users/Login` | `400` | Correctly rejects invalid password | **PASS** |
| Legacy aliases (`/v1/Patient/Login`, `/api/Patient`, `/api/Users`) | `POST` | **`200`** | Exact duplicate wrappers returning same token payload | **REDUNDANT** |
| **`/api/Patient/AuthenticatUser` (bogus query creds)** | `POST` | **`200`** | **CRITICAL BACKDOOR: Returns bare Admin JWT (`unique_name:"Admin", Type:"3", iss:"http://www.Dolf.com"`) without password verification!** | **CRITICAL FAIL (`P0`)** |

---

## 4. Access Control & Security Enforcement Matrix

| Endpoint / Operation | Unauthenticated | Bad Token | Valid Patient JWT (`TypeId=1`) | Valid Doctor JWT (`TypeId=2`) | Valid Pharmacist JWT (`TypeId=3`) | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **All 15 Entity `GET /*/GetAll` + `DashBoard/GetPatients`** | **`200 OK`** | **`200 OK`** | `200` | `200` | `200` | **CRITICAL FAIL (`P0`):** No Auth check; leaks all patient/doctor PII + **non-null plaintext/stored `password` fields** on `/Patient/GetAll` (`totalCount: 24`) and `/Doctor/GetAll` (`totalCount: 21`) |
| `POST /api/v1/{AllergyMenu,ChronicDiseases,CurrentMedications,PreviousSurgicalProcedures}/Create` | **`200 OK`** | N/A | `200` | Not blocked | Not blocked | **CRITICAL FAIL (`P0`):** Unauthenticated anonymous `POST` writes into database! |
| `POST /api/v1/{LabTests,RadiologyTests,MedicalDiagnoses,OTC,Prescription,MedicalHistory,Requests}/Create` | **`403`** | N/A | **`403`** | **`403`** | **`403`** | **CRITICAL BLOCK (`P0`):** Even legitimate Doctor & Pharmacist JWTs from `Users/Login` receive **`403 Forbidden`** (likely policy expects legacy `Type`/`role` claim missing from `Users/Login` JWT)! |
| `GET /api/v1/DashBoard/PatientsRequetsApprove` | Untested on prod ID (safe policy) | N/A | N/A | `Requests/Create` was `403` (`BLOCKED`) | N/A | **DESIGN FLAW:** State mutation on `HTTP GET`, no documented patient-only guard |

---

## 5. Entity CRUD, Filtering, Profile Update & DashBoard Runtime Matrix

| Entity / Controller | Create | Filtered `GetAll` (`Filter.PatientId`) | `getById` | `Update` | `delete` / `DeleteList` | Critical Bugs Observed Live |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `AllergyMenu` | `200` (unauth also `200`!) | `200` (**broken filter!**) | `200` | `200` | `200` (`"Sucsess"`) | **`Filter.PatientId` ignores filter / leaks cross-patient rows**; `getById` after delete returns `200 { code:200, data:null }`; `DeleteList` takes raw `int[]` (`[id]`) and returns `200` |
| `ChronicDiseases` | `200` (unauth also `200`!) | `200` (**broken filter!**) | `200` | `200` | `200` (`"Sucsess"`) | Same cross-patient filter leak + anonymous POST allowed |
| `CurrentMedications` | `200` (unauth also `200`!) | `200` (**broken filter!**) | `200` | `200` | `200` (`"Sucsess"`) | Same cross-patient filter leak + anonymous POST allowed |
| `PreviousSurgicalProcedures` | `200` (unauth also `200`!) | `200` (**broken filter!**) | `200` | `200` | `200` (`"Sucsess"`) | Same cross-patient filter leak + anonymous POST allowed |
| `PastMedicalHistory` | **`500`** | `200` (`[]`) | `BLOCKED` | `BLOCKED` | `BLOCKED` | **Crashes `500` on `Create`** (both unauthenticated & authenticated with `userId`!) |
| `EmergencyContact` | **`500`** | `200` (`[]`) | `BLOCKED` | `BLOCKED` | `BLOCKED` | **Crashes `500` on `Create`** (both unauthenticated & authenticated!) |
| `MedicalHistory`, `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `OTC`, `Prescription`, `Requests` | **`403`** (for ALL users incl. Doc/Pharm!) | `200` (`totalCount: 0` except Requests unfiltered untested here) | `BLOCKED` | `BLOCKED` | `BLOCKED` | **Completely unusable via sanctioned `Users/Login` JWTs** due to `403 Forbidden` |
| `Patient/getById`, `Patient/Update`, `Patient/delete` | Tested (`Patient/Create` `400`) | Unfiltered | `200` | **`200` (corrupts `userId: null`!)** | `200` (`"Sucsess"`) | **`Patient/Update` overwrites `userId` to `null`** in response/record because `UserAddUpdateDTO` lacks `userId`! |
| `Doctor/getById`, `Doctor/Update`, `Doctor/delete` | Tested (`Doctor/Create` `400`) | Unfiltered | `200` | **`200` (corrupts `userId: null`!)** | `200` (`"Sucsess"`) | **`Doctor/Update` overwrites `userId` to `null`**, works for Pharmacist too via `/Doctor/Update` |
| `DashBoard/GetDoctorsDashBoard` | N/A | N/A | N/A | N/A | N/A | **Crashes `500 Internal Server Error`** on a newly registered Doctor with 0 requests/patients |
| `DashBoard/{GetPatients,DoctorsRequestsStatusTypeCount,GetDoctorsPatientsRequets,GetPatientDetailsById}` | N/A | N/A | N/A | N/A | N/A | All return `200 { code: 200, data: null }` on synthetic users (even after Patient had `AllergyMenu` record!) |

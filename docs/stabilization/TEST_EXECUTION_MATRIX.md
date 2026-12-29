# PulseID — Stabilization Test Execution Matrix

**Branch:** `demo/patient-doctor` (`90dc888`, clean working tree)  
**Backend:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Last Updated:** 2026-12-26  

> **Status Rules:** Uses strictly `PASS`, `FAIL`, `BLOCKED`, `NOT TESTED`. Demo Mode visual/UI checks are labeled explicitly and **never** counted as real API integration evidence.

---

## 1. Live Prioritized Operations (Blocked by `BE-AUTH-02` Email OTP `HTTP 503`)

| Test ID | Preconditions | Steps | Expected Result | Actual Result | Evidence | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `STAB-PHM-01` | Authenticated Pharmacist OTP session; non-empty `pharmacyDoctorName` | Open `/pharmacist/otc`, fill medication + `pharmacyName` + `pharmacyDoctorName`, submit `POST /api/v1/OTC/Create`, then `GET /api/v1/Pharmacy/OtcHistory` & reload | `HTTP 200`, record created & persisted across reload | Blocked at login: `POST /api/v1/Users/Login` (`typeId=3`) returned `HTTP 503` | `BE-AUTH-02` (`2026-12-25T14:29Z`) | **BLOCKED** |
| `STAB-PHM-02` | Authenticated Pharmacist OTP session | Open `/pharmacist/profile`, update Personal (`dob`, `gender`, `nationalId`, `address`) and Professional (`pharmacyName`, `license`) via `POST /api/v1/Doctor/Update`, reload & `GET /api/v1/Doctor/getById` | `HTTP 200`, updated fields persist after reload | Blocked at login: `POST /api/v1/Users/Login` (`typeId=3`) returned `HTTP 503` | `BE-AUTH-02` (`2026-12-25T14:29Z`) | **BLOCKED** |
| `STAB-PHM-03` | Authenticated Pharmacist OTP session | On `/pharmacist/patient`, search patient (`GET /api/v1/Patient/GetAll`), select patient, submit `POST /api/v1/Requests/Create`, check `/pharmacist/access-requests` | `HTTP 200`, request appears in `Pending` tab & persists on reload | Blocked at login: `POST /api/v1/Users/Login` (`typeId=3`) returned `HTTP 503` | `BE-AUTH-02` (`2026-12-25T14:29Z`) | **BLOCKED** |
| `STAB-PHM-04` | Pending request created in `STAB-PHM-03` | On `/pharmacist/access-requests`, click `Cancel Pending Request` (`POST /api/v1/Requests/delete?id=`), reload & `GET /api/v1/DashBoard/GetDoctorsPatientsRequets` | `HTTP 200`, request removed from `Pending` after reload | Blocked at login (`BE-AUTH-02` `503`) | `BE-AUTH-02` (`2026-12-25T14:29Z`) | **BLOCKED** |
| `STAB-DOC-01` | Authenticated Doctor & Patient OTP sessions | Doctor selects all 9 categories (`SimpleAccessRequestCard`) & submits `Requests/Create`; Patient approves (`PatientsRequetsApprove?RequestStatusId=2`) | `HTTP 200`, request approved with full category scope | Blocked at login: `POST /api/v1/Users/Login` (`typeId=1,2`) returned `HTTP 503` | `BE-AUTH-02` (`2026-12-25T14:29Z`) | **BLOCKED** |
| `STAB-DOC-02` | Approved 9-category request from `STAB-DOC-01` | Doctor creates `Consultation`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`, then reads each back & reloads | `HTTP 200` on create & persisted on read/reload (or exact `403` verification rule captured) | Blocked at login (`BE-AUTH-02` `503`; prior partial-category run `403`) | `BE-AUTH-02` (`2026-12-25T14:29Z`) | **BLOCKED** |
| `STAB-PHM-05` | Prescription created in `STAB-DOC-02` | Pharmacist opens `/pharmacist/prescriptions`, runs `POST /api/v1/Pharmacy/Dispense`, checks `IncomingPrescriptions` & `/pharmacist/activities` | `HTTP 200`, status transitions & persists on reload | Blocked at login & upstream `STAB-DOC-02` | `BE-AUTH-02` (`2026-12-25T14:29Z`) | **BLOCKED** |

---

## 2. Patient Workflows

| Test ID | Preconditions | Steps | Expected Result | Actual Result | Evidence | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `STAB-PAT-01` | Authenticated Patient | `GET /api/v1/Patient/getById` & `POST /api/v1/Patient/Update` (`nameEn`, `nameAr`, `bloodTypeId`, `genderTypeId`, `address`) + reload | `200`, values persisted | Executed `2026-12-24` | `PAT-PROF-R/U` in `critical_crud_results.json` | **PASS** |
| `STAB-PAT-02` | Authenticated Patient | `EmergencyContact` Create → Read → Update → Read → Delete → Read (`id=7`) | Full lifecycle persisted & deleted (`stillExists=false`) | Executed `2026-12-24` | `PAT-EC-C/U/D` | **PASS** |
| `STAB-PAT-03` | Authenticated Patient | `ChronicDiseases` C→R→U→R→D→R (`id=9`, `Active`→`Controlled`) + browser reload check | Rendered before/after reload; gone after delete | Executed `2026-12-24` | `PAT-CH-C/U/D`, `UI-PERSIST-01` | **PASS** |
| `STAB-PAT-04` | Authenticated Patient | `AllergyMenu` (`id=12`), `CurrentMedications` (`id=8`), `PreviousSurgicalProcedures` (`id=6`), `PastMedicalHistory` (`id=5`) full C→R→U→R→D→R | All 4 resources created, updated, persisted, deleted | Executed `2026-12-24` | `critical_crud_results.json` (`8/8` cleaned) | **PASS** |
| `STAB-PAT-05` | Authenticated Patient | `LabTests` (`id=6`) & `RadiologyTests` (`id=2`) C→R→U→R→D→R | Persisted & deleted cleanly | Executed `2026-12-24` | `PAT-LAB-C/U/D`, `PAT-RAD-C/U/D` | **PASS** |
| `STAB-PAT-06` | Authenticated Patient | Patient attempts `MedicalHistory/Create`, `MedicalDiagnoses/Create`, `Prescription/Create` | Backend enforces role gate (`403`) | Returned `403: "Your role cannot add these records."` | `PAT-MH-C`, `PAT-DIAG-C`, `PAT-RX-C` | **PASS** (role gate) |

---

## 3. Doctor & Cross-Role Authorization Workflows

| Test ID | Preconditions | Steps | Expected Result | Actual Result | Evidence | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `STAB-XROLE-01` | Doctor & Pharmacist without consent | Doctor reads `Patient/getById`, `AllergyMenu`; Pharmacist reads `PatientSummary` | Backend denies with `403` | All returned `403` | `XROLE-D1`, `XROLE-D3` | **PASS** |
| `STAB-XROLE-02` | Patient account | Patient attempts `Requests/Create` | Backend denies (`403`) | `403: "Only doctors and pharmacists can send access requests."` | `XROLE-D2` | **PASS** |
| `STAB-XROLE-03` | Doctor & Patient | Doctor `Requests/Create` (`200`) → duplicate (`409`) → Patient detail (`200`) → Approve (`200`) → Doctor reads `AllergyMenu` (`200`) | Granular read granted after approval | All steps verified (`reqAId=5`) | `XROLE-A1`–`A5` | **PASS** |
| `STAB-XROLE-04` | Approved Doctor–Patient link | Patient revokes (`RequestStatusId=4`) → Doctor reads `AllergyMenu` → attempt `Revoked → Approved` | Revoke `200`, read `403`, invalid transition `409` | Verified live | `XROLE-C1`, `XROLE-C2` | **PASS** |
| `STAB-XROLE-05` | Pending request | Patient rejects (`RequestStatusId=3`) → Doctor reads `AllergyMenu` | Distinct `Rejected` bucket & `403` read | Verified live | `XROLE-B1` | **PASS** |

---

## 4. Authentication, Refresh-Token & Error Handling

| Test ID | Preconditions | Steps | Expected Result | Actual Result | Evidence | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `STAB-AUTH-01` | Real accounts | `Login` + `SignIn` → inspect tokens in `sessionStorage` vs `localStorage` | 1h JWT + 30d refresh token in `sessionStorage` only | Verified (`localStorage=false`) | `AUTH-01`, `AUTH-02` | **PASS** |
| `STAB-AUTH-02` | Active session | Reload page; expire access JWT & reload; issue 5 concurrent API calls; reuse old refresh token | Auto-refresh (`200`), single-flight (`refreshCalls=1`), old token rejected (`401`) | Verified live | `AUTH-03`–`06` | **PASS** |
| `STAB-AUTH-03` | Active session | Corrupt refresh token; trigger multi-tab logout; logout all 3 roles; visit `/patient`, `/doctor`, `/pharmacist` logged out | Clean logout (`200`), post-logout refresh `401`, sibling tab cleared, redirects to `/` | Verified live | `AUTH-07`, `AUTH-08`, `AUTH-LOGOUT-*`, `AUTH-GUARD-*` | **PASS** |
| `STAB-ERR-01` | Unauthenticated CORS probe | `GET` & `OPTIONS` (`2026-12-25`) + browser `fetch(..., { credentials: "include" })` (`2026-12-26`) on `BloodType/GetAll` | Untrusted origin blocked; `http://localhost:3000` allowed | Verified `2026-12-25` & `2026-12-26` | `example.com` → `TypeError: Failed to fetch`; `localhost:3000` → `200` (`count=5`) | **PASS** (`BE-SEC-01` fixed) |

---

## 5. File Uploads

| Test ID | Preconditions | Steps | Expected Result | Actual Result | Evidence | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `STAB-UPL-01` | Authenticated Patient & Doctor | `POST /api/v1/Account/ProfileImage` (multipart PNG) | `HTTP 200` and image URL persisted | Backend threw `HTTP 500` (`BE-STR-01`) | Trace IDs `0HNR1O0OMOGS7:00000001`, `0HNR1O0OMOGTK:00000001` | **BLOCKED** |
| `STAB-UPL-02` | Authenticated Patient w/ `LabTests` record | `POST /api/v1/Attachments/Upload` (multipart) | `HTTP 200` and attachment listed | Backend threw `HTTP 500` (`BE-STR-02`) | Trace ID `0HNR1O0OMOGT6:00000001` | **BLOCKED** |

---

## 6. RTL/LTR, Responsive & Static Quality Gates

| Test ID | Preconditions | Steps | Expected Result | Actual Result | Evidence | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `STAB-UI-01` | Local build (`Demo Mode` visual QA) | Run `tests/figma-visual-qa.mjs` across 17 routes × `en`/`ar` × `1280×800`/`390×844` | `68/68` `dir` exact, `overflow<=2px`, `brokenImgs=0`, `pageErrors=0` | `68/68 PASS` (`overflow=0px`) | `scratch/figma-cache/visual_qa_results.json` | **PASS** (Demo Mode UI only) |
| `STAB-UI-02` | Local build (`Demo Mode` visual QA) | Inspect `patient-medical-info-ar-390.png` & `pharmacist-home-en-1280-header-v2.png` | `FE-RTL-01`/`02` & `1280px` header overlap fixed | Verified visually (`headerScroll=1280`, single-line `"PULSE ID"`) | `scratch/figma-qa-screenshots/` | **PASS** (Demo Mode UI only) |
| `STAB-UI-03` | Local build (`Demo Mode` Dark Mode QA) | Run `tests/dark-mode-and-browser-qa.mjs` across 17 routes × `1280×800`/`390×844` + ThemeToggle persistence | `34/34` `dark=true`, `bg=rgb(1, 9, 30)`, `overflow=0px`, `brokenImgs=0`, `pageErrors=0`; persists reload | `34/34 PASS` (`overflow=0px`, persisted after reload) | `scratch/figma-cache/dark_qa_results.json` | **PASS** (Demo Mode UI only) |
| `STAB-STAT-01` | Clean git `90dc888` | Run `tsc --noEmit`, `eslint`, `tests/api-services.test.mjs`, `next build` | All exit `0` | `TSC=0`, `ESLINT=0`, `14/14` tests pass, `BUILD=0` (`47/47` routes) | Verified `2026-12-26` | **PASS** |

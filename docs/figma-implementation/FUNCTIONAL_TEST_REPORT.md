# PulseID — Functional Test Report (Live vs Automated vs Awaiting OTP)

**Date:** 2026-12-24  
**Backend:** `https://pulseid-api-566271518532.europe-west1.run.app`

---

## 1. Executed in This Session

| Check | Scope | Status | Evidence |
| :--- | :--- | :---: | :--- |
| Live CORS reflection probe (`BE-SEC-01`) | `GET /api/v1/BloodType/GetAll` w/ `Origin: https://evil.example.com` | **FAIL** (still open) | `CORS_STATUS=200`, `ACAO=https://evil.example.com`, `ACAC=true` |
| Static TypeScript (`tsc --noEmit`) | Entire repo | **PASS** | `TSC_EXIT=0` |
| ESLint (all touched/new files) | 20 modified & created files | **PASS** | `ESLINT_EXIT=0` |
| Unit & contract tests (`tests/api-services.test.mjs`) | Service payloads, DTO guards, new Figma routes | **PASS** | `14/14 pass` |
| Production build (`next build`) | Next.js `16.4.6` Turbopack | **PASS** | `47/47` routes generated incl. `/pharmacist/access-requests` & `/pharmacist/activities` |
| Visual/Responsive QA (`tests/figma-visual-qa.mjs`, Demo Mode) | `17` routes × EN/AR × `1280`/`390` | **PASS** | `68/68 pass`, `overflow=0px`, `brokenImgs=0`, `pageErrors=0` |

---

## 2. Previously Verified Live Backend Tests (`docs/critical-audit/`, `2026-12-24`)
Carried forward accurately (no silent changes):
- **Auth & Refresh-Token Lifecycle:** `8/8 PASS` + `3/3` logout revocation (`401`) + `3/3` route guards.
- **Patient CRUD (`32` ops):** `26 PASS` (Profile R/U, EmergencyContact, ChronicDiseases, AllergyMenu, CurrentMedications, PreviousSurgicalProcedures, PastMedicalHistory, LabTests, RadiologyTests; `8/8` cleaned), `6 FAIL` (`PAT-IMG-U` `500`, `PAT-ATT-CU` `500`, `PAT-MH-C` `403`, `PAT-DIAG-C` `403`, `PAT-RX-C` `403`, `PAT-OTC-C` `400`).
- **Doctor Reads & Cross-Role (`15` ops):** `11 PASS` (D1–D3 unauthorized `403`, A1–A5 request/approve/read, C1–C2 revoke/`409`, B1 reject), `4 FAIL` (A6–A9 clinical writes `403`).
- **Pharmacist Reads:** `Pharmacy/Dashboard`, `IncomingPrescriptions`, `OtcHistory`, `Doctor/getById` **`200 PASS`**; unauthorized `PatientSummary` **`403 PASS`**.

---

## 3. Newly Implemented Live Flows — Awaiting Fresh Email OTPs

Because `scratch/live_sessions.json` was removed and prior sessions were logged out for hygiene, the following newly modified/created **live authenticated write flows** are marked **`NOT TESTED`** until fresh Email OTP codes are supplied by the user:

| Flow | Endpoint(s) | Status | Reason |
| :--- | :--- | :---: | :--- |
| Pharmacist `OTC/Create` with `pharmacyDoctorName` | `POST /api/v1/OTC/Create` | **NOT TESTED** | Awaiting fresh Pharmacist Email OTP |
| Pharmacist Profile `Personal` & `Professional` live updates (`dob`, `gender`, `nationalId`, `pharmacyName`, `license`) | `POST /api/v1/Doctor/Update` | **NOT TESTED** | Awaiting fresh Pharmacist Email OTP |
| Pharmacist `Find Patient` → `Request Access` → `Cancel Pending Request` | `POST /api/v1/Requests/Create`, `POST /api/v1/Requests/delete` | **NOT TESTED** | Awaiting fresh Pharmacist Email OTP |
| Doctor 9-category access request → clinical writes (`Consultation`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`) | `Requests/Create` + write endpoints | **NOT TESTED** | Awaiting fresh Patient & Doctor Email OTPs |
| Pharmacist `Dispense` end-to-end | `POST /api/v1/Pharmacy/Dispense` | **BLOCKED** | Blocked upstream by Doctor Prescription write (`XROLE-A9` `403`) |

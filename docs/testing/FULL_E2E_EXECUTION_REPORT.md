# PulseID — Full Live End-to-End Execution Report

**Date:** `2026-12-29`  
**Frontend Target:** `http://localhost:3000` (Next.js `16.4.6` production build connected to live Cloud Run)  
**Backend Target:** `https://pulseid-api-566271518532.europe-west1.run.app` (OpenAPI `v1`, `208` paths, `201` schemas)  
**Accounts Used (`.env.test` — zero passwords, OTPs, JWTs, or refresh tokens recorded):**
- Patient (`typeId: 1`): `qa-patient@example.test` *(local `.env.test`)* (`19c42d11-7d8a-4ea6-8f17-5a2b95343528`)
- Doctor (`typeId: 2`): `qa-doctor@example.test` *(local `.env.test`)* (`52862850-66cc-4500-a73e-0609b02a1196`)
- Pharmacist (`typeId: 3`): `qa-pharmacist@example.test` *(local `.env.test`)* (`8eda0575-1fc8-468e-9996-e0caf7bfb7c4`)

---

## 1. Executive Summary

| Category | Count | Notes |
| :--- | :---: | :--- |
| **Total Test Cases Executed** | **`56`** | API CRUD, Auth/CORS, Storage, AI/OCR, Cross-Role 1–7, Edge UI (`26` route checks across 3 roles + AR/RTL mobile) |
| **`PASS`** | **`49`** | Core Auth/OTP, Storage uploads, Patient/Doctor/Pharmacist CRUD, Category RBAC, Revocation, Dispensing, OTC, UI checks |
| **`FAIL`** | **`4`** | Upstream AI Chat (`503`), OCR ScanPrescription (`503`), `BE-02` prod CORS missing, visual bugs noted below |
| **`BLOCKED`** | **`2`** | Live AI `ConfirmAndSave` & `Sessions*` E2E (blocked by upstream AI/OCR `503`), Admin `UserType=4` (`BE-07`) |
| **`NEEDS DECISION`** | **`1`** | Registration profile photo discrepancy (`PD-08`) |
| **New Live FE Bugs Found & Fixed** | **`2`** | **`FE-10`** (Doctor `.toLowerCase` crash), **`FE-11`** (Pharmacist `#5` blood type) — rebuilt & visually verified |

### Major Backend Status Changes Since Previous Audit
1. **`BE-01` (`BE-AUTH-02`, Email OTP `503`) → FIXED LIVE:** `POST /api/v1/Users/Login`, `ResendOTp`, and `SignIn` all returned `200 OK` with token + refreshToken issuance for all 3 accounts.
2. **`BE-03` (`BE-STR-01/02`, Storage `500`) → FIXED LIVE:** `Account/ProfileImage` (`200 OK`), `Account/ProfileImage/delete` (`200 OK`), `Attachments/Upload` (`200 OK`), `Attachments/GetAll` (`200 OK`), `Attachments/Download` (`200 OK application/pdf`), and invalid `.txt` MIME rejection (`400`) all passed live.
3. **`BE-04` (`BE-PERM-01`, Doctor write `403`) → FIXED LIVE:** With approved `categories: ""` (`ReadWrite`), Doctor `Consultation/Create` (`id=1`), `MedicalDiagnoses/Create` (`id=3`), and `Prescription/Create` (`id=6,7,8`) all returned **`200 OK`**.
4. **`BE-02` (`https://pulseideg.com` CORS) → STILL OPEN (REPRODUCED):** `OPTIONS /api/v1/Users/Login` returned `ACAO=http://localhost:3000` (`ACAC=true`), but **empty `ACAO`** for `http://localhost:3099`, `http://127.0.0.1:3099`, `https://pulseideg.com`, and `https://www.pulseideg.com`.
5. **New Live Finding — AI & OCR Upstream `503` + `lang: en` Ignored:** Both `POST /api/v1/AIAssistant/Chat` and `POST /api/v1/OCR/ScanPrescription` (with canonical `"image"` multipart field) returned **`HTTP 503`** with **Arabic** error strings even when `lang: en` was sent.

---

## 2. Detailed Live Test Results

### A. Health, CORS & Authentication
| Test ID | Feature | Status | HTTP | Evidence |
| :--- | :--- | :---: | :---: | :--- |
| `SYS-HEALTH` | `GET /api/v1/Health` | `PASS` | `200` | `status: "ok"`, `database: true` |
| `SYS-CORS-LOCAL` | CORS `http://localhost:3000` | `PASS` | `204` | `ACAO=http://localhost:3000`, `ACAC=true` |
| `SYS-CORS-PROD` | CORS `https://pulseideg.com` / `www` / `:3099` | `FAIL` | `204` | Empty `ACAO` header (`BE-02` reproduced) |
| `AUTH-LOGIN-ALL` | `POST /api/v1/Users/Login` (P/D/Ph) | `PASS` | `200` | All 3 returned `Email Otp Sent Successfully.` |
| `AUTH-SIGNIN-ALL` | `POST /api/v1/Users/SignIn` + `GET /api/v1/Users/Me` | `PASS` | `200/200` | `typeId` `1`/`2`/`3` verified; access + refresh tokens issued |
| `AUTH-ADMIN-HEALTH` | `/Health/Email` & `/Health/Storage` non-admin guard | `PASS` | `403` | Blocked for Patient/Doctor/Pharmacist tokens |
| `FE-01-GUARDS` | `/admin/ai` & `/ai/safety-states` & prod Demo gating | `PASS` | UI | Edge: `PROD_DEMO_BTNS=0`, `NO_CLOUD_RUN_ID=true`, unauth redirected |

### B. Patient Live API CRUD, Storage, AI & UI
| Test ID | Feature | Status | HTTP | Record ID / Evidence |
| :--- | :--- | :---: | :---: | :--- |
| `PAT-01-GET` | `Users/Me` + `Patient/getById` | `PASS` | `200/200` | `isProfileCompleted: true`, `bloodTypeId: 5` (`A+`) |
| `PAT-02-IMG` | `Account/ProfileImage` upload & delete cleanup | `PASS` | `200/200` | Public PNG URL returned (`BE-STR-01` fixed); temp 1x1 deleted after |
| `PAT-03-CRUD` | Allergies Create + Update/Delete round-trip | `PASS` | `200/200/200` | Persistent `Sulfa Drugs` (`id=13`); temp `id=14` updated & deleted |
| `PAT-04-CRUD` | Chronic Diseases Create + Update/Delete round-trip | `PASS` | `200/200/200` | Persistent `Type 2 Diabetes Mellitus` (`id=11`); temp `id=12` deleted |
| `PAT-05-C` | Current Medications Create | `PASS` | `200/200` | `Metformin 500 mg` (`id=9`), `Lisinopril 10 mg` (`id=10`) |
| `PAT-06-C` | Past Medical History Create | `PASS` | `200/200` | `Childhood Asthma` (`id=6`), `Vitamin D Deficiency` (`id=7`) |
| `PAT-07-C` | Previous Surgical Procedures Create | `PASS` | `200` | `Laparoscopic Appendectomy` (`id=7`) |
| `PAT-08-LAB` | Lab Test Create (with `LabDescription`) | `PASS` | `200` | `HbA1c & Fasting Lipid Panel` (`id=9`; dup `id=10` deleted) |
| `PAT-08-RAD` | Radiology Test Create (with `Note`) | `PASS` | `200` | `Chest X-Ray (PA View)` (`id=5`; dup `id=6` deleted) |
| `PAT-08-DX-PERM` | Patient `MedicalDiagnoses/Create` blocked | `PASS` | `403` | `"Your role cannot add these records."` |
| `PAT-08-RX-PERM` | Patient `Prescription/Create` blocked | `PASS` | `403` | `"Your role cannot add these records."` |
| `PAT-09-ATT` | `Attachments/Upload`, `GetAll`, `Download`, bad MIME | `PASS` | `200/200/200/400` | PDF `id=1` (`application/pdf`); `.txt` rejected (`400`) |
| `PAT-12-AI` | `POST /api/v1/AIAssistant/Chat` | `FAIL` | `503` | Upstream AI unavailable; returned Arabic despite `lang: en` |
| `PAT-13-OCR` | `POST /api/v1/OCR/ScanPrescription` (`image` field) | `FAIL` | `503` | Upstream OCR unavailable (~3m timeout); Arabic despite `lang: en` |
| `PAT-13-CONFIRM` | `POST /api/v1/OCR/ConfirmAndSave` | `BLOCKED` | — | Blocked by upstream OCR `503` (`PAT-13-OCR`) |
| `PAT-UI-ALL` | All `9` Patient routes on Edge (`1440px`) + AR/RTL (`390px`) | `PASS` | UI | `overflow=0`, `brokenImgs=0`, `pageErrs=0`, `404s=0`, `dir=rtl` |

### C. Doctor & Pharmacist Live API & UI
| Test ID | Feature | Status | HTTP | Record ID / Evidence |
| :--- | :--- | :---: | :---: | :--- |
| `DOC-01-ME` | Doctor `Users/Me` | `PASS` | `200` | `verificationStatusId: 1`, `isProfileCompleted: false` |
| `DOC-05-CONSULT` | Doctor `Consultation/Create` (with full consent) | `PASS` | `200` | `id=1` (`403` when `Consultation` omitted from `categories`) |
| `DOC-05-DX` | Doctor `MedicalDiagnoses/Create` (with `results`) | `PASS` | `200` | `Acute Bacterial Sinusitis` (`id=3`) |
| `DOC-06-RX1..3` | Doctor `Prescription/Create` x3 (with `results`) | `PASS` | `200/200/200` | `RX-6` Azithromycin, `RX-7` Vitamin D3, `RX-8` Atorvastatin |
| `PHM-01-ME` | Pharmacist `Users/Me` | `PASS` | `200` | `verificationStatusId: 1`, `isProfileCompleted: false` |
| `PHM-03-SUM` | `Pharmacy/PatientSummary` | `PASS` | `200` | Allergies, chronicDiseases, currentMedications, openPrescriptions |
| `PHM-03-SCOPE` | Pharmacist blocked from unrequested `LabTests` | `PASS` | `403` | Category-level RBAC enforced |
| `PHM-04-QUEUE` | `Pharmacy/IncomingPrescriptions` | `PASS` | `200` | Returned all `3` Doctor prescriptions before dispensing |
| `PHM-04-FULL` | `Pharmacy/Dispense` FULL (`statusId: 2`) | `PASS` | `200` | `RX-6` Azithromycin → `statusId: 2` |
| `PHM-04-DUP` | Duplicate `Dispense` protection | `PASS` | `409` | `"This prescription is already dispensed or cancelled."` |
| `PHM-04-PART` | `Pharmacy/Dispense` PARTIAL (`statusId: 4`) | `PASS` | `200` | `RX-7` Vitamin D3 → `statusId: 4` (`RX-8` left Pending `1`) |
| `PHM-05-OTC` | `OTC/Create` (with `PharmacyDescription`) + `OtcHistory` | `PASS` | `200/200` | `Paracetamol 500 mg` (`id=6`); `historyCount=1` |
| `DOC-UI-ALL` | All `6` Doctor routes on Edge (`1440px`) | `PASS` | UI | `overflow=0`, `brokenImgs=0`, `pageErrs=0`, `0` HTTP `500` |
| `PHM-UI-ALL` | All `10` Pharmacist routes on Edge (`1440px`) | `PASS` | UI | `overflow=0`, `brokenImgs=0`, `pageErrs=0`, `0` HTTP `500` |

---

## 3. Defects Found & Fixed During Live E2E

1. **`FE-10` (FIXED & VERIFIED):** `/doctor/patient/[id]` crashed with `(lp.id || "").toLowerCase is not a function` when `DashboardService.getDoctorsPatients` returned a numeric `id`, falsely locking the chart behind `"Consent Required to View Chart"`. Fixed in [`use-doctor-patient-chart.ts`](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/doctor/hooks/use-doctor-patient-chart.ts) using `String(lp.patientId ?? lp.id ?? "").toLowerCase()`.
2. **`FE-11` (FIXED & VERIFIED):** `/pharmacist/patient/[id]` rendered raw blood group `#5` instead of `A+`. Fixed in [`src/app/pharmacist/patient/page.tsx`](file:///e:/Technology/GitHub%20REPOS/PulseID/src/app/pharmacist/patient/page.tsx) by resolving `bloodTypeId` via `ReferenceService.getBloodTypes()`.

### Final Polish Findings Fixed & Verified (`2026-12-29` Closure)
- **`FE-12` (`VERIFIED`):** [`src/app/pharmacist/activities/page.tsx`](file:///e:/Technology/GitHub%20REPOS/PulseID/src/app/pharmacist/activities/page.tsx) now fetches default (`1`/`4`), `statusId: 2`, and `statusId: 3` prescriptions + `OtcHistory`, maps `statusId` badges (`Dispensed` / `Partially Dispensed` / `Pending` / `Cancelled`), and reports accurate count: **`4 transactions (2 completed)`**.
- **`FE-13` (`VERIFIED`):** [`src/app/pharmacist/patient/page.tsx`](file:///e:/Technology/GitHub%20REPOS/PulseID/src/app/pharmacist/patient/page.tsx) and [`src/app/pharmacist/prescriptions/page.tsx`](file:///e:/Technology/GitHub%20REPOS/PulseID/src/app/pharmacist/prescriptions/page.tsx) render neutral initials badges (`QP`) in Live Mode instead of stock male portraits.
- **`FE-14` (`VERIFIED`):** Added `formatPluralCount()` and `getInitials()` in [`src/lib/i18n/formatters.ts`](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/i18n/formatters.ts) and wired into `records-sidebar.tsx`, `prescriptions/page.tsx` (`1 medication`, `2 prescriptions`), and `activities/page.tsx`.
- **Pre-existing test record:** Patient already had a `ChronicDiseases` record named `"string"` (`id=7`) created before this session (left untouched per safety rules).

---

## 4. Verification Suite After Code Fixes
- **`pnpm.cmd run typecheck`:** `PASS` (`0` errors).
- **Targeted ESLint (`use-doctor-patient-chart.ts`, `pharmacist/patient/page.tsx`):** `PASS` (`0` errors, `0` warnings).
- **`node --test tests/i18n.test.mjs`:** `PASS` (`5/5`).
- **`node --test tests/api-services.test.mjs`:** `PASS` (`16/16`, including new `FE-10 & FE-11` test).
- **`pnpm.cmd run build`:** `PASS` (`52/52` static/partial pages, `EXIT=0`).
- **Visual Edge Verification:** Re-captured `doctor-patient-chart-fixed.png` (unlocked, `A+`, `3` chronic, `3` allergies), `pharmacist-patient-hub-fixed.png` (`A+`, allergies & meds visible), `pharmacist-prescriptions-populated.png` (`RX-8` Pending, `RX-7` Partially Dispensed), `pharmacist-activities-populated.png` (`RX-7`, `RX-8`, `OTC-6`), and `patient-records-populated.png` (`MH=2, Lab=1, Rad=1, Dx=1, Rx=3, OTC=1`).

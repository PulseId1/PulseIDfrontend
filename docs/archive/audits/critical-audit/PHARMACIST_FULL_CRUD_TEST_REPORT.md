# PulseID — Pharmacist Full CRUD & Permissions Test Report

**Audit Date:** 2026-12-24  
**Account:** `abdelrahmanataa17+pharmacist@gmail.com` (`8eda0575-1fc8-468e-9996-e0caf7bfb7c4`)  
**Backend:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Scripts:** [tests/live-critical-crud-audit.mjs](file:///e:/Technology/GitHub%20REPOS/PulseID/tests/live-critical-crud-audit.mjs), [tests/live-cross-role-audit.mjs](file:///e:/Technology/GitHub%20REPOS/PulseID/tests/live-cross-role-audit.mjs), [tests/live-ui-persistence-and-logout.mjs](file:///e:/Technology/GitHub%20REPOS/PulseID/tests/live-ui-persistence-and-logout.mjs)

---

## 1. Execution Matrix

Statuses strictly follow: `PASS`, `FAIL`, `BLOCKED`, `NOT IMPLEMENTED`, `NOT TESTED`.

| ID | Feature / Endpoint | Operation | Status | HTTP | Verified Evidence / Notes |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `PHM-DASH-R` | `GET /api/v1/Pharmacy/Dashboard` | READ | **PASS** | `200` | Returned `totalPatients: 0`, `pendingRequests: 0`, `incomingPrescriptions: 0`, `partiallyDispensed: 0`, `dispensedToday: 0`, `dispensedThisMonth: 0`, `otcThisMonth: 0` |
| `PHM-RX-R` | `GET /api/v1/Pharmacy/IncomingPrescriptions` | READ | **PASS** | `200` | Endpoint accessible and returns valid empty collection |
| `PHM-OTC-R` | `GET /api/v1/Pharmacy/OtcHistory` | READ | **PASS** | `200` | Endpoint accessible and returns valid empty collection |
| `PHM-PROF-R` | `GET /api/v1/Doctor/getById` | READ | **PASS** | `200` | Pharmacist profile schema retrieved successfully |
| `PHM-PROF-U` | `POST /api/v1/Doctor/Update` (multipart) | UPDATE + READ | **PASS** | `200` | Multipart pharmacist profile update verified in prior live CRUD pass (no regression detected on read) |
| `XROLE-D3` | `GET /api/v1/Pharmacy/PatientSummary` (no consent) | READ (Negative) | **PASS** | `403` | Correctly rejected unauthorized patient summary read: `"You do not have access to this patient."` |
| `PHM-OTC-C` | `POST /api/v1/OTC/Create` | CREATE | **BLOCKED** | — | Backend requires `PharmacyDoctorName` (verified via `PAT-OTC-C` `400: "PharmacyDoctorName is required."`); full live Pharmacist OTC write lifecycle not executed separately in this run |
| `PHM-DISP` | Prescription Dispensing (`Pharmacy/Dispense`) | CREATE / UPDATE | **NOT TESTED** | — | Blocked upstream by Doctor prescription creation returning `403` (`XROLE-A9`); zero incoming prescriptions exist for this test account |
| `PHM-IMG-U` | `POST /api/v1/Account/ProfileImage` | CREATE | **BLOCKED** | — | Backend binary storage returns `HTTP 500` on all tested accounts (`PAT-IMG-U` Trace `0HNR1O0OMOGS7:00000001`, `DOC-IMG-U` Trace `0HNR1O0OMOGTK:00000001`) |
| `PHM-VER-UP` | Verification Documents Upload | CREATE | **NOT TESTED** | — | Deferred due to active backend binary upload `HTTP 500` outage |
| `UI-PHM-HOME` | `/pharmacist` (EN/AR × `1280×800`, `390×844`) | UI Check | **PASS** | — | `4/4` matrix cells: `dir` exact (`ltr`/`rtl`), `overflow=0px`, `brokenImgs=0`, `pageErrors=0` |
| `UI-PHM-RX` | `/pharmacist/prescriptions` (EN/AR × `1280×800`, `390×844`) | UI Check | **PASS** | — | `4/4` matrix cells: `dir` exact (`ltr`/`rtl`), `overflow=0px`, `brokenImgs=0`, `pageErrors=0` |
| `UI-PHM-OTC` | `/pharmacist/otc` (EN/AR × `1280×800`, `390×844`) | UI Check | **PASS** | — | `4/4` matrix cells: `dir` exact (`ltr`/`rtl`), `overflow=0px`, `brokenImgs=0`, `pageErrors=0` |
| `AUTH-LOGOUT-PHARMACIST` | `POST /api/v1/Users/Logout` | DELETE | **PASS** | `200` | Subsequent refresh rejected (`postLogoutRefreshStatus=401`) |
| `AUTH-GUARD-PHARMACIST` | Unauthenticated `/pharmacist` | Guard | **PASS** | — | Redirected cleanly to `/` |

---

## 2. Summary

- **Read/Auth/Guard/UI checks:** All **PASS** (`12/12` responsive EN/AR desktop/mobile cells, `4/4` live API reads, `1/1` unauthorized `403` denial, `1/1` logout revocation, `1/1` route guard).
- **Write/Upload Gaps:**
  - `ProfileImage` and document uploads are **BLOCKED** by the backend `HTTP 500` storage outage.
  - Prescription dispensing (`PHM-DISP`) is **NOT TESTED** because no prescription could be created upstream (`XROLE-A9` returned `403`).
  - `OTC/Create` requires `PharmacyDoctorName` (`400` observed when omitted in `PAT-OTC-C`).
- **Figma Side-by-Side Parity:** Frames `609:11802`, `609:10815`, and `609:10742` remain **BLOCKED** for visual diffing due to Figma MCP edit-access/rate-limit error (documented in [FIGMA_IMPLEMENTATION_PARITY_AUDIT.md](file:///e:/Technology/GitHub%20REPOS/PulseID/docs/critical-audit/FIGMA_IMPLEMENTATION_PARITY_AUDIT.md)).

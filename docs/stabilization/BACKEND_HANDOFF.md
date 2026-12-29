# PulseID — Backend Blocker Handoff

**Document Version:** 2.0  
**Date:** 2026-12-26  
**Frontend Repository:** `E:/Technology/GitHub REPOS/PulseID`  
**Frontend Branch / Commit:** `demo/patient-doctor` (`90dc888`)  
**Backend Base URL:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Environment:** Google Cloud Run (Production / Staging Integration API)  
**Target Roles Affected:** Patient (`typeId: 1`), Doctor (`typeId: 2`), Pharmacist (`typeId: 3`)

---

## 1. Executive Summary

The PulseID Next.js frontend has completed Light Mode and Dark Mode Figma implementation across Patient, Doctor, and Pharmacist portals, passed all static quality gates (`tsc`, `eslint`, `14/14` service unit tests, `next build` for 47 routes), and passed browser visual QA (`68/68` Light EN/AR + `34/34` Dark EN routes).

However, **live end-to-end release candidate sign-off is currently BLOCKED by 3 P1 backend issues and 2 P2 backend issues**:

1. **Critical Login Outage (`BE-AUTH-02`, P1):** `POST /api/v1/Users/Login` (`loginType: 2`) returns **`HTTP 503`** (`"The OTP email could not be sent, please try again later."`) identically across Patient, Doctor, and Pharmacist accounts. This blocks all live OTP logins and prevents retesting any authenticated workflow.
2. **Broken File Storage Uploads (`BE-STR-01` & `BE-STR-02`, P1):** Profile image uploads (`POST /api/v1/Account/ProfileImage`) and medical attachment uploads (`POST /api/v1/Attachments/Upload`) both failed with **`HTTP 500`** (`"An unexpected error occurred."`) in the latest live authenticated run (`2026-12-24`) and could not be retested on `2026-12-25/26` due to `BE-AUTH-02`.
3. **Permission & OTP Retry Friction (`BE-PERM-01` & `BE-AUTH-01`, P2):** Doctor clinical writes returned `HTTP 403` under partial category grants, and a single invalid OTP (`SignIn`) immediately invalidates the active emailed OTP.
4. **Resolved Security Fix (`BE-SEC-01`, Verified Fixed):** Global CORS arbitrary origin reflection with credentials is **confirmed fixed** via both HTTP/curl probes (`2026-12-25`) and live browser `fetch(..., { credentials: "include" })` verification (`2026-12-26`).

---

## 2. Priority Overview

| ID | Severity | Endpoint / Area | Current Status | Last Live Evidence |
| :--- | :---: | :--- | :---: | :---: |
| `BE-AUTH-02` | **P1 — Blocker** | `POST /api/v1/Users/Login` (`loginType: 2`) | **FAIL — REPRODUCED** | `2026-12-25T14:29:29Z` |
| `BE-STR-01` | **P1 — Blocker** | `POST /api/v1/Account/ProfileImage` | **BLOCKED — RETEST NEEDED** (last run `HTTP 500`) | `2026-12-24` |
| `BE-STR-02` | **P1 — Blocker** | `POST /api/v1/Attachments/Upload` | **BLOCKED — RETEST NEEDED** (last run `HTTP 500`) | `2026-12-24` |
| `BE-PERM-01` | **P2 — Major** | `Consultation`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription` `/Create` | **BLOCKED — RETEST NEEDED** (last run `HTTP 403`) | `2026-12-24` |
| `BE-AUTH-01` | **P2 — Major** | `POST /api/v1/Users/SignIn` (OTP invalidation on 1st mismatch) | **OPEN** | `2026-12-24` |
| `BE-SEC-01` | **P1 (Resolved)** | Global CORS policy (`Allow-Origin` & `Allow-Credentials`) | **PASS — LIVE VERIFIED** | `2026-12-25` & `2026-12-26` |

---

## 3. Detailed Issue Reports (Current vs. Historical Evidence)

### `BE-AUTH-02` — Email OTP Login Service Unavailable (`HTTP 503`) [P1 — Blocker]
- **Status:** **FAIL — REPRODUCED** (`2026-12-25T14:29:29Z`; not retried on `2026-12-26` to avoid spamming failing OTP requests)
- **Endpoint:** `POST /api/v1/Users/Login`
- **Headers:** `Content-Type: application/json`, `lang: en`
- **Reproduction Payloads (all 3 designated test roles):**
  1. **Patient (`typeId: 1`):** `{ "loginType": 2, "typeId": 1, "userName": "<patient-test-email>", "password": "<redacted>" }`
  2. **Doctor (`typeId: 2`):** `{ "loginType": 2, "typeId": 2, "userName": "<doctor-test-email>", "password": "<redacted>" }`
  3. **Pharmacist (`typeId: 3`):** `{ "loginType": 2, "typeId": 3, "userName": "<pharmacist-test-email>", "password": "<redacted>" }`
- **Actual Result:** All three account roles returned the **exact same generic `HTTP 503` response**:
  ```json
  {
    "message": "The OTP email could not be sent, please try again later."
  }
  ```
  - No `Trace id` was included in the response payload.
- **Expected Result:** `HTTP 200` returning `userId`, `typeId`, and `"Email Otp Sent Successfully."`, delivering a valid 5-digit OTP email for `POST /api/v1/Users/SignIn`.
- **Required Backend Investigation:** Inspect Cloud Run logs around `2026-12-25T14:29:29Z`, SMTP/email provider credentials, daily/hourly sending quotas, TLS/port connectivity, and outbound Cloud Run VPC/NAT rules.

---

### `BE-STR-01` — Profile Image Upload Fails with `HTTP 500` [P1 — Blocker]
- **Status:** **BLOCKED — RETEST NEEDED** (Historical failure `2026-12-24`; cannot retest while `BE-AUTH-02` blocks login)
- **Endpoint:** `POST /api/v1/Account/ProfileImage` (`multipart/form-data`, field `ProfileImage`)
- **Reproduction Steps (`2026-12-24`):**
  1. Authenticate as Patient or Doctor (`Authorization: Bearer <jwt>`).
  2. Upload a valid PNG image (`image/png`) as `ProfileImage`.
- **Actual Result (`2026-12-24`):** `HTTP 500` — `"An unexpected error occurred."`
  - **Trace IDs:** `0HNR1O0OMOGS7:00000001` (Patient `PAT-IMG-U`), `0HNR1O0OMOGTK:00000001` (Doctor `DOC-IMG-U`).
- **Expected Result:** `HTTP 200` storing the image and returning the persisted URL, reflected in subsequent `GET /api/v1/Patient/getById` and `GET /api/v1/Doctor/getById`.
- **Required Backend Investigation:** Inspect Cloud Run exception stack traces for Trace IDs `0HNR1O0OMOGS7:00000001` and `0HNR1O0OMOGTK:00000001`; verify GCS/storage bucket name, service account IAM permissions, and multipart stream handling.

---

### `BE-STR-02` — Medical Record Attachment Upload Fails with `HTTP 500` [P1 — Blocker]
- **Status:** **BLOCKED — RETEST NEEDED** (Historical failure `2026-12-24`; cannot retest while `BE-AUTH-02` blocks login)
- **Endpoint:** `POST /api/v1/Attachments/Upload` (`multipart/form-data`)
- **Reproduction Steps (`2026-12-24`):**
  1. Authenticate as Patient and create a `LabTests` record (`id=6`).
  2. Post a valid file with `RecordType=LabTests`, `RecordId=6`.
- **Actual Result (`2026-12-24`):** `HTTP 500` — `"An unexpected error occurred."`
  - **Trace ID:** `0HNR1O0OMOGT6:00000001` (`PAT-ATT-CU`).
- **Expected Result:** `HTTP 200` returning `RecordAttachmentDTO`, retrievable via `GET /api/v1/Attachments/List` and `GET /api/v1/Attachments/Download`.
- **Required Backend Investigation:** Inspect Cloud Run exception logs for Trace ID `0HNR1O0OMOGT6:00000001` and verify file storage handler / IAM configuration.

---

### `BE-PERM-01` — Doctor Clinical Write Authorization (`HTTP 403`) [P2 — Major]
- **Status:** **BLOCKED — RETEST NEEDED** (Historical failure `2026-12-24`; cannot retest while `BE-AUTH-02` blocks login)
- **Endpoints:** `POST /api/v1/Consultation/Create`, `POST /api/v1/MedicalDiagnoses/Create`, `POST /api/v1/MedicalHistory/Create`, `POST /api/v1/Prescription/Create`
- **Reproduction Steps (`2026-12-24`):**
  - Approved request `reqAId=5` carried `categories: "AllergyMenu,ChronicDiseases,LabTests"` while Doctor `verificationStatusId=1`; all 4 clinical writes returned `HTTP 403: "You do not have access to this patient's records."` (`XROLE-A6`–`A9`).
- **Expected Result:** Explicit, consistent authorization rule (granular category grant vs practitioner `verificationStatusId == 2`) with distinct error messages.
- **Required Backend Investigation:** Confirm whether granting all 9 categories (`Consultation`, `MedicalHistory`, `MedicalDiagnoses`, `Prescription`, etc. — now sent by the frontend) is sufficient, or whether `verificationStatusId == 2` is strictly required for clinical writes.

---

### `BE-AUTH-01` — Single Invalid OTP Invalidates Active OTP [P2 — Major]
- **Status:** **OPEN** (`2026-12-24`)
- **Endpoint:** `POST /api/v1/Users/SignIn`
- **Actual Result (`2026-12-24`):** Submitting 1 wrong OTP (`00000`) immediately invalidated the valid emailed OTP (`HTTP 400: "The OTP is not valid."`).
- **Expected Result:** Allow 3–5 retry attempts with per-user rate limiting before invalidating the active OTP.

---

### `BE-SEC-01` — Global CORS Policy [VERIFIED FIXED]
- **Status:** **PASS — LIVE VERIFIED** (`2026-12-25` curl/HTTP + `2026-12-26` browser credentialed fetch)
- **Verification Evidence:**
  - `2026-12-25` HTTP check: `https://evil.example.com` and `http://localhost:3099` received `ACAO=null`, `ACAC=null`; `http://localhost:3000` received `ACAO=http://localhost:3000`, `ACAC=true`.
  - `2026-12-26` Playwright browser check (`fetch("https://pulseid-api-566271518532.europe-west1.run.app/api/v1/BloodType/GetAll?PageNumber=1&PageSize=5", { credentials: "include" })`):
    - From `http://localhost:3000`: `{"ok":true,"status":200,"count":5}`
    - From `https://example.com`: `{"blockedByBrowser":true,"error":"TypeError: Failed to fetch"}`

---

## 4. Impact on Frontend & QA Scope

| Frontend Feature / Workflow | Impacted By | Current Frontend Behavior |
| :--- | :--- | :--- |
| Email OTP Login (Patient, Doctor, Pharmacist) | `BE-AUTH-02` | Surfaces backend `503` message cleanly; live login blocked |
| Profile Photo Upload (All 3 roles) | `BE-STR-01` | Multipart FormData wired (`ProfileImage`); blocked by `500` |
| Lab / Radiology / Diagnosis Attachments | `BE-STR-02` | Multipart FormData wired; blocked by `500` |
| Doctor Clinical Notes / Rx & Pharmacist Dispensing | `BE-PERM-01`, `BE-AUTH-02` | UI + 9-category request wired; live write & dispense blocked |
| Pharmacist OTC, Profile Update, Requests Create/Delete | `BE-AUTH-02` | UI + DTOs wired (`pharmacyDoctorName` populated); live QA blocked |
| Incorrect OTP Retry UX | `BE-AUTH-01` | First typo forces user to request a new OTP |

---

## 5. Required Backend Fixes (Priority Order)

1. **[P1] Fix Email OTP Delivery (`BE-AUTH-02`):** Restore SMTP/email provider connectivity on Cloud Run for `POST /api/v1/Users/Login` (`loginType: 2`).
2. **[P1] Fix Profile Image Storage (`BE-STR-01`):** Resolve `HTTP 500` on `POST /api/v1/Account/ProfileImage` (see Trace IDs `0HNR1O0OMOGS7:00000001`, `0HNR1O0OMOGTK:00000001`).
3. **[P1] Fix Attachment Storage (`BE-STR-02`):** Resolve `HTTP 500` on `POST /api/v1/Attachments/Upload` (see Trace ID `0HNR1O0OMOGT6:00000001`).
4. **[P2] Clarify/Fix Doctor Write Gate (`BE-PERM-01`):** Confirm exact requirement (`categories` vs `verificationStatusId == 2`) and return distinct error messages.
5. **[P2] Allow Bounded OTP Retries (`BE-AUTH-01`):** Permit 3–5 attempts per OTP before invalidation.

---

## 6. Retest & Acceptance Checklist

- [ ] `POST /api/v1/Users/Login` (`loginType: 2`) returns `HTTP 200` and delivers valid 5-digit OTP emails for Patient (`typeId: 1`), Doctor (`typeId: 2`), and Pharmacist (`typeId: 3`).
- [ ] `POST /api/v1/Account/ProfileImage` returns `HTTP 200` with a reachable image URL persisted on `Patient/getById`, `Doctor/getById`.
- [ ] `POST /api/v1/Attachments/Upload` returns `HTTP 200` and files are retrievable via `Attachments/List` and `Attachments/Download`.
- [ ] Doctor 9-category approval (`STAB-DOC-01` / `STAB-DOC-02`) and Pharmacist `OTC/Create`, `Doctor/Update`, `Requests/Create`, `Requests/delete`, and `Pharmacy/Dispense` (`STAB-PHM-01..05`) execute and persist cleanly on reload.
- [ ] Invalid OTP retry (`BE-AUTH-01`) allows bounded retries before invalidating the active OTP.
- [x] Global CORS policy (`BE-SEC-01`) blocks untrusted origins (`https://example.com`, `https://evil.example.com`) and allows `http://localhost:3000`.

---

## 7. Appendix — Sanitized Test Matrix Summary

- **Blocked Live Tests (`9`):** `STAB-PHM-01..05`, `STAB-DOC-01..02`, `STAB-UPL-01..02`
- **Live Verified Passes (`15`):** `STAB-PAT-01..06`, `STAB-XROLE-01..05`, `STAB-AUTH-01..03`, `STAB-ERR-01`
- **Static & Demo Mode UI Checks (`4`):** `STAB-STAT-01`, `STAB-UI-01` (`68/68` Light EN/AR), `STAB-UI-02` (RTL/Header), `STAB-UI-03` (`34/34` Dark + Theme persistence)

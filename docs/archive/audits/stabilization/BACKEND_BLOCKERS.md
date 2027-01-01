# PulseID — Backend Blocker Register

**Backend Base URL:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Last Verified:** 2026-12-26  

---

## 1. Tracked Blockers

### `BE-AUTH-02` — Login OTP Email Service Unavailable (`HTTP 503`)
- **Severity:** P1 (Critical Blocker — Newly Discovered `2026-12-25`)
- **Endpoint:** `POST /api/v1/Users/Login` (`loginType: 2`)
- **Reproduction Steps:**
  1. Send `POST /api/v1/Users/Login` with `{ loginType: 2, typeId: 1|2|3, userName: "<test_email>", password: "<valid_password>" }`.
- **Expected Behavior:** `HTTP 200` returning `userId`, `typeId`, and `"Email Otp Sent Successfully."`
- **Actual Behavior (2026-12-25T14:29Z):** All 3 designated accounts (`patient` `typeId=1`, `doctor` `typeId=2`, `pharmacist` `typeId=3`) returned **`HTTP 503`** — `"The OTP email could not be sent, please try again later."`
- **Trace ID:** None returned in response body.
- **Backend Owner / Action Required:** Restore SMTP / email provider connectivity & credentials on Cloud Run so login OTP emails can be dispatched.
- **Retest Status:** **BLOCKED** (Blocks all Phase 3 authenticated live testing and `BE-STR-01` / `BE-STR-02` retesting)

---

### `BE-SEC-01` — Arbitrary CORS Origin Reflection with Credentials
- **Severity:** P1 (Previously Open) → **RESOLVED / PASS on 2026-12-25**
- **Affected Functionality:** Global CORS headers across API endpoints
- **Reproduction Steps:**
  1. Send `GET /api/v1/BloodType/GetAll?PageNumber=1&PageSize=5` with `Origin: https://evil.example.com`.
  2. Send `OPTIONS /api/v1/BloodType/GetAll?PageNumber=1&PageSize=5` with `Origin: https://evil.example.com` and `Access-Control-Request-Method: GET`.
  3. Compare against `Origin: http://localhost:3000` and `Origin: http://localhost:3099`.
- **Expected Behavior:** Only explicitly allowlisted origins receive `Access-Control-Allow-Origin` and `Access-Control-Allow-Credentials: true`; untrusted origins receive neither.
- **Actual Behavior (2026-12-25 & 2026-12-26):**
  - `2026-12-25` HTTP check:
    - `https://evil.example.com` → `GET 200` (`ACAO=null`, `ACAC=null`), `OPTIONS 204` (`ACAO=null`, `ACAC=null`)
    - `http://localhost:3099` → `GET 200` (`ACAO=null`, `ACAC=null`), `OPTIONS 204` (`ACAO=null`, `ACAC=null`)
    - `http://localhost:3000` → `GET 200` (`ACAO=http://localhost:3000`, `ACAC=true`), `OPTIONS 204` (`ACAO=http://localhost:3000`, `ACAC=true`)
  - `2026-12-26` Browser Playwright check (`fetch(..., { credentials: "include" })`):
    - From `http://localhost:3000` → `{"ok":true,"status":200,"count":5}`
    - From `https://example.com` → `{"blockedByBrowser":true,"error":"TypeError: Failed to fetch"}`
- **Trace ID:** N/A
- **Backend Action Required:** None for security (fixed). Note for QA: local browser E2E against live API must run on `http://localhost:3000` (not `:3099`).
- **Retest Status:** **PASS** (Verified `2026-12-25` HTTP + `2026-12-26` browser)

---

### `BE-STR-01` — Profile Image Upload HTTP 500
- **Severity:** P1 (Blocker)
- **Endpoint:** `POST /api/v1/Account/ProfileImage` (`multipart/form-data`, field `ProfileImage`)
- **Reproduction Steps:**
  1. Authenticate as Patient or Doctor (`Authorization: Bearer <jwt>`).
  2. `POST /api/v1/Account/ProfileImage` with a valid PNG file.
- **Expected Behavior:** `HTTP 200` returning uploaded image URL/name and persisting `profileImageUrl` on `Patient/getById` / `Doctor/getById`.
- **Actual Behavior (2026-12-24):** `HTTP 500` — `"An unexpected error occurred."`
- **Trace IDs:**
  - Patient (`PAT-IMG-U`): `0HNR1O0OMOGS7:00000001`
  - Doctor (`DOC-IMG-U`): `0HNR1O0OMOGTK:00000001`
- **Backend Owner / Action Required:** Inspect Cloud Run exception logs for Trace IDs above; verify GCS/blob bucket credentials, IAM role, and target bucket config.
- **Retest Status:** **NOT TESTED** (Awaiting OTP authorization to retest against live backend)

---

### `BE-STR-02` — Medical Record Attachment Upload HTTP 500
- **Severity:** P1 (Blocker)
- **Endpoint:** `POST /api/v1/Attachments/Upload` (`multipart/form-data`)
- **Reproduction Steps:**
  1. Authenticate as Patient and create a `LabTests` record (e.g. `id=6`).
  2. `POST /api/v1/Attachments/Upload` referencing `RecordType=LabTests`, `RecordId=6`, and a valid file.
- **Expected Behavior:** `HTTP 200` returning `RecordAttachmentDTO`, retrievable via `Attachments/List` and `Attachments/Download`.
- **Actual Behavior (2026-12-24):** `HTTP 500` — `"An unexpected error occurred."`
- **Trace ID:** `0HNR1O0OMOGT6:00000001` (`PAT-ATT-CU`)
- **Backend Owner / Action Required:** Inspect Cloud Run exception logs for Trace ID `0HNR1O0OMOGT6:00000001` and fix file storage handler.
- **Retest Status:** **NOT TESTED** (Awaiting OTP authorization to retest against live backend)

---

### `BE-PERM-01` — Doctor Clinical Write Permissions (`403`)
- **Severity:** P2
- **Endpoints:** `POST /api/v1/Consultation/Create`, `MedicalDiagnoses/Create`, `MedicalHistory/Create`, `Prescription/Create`
- **Reproduction Steps:**
  1. Doctor creates access request (`reqAId=5`) with partial categories (`AllergyMenu,ChronicDiseases,LabTests`) while Doctor `verificationStatusId=1`.
  2. Patient approves (`RequestStatusId=2`).
  3. Doctor attempts creating Consultation, MedicalDiagnoses, MedicalHistory, and Prescription (`XROLE-A6`–`A9`).
- **Expected Behavior:** Allowed when the corresponding category is approved (and account verified if required); clear error distinguishing missing category vs unverified practitioner.
- **Actual Behavior (2026-12-24):** `HTTP 403` — `"You do not have access to this patient's records."`
- **Retest Status:** **NOT TESTED** (Frontend now includes all 9 categories; awaiting OTP authorization to retest with full category grant)

---

### `BE-AUTH-01` — Single Invalid OTP Immediately Invalidates Active OTP
- **Severity:** P2
- **Endpoint:** `POST /api/v1/Users/SignIn`
- **Expected Behavior:** Allow 3–5 retry attempts with rate limiting before invalidating an emailed OTP.
- **Actual Behavior (2026-12-24):** Entering one wrong OTP (`00000`) immediately invalidated the valid emailed OTP (`400: "The OTP is not valid."`).
- **Retest Status:** **NOT TESTED** (Deferred; avoid locking out test OTPs unless explicitly testing negative OTP path)

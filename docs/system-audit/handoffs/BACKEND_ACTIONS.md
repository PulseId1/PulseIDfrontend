# PulseID — Backend Engineering Action Handoff

**Recipient:** Backend & Cloud Run Engineers (`pulseid-api`)  
**Date:** `2026-12-29` · **Version:** `1.0`  
**Service URL:** `https://pulseid-api-566271518532.europe-west1.run.app` (`Clincs Plus API V1`, OpenAPI `3.0.1`, `208` ops)  
**Detailed Archive:** [`backend/BACKEND_HANDOFF.md`](../backend/BACKEND_HANDOFF.md) · [`backend/API_CONTRACT_AUDIT.md`](../backend/API_CONTRACT_AUDIT.md)

> **Evidence Note:** Items are explicitly marked **`LIVE VERIFIED (2026-12-28)`** vs **`HISTORICAL (2026-12-24/25)`** (not re-triggered during the read-only audit to avoid sending live OTP emails or mutating data). **`BE-SEC-01` (arbitrary CORS reflection) is verified `PASS` / CLOSED** — do not reopen it.

---

## Summary of Assigned Items (`10` Total — `6` Bugs, `2` Integration Gaps, `2` Deferred)

| ID | Priority | Classification | Short Title | Status | Dependency |
| :--- | :---: | :--- | :--- | :---: | :--- |
| `BE-01` | **P0** | `CONFIRMED BUG` | Restore Email OTP delivery (`BE-AUTH-02`, `503` — Historical `2026-12-25`) | `OPEN` | SMTP creds |
| `BE-02` | **P0** | `CONFIRMED BUG` | Allowlist `https://pulseideg.com` in CORS (`BE-001` — Live `2026-12-28`) | `OPEN` | `PD-09` (confirm `www`) |
| `BE-03` | **P1** | `CONFIRMED BUG` | Fix GCS/storage `500` on ProfileImage & Attachments (`BE-STR-01/02` — Hist.) | `OPEN` | Cloud Run logs |
| `BE-04` | **P1** | `CONFIRMED BUG` | Resolve & differentiate Doctor clinical write `403`s (`BE-PERM-01` — Hist.) | `BLOCKED` | `PD-03` |
| `BE-05` | **P2** | `CONFIRMED BUG` | Fix `ProcessDue` docs/AR `403` & `Sessions/Delete` `411` (Live `2026-12-28`) | `OPEN` | None |
| `BE-06` | **P2** | `CONFIRMED BUG` | Stop invalidating valid OTP on single typo (`BE-AUTH-01` — Hist.) | `OPEN` | None |
| `BE-07` | **P1** | `CONFIRMED INTEGRATION GAP` | Document Admin role/claim (`UserType=4`?) & add HTTP security headers | `OPEN` | `PD-06` |
| `BE-08` | **P2** | `CONFIRMED INTEGRATION GAP` | Resolve `PrescriptionDTO` items, `OTC` `PharmacyDoctorName`, `Places` seed | `NEEDS DECISION` | `PD-04` |
| `IMP-01` | **P3** | `IMPROVEMENT` | OpenAPI hygiene, deprecate 5 aliases, v2 REST verbs, JWT `iat`/`nbf` | `DEFERRED` | None |
| `IMP-03` | **P3** | `IMPROVEMENT` | Future APIs: OTP sandbox, Audit Log, ShareLinks, standalone DDI, Push/SSE | `DEFERRED` | Phase 2/3 roadmap |

---

## Section A — Confirmed Bugs & Historical Outages (`BE-01` – `BE-06`)

### `BE-01` — Restore Cloud Run Email OTP Delivery (`BE-AUTH-02`)
- **Priority:** `P0` · **Classification:** `CONFIRMED BUG` *(Historical `2026-12-25`)* · **Status:** `OPEN`
- **Problem:** `POST /api/v1/Users/Login` (`loginType: 2`) returned `HTTP 503` across all three test roles, blocking live authentication and every authenticated QA retest. `503` is also undocumented in OpenAPI.
- **Actual Evidence:** `2026-12-25T14:29:29Z` returned `"The OTP email could not be sent, please try again later."` on Patient, Doctor, and Pharmacist accounts. On `2026-12-28`, `GET /api/v1/Health/Email` returned `401` (auth-gated), so current SMTP status could not be checked without an Admin JWT. See [`BACKEND_HANDOFF.md`](../backend/BACKEND_HANDOFF.md) §1.
- **Expected Behavior:** `POST /api/v1/Users/Login` returns `200` and delivers a 5-digit OTP email; transient SMTP failures return documented `503`.
- **Required Action:** Inspect Cloud Run SMTP credentials, provider quota, and VPC egress; restore delivery; document `503` response on `Users/Login` & `Users/ResendOTp` in Swagger.
- **Dependencies:** Cloud Run SMTP provider access.
- **Acceptance Criteria:** (1) `GET /api/v1/Health/Email` reports healthy; (2) `POST /api/v1/Users/Login` returns `200` and sends valid OTP email for Patient, Doctor, and Pharmacist; (3) OpenAPI documents `503`.
- **Verification Method:** Admin call to `GET /api/v1/Health/Email` + live login check across 3 QA accounts.

---

### `BE-02` — Add Custom Production Domain `https://pulseideg.com` to CORS Allowlist (`BE-001`)
- **Priority:** `P0` · **Classification:** `CONFIRMED BUG` *(Live Verified `2026-12-28`)* · **Status:** `OPEN`
- **Problem:** `BE-SEC-01` (arbitrary reflection) is **fixed**, but `https://pulseideg.com` is missing from the allowlist, causing browsers on the custom domain to block every API call.
- **Actual Evidence:** `2026-12-28` `GET` & `OPTIONS` probes to `/api/v1/BloodType/GetAll?PageNumber=1&PageSize=5` with `Origin: https://pulseideg.com` returned `ACAO=None`, `ACAC=None` (whereas `http://localhost:3000` and `https://pulseidfrontend-566271518532.europe-west1.run.app` returned echoed origin + `ACAC: true`). See [`API_INVENTORY.md`](../backend/API_INVENTORY.md) §2.
- **Expected Behavior:** Approved production origins receive `Access-Control-Allow-Origin` and `Access-Control-Allow-Credentials: true`; untrusted origins receive neither.
- **Required Action:** Add `https://pulseideg.com` (and `https://www.pulseideg.com` if used per `PD-09`) to the Cloud Run CORS allowlist while keeping untrusted origins blocked.
- **Dependencies:** `PD-09` (confirm exact production hostname list).
- **Acceptance Criteria:** `GET` & `OPTIONS` from `https://pulseideg.com` return `ACAO: https://pulseideg.com` + `ACAC: true`; `https://evil.example.com` continues returning neither.
- **Verification Method:** Live `curl` / HTTP probe matrix across untrusted and approved origins.

---

### `BE-03` — Fix Object Storage `HTTP 500` on Profile Images & Attachments (`BE-STR-01`, `BE-STR-02`)
- **Priority:** `P1` · **Classification:** `CONFIRMED BUG` *(Historical `2026-12-24`)* · **Status:** `OPEN`
- **Problem:** Both multipart upload endpoints crashed with `HTTP 500` (`"An unexpected error occurred."`), blocking avatars, lab reports, radiology files, and diagnosis attachments.
- **Actual Evidence:** `2026-12-24` Trace IDs: `0HNR1O0OMOGS7:00000001` (`POST /api/v1/Account/ProfileImage`, Patient), `0HNR1O0OMOGTK:00000001` (`ProfileImage`, Doctor), `0HNR1O0OMOGT6:00000001` (`POST /api/v1/Attachments/Upload`, `LabTests` `id=6`). On `2026-12-28`, `GET /api/v1/Health/Storage` returned `401` (unverified live).
- **Expected Behavior:** Valid PNG/PDF uploads return `200`, persist to durable object storage (GCS), and remain retrievable/deletable.
- **Required Action:** Pull Cloud Run logs for the 3 Trace IDs; fix bucket name, service-account IAM (`storage.objectUser`), or read-only filesystem error; confirm max file size and allowed MIME types.
- **Dependencies:** Cloud Run log access; `BE-01` for authenticated QA retest.
- **Acceptance Criteria:** (1) `GET /api/v1/Health/Storage` reports healthy; (2) `ProfileImage` returns `200` and persists `profileImageUrl` on `getById` across all 3 roles; (3) `Attachments/Upload → GetAll → Download → delete` succeeds end-to-end.
- **Verification Method:** Admin `/Health/Storage` check + authenticated round-trip test.

---

### `BE-04` — Enforce Canonical Consent Rules & Distinct `403` Errors (`BE-PERM-01`)
- **Priority:** `P1` · **Classification:** `CONFIRMED BUG` *(Historical `2026-12-24`)* · **Status:** `BLOCKED`
- **Problem:** Doctor clinical writes (`Consultation`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription` `/Create`) returned generic `HTTP 403` (`"You do not have access to this patient's records."`) under a partial grant (`AllergyMenu,ChronicDiseases,LabTests`) with `verificationStatusId=1`, making it impossible to distinguish missing category vs. unverified account vs. read-only grant.
- **Actual Evidence:** `2026-12-24` live tests `XROLE-A6..A9`; see [`BACKEND_HANDOFF.md`](../backend/BACKEND_HANDOFF.md) §1. Also note: `RequestsDTO.expiresAt` has no `5 Expired` status in `RequestsStatusType`.
- **Expected Behavior:** Server enforces `PD-03`'s consent/verification matrix cleanly, enforces `expiresAt > UtcNow` dynamically on every access check, and returns distinct `403` error codes/messages (`UNVERIFIED_PROVIDER`, `MISSING_CATEGORY`, `READ_ONLY_GRANT`, `GRANT_EXPIRED`).
- **Required Action:** Wait for `PD-03` sign-off; implement dynamic `expiresAt` check and distinct `403` error messages on all 4 write endpoints.
- **Dependencies:** `PD-03` (Read vs. Append & `verificationStatusId == 2` rule).
- **Acceptance Criteria:** Matrix test passes for: (a) unverified + full grant, (b) verified + partial grant, (c) verified + full grant (`200`), (d) expired grant (`403 GRANT_EXPIRED`).
- **Verification Method:** Authenticated cross-role API matrix post-`BE-01`.

---

### `BE-05` — Fix `ProcessDue` Auth/Localization (`BE-002`, `BE-003`) & `Sessions/Delete` `411` (`AI-023`)
- **Priority:** `P2` · **Classification:** `CONFIRMED BUG` *(Live Verified `2026-12-28`)* · **Status:** `OPEN`
- **Problem:**
  1. `POST /api/v1/MedicationReminders/ProcessDue` is marked **PUBLIC** in Swagger (`security: []`), yet live returns **`403`** with **hardcoded Arabic** (`"غير مصرح بتشغيل مجدول التذكيرات."`) despite header `lang: en`.
  2. `POST /api/v1/AIAssistant/Sessions/{sessionId}/Delete` returns **`HTTP 411 Length Required`** from Google Frontend when called with an empty body and no `Content-Length: 0` header.
- **Actual Evidence:** Direct live probes `2026-12-28` ([`API_INVENTORY.md`](../backend/API_INVENTORY.md) §2, [`AI_INTEGRATION_AUDIT.md`](../ai/AI_INTEGRATION_AUDIT.md) §2).
- **Expected Behavior:** OpenAPI accurately declares scheduler auth; all error responses respect `lang: en|ar`; delete endpoint either uses HTTP `DELETE` or accepts empty POST without `411`.
- **Required Action:** Add scheduler `securityScheme` to `ProcessDue`, localize its `403` string for `lang: en`, and confirm/fix `Sessions/{id}/Delete` empty-body handling.
- **Dependencies:** None.
- **Acceptance Criteria:** (1) `ProcessDue` shows non-public security in Swagger and returns English error when `lang: en` is sent; (2) `Sessions/{id}/Delete` is callable from browser `fetch` / `curl` without manual `Content-Length` hack (or switched to `DELETE`).
- **Verification Method:** Live unauth HTTP probe + Swagger JSON inspection.

---

### `BE-06` — Allow Multiple OTP Attempts Before Invalidating Active Code (`BE-AUTH-01`)
- **Priority:** `P2` · **Classification:** `CONFIRMED BUG` *(Historical `2026-12-24`)* · **Status:** `OPEN`
- **Problem:** Submitting one mistyped OTP immediately invalidated the active emailed OTP, forcing users to request a new email.
- **Actual Evidence:** `2026-12-24` `Users/SignIn` negative path test (`00000` invalidated valid emailed OTP → `400`).
- **Expected Behavior:** Allow `3–5` retry attempts per OTP within its TTL (with rate limiting) before invalidating.
- **Required Action:** Update OTP verification counter logic to allow configurable max attempts (`5` recommended) and return remaining-attempts / lockout message clearly.
- **Dependencies:** `PD-02` (confirm TTL/attempt policy).
- **Acceptance Criteria:** 1 wrong OTP followed by the valid OTP succeeds (`200`); exceeding max attempts invalidates the OTP and enforces lockout.
- **Verification Method:** Negative OTP test on QA sandbox account post-`BE-01`.

---

## Section B — Confirmed Integration Gaps (`BE-07` – `BE-08`)

### `BE-07` — Document Admin Auth Claim (`BE-008`) & Add Defensive HTTP Security Headers (`BE-004`)
- **Priority:** `P1` · **Classification:** `CONFIRMED INTEGRATION GAP` · **Status:** `OPEN`
- **Problem:**
  1. `Lookups/UserTypes` only lists `1=Patient, 2=Doctor, 3=Pharmacist`, leaving the role/claim required for `Account/PendingVerifications`, `Account/Verify`, `Health/Email`, and `Health/Storage` undocumented (blocking frontend `/admin/ai` route guards and QA triage).
  2. Live API responses omit `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Cache-Control: no-store` on authenticated PHI endpoints.
- **Actual Evidence:** Live `2026-12-28` raw header capture & Swagger inspection ([`API_INVENTORY.md`](../backend/API_INVENTORY.md) §2, [`BACKEND_HANDOFF.md`](../backend/BACKEND_HANDOFF.md) §2).
- **Expected Behavior:** Explicit Admin role/claim documented in OpenAPI (`UserType=4` or claim) + standard security headers on every response (`Cache-Control: no-store` on PHI).
- **Required Action:** Document Admin auth/claim (and provide staging Admin QA access for `/Health/*` triage); add ASP.NET security-header middleware.
- **Dependencies:** `PD-06` (confirm Admin role model).
- **Acceptance Criteria:** (1) `Lookups/UserTypes` / OpenAPI documents Admin claim and returns `403` for non-admin roles; (2) Live response headers include `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Cache-Control: no-store` on auth endpoints.
- **Verification Method:** Header probe + role-boundary test with Patient/Doctor JWT against `/Account/Verify` and `/Health/Storage`.

---

### `BE-08` — Clarify `PrescriptionDTO` Line Items, `OTC` Validation & `Places` Seeding
- **Priority:** `P2` · **Classification:** `CONFIRMED INTEGRATION GAP` · **Status:** `NEEDS DECISION`
- **Problem:**
  1. `PrescriptionDTO` is a flat single-medication header (`BE-010`), yet `prescriptionStatus` includes `4 PartiallyDispensed` (impossible to decrement per-drug quantities) and orders `3 Cancelled` before `4 PartiallyDispensed`.
  2. `POST /api/v1/OTC/Create` historically rejected missing `PharmacyDoctorName` (`400`, `BE-VAL-01`), undocumented in Swagger and problematic for Patient self-logged OTC.
  3. `GET /api/v1/Places/GetAll` returns `200` with **`totalCount: 0`** (`BE-DATA-01` / `BE-009`, live verified `2026-12-28`).
- **Actual Evidence:** Live Swagger schema + `2026-12-28` `Places/GetAll` probe + `2026-12-24` `OTC/Create` error.
- **Expected Behavior:** Explicit contract matching `PD-04` for Rx dispense granularity, `OTC/Create` required fields, and seeded (or explicitly free-text) facilities.
- **Required Action:** After `PD-04`: either add `PrescriptionItems[]` or confirm flat Rx-level dispense for RC1; auto-fill `PharmacyDoctorName` for pharmacists & make optional for patients (update OpenAPI); seed pilot `Places` or confirm free-text v1.
- **Dependencies:** `PD-04`.
- **Acceptance Criteria:** OpenAPI updated for Rx dispense payload + `OTC` required fields; `Places` either seeded (`totalCount > 0`) or marked optional/deprecated.
- **Verification Method:** OpenAPI diff + `OTC/Create` and `Places/GetAll` live probes.

---

## Section C — Joint Clarification & Deferred Improvements (`DEFERRED`)

- **Joint DevOps/Security Verification (`AI-CL-01`):** Coordinate with AI Engineer to confirm internal AI/RAG/OCR Cloud Run services use `--no-allow-unauthenticated` IAM ID tokens and legacy secrets are rotated (Figma `1268:8035`). See [`AI_ENGINEER_ACTIONS.md`](./AI_ENGINEER_ACTIONS.md).
- **`IMP-01` (P3, `IMPROVEMENT`, `DEFERRED`) — OpenAPI & v2 REST Hygiene:** Emit `required`/`enum`/`operationId`/`servers`, fix `11` empty `200` schemas, fix `"Clincs Plus"` typo, deprecate `5` duplicate non-v1 AI/OCR aliases (`BE-007`), add JWT `iat`/`nbf` & evaluate `HttpOnly` refresh cookies (`BE-013`), clarify `MedicalHistory` vs `PastMedicalHistory` (`BE-014`), plan v2 `DELETE`/`PATCH` verbs & unified envelopes (`BE-011`/`012`), and note `Registration` multipart ignores `*Name` fields (`BE-015`).
- **`IMP-03` (P3, `IMPROVEMENT`, `DEFERRED`) — Future API Capabilities:** Non-prod QA/OTP sandbox endpoint (high value for CI!), immutable clinical Audit Log API, time-limited `ShareLinks`, standalone DDI/allergy check endpoint, structured `{id, code, nameEn, nameAr}` lookup endpoints, Push/SSE notification stream, and `healthz`/`readyz` split.

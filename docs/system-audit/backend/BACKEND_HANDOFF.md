# PulseID — Backend Engineering Handoff & Blocker Register

**Document ID:** `BE-DOC-04`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Backend URL:** `https://pulseid-api-566271518532.europe-west1.run.app`

> **ID Collision Note:** Prior doc `CRITICAL_BUGS_AND_BLOCKERS.md` used `BE-AUTH-02` for P3 JWT `iat`/cookie hardening; `BACKEND_BLOCKERS.md` reused `BE-AUTH-02` for P1 Email OTP `503`. This register preserves `BE-AUTH-02` for the P1 OTP outage and re-homes the P3 JWT/cookie finding cleanly under **`BE-013`**.

## 1. Preserved Historical Blockers

| ID | Sev | Endpoint / Area | Status (`2026-12-28`) | Evidence / Trace IDs | Required Action & Acceptance Criteria |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **`BE-AUTH-02`** | **P1** | `POST /api/v1/Users/Login` (`loginType: 2`) | **HISTORICALLY REPRODUCED — BLOCKED FOR RETEST** | `2026-12-25T14:29:29Z`: `503` across all 3 roles (`"The OTP email could not be sent..."`). `Health/Email` requires auth (`401`). | Restore Cloud Run SMTP creds/egress; document `503` in Swagger. AC: `200` + OTP email delivered for all 3 roles. |
| **`BE-SEC-01`** | **P1** | Global CORS arbitrary reflection | **CURRENTLY VERIFIED PASS** | **`LIVE VERIFIED` `2026-12-28`:** `evil.example.com` & `localhost:3099` return `ACAO=None`, `ACAC=None`; `localhost:3000` & Cloud Run FE allowed. | Closed. *(See new P1 **`BE-001`** for missing `https://pulseideg.com`!)* |
| **`BE-STR-01`** | **P1** | `POST /api/v1/Account/ProfileImage` | **HISTORICALLY REPRODUCED — BLOCKED FOR RETEST** | `2026-12-24`: `500` (`0HNR1O0OMOGS7:00000001` Patient, `0HNR1O0OMOGTK:00000001` Doctor). | Fix GCS/storage handler & IAM; confirm via `GET /Health/Storage`. AC: `200` + URL persisted across reload. |
| **`BE-STR-02`** | **P1** | `POST /api/v1/Attachments/Upload` | **HISTORICALLY REPRODUCED — BLOCKED FOR RETEST** | `2026-12-24`: `500` (`0HNR1O0OMOGT6:00000001` on `LabTests` `id=6`). | Same storage fix as `BE-STR-01`. AC: Upload → `GetAll` → `Download` → `delete` round-trip succeeds. |
| **`BE-PERM-01`** | **P2** | `Consultation`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription` `/Create` | **HISTORICALLY REPRODUCED — BLOCKED FOR RETEST** | `2026-12-24`: `403` under partial grant & `verificationStatusId=1`. | Separate `UNVERIFIED_PROVIDER` vs `MISSING_CATEGORY` vs `READ_ONLY_GRANT` errors; document rule. |
| **`BE-AUTH-01`** | **P2** | `POST /api/v1/Users/SignIn` | **HISTORICALLY REPRODUCED — BLOCKED FOR RETEST** | `2026-12-24`: 1 wrong OTP immediately killed active emailed OTP. | Allow 3–5 attempts before invalidating OTP with rate limiting. |
| **`BE-VAL-01`** | **P2** | `POST /api/v1/OTC/Create` | **HISTORICAL** | `2026-12-24`: undocumented mandatory `PharmacyDoctorName` (`400`). | Auto-fill from pharmacist JWT or clarify optionality for patients; mark required in Swagger. |
| **`BE-DATA-01`** | **P2** | `GET /api/v1/Places/GetAll` | **FAIL — REPRODUCED (`2026-12-28`)** | `LIVE VERIFIED`: `200 OK` with `totalCount: 0`. | Seed facilities or confirm free-text clinic/pharmacy fields for v1 (`BE-009`). |

## 2. Newly Identified Backend Issues (`BE-001` – `BE-014`)

| ID | Sev | Area / Endpoint | Evidence | Summary & Acceptance Criteria |
| :--- | :---: | :--- | :---: | :--- |
| **`BE-001`** | **P1** | CORS (`https://pulseideg.com`) | `LIVE VERIFIED` | **Blocks custom prod domain!** Add `https://pulseideg.com` (and `www` if used) to allowlist; verify `ACAO` + `ACAC: true`. |
| **`BE-002`** | **P2** | `MedicationReminders/ProcessDue` | `LIVE VERIFIED` + `CONTRACT` | Marked Public in Swagger but returns `403` live. Document scheduler auth scheme in OpenAPI. |
| **`BE-003`** | **P2** | `MedicationReminders/ProcessDue` | `LIVE VERIFIED` | Returns hardcoded Arabic `403` ignoring `lang: en`. Respect `lang` header globally. |
| **`BE-004`** | **P2** | Global HTTP Security Headers | `LIVE VERIFIED` | Add `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Cache-Control: no-store`. |
| **`BE-005`** | **P2** | `AIChat*` / `AIScanChat*` | `CONTRACT` | Align DTO contract with FE + emit `message_en` (`AI-009`), typed `ocrResult` & enums (`AI-010`), traceability (`AI-014`). |
| **`BE-006`** | **P2** | OpenAPI Hygiene (`208` ops) | `CONTRACT` | Emit `required`, `enum`, `operationId`, `servers`, 11 empty `200` schemas, fix `"Clincs Plus"`. |
| **`BE-007`** | **P2** | `5` Unversioned AI/OCR Aliases | `CONTRACT` | Mark deprecated with sunset date; standardize on `/api/v1/*`. |
| **`BE-008`** | **P2** | Admin Auth (`Account/Verify`, `Health/*`) | `CONTRACT` + `LIVE VERIFIED` | Document Admin role/claim (`UserType=4`?) missing from `Lookups/UserTypes`. |
| **`BE-009`** | **P2** | `Places/GetAll` (`BE-DATA-01`) | `LIVE VERIFIED` | Seed facilities or confirm free-text v1. |
| **`BE-010`** | **P2** | `PrescriptionDTO` | `CONTRACT` + `LIVE VERIFIED` | Add child `items[]` for partial dispense; clarify `3 Cancelled` vs `4 PartiallyDispensed`. |
| **`BE-011`** | **P3** | REST Verbs & Tags | `CONTRACT` | Plan v2 `DELETE`/`PATCH` verbs and align 19 mismatched Swagger tags. |
| **`BE-012`** | **P3** | Non-Standard Envelopes (`4` ops) | `CONTRACT` | Document or unify `Login`/`ResendOTp` flat responses. |
| **`BE-013`** | **P3** | JWT `iat`/`nbf` & Cookie Transport | `HISTORICAL` | *(Re-homed from colliding `BE-AUTH-02`)* Add `iat`/`nbf`; evaluate `HttpOnly` refresh cookie. |
| **`BE-014`** | **P3** | `MedicalHistory` vs `PastMedicalHistory` | `CONTRACT` | Clarify canonical domain split or merge in v2. |

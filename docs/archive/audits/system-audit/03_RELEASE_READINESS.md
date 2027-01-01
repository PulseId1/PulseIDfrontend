# PulseID — Release Readiness Assessment & Prioritized Action Plan

**Document ID:** `SYS-DOC-03`  
**Version:** `1.0`  
**Assessment Date:** `2026-12-28`  
**Official Verdict:** **`NOT RELEASE READY`**

---

## 1. Verdict Justification

PulseID **cannot be approved for production release or Release Candidate sign-off** as of `2026-12-28`. Visual parity and static build gates are healthy (`typecheck`, `lint`, `test:i18n`, `api-services.test.mjs`, `next build` `52/52`, `admin-console tsc`), **but critical security, live backend, cross-role integration, AI safety, and product-scope gates remain red**:

- **Live Authentication Outage (`BE-AUTH-02`):** Email OTP login returned `HTTP 503` across all 3 roles (`2026-12-25`), blocking fresh live E2E verification.
- **Custom Production Domain Blocked (`BE-001`):** `https://pulseideg.com` receives zero CORS headers (`LIVE VERIFIED` `2026-12-28`).
- **Storage Crashes (`BE-STR-01`, `BE-STR-02`):** Profile image and medical attachment uploads returned `HTTP 500` (`2026-12-24`).
- **Core Workflow Unwired (`QA-001`):** `/pharmacist/dispense` never calls `POST /api/v1/Pharmacy/Dispense` in Live Mode.
- **Unauthenticated Admin Route (`FE-001`, `AI-003`, `QA-007`):** `/admin/ai` exposes internal Cloud Run revision names, GPU/model labels, and hardcoded KPIs without a `RoleGuard`.
- **Unsafe AI Data Integrity (`AI-001`, `AI-002`, `AI-004`, `AI-005`, `QA-003`):** `UploadPrescriptionModal` bypasses `ConfirmAndSave` and can write raw OCR error strings to live `Prescription.note`; AI role pages fail open to `SUPPORTED_SPL`; Doctor/Pharmacist AI omit `patientId`; DTOs conflict with live Swagger.
- **Official E2E Failure (`QA-009`):** `pnpm.cmd run test:e2e:i18n` exits `1`.
- **Unresolved P0 Product/Legal Decisions:** Emergency access vs Law 151/2020, Read-Only vs Write consent, Pharmacist Rx vs OTC legality, SMS vs Email OTP, AI regulatory disclaimer/liability, and undocumented `Pharmacy Super Admin`.

---

## 2. Role × Layer Readiness Matrix

| Role | Figma Inspected | Light UI (Automated) | Dark UI (Automated) | Live API Integration | E2E Workflow Status | Release Ready? |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Patient** | Light + Dark + Mobile (`19` frames) | `AUTOMATED/MOCKED` | `AUTOMATED/MOCKED` | CRUD `LIVE VERIFIED` (`2026-12-24`); OTP & Uploads `BLOCKED` | `WF-2,3,5` Live; `WF-1` Blocked; `WF-13,14,15` Fail | **NO** |
| **Doctor** | Light + Dark (`0` mobile) | `AUTOMATED/MOCKED` | `AUTOMATED/MOCKED` | Consent reads `LIVE VERIFIED`; Clinical writes `403` (`BE-PERM-01`) | `WF-6` Live; `WF-4` Fail; `WF-7..9` Blocked | **NO** |
| **Pharmacist** | Light + stale v1 Dark (`0` mobile, `0` WEEB auth) | `AUTOMATED/MOCKED` | `AUTOMATED/MOCKED` | Dispense **UNWIRED (`QA-001`)**; OTC blocked (`BE-AUTH-02`) | `WF-10,11` Blocked; `WF-12` Fail | **NO** |
| **AI / OCR / RAG** | `5/5` desktop frames (`0` mobile, `4L/1D`) | `AUTOMATED/MOCKED` (`20/20` Demo) | `AUTOMATED/MOCKED` | **`3/14` wired; `16` contract mismatches**; internal stack `UNKNOWN` | `WF-15` Fail; `WF-16` Not Tested | **NO** |
| **System Admin** | `1` AI frame (`0` auth, `0` verification queue) | Demo only (`NO GUARD`) | Demo only (`NO GUARD`) | Misuses `BloodType/GetAll`; `admin-console` standalone | Unguarded exposure (`FE-001`) | **NO** |
| **Pharmacy Super Admin** | **0 frames** | **None** | **None** | **No endpoints** | Undocumented (`REQ-006`) | **N/A (Deferred/TBD)** |

---

## 3. Prioritized Action Plan (P0 → P3)

### P0 — Release & Security Critical (Stop-Ship)

| ID | Action | Owner | Dependencies | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **ACT-P0-01** | Restore Cloud Run SMTP/email OTP delivery (`BE-AUTH-02`) & verify via `GET /api/v1/Health/Email` | `BACKEND ENGINEER` | Cloud Run SMTP creds | `POST /api/v1/Users/Login` returns `200` + delivers OTP for Patient, Doctor, Pharmacist |
| **ACT-P0-02** | Add `https://pulseideg.com` (and `www` if used) to CORS allowlist (`BE-001`) | `BACKEND ENGINEER` | Confirm prod domain (`Q-PO-016`) | `GET`/`OPTIONS` return `ACAO: https://pulseideg.com` + `ACAC: true`; untrusted origins still stripped |
| **ACT-P0-03** | Guard or remove `/admin/ai` & `/ai/safety-states` from public access; strip internal Cloud Run revision/GPU/CSV strings (`FE-001`, `AI-003`, `QA-007`) | `FRONTEND ENGINEER` + `BACKEND ENGINEER` | Confirm Admin `typeId=4` (`Q-AI-004`, `Q-BE-006`) | Unauthenticated & non-admin users redirected/`403`; zero internal infra IDs in client bundle |
| **ACT-P0-04** | Fix `UploadPrescriptionModal` to stop writing `ocrError` to `Prescription.note` and route live OCR saves strictly through `POST /api/v1/OCR/ConfirmAndSave` (`AI-002`) | `FRONTEND ENGINEER` + `BACKEND ENGINEER` | Finalize `OcrConfirmAndSave` schema (`Q-AI-001`, `Q-AI-005`) | Failed OCR disables Save; live Save calls `ConfirmAndSave` & displays `safetyCheck` + `addedByRole` |
| **ACT-P0-05** | Verify internal AI/RAG/OCR Cloud Run IAM (`--no-allow-unauthenticated`) & confirm legacy secret rotation (`AI-006`) | `BACKEND ENGINEER` / DevOps | Cloud Run IAM access | Written evidence that zero internal AI services are publicly callable + rotation date logged |
| **ACT-P0-06** | Gate Demo Mode login buttons (`LoginForm.tsx:455-568`) off in production builds unless explicit feature flag is enabled (`FE-002`) | `FRONTEND ENGINEER` + `PRODUCT OWNER` | `Q-FE-001` | Production bundle hides Demo Mode buttons (or explicit opt-in flag verified) |
| **ACT-P0-07** | Eliminate fail-open `"SUPPORTED_SPL"` default across all AI views (`AI-004`) | `FRONTEND ENGINEER` | `Q-AI-001` status enum | Missing/unknown `status` renders neutral `"Unverified"` warning badge, never green supported |
| **ACT-P0-08** | Hold 60-min P0 Governance Workshop resolving `Q-PO-001..007` (Scope, OTP channel, Law 151/2020 break-glass, Read vs Write consent & `9/11/13` categories, Pharmacist Rx/OTC, Pharmacy Super Admin, AI liability) | `PRODUCT OWNER` + Legal/DPO + Leads | None | Signed decisions recorded in `docs/system-audit/shared/DECISIONS_REQUIRED.md` |

### P1 — Required Before Release Candidate

| ID | Action | Owner | Dependencies | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **ACT-P1-01** | Fix GCS/storage handler causing `HTTP 500` on `Account/ProfileImage` (`BE-STR-01`) & `Attachments/Upload` (`BE-STR-02`); confirm via `GET /Health/Storage` | `BACKEND ENGINEER` | Trace IDs in `BE-STR-01/02` | Authenticated upload → list → download → delete succeeds for PNG/PDF across all 3 roles |
| **ACT-P1-02** | Wire `/pharmacist/dispense` live **Confirm Dispense** button to `POST /api/v1/Pharmacy/Dispense` and remove stale error copy (`QA-001`) | `FRONTEND ENGINEER` | `Q-QA-003` (flat vs line-item payload) | Live Rx dispense updates status on backend & survives reload |
| **ACT-P1-03** | Align `src/lib/api/types.ts` + `ai-ocr-service.ts` with live Swagger (`status`, `sources`, `warnings`, `clarificationQuestions`, `sessionId`, `ocrResult`), remove `role`, pass `patientId` in Doctor/Pharm AI (`FE-005`, `AI-001`, `AI-005`, `QA-003`) | `FRONTEND ENGINEER` + `BACKEND ENGINEER` | `Q-AI-001`, `Q-AI-002` | Zero undeclared fields sent; live replies show real citations, warnings, and OCR rows |
| **ACT-P1-04** | Add `message_en` (or `lang`-localized `message`) to `RagWarningDto` & `ClinicalSafetyWarning` (`AI-009`), and typed DTOs/enums for `ocrResult` & `status` (`AI-010`) | `BACKEND ENGINEER` + `AI ENGINEER` | `Q-AI-001`, `Q-AI-009` | English users receive readable safety alerts; OpenAPI emits concrete enums & schemas |
| **ACT-P1-05** | Remove hardcoded `"Consent Verified · Expires Dec 28, 2026"` from `DoctorAiWorkbench` (`AI-007`) and hardcoded KPIs/Cloud Run statuses from `AdminAiConsole` (`FE-010`, `AI-012`) | `FRONTEND ENGINEER` | `GET /Health/*` + `Requests` API | Live UI shows strictly real API state or explicit `"Not Connected"` |
| **ACT-P1-06** | Add `error.tsx`, `global-error.tsx`, `loading.tsx`, and dedicated 404 copy in `not-found.tsx` (`FE-009`) | `FRONTEND ENGINEER` | None | Simulated route throw renders localized recovery UI with reset button |
| **ACT-P1-07** | Resolve `BE-PERM-01` (document & differentiate `UNVERIFIED_PROVIDER` vs `MISSING_CATEGORY` vs `READ_ONLY_GRANT`) | `BACKEND ENGINEER` | `Q-PO-004`, `Q-BE-004` | Matrix test (unverified/verified × partial/full) returns expected `200`/`403` messages |
| **ACT-P1-08** | Document clinical validation status, PHI redaction pipeline, Emergency 123 server SLA, and traceability fields (`AI-012`, `AI-013`, `AI-014`, `AI-016`) | `AI ENGINEER` + Legal/Clinical | `Q-AI-006..012` | Signed AI Safety Memo; unverified numbers removed from live UI |
| **ACT-P1-09** | Deliver missing Pharmacist/Admin auth frames, AI Light/Dark parity, role Nav/Footer standardization, and empty/error/`503` state specs (`DES-001..005`, `DES-009`) | `DESIGNER` | `Q-DES-001..010` | Approved Figma frames linked in canonical file `vKlQgpBzbeZrrwZOMhs9cG` |
| **ACT-P1-10** | Unblock live QA retest & execute full fresh E2E across `WF-1`, `WF-4`, `WF-7..17` (incl. Doctor→Pharmacist Rx dispense, uploads, AI, notifications) | `QA ENGINEER` | `ACT-P0-01`, `ACT-P1-01`, `ACT-P1-02`, `ACT-P1-03` | `18/18` workflows classified `LIVE VERIFIED` (or explicitly deferred with PO sign-off) |

### P2 — Required for Complete Workflows

| ID | Action | Owner | Dependencies | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **ACT-P2-01** | Unify `permissionLevel` (`"Read"`/`"ReadWrite"` vs `"View"`), align `DoctorChartModals` categories with `SimpleAccessRequestCard` / `13` tokens, and pass structured `categories` from `patient-medical-records-workspace.tsx` (`QA-005`, `QA-006`) | `FRONTEND ENGINEER` | `Q-PO-004`, `Q-QA-004` | Consistent payload across Patient, Doctor, and Pharmacist access requests |
| **ACT-P2-02** | Wire `AIAssistant/Sessions*` (5 endpoints) & `AccountService.uploadVerificationDocuments()` & `AttachmentsService.getAll/download/delete` (`QA-002`, `QA-004`, `QA-008`, `AI-011`) | `FRONTEND ENGINEER` | `BE-STR-02`, `ACT-P1-03` | Users can view/download/delete attachments, upload verification docs, and resume chat history |
| **ACT-P2-03** | Fix `tests/i18n.browser.mjs` (`?target=demo` flow, `QA-009`), un-ignore `/tests` in `.gitignore` (`QA-011`), fix `e2e-helpers.mjs` (`QA-013`), and add real runtime unit tests | `QA ENGINEER` + `FRONTEND ENGINEER` | `Q-QA-007` | `pnpm.cmd run test:e2e:i18n` exits `0` on fresh clone |
| **ACT-P2-04** | Fix `BE-AUTH-01` (allow 3–5 OTP attempts), `BE-002/003` (`ProcessDue` OpenAPI auth + EN localization), `BE-004` (HSTS/nosniff/XFO/Cache-Control), `BE-006/007` (OpenAPI hygiene + deprecate 5 aliases), `BE-009` (`Places` seed), `BE-010` (Rx line items), `AI-023` (`411` Delete) | `BACKEND ENGINEER` | `Q-BE-008..013` | Each issue passes targeted HTTP/OpenAPI verification |
| **ACT-P2-05** | Localize all AI screens (EN/AR + RTL) & resolve `bugs.md` #2 decision (Profile Photo in Registration) (`FE-013`, `FE-017`) | `FRONTEND ENGINEER` + `DESIGNER` | `Q-DES-012`, `Q-FE-003` | Complete Arabic RTL parity + clinical disclaimer on every AI surface |
| **ACT-P2-06** | Archive stale Figma duplicates (`tesst `, 19 loose frames), reconcile 3 file keys, unify dark surface token & font stack (`Inter` + `Cairo`) (`DES-007`, `DES-010`, `DES-012`) | `DESIGNER` | `Q-DES-001`, `Q-DES-004`, `Q-DES-008` | Single canonical Figma URL & clean design token JSON |
| **ACT-P2-07** | Align `AiOcrService` timeout (`45s` vs `180s`), add `429`/retry contract (`AI-017`), and document retention SLA (`AI-022`) | `SHARED / ARCHITECTURE` | `Q-AI-013`, `Q-AI-015` | Measured p95 latency SLO & documented retry/retention rules |
| **ACT-P2-08** | Remove duplicate legacy `AuthContext`/`RegisterForm` (`FE-014`), consolidate singular/plural routes (`FE-015`), and plan decomposition of top monoliths (`medical-info-panels.tsx` 2,676 lines, `dispense/page.tsx` 1,982 lines) (`FE-018`) | `FRONTEND ENGINEER` | `Q-FE-009`, `Q-FE-011` | Dead code removed; zero duplicate route/context exports |

### P3 — Improvements & Future Scope

| ID | Action | Owner | Dependencies | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| **ACT-P3-01** | Clean up 87 orphaned assets in `public/assets/ai/` (`AI-025`) | `FRONTEND ENGINEER` | `Q-AI-022` | Unused SVGs removed or wired |
| **ACT-P3-02** | Upgrade `ThemeProvider` to `useSyncExternalStore` + dynamic `colorScheme` (`FE-021`); retire 13 temporary login-fix comments (`FE-022`); update stale docs/comments (`FE-023`); parameterize `admin-console` URL (`FE-024`) | `FRONTEND ENGINEER` | Post-`BE-AUTH-02` | Clean hydration, zero stale comments, configurable `admin-console` |
| **ACT-P3-03** | Plan v2 REST normalization (`DELETE`/`PATCH`, consistent envelopes, JWT `iat`/`nbf`, `MedicalHistory` vs `PastMedicalHistory` split) (`BE-011..014`) | `BACKEND ENGINEER` + `SHARED / ARCHITECTURE` | `Q-BE-014` | Signed v2 API roadmap |
| **ACT-P3-04** | Notification polling/error rollback (`QA-010`) + evaluate future Push/SSE, ShareLinks, Audit Trail API, Lab Portal, Pharmacy Super Admin | `PRODUCT OWNER` + `FRONTEND ENGINEER` + `BACKEND ENGINEER` | Phase 2/3 roadmap | Scoped backlog items |
| **ACT-P3-05** | Resolve `Walk 5,000 Steps / EGP 10 Daily` (`364:4445`), Biometrics, & QR Emergency ID roadmap items (`Q-PO-015`) | `NEEDS DECISION` | Commercial/legal review | Explicitly kept or removed from Figma |

---

## 4. Mandatory Exit Criteria to Change Verdict

To move from **`NOT RELEASE READY`** → **`CONDITIONALLY READY`** or **`RELEASE READY`**, **100% of P0 actions** and **P1 items `ACT-P1-01..07` + `ACT-P1-10`** must pass independent live verification with zero P0/P1 regressions and no unaccepted safety/legal waivers.

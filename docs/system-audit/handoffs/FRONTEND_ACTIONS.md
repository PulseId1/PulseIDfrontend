# PulseID — Frontend Engineering Action Handoff

**Recipient:** Frontend Engineers (Next.js `16.4.6` App Router & `admin-console/`)  
**Date:** `2026-12-29` · **Version:** `1.0`  
**Build Baseline:** `48` `page.tsx` routes (`52/52` pages built, `typecheck` `0`, targeted `eslint` `0`)  
**Detailed Archive:** [`frontend/FRONTEND_ISSUES.md`](../frontend/FRONTEND_ISSUES.md) · [`qa/DEFECT_REGISTER.md`](../qa/DEFECT_REGISTER.md)

> **Already Fixed & Verified in Audit (Do NOT Redo):** `FE-011` (`bugs.md` #1 `quote-card-665.svg` ratio), `FE-012` (`bugs.md` #3 `StateCitySelector` `pe-10`), `FE-003` (5-digit Demo OTP `12345`), `FE-004` (`/pharmacist/patient/[id]` `useParams()` fallback), `FE-006` FE half (`statusCode` + AR `503` matcher), `FE-007` (`loginType` fallback), `FE-008` (`tryRefreshAccessToken` timeout + `lang`), `FE-025` (`403` error detail preserved), `FE-016` (object URL & timer cleanup), and `QA-005` (`"otc dispensing": "OTC"` alias).

---

## Summary of Assigned Items (`10` Total — `1` Security, `2` Bugs, `6` Integration Gaps, `1` Deferred)

| ID | Priority | Classification | Short Title | Status | Dependency |
| :--- | :---: | :--- | :--- | :---: | :--- |
| `FE-01` | **P0** | `CONFIRMED SECURITY ISSUE` | Guard/hide `/admin/ai` & `/ai/safety-states`; strip infra IDs & gate prod Demo | `VERIFIED` | `PD-01`, `PD-06`, `BE-07` |
| `FE-02` | **P0** | `CONFIRMED BUG` | Fix `UploadPrescriptionModal` bypass/`ocrError` save & fail-open `SUPPORTED_SPL` | `VERIFIED` | `AI-01` *(live E2E)* |
| `FE-03` | **P1** | `CONFIRMED INTEGRATION GAP` | Wire `/pharmacist/dispense` Confirm button to `POST /Pharmacy/Dispense` | `READY FOR QA` | `BE-08`, `PD-04` |
| `FE-04` | **P1** | `CONFIRMED INTEGRATION GAP` | Align AI DTOs/banner, drop `role`, pass `patientId`/`sessionId`, wire `Sessions*` | `READY FOR QA` | `PD-01`, `AI-01` |
| `FE-05` | **P1** | `CONFIRMED INTEGRATION GAP` | Remove hardcoded Doctor consent badge & Admin KPIs / fake `BloodType` probe | `VERIFIED` | `BE-07` |
| `FE-06` | **P2** | `CONFIRMED INTEGRATION GAP` | Unify access-request categories & `permissionLevel` across D/Ph forms | `READY FOR QA` | `PD-03` |
| `FE-07` | **P2** | `CONFIRMED BUG` | Fix `tests/i18n.browser.mjs`, un-ignore `/tests`, fix `e2e-helpers` | `READY FOR QA` | None |
| `FE-08` | **P2** | `CONFIRMED INTEGRATION GAP` | Wire `Attachments` R/D/Delete, fix dead `upload-report-modal`, wire Verify docs | `BLOCKED` | `BE-03` |
| `FE-09` | **P2** | `CONFIRMED INTEGRATION GAP` | Add `error.tsx`/`global-error.tsx`/`loading.tsx`, 404 copy, AI AR/RTL & disclaimers | `READY FOR QA` | `PD-05`, `DES-04` |
| `IMP-02` | **P3** | `IMPROVEMENT` | Cleanup: legacy `AuthContext`, `87` AI assets, route aliases, temp hooks, monoliths | `DEFERRED` | Post-RC1 |

---

## Section A — Confirmed Security & Clinical-Safety Bugs (`FE-01`, `FE-02`, `FE-07`)

### `FE-01` — Unprotected `/admin/ai` & `/ai/safety-states` + Production Demo Exposure
- **Priority:** `P0` · **Classification:** `CONFIRMED SECURITY ISSUE` · **Status:** `OPEN`
- **Problem:** `src/app/admin/ai/page.tsx` and `src/app/ai/safety-states/page.tsx` have **no `layout.tsx` and no `RoleGuard`** (`auth-context.tsx` supports only `patient`/`doctor`/`pharmacist`). Unauthenticated visitors can view internal Cloud Run revisions (`pulseid-api-00022-pgd`, etc.), GPU/model labels, and `pharmacist_review_queue.csv`. Additionally, `LoginForm.tsx:455-568` renders **"Explore Demo Mode"** buttons unconditionally in production builds (`FE-002`).
- **Actual Evidence:** Direct source audit (`src/app/admin/ai/page.tsx`, `src/features/ai/components/admin-ai-console.tsx:12-31`, `LoginForm.tsx:455-568`); [`FRONTEND_ISSUES.md`](../frontend/FRONTEND_ISSUES.md).
- **Expected Behavior:** Only authenticated Admins access `/admin/ai`; zero internal Cloud Run IDs/filenames in client bundles; Demo Mode buttons gated off in production builds (unless explicitly enabled by env flag).
- **Required Action:** (1) Immediately strip internal Cloud Run revisions, GPU specs, and CSV filenames from `AdminAiConsole`; (2) Add `RoleGuard`/layout once `PD-06`/`BE-07` confirm Admin role (or remove route to `admin-console/` if deferred); (3) Gate `LoginForm` Demo Mode section behind `NEXT_PUBLIC_ENABLE_DEMO_MODE === "true"` or `NODE_ENV !== "production"` per `PD-01`.
- **Dependencies:** `PD-01` (Demo Mode prod policy), `PD-06` + `BE-07` (Admin role).
- **Acceptance Criteria:** Unauthenticated/non-admin request to `/admin/ai` redirects or returns forbidden; prod build shows zero Demo buttons (unless flagged) and zero internal infra IDs in JS bundle.
- **Verification Method:** Unauthenticated browser check + `pnpm.cmd run build` bundle string grep.

---

### `FE-02` — Unsafe Live OCR Write Path & Fail-Open `"SUPPORTED_SPL"` Default
- **Priority:** `P0` · **Classification:** `CONFIRMED BUG` · **Status:** `OPEN`
- **Problem:**
  1. `src/features/patient/components/upload-prescription-modal.tsx:169-230` bypasses `POST /api/v1/OCR/ConfirmAndSave`, calling `PrescriptionService.createPrescription()` directly without confirmation checkbox or `ClinicalSafetyCheckResult`. If OCR fails (`ocrError` set), clicking Save writes the **error message string** into live `Prescription.note`!
  2. `PatientAiWorkspace` (`:120,220`), `DoctorAiWorkbench` (`:123`), and `PharmacistAiGate` (`:94`) default missing/unmapped `safetyState` to **`"SUPPORTED_SPL"`** — a dangerous fail-open clinical assurance badge.
- **Actual Evidence:** Source audit ([`AI_REQUIREMENTS_GAPS.md`](../ai/AI_REQUIREMENTS_GAPS.md) `AI-002`, `AI-004`).
- **Expected Behavior:** Failed OCR blocks Save completely; live OCR saves use `POST /api/v1/OCR/ConfirmAndSave` with explicit review checkbox; missing/unknown AI `status` renders a neutral **`"Unverified"`** warning badge.
- **Required Action:** (1) Disable Save when `ocrError` is set & require confirmation checkbox; route live save through `ConfirmAndSave` once `AI-01` confirms schema (add client MIME + 10MB validation too); (2) Replace all `"SUPPORTED_SPL"` defaults with `"UNVERIFIED"` / neutral warning state.
- **Dependencies:** `AI-01` for final `ConfirmAndSave` payload (error-block + fail-open removal have **zero dependency** — do immediately!).
- **Acceptance Criteria:** (1) Simulated OCR failure disables Save button and cannot call `Prescription/Create`; (2) Response with missing/unknown `status` never displays green `SUPPORTED_SPL`.
- **Verification Method:** Mocked unit/browser test simulating OCR `500`/`ocrError` and empty `status`.

---

### `FE-07` — Fix Failing `test:e2e:i18n`, Untracked `/tests` & `e2e-helpers.mjs`
- **Priority:** `P2` · **Classification:** `CONFIRMED BUG` · **Status:** `OPEN`
- **Problem:** `pnpm.cmd run test:e2e:i18n` (`tests/i18n.browser.mjs`) **fails (`EXIT=1`)** at line `231` timing out waiting for `/patient` because `LoginForm.tsx` ignores `?target=demo`. `.gitignore:72` excludes `/tests`, so fresh clones lose all test suites referenced in `package.json`. `tests/e2e-helpers.mjs:127,138` writes wrong key `pulseid_lang` (app reads `pulseid-language`) and skips `loading="lazy"` broken images.
- **Actual Evidence:** Executed `2026-12-28` ([`TEST_EXECUTION_REPORT.md`](../qa/TEST_EXECUTION_REPORT.md) §2).
- **Expected Behavior:** Official E2E test suite passes (`EXIT=0`) on clean clones and tests the real language storage key & all images.
- **Required Action:** Fix `i18n.browser.mjs` demo login navigation (or honor `?target=demo` only when Demo Mode is enabled); fix `e2e-helpers.mjs` key (`pulseid-language`) & lazy-image check; un-ignore `/tests` in `.gitignore` (keeping `scratch/` and `.env*` ignored); optionally add real behavioral unit tests alongside static regex checks in `api-services.test.mjs`.
- **Dependencies:** None (coordinate with QA for review).
- **Acceptance Criteria:** `pnpm.cmd run test:e2e:i18n` exits `0`; `git status` shows `tests/` trackable without `.env*`/secrets.
- **Verification Method:** Run `pnpm.cmd run test:e2e:i18n` and verify `EXIT=0`.

---

## Section B — Confirmed Integration Gaps (`FE-03` – `FE-06`, `FE-08`, `FE-09`)

### `FE-03` — Wire `/pharmacist/dispense` Live Confirm Action (`QA-001`)
- **Priority:** `P1` · **Classification:** `CONFIRMED INTEGRATION GAP` · **Status:** `BLOCKED`
- **Problem:** Clicking **Confirm Dispense** in Live Mode (`src/app/pharmacist/dispense/page.tsx:1822-1825`) shows a stale message falsely claiming Swagger v1 lacks a dispense endpoint and returns early. `PharmacyService.dispense()` (`POST /api/v1/Pharmacy/Dispense`) has **0 call sites** in `src/`.
- **Actual Evidence:** Source audit + `src/lib/i18n/dictionaries/pharmacist.ts:370,812`; [`DEFECT_REGISTER.md`](../qa/DEFECT_REGISTER.md) `QA-001`.
- **Expected Behavior:** Confirm Dispense invokes `POST /api/v1/Pharmacy/Dispense`, handles `200`/`400`/`403`/`409`, and updates Rx status persistently.
- **Required Action:** Wire button to `PharmacyService.dispense()` using the confirmed contract from `BE-08`/`PD-04`; remove stale `mutationUnavailable` copy in EN & AR.
- **Dependencies:** `BE-08` & `PD-04` (flat vs. line-item partial dispense payload).
- **Acceptance Criteria:** Live Pharmacist dispense sends `POST /api/v1/Pharmacy/Dispense`, updates status in `/pharmacist/prescriptions` & `/pharmacist/activities`, and persists across reload.
- **Verification Method:** Live E2E post-`BE-01` & `BE-04` (Doctor Rx → Pharmacist Dispense → Reload).

---

### `FE-04` — Align AI Services & DTOs With Live Swagger (`FE-005`, `AI-001`, `AI-005`, `AI-008`, `AI-011`)
- **Priority:** `P1` · **Classification:** `CONFIRMED INTEGRATION GAP` · **Status:** `BLOCKED`
- **Problem:** `src/lib/api/types.ts` sends undeclared `role` (`additionalProperties: false`), omits `sessionId`, and reads non-existent `safetyState`/`citations`/`emergencyTriggered`/`pipelineLatencyMs`/`fallbackUsed` instead of Swagger's `status`, `sources`, `warnings`, `clarificationQuestions`, `sessionId`, `sessionTitle`. `DoctorAiWorkbench` & `PharmacistAiGate` omit `patientId` in live `chat()`. `PatientAiWorkspace` drops `res.data.ocrResult` (table stays blank). `ConfirmAndSave` & `5` `Sessions*` endpoints are unwired. `BackendCompatibilityBanner` falsely claims Swagger lacks AI/OCR routes.
- **Actual Evidence:** `swagger_live.json` diff ([`AI_INTEGRATION_AUDIT.md`](../ai/AI_INTEGRATION_AUDIT.md) §1–2).
- **Expected Behavior:** Exact 1:1 DTO parity, `patientId` & `sessionId` sent on every role AI call, warnings/citations/OCR rows rendered live, `Sessions*` & `ConfirmAndSave` wired, banner updated/removed.
- **Required Action:** Sync `types.ts` & `ai-ocr-service.ts` to live Swagger (plus `AI-01` additions); require selected `patientId` in Doctor/Pharmacist AI before enabling composer; populate `items` from live `ocrResult`; wire `ConfirmAndSave` + `Sessions*` (pass `Content-Length: 0` if `BE-05` isn't fixed yet); update `BackendCompatibilityBanner`.
- **Dependencies:** `PD-01` (if AI ships in RC1), `AI-01`.
- **Acceptance Criteria:** Zero undeclared fields sent; live replies render `sources`, `warnings`, `clarificationQuestions`, and OCR items; chat history survives reload.
- **Verification Method:** Network payload inspection + live/mocked contract tests.

---

### `FE-05` — Remove Hardcoded Doctor Consent & Fake Admin Health Probe (`AI-007`, `FE-010`, `AI-026`)
- **Priority:** `P1` · **Classification:** `CONFIRMED INTEGRATION GAP` · **Status:** `OPEN`
- **Problem:** `DoctorAiWorkbench` (`:173-196`) hardcodes `"Consent Verified · Expires Dec 28, 2026"` even in live mode. `AdminAiConsole` (`:41`) calls `ReferenceService.getBloodTypes()` as a proxy for API health and renders hardcoded KPIs (`100%`, `13.06s`, `20,838`, `423 Cases`, `"All 4 Services Healthy"`) outside demo mode.
- **Actual Evidence:** Direct source audit ([`AI_REQUIREMENTS_GAPS.md`](../ai/AI_REQUIREMENTS_GAPS.md) `AI-007`, `AI-012`, `AI-026`).
- **Expected Behavior:** Live mode displays strictly real API state or an explicit `"Not Connected / Unavailable"` badge.
- **Required Action:** Read real `Requests`/consent expiry in `DoctorAiWorkbench` (or display `"Loaded from server permission"` if unavailable); point `AdminAiConsole` to `GET /api/v1/Health` (+ `/Health/Email` & `/Health/Storage` for Admin) and hide static benchmark KPIs in live mode.
- **Dependencies:** `BE-07` for Admin `/Health/{Email,Storage}` access.
- **Acceptance Criteria:** Zero hardcoded dates, approval counts, or `"All Healthy"` strings rendered in live mode.
- **Verification Method:** Live mode visual check with mocked `503`/empty health responses.

---

### `FE-06` — Unify Access-Request Categories & `permissionLevel` (`QA-005`, `QA-006`)
- **Priority:** `P2` · **Classification:** `CONFIRMED INTEGRATION GAP` · **Status:** `BLOCKED`
- **Problem:** `DoctorChartModals` exposes only `5` categories vs `9` in `SimpleAccessRequestCard` vs `13` in Swagger. `patient-medical-records-workspace.tsx:200-207` calls `RequestsService.create` without `categories` or `permissionLevel`. `pharmacist-patient-hub.tsx:250` sends `permissionLevel: "View"` whereas Doctor sends `"Read"`/`"ReadWrite"`. `RequestsService.update()` omits `normalizeRequestCategories()`.
- **Actual Evidence:** Source audit ([`DEFECT_REGISTER.md`](../qa/DEFECT_REGISTER.md) `QA-005`, `QA-006`; `"otc dispensing": "OTC"` alias already fixed).
- **Expected Behavior:** One shared category constant and `permissionLevel` enum across Patient, Doctor, and Pharmacist requests, normalized on both `create()` and `update()`.
- **Required Action:** Apply canonical category & `Read`/`ReadWrite` matrix from `PD-03` across all request forms and `RequestsService.update()`.
- **Dependencies:** `PD-03`.
- **Acceptance Criteria:** Every access request form submits valid allowlisted tokens + canonical `permissionLevel`; zero dropped categories.
- **Verification Method:** Payload inspection across Doctor & Pharmacist request flows.

---

### `FE-08` — Wire Attachments Read/Download/Delete & Verification Upload (`QA-002`, `QA-004`)
- **Priority:** `P2` · **Classification:** `CONFIRMED INTEGRATION GAP` · **Status:** `BLOCKED`
- **Problem:** `AttachmentsService.{getAll,download,delete}` have **0 UI call sites** (upload-only UI). `upload-report-modal.tsx` renders an inert `<input type="file">` with no handler or submit button. `AccountService.uploadVerificationDocuments()` has **0 UI call sites**.
- **Actual Evidence:** Codebase grep + source audit ([`DEFECT_REGISTER.md`](../qa/DEFECT_REGISTER.md) `QA-002`, `QA-004`).
- **Expected Behavior:** Users can list, download, and delete uploaded attachments; Doctors/Pharmacists can upload verification documents from profile; zero dead upload modals.
- **Required Action:** Wire `getAll`/`download`/`delete` into record detail views; fix or remove `upload-report-modal.tsx`; wire `uploadVerificationDocuments()` into clinician profiles; unify `ApiClient.getBlob()` error/lang handling (`FE-008` remainder).
- **Dependencies:** `BE-03` (storage `500` fix).
- **Acceptance Criteria:** Authenticated upload → list → download → delete works in UI for Labs/Radiology/Diagnoses & clinician verification docs.
- **Verification Method:** Live E2E post-`BE-03`.

---

### `FE-09` — App Router Error/Loading Boundaries & AI Localization/Disclaimers (`FE-009`, `FE-017`, `AI-018`)
- **Priority:** `P2` · **Classification:** `CONFIRMED INTEGRATION GAP` · **Status:** `OPEN`
- **Problem:** Zero `error.tsx`, `global-error.tsx`, or `loading.tsx` files exist anywhere in `src/app/`; `not-found.tsx` shows generic `unexpectedError`. All `src/features/ai/components/*` strings are hardcoded English (no AR/RTL dictionary), and clinical disclaimers are missing from `PatientAiWorkspace`, `DoctorAiWorkbench`, `PharmacistAiGate`, and `AIAssistantModal`.
- **Actual Evidence:** App Router inventory & component audit ([`FRONTEND_ARCHITECTURE.md`](../frontend/FRONTEND_ARCHITECTURE.md) §2.2–2.3).
- **Expected Behavior:** Graceful localized crash/loading/404 boundaries across all routes; EN/AR + RTL AI screens and visible non-diagnostic disclaimers on every AI surface.
- **Required Action:** Add `error.tsx`, `global-error.tsx`, `loading.tsx`, and 404 dictionary text immediately; add AI i18n dictionary + approved EN/AR disclaimer banners once `PD-05`/`DES-04` sign off (if AI ships in RC1).
- **Dependencies:** `PD-05` (disclaimer wording), `DES-04` (RTL/state visuals).
- **Acceptance Criteria:** Thrown error displays recovery UI with reset button; switching to `عربي` renders AI views in RTL with zero hardcoded English clinical warnings.
- **Verification Method:** Manual thrown-error check + `ar`/`en` Edge visual QA.

---

## Section C — Deferred Frontend Improvements (`DEFERRED` — Post-RC1)

- **`IMP-02` (P3, `IMPROVEMENT`, `DEFERRED`):** Delete orphaned legacy `src/features/auth/context/AuthContext.tsx` & `RegisterForm.tsx` (`FE-014`), remove/wire `87` orphaned files in `public/assets/ai/` (`AI-025`), consolidate duplicate singular/plural routes (`/patient/doctor*`, `/doctor/patients*`, `/auth/info`) + add `/patient/pharmacists` (`FE-015`), retire `13` `// TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX` comments (`FE-022`), migrate `ThemeProvider` to `useSyncExternalStore` + dynamic `colorScheme` (`FE-021`), parameterize `admin-console` URL (`FE-024`), tighten `normalizeSuccessResponse` (`FE-020`), add notifications polling/error rollback (`QA-010`), update stale `AGENTS.md`/comments (`FE-023`), address `registerPatient` silent defaults (`FE-019`), and decompose top monoliths (`medical-info-panels.tsx` `2,676` lines, `pharmacist/dispense/page.tsx` `1,982` lines, `ClinicianRegisterWizard.tsx` `1,386` lines — `FE-018`).

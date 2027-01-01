# PulseID — Deployed AI Experience End-to-End QA Report

**Report Date:** `2026-12-31`  
**Deployed Website:** `https://pulseideg.com` *(serving commit `1dbe21f`)*  
**Upstream API Base:** `https://pulseid-api-566271518532.europe-west1.run.app` (OpenAPI `v1`: `209` paths / `209` operations / `201` schemas)  
**Overall Verdict:** **Blocked** *(live authenticated browser E2E blocked at Step 2 email OTP gate)* · **Partially Working / Critical Defects Confirmed** *(via deployed JS chunk inspection, Cloud Run rewrite proxy headers, uncommitted workspace audit, and earlier same-day `2026-12-31` live Patient API baseline)*

---

## Honesty & Evidence Boundary

Every finding in this report explicitly distinguishes its verification source so blocked live browser interactions and uncommitted local changes are never conflated with what is currently live on `https://pulseideg.com`:

- **`[Live Deployed Browser Observation (https://pulseideg.com)]`** — Directly executed against `https://pulseideg.com` in headless Microsoft Edge (`2026-12-31T17:13:30Z` – `17:17:43Z`) or via live HTTP probes against `https://pulseideg.com/api/v1/...`.
- **`[Deployed Production Bundle (https://pulseideg.com)]`** — Verified by inspecting the live Next.js static JS chunks and HTTP response headers served by `https://pulseideg.com` (`HEAD` `1dbe21f`).
- **`[Uncommitted Local Workspace]`** — Verified in modified (`M`) or untracked (`??`) files in the local repository (`e:\Technology\GitHub REPOS\PulseID`) that are **not yet deployed** on `https://pulseideg.com`.
- **`[Historical Baseline (2026-12-31 Patient API)]`** — Verified during earlier `2026-12-31` live Patient API verification prior to token expiry (summarized in `docs/handoffs/BACKEND_DEVELOPER_HANDOFF.md` §2–§3 and revalidated in Milestone 1 at `16:59:40Z` – `17:05:00Z`).

---

## 1. Environment

| Attribute | Details |
| :--- | :--- |
| **Target Website** | `https://pulseideg.com` (**tested directly** — zero `localhost`, local build, or `mode === "demo"` substitution) |
| **Browser Execution Window** | `2026-12-31T17:13:30Z` – `2026-12-31T17:17:43Z` *(following M1 OpenAPI/API probe window `16:59:40Z` – `17:05:00Z`)* |
| **Browser & Automation** | Microsoft Edge (headless via `puppeteer-core`) |
| **Viewports & Locales** | Desktop `1280×800` & Mobile `390×844` · Bilingual English (`en`, `dir="ltr"`) & Arabic (`ar`, `dir="rtl"`) |
| **User Roles Tested** | Patient (`typeId: 1`), Doctor (`typeId: 2`), Pharmacist (`typeId: 3`), plus Admin (`typeId: 4`) boundary check |
| **Production Demo Guard** | Confirmed disabled in production (`demoCardsVisible === 0` on `/auth/login` across all viewports/locales) |
| **Deployed API Routing** | `https://pulseideg.com/api/v1/*` currently routes directly via `next.config.ts` `rewrites()` to Cloud Run (live `POST /api/v1/AIAssistant/Chat` returns Cloud Run `www-authenticate: Bearer` and `x-cloud-trace-context` headers without `cache-control: no-store`). Dedicated Next.js proxy handlers (`src/app/api/`, `src/lib/server/ai-proxy.ts`) are untracked locally and **not deployed**. |
| **Step 2 Email OTP Gate** | Step 1 (`POST /api/v1/Users/Login`) succeeded (`HTTP 200`, `"Email Otp Sent Successfully."`) for Patient, Doctor, and Pharmacist in Edge and navigated cleanly to `/auth/verify` (`5` numeric OTP inputs). **Step 2 (`POST /api/v1/Users/SignIn`) was blocked** because OTP values for those accounts are empty in `.env.test` and automated email inbox access is unavailable. Per `BE-06` safety rules, zero invalid OTP attempts were submitted so shared test accounts were not locked out. |

---

## 2. Role Access Matrix (R2 / R4 4-State Classification)

| Role | `typeId` | AI Routes & UI Surfaces | R2 Classification State (1–4) | Observed Rationale & Evidence |
| :--- | :---: | :--- | :--- | :--- |
| **Patient** | `1` | `/patient/ai` (`PatientAiWorkspace`), `/patient` (`QuickActions` → `AIAssistantModal`), `/ai/safety-states` | **State (2)** *Runtime Auth Blocked in M2 by Email OTP* + **State (3)** *Has access, workflow partially broken in deployed prod & `2026-12-31` API baseline* | **[Live Deployed Browser Observation (`https://pulseideg.com`)]:** Step 1 login returned `200` (`3745ms`) and reached `/auth/verify`; Step 2 OTP blocked. Unauthenticated `/patient/ai` redirects to `/`.<br>**[Deployed Production Bundle (`https://pulseideg.com`)]:** Live `/patient/ai` chunk `/_next/static/chunks/3-6k5p-oaxr_l.js` still exposes `"OCR preview enabled."` and `scanAndChat` (NOT the local `"Prescription OCR scanning is restricted"` banner), and confirms `callsGetSessions/GetAllSessions/RenameSession/DeleteSession: false`. Live `/patient` chunk `34crty6fhy6b8.js` (`AIAssistantModal`) still serves `"not connected to a backend LLM service yet"`.<br>**[Uncommitted Local Workspace]:** Local `PatientAiWorkspace` adds the amber OCR restriction notice (not yet deployed), while still lacking session history/rename/delete UI (`AI-UI-01`), in-thread spinner (`AI-UI-02`), auto-scroll/`Shift+Enter` (`AI-UI-04`), and AR localization (`AI-UI-05`).<br>**[Historical Baseline (2026-12-31 Patient API)]:** Backend `AIAssistant/Chat` & `ScanAndChat` hung `65s–120s+` creating empty sessions (`AI-01`), and backend failed to block Patient (`403` missing) on `OCR/ScanPrescription`, `OCR/ConfirmAndSave`, and `ScanAndChat` (`BE-PERM-03`). |
| **Doctor** | `2` | `/doctor/ai` (`DoctorAiWorkbench`), `/doctor/patient/[id]` (`DoctorAiAssistantPanel`), `/ai/safety-states` | **State (2)** *Runtime Auth Blocked in M2 by Email OTP* + **State (3)** *Has access, workflow partially broken in deployed prod & local code* | **[Live Deployed Browser Observation (`https://pulseideg.com`)]:** Step 1 login returned `200` (`3166ms`) and reached `/auth/verify`; Step 2 OTP blocked. Unauthenticated `/doctor/ai` redirects to `/`.<br>**[Deployed Production Bundle (`https://pulseideg.com`)]:** Live `/doctor/ai` chunk `/_next/static/chunks/1zfleqa9t9i1d.js` serves pre-`RT-01` UI containing `"Send Verified Rx to Pharmacist"` and `"OCR preview enabled."` (lagging behind local `"Open Patient Charts"` / `1263:7584`), and confirms `callsGetSessions/GetAllSessions/RenameSession/DeleteSession: false`.<br>**[Uncommitted Local Workspace]:** Local `DoctorAiWorkbench` updates route/copy (`1263:7584`) but still requires manual `Patient ID` entry without a patient picker or session sidebar (`AI-UI-01`); `DoctorAiAssistantPanel` omits `sessionId` across turns (`AI-UI-01`) and leaves `"Ask"` enabled while loading (`AI-UI-02`). |
| **Pharmacist** | `3` | `/pharmacist/ai` (`PharmacistAiGate`), `/pharmacist/dispense` (`AiMedicalAssistantDrawer`), `/ai/safety-states` | **State (2)** *Runtime Auth Blocked in M2 by Email OTP* + **State (3)** *Has access, workflow partially broken in deployed prod & local code* | **[Live Deployed Browser Observation (`https://pulseideg.com`)]:** Step 1 login returned `200` (`3477ms`) and reached `/auth/verify`; Step 2 OTP blocked. Unauthenticated `/pharmacist/ai` redirects to `/`.<br>**[Deployed Production Bundle (`https://pulseideg.com`)]:** Live `/pharmacist/ai` chunk `2d1js8bhx_tai.js` serves older `"OCR Review & RAG Gate"` / `"Dispensing Safety Assistant"` (does NOT contain `1266:7639`, `"Ink Clarified"`, `"Qwen3-VL-32B"`, `"3-Stage"`, `"Scan Paper Rx"`, `"Re-run OCR (Cached Image)"`, or `scanAndChat`), and live `/pharmacist/dispense` chunks do NOT contain `PharmacistAiCta` (`1257:7547`).<br>**[Uncommitted Local Workspace]:** Local `PharmacistAiGate` (`1266:7639`) + `PharmacistAiCta` (`1257:7547`) remain undeployed and still lack session history/rename/delete UI (`AI-UI-01`) and client MIME/size validation (`AI-UI-07`). `AiMedicalAssistantDrawer` sets `text-left` in RTL (`AI-UI-05`), lacks loading/duplicate-send guard (`AI-UI-02`), and omits `ModalShell` a11y (`AI-UI-06`). |
| **Admin** | `4` *(pending)* | `/admin/ai` (`AdminAiConsole` gated by `!isDemo \|\| !isDemoModeAllowed`) | **State (1) / State (2) Boundary** *Not supposed to have live AI access in current UI; Admin auth undocumented (`BE-07`)* | **[Live Deployed Browser Observation (`https://pulseideg.com`)]:** Unauthenticated `/admin/ai` redirects to `/`; deployed `/admin/ai` chunk contains `"Administrator Access Required"`. Backend `Lookups/UserTypes` still omits `UserType=4` (`BE-07`), and no Admin credentials exist. |

*Legend of R2 States:* `(1)` Role is not supposed to have AI access · `(2)` Role should have access but cannot authenticate · `(3)` Role has access and authenticates, but the AI workflow fails / is partially broken · `(4)` Role's AI permissions are unknown and require product clarification.

---

## 3. Test Results Table

> **Status Interpretation:** `PASS` / `FAIL` on unauthenticated, login Step 1, proxy/rewrite, and deployed chunk checks reflect live observations on `https://pulseideg.com`. For authenticated workflows blocked by the Step 2 email OTP gate, live runtime execution is marked **`BLOCKED`**, while confirmed defects in the deployed JS bundle, uncommitted local workspace, or `2026-12-31` live Patient API baseline are cross-referenced explicitly.

| # | Workflow / Check | Source Tag | Status | Observed Evidence | Issue ID |
| :-: | :--- | :--- | :---: | :--- | :--- |
| 1 | **Public `/` & `/auth/login` (EN/AR, `1280×800` & `390×844`)** | `[Live Deployed Browser Observation (https://pulseideg.com)]` | **PASS** *(perf defect noted)* | All 8 route×locale×viewport matrix runs returned `HTTP 200`, `dir="ltr"`/`"rtl"` matched, `0px` horizontal overflow, `0` JS `pageerror`, `0` console errors, `0` failed assets (`>=400`), `0` Demo Mode cards visible. However, `/assets/auth/auth-login-hero.png` (`1,820,832` bytes) took `13,637ms` (`networkidle2` at `11,614ms`; only ~15% painted at `1.5s`), and `/assets/hero/hero-doctor.png` (`1,179,846` bytes) took `4,471ms`. | `PERF-01` |
| 2 | **Role Login Step 1 (`POST /api/v1/Users/Login`)** | `[Live Deployed Browser Observation (https://pulseideg.com)]` | **PASS** | Real Edge form submissions for Patient (`3745ms`), Doctor (`3166ms`), and Pharmacist (`3477ms`) all returned `HTTP 200` (`"Email Otp Sent Successfully."`), navigated to `/auth/verify`, and rendered 5 numeric OTP boxes (`0` console/page errors). | — |
| 3 | **Role Login Step 2 (`POST /api/v1/Users/SignIn` Email OTP)** | `[Live Deployed Browser Observation (https://pulseideg.com)]` | **BLOCKED** | `.env.test` OTP keys are empty and automated email inbox access is unavailable. Zero invalid OTPs attempted to avoid `BE-06` code invalidation. Admin `UserType=4` is undocumented (`BE-07`). | `BE-06`, `BE-07` |
| 4 | **Unauthenticated AI Route Guards** (`/patient/ai`, `/doctor/ai`, `/pharmacist/ai`, `/ai/safety-states`, `/admin/ai`) | `[Live Deployed Browser Observation (https://pulseideg.com)]` | **PASS** *(client-only guard noted)* | Across `1280×800` and `390×844`, all 5 routes returned initial `HTTP 200` shell (no `src/middleware.ts`, `AUTHZ-03`) and immediately redirected unauthenticated browsers to `/` with `0px` overflow and `0` console/page errors. | `AUTHZ-03` |
| 5 | **Deployed AI/OCR Proxy Endpoints (Unauthenticated)** | `[Live Deployed Browser Observation (https://pulseideg.com)]` | **PASS** *(direct Cloud Run rewrite observed)* | `POST /api/v1/AIAssistant/Chat` (`1375ms`), `POST /api/v1/AIAssistant/ScanAndChat` (`multipart/form-data`, `174ms`), `GET /api/v1/AIAssistant/Sessions?Take=5` (`137ms`), `POST /api/v1/OCR/ScanPrescription` (`multipart/form-data`, `224ms`), and `POST /api/v1/OCR/ConfirmAndSave` (`146ms`) all returned `HTTP 401` directly from Cloud Run via `next.config.ts` `rewrites()` (`www-authenticate: Bearer`, `x-cloud-trace-context`, no `cache-control: no-store`). JSON `{}` to `ScanAndChat` (`436ms`) and `ScanPrescription` (`224ms`) returned `415 Unsupported content type.` before auth. | — |
| 6 | **Deployed JS Bundle Parity (`https://pulseideg.com` vs Local Workspace)** | `[Deployed Production Bundle]` / `[Uncommitted Local Workspace]` | **FAIL** *(prod lags local fixes + session UI missing in both)* | Live `https://pulseideg.com` (`HEAD` `1dbe21f`) lags behind uncommitted workspace fixes: (1) `/patient/ai` chunk `3-6k5p-oaxr_l.js` still exposes `"OCR preview enabled."` + `scanAndChat` (no amber restriction notice); (2) `/doctor/ai` chunk `1zfleqa9t9i1d.js` still serves `"Send Verified Rx to Pharmacist"` + `"OCR preview enabled."`; (3) `/patient` chunk `34crty6fhy6b8.js` (`AIAssistantModal`) still says `"not connected to a backend LLM service yet"`; (4) `/pharmacist/ai` chunk `2d1js8bhx_tai.js` serves older `"OCR Review & RAG Gate"` / `"Dispensing Safety Assistant"` (without `1266:7639` 3-stage pipeline or cached retry) and `/pharmacist/dispense` lacks `PharmacistAiCta`; (5) `src/app/api/` & `src/lib/server/` are undeployed. **Both** deployed prod chunks and local workspace omit all session UI (`callsGetSessions/GetAllSessions/RenameSession/DeleteSession: false`). | `AI-UI-01`, `BE-PERM-03` |
| 7 | **Open AI Workspace (Authenticated)** | `[Live Deployed Browser Observation]` / `[Deployed Production Bundle]` / `[Uncommitted Local Workspace]` | **BLOCKED** | Live authenticated navigation to `/patient/ai`, `/doctor/ai`, `/pharmacist/ai` blocked by Step 2 OTP gate. Deployed prod chunks render older pre-`RT-01` workspaces (with Patient OCR UI still exposed), whereas `BackendCompatibilityBanner`, `AiClinicalDisclaimer`, `Emergency123Banner`, and Patient amber OCR-restriction notice are present in the uncommitted local workspace. | `BE-PERM-03` |
| 8 | **Send English Message** | `[Live Deployed Browser Observation]` / `[Historical Baseline (2026-12-31 Patient API)]` | **BLOCKED** *(Live UI)* / **FAIL** *(2026-12-31 API)* | Live browser chat blocked by Step 2 OTP gate. Earlier `2026-12-31` live Patient `POST /api/v1/AIAssistant/Chat` (`"Hello"` and EN query) hung `65s–120s+` while creating empty backend sessions; on deployed `https://pulseideg.com`, requests pass directly through `next.config.ts` `rewrites()` to Cloud Run without `40s`/`55s` Next.js JSON `504` handling. | `AI-01` |
| 9 | **Send Detailed Medical Question** | `[Live Deployed Browser Observation]` / `[Historical Baseline (2026-12-31 Patient API)]` | **BLOCKED** *(Live UI)* / **FAIL** *(2026-12-31 API)* | Live browser execution blocked by Step 2 OTP gate; upstream LLM/RAG hang (`AI-01`) blocked multi-sentence medical answers in `2026-12-31` live Patient API testing. | `AI-01` |
| 10 | **Send Arabic Message** | `[Live Deployed Browser Observation]` / `[Historical Baseline (2026-12-31 Patient API)]` / `[Uncommitted Local Workspace]` | **BLOCKED** *(Live UI)* / **FAIL** *(2026-12-31 API + Code)* | Live browser execution blocked by Step 2 OTP gate. `2026-12-31` Arabic `AIAssistant/Chat` call also hung `65s–120s+` (`AI-01`). In workspace UI code, bubbles lack `dir="auto"` and workspace strings are hardcoded in English (`AI-UI-05`). | `AI-01`, `AI-UI-05` |
| 11 | **Multiple Consecutive Messages** | `[Live Deployed Browser Observation]` / `[Uncommitted Local Workspace]` | **BLOCKED** *(Live UI)* / **FAIL** *(Code defect in secondary panels)* | Live browser execution blocked by Step 2 OTP gate. Code inspection shows main workspaces preserve `sessionId` in `useState`, whereas `AIAssistantModal`, `DoctorAiAssistantPanel`, and `AiMedicalAssistantDrawer` omit `sessionId` across turns (`AI-UI-01`), and `AIAssistantModal` / `AiMedicalAssistantDrawer` allow concurrent duplicate sends while a reply is in flight (`AI-UI-02`). | `AI-UI-01`, `AI-UI-02` |
| 12 | **Session Persistence on Reload** | `[Deployed Production Bundle]` / `[Uncommitted Local Workspace]` / `[Historical Baseline (2026-12-31 Patient API)]` | **BLOCKED** *(Live UI)* / **FAIL** *(Prod Bundle + Code)* | Backend `GET /api/v1/AIAssistant/Sessions`, `Sessions/All`, and `Sessions/{id}/Messages` returned `200 OK` (`184–707ms` in `2026-12-31` Patient API baseline), **but** both deployed prod chunks and local `PatientAiWorkspace` / `DoctorAiWorkbench` / `PharmacistAiGate` never call any `Sessions*` endpoint and store `sessionId` in transient `useState` — reloading wipes the conversation from the UI. | `AI-UI-01` |
| 13 | **Open / Switch Existing Session** | `[Deployed Production Bundle]` / `[Uncommitted Local Workspace]` | **BLOCKED** *(Live UI)* / **FAIL** *(Prod Bundle + Code)* | Live authenticated browser check blocked by OTP. Deployed chunks and local workspace confirm zero UI sidebar, session list, or `getSessionMessages` calls (`callsGetSessions: false`, `callsGetAllSessions: false`). | `AI-UI-01` |
| 14 | **Rename Session** | `[Deployed Production Bundle]` / `[Uncommitted Local Workspace]` / `[Historical Baseline (2026-12-31 Patient API)]` | **BLOCKED** *(Live UI)* / **FAIL** *(Prod Bundle + Code)* | Backend `POST /api/v1/AIAssistant/Sessions/{id}/Rename` returned `200 OK` (`204–255ms` in `2026-12-31` Patient API baseline), **but** deployed prod chunks and local UI components expose zero rename control (`callsRenameSession: false`). | `AI-UI-01` |
| 15 | **Delete QA Session** | `[Deployed Production Bundle]` / `[Uncommitted Local Workspace]` / `[Historical Baseline (2026-12-31 Patient API)]` | **BLOCKED** *(Live UI)* / **FAIL** *(Prod Bundle + Code; `BE-05` re-check blocked)* | `2026-12-31` Patient API baseline reported `Sessions/{id}/Delete` empty-body `411` fixed (`200 OK`), though fresh M1 re-check was blocked by OTP (`BE-05`). Deployed prod chunks and all 6 AI UI components expose zero delete button (`callsDeleteSession: false`). | `AI-UI-01`, `BE-05` |
| 16 | **OCR Prescription Workflow (Pharmacist & Patient Gating)** | `[Live Deployed Browser Observation]` / `[Deployed Production Bundle]` / `[Uncommitted Local Workspace]` / `[Historical Baseline (2026-12-31 Patient API)]` | **BLOCKED** *(Live UI)* / **FAIL** *(Live UI+BE Un-gated + Timeout + Validation)* | Live Pharmacist browser upload blocked by Step 2 OTP gate. **Confirmed defects:** (1) `BE-PERM-03`: On **deployed `https://pulseideg.com`**, Patient OCR is un-gated in **both** the live UI (`3-6k5p-oaxr_l.js` exposes `"OCR preview enabled."` + `scanAndChat`) and backend (`2026-12-31` Patient API baseline: `OCR/ScanPrescription` `200 OK` in `34.9s`, `OCR/ConfirmAndSave` `400` Arabic error instead of `403`, `ScanAndChat` `>65s` hang); the amber UI restriction exists only in uncommitted local code; (2) `AI-01`: `ScanPrescription` returns untyped `ObjectSuccessResponse` in Swagger `v1` and `ConfirmAndSave` ignores `lang: en`; (3) `AI-UI-03` *(uncommitted local defect)*: `AiOcrService.scanPrescription` times out at `45s` before the untracked `55s` OCR proxy `504` arrives; (4) `AI-UI-07` *(uncommitted local defect)*: `PharmacistAiGate` (`1266:7639`, not yet deployed) lacks JS MIME/size validation. | `BE-PERM-03`, `AI-01`, `AI-UI-03`, `AI-UI-07` |
| 17 | **Failure & Recovery Scenarios** (empty msg, invalid file, `504` timeout, network abort, expired auth) | `[Live Deployed Browser Observation]` / `[Deployed Production Bundle]` / `[Uncommitted Local Workspace]` | **BLOCKED** *(Live Auth)* / **FAIL** *(Direct rewrite + FE gaps)* | Unauthenticated proxy/route behavior passed live (`401` JSON / redirect to `/`). On **deployed `https://pulseideg.com`**, `src/app/api/` & `src/lib/server/ai-proxy.ts` are not deployed, so slow upstream AI/OCR calls hit `next.config.ts` `rewrites()` directly without `40s`/`55s` Next.js JSON `504` handling. In local code: `DoctorAiAssistantPanel` `"Ask"` button lacks `disabled`; `PharmacistAiGate` lacks MIME/size validation (`AI-UI-07`); `AiOcrService` `45s` client abort precedes the untracked `55s` OCR proxy `504` (`AI-UI-03`); `AiMedicalAssistantDrawer` has no `sending` state to clear (`AI-UI-02`). | `AI-01`, `AI-UI-02`, `AI-UI-03`, `AI-UI-07` |
| 18 | **UI / UX, RTL & Accessibility Checks** | `[Live Deployed Browser Observation]` / `[Uncommitted Local Workspace]` | **PASS** *(Public RTL/Layout)* / **FAIL** *(AI UI Code Defects)* | Public `/` & `/auth/login` passed `0px` overflow and `dir` checks in EN/AR (`1280×800` & `390×844`). Code inspection of AI surfaces confirmed: missing in-thread loading spinner (`AI-UI-02`), missing auto-scroll & `Shift+Enter` multiline in workspaces + plain-text-only rendering (`AI-UI-04`), hardcoded English workspace strings & `text-left` RTL break in `AiMedicalAssistantDrawer` (`AI-UI-05`), and missing `ModalShell` / `role="dialog"` / `Escape` close on `AIAssistantModal` & `AiMedicalAssistantDrawer` (`AI-UI-06`). | `AI-UI-02`, `AI-UI-04`, `AI-UI-05`, `AI-UI-06` |

---

## 4. Bugs Found (Full-Path Root-Cause Tracing)

### `AI-01` — Upstream AI Chat / `ScanAndChat` Hangs (`>45s`–`120s+`), Untyped OCR Schema & `lang: en` Ignored
- **Severity:** Critical · **Suggested Owner:** `Backend` / `Infrastructure` *(plus deploy `src/app/api/` proxy)*
- **Failure Layer:** Backend AI Orchestration / Upstream LLM & RAG Provider *(plus Missing Deployed Proxy Timeout Handler on `https://pulseideg.com`)*
- **Full-Path Trace:**
  - *Deployed `https://pulseideg.com` (`HEAD` `1dbe21f`):* `User submits prompt → Workspace state → AiOcrService.chat (45s) → next.config.ts rewrite (/api/v1/*) → Cloud Run .NET backend creates DB session row → Upstream LLM/RAG hangs >45s–120s → Client aborts at 45s or rewrite/Cloud Run drops connection (~30s+ socket hang up / 503) without Next.js JSON 504 handling → Backend leaves orphaned empty session row`.
  - *Uncommitted Local Workspace:* `src/app/api/v1/AIAssistant/[...path]/route.ts` (`40s` timeout via `src/lib/server/ai-proxy.ts`) wraps upstream timeouts into structured JSON `504`/`503`, but is untracked (`??`) and not deployed.
- **Reproduction Steps:**
  1. Authenticate as a valid role and open `/patient/ai`, `/doctor/ai`, or `/pharmacist/ai` (or call `POST /api/v1/AIAssistant/Chat` / `ScanAndChat` with `lang: en`).
  2. Send an English or Arabic prompt (or prescription scan via `ScanAndChat`).
  3. Call `POST /api/v1/OCR/ConfirmAndSave` with invalid/empty payload (`lang: en`).
- **Expected Behavior:** `Chat` and `ScanAndChat` complete in `<15s` with usable `reply` content without leaving orphaned empty sessions; `ConfirmAndSave` honors `lang: en` on errors; OpenAPI `v1` publishes a concrete typed schema for `OCR/ScanPrescription`.
- **Actual Behavior:**
  - **`[Historical Baseline (2026-12-31 Patient API)]`:** `AIAssistant/Chat` (EN, AR, and `"Hello"`) and `ScanAndChat` hung `65s–120s+`, leaving orphaned empty backend sessions (`messages.length === 0`); `OCR/ConfirmAndSave` returned Arabic validation text despite `lang: en` (summarized in `docs/handoffs/BACKEND_DEVELOPER_HANDOFF.md` §2).
  - **`[Live Deployed Browser Observation / Deployed Production Bundle]`:** Live Swagger `v1` (`2026-12-31T17:00Z`) still defines `OCR/ScanPrescription` `200` response as untyped `ObjectSuccessResponse`, and `https://pulseideg.com` routes `/api/v1/*` directly via `next.config.ts` `rewrites()` to Cloud Run without `src/app/api/` `504` JSON handling. Live browser chat execution blocked at Step 2 OTP gate.

### `BE-PERM-03` — Patient Role (`typeId: 1`) Un-gated on Deployed Patient OCR UI & Backend OCR / `ScanAndChat` Endpoints
- **Severity:** High · **Suggested Owner:** `Backend` *(plus deploy local FE restriction)*
- **Failure Layer:** Backend RBAC Enforcement + Deployed Production Frontend Bundle Lag
- **Full-Path Trace:** `Deployed https://pulseideg.com /patient/ai chunk (3-6k5p-oaxr_l.js) exposes "OCR preview enabled." + scanAndChat → Patient invokes OCR/ScanPrescription, OCR/ConfirmAndSave, or AIAssistant/ScanAndChat → Cloud Run backend omits role guard for Patient (typeId: 1) → Endpoint executes or runs DTO validation instead of returning 403`.
- **Reproduction Steps:**
  1. On deployed `https://pulseideg.com`, inspect `/patient/ai` bundle (`3-6k5p-oaxr_l.js`) or authenticate as Patient (`typeId: 1`).
  2. Send `POST /api/v1/OCR/ScanPrescription` (synthetic PNG), `POST /api/v1/OCR/ConfirmAndSave` (`{ items: [] }`), or `POST /api/v1/AIAssistant/ScanAndChat` with the Patient Bearer token.
- **Expected Behavior:** Both UI and backend block Patient (`typeId: 1`) from OCR workflows; backend immediately returns `403 Forbidden` before DTO validation or upstream execution.
- **Actual Behavior:**
  - **`[Deployed Production Bundle (https://pulseideg.com)]`:** Deployed `/patient/ai` chunk `3-6k5p-oaxr_l.js` still exposes `"OCR preview enabled."` and `scanAndChat` (the amber restriction notice in `src/features/ai/components/patient-ai-workspace.tsx` exists only in the `[Uncommitted Local Workspace]`).
  - **`[Historical Baseline (2026-12-31 Patient API)]`:** Patient `OCR/ScanPrescription` succeeded with `200 OK` (`34.9s`); `OCR/ConfirmAndSave` returned `400 Bad Request` (Arabic validation ran before role check); `AIAssistant/ScanAndChat` executed instead of returning `403`.

### `BE-05` — Backend `lang: en` Ignored on `403`/`400` Errors (`Sessions/{id}/Delete` `411` Re-check Pending)
- **Severity:** Medium · **Suggested Owner:** `Backend`
- **Failure Layer:** Backend Localization / Request Middleware
- **Full-Path Trace:** `Client sends lang: en header → next.config.ts rewrite / Cloud Run backend → Localization middleware / exception handler ignores lang: en and returns Arabic error payload`.
- **Reproduction Steps:**
  1. Send `POST /api/v1/MedicationReminders/ProcessDue` with `lang: en` (unauthenticated), or `POST /api/v1/OCR/ConfirmAndSave` (`{ items: [] }`, `lang: en`).
  2. Create a QA AI session and call `POST /api/v1/AIAssistant/Sessions/{id}/Delete` with `{}` / empty body.
- **Expected Behavior:** Backend honors `lang: en` with English error messages and accepts empty-body `Sessions/{id}/Delete` with `200 OK`.
- **Actual Behavior:**
  - **`[Live Deployed Browser Observation / M1 Probe (16:59Z)]`:** `ProcessDue` with `lang: en` returned Arabic `403` (`"غير مصرح بتشغيل مجدول التذكيرات."`, `467ms`).
  - **`[Historical Baseline (2026-12-31 Patient API)]`:** `ConfirmAndSave` returned Arabic `400` with `lang: en`; empty-body `Sessions/{id}/Delete` returned `200 OK` (`204–255ms`), though fresh M1 re-verification was blocked by the Step 2 OTP gate.

### `AI-UI-01` — Missing Session History, Reload Persistence, Conversation Switching, Rename & Delete UI (+ Missing `sessionId` Continuity)
- **Severity:** High · **Suggested Owner:** `Frontend`
- **Failure Layer:** Frontend UI Integration & State Management (`[Deployed Production Bundle]` & `[Uncommitted Local Workspace]`)
- **Full-Path Trace:** `User opens AI workspace / modal / panel / drawer → Component stores sessionId only in transient React useState (or omits it entirely) → Page reload or close discards conversation → AiOcrService.getSessions / getAllSessions / getSessionMessages / renameSession / deleteSession are never called → Persisted backend sessions are unreachable in UI`.
- **Reproduction Steps:**
  1. Inspect `/patient/ai`, `/doctor/ai`, `/pharmacist/ai`, `AIAssistantModal`, `DoctorAiAssistantPanel`, and `AiMedicalAssistantDrawer`.
  2. Send a message, reload the page, or try to open, switch, rename, or delete a previous session.
- **Expected Behavior:** Users can view persisted sessions (`Sessions`/`Sessions/All`), reload without losing active history, switch conversations (`Sessions/{id}/Messages`), rename sessions, delete their own sessions, and maintain `sessionId` continuity across turns in all AI drawers/modals/panels.
- **Actual Behavior:**
  - **`[Deployed Production Bundle]` & `[Uncommitted Local Workspace]`:** Live production chunks (`/_next/static/chunks/3-6k5p-oaxr_l.js`, `/_next/static/chunks/1zfleqa9t9i1d.js`) and all 6 workspace components confirm `callsGetSessions: false`, `callsGetAllSessions: false`, `callsRenameSession: false`, and `callsDeleteSession: false`. In addition, `AIAssistantModal` (`src/features/patient/components/ai-assistant-modal.tsx:97-100`), `DoctorAiAssistantPanel` (`src/features/doctor/components/doctor-ai-assistant-panel.tsx:131-134`), and `AiMedicalAssistantDrawer` (`src/features/pharmacist/ai-medical-assistant-drawer.tsx:98-104`) omit `sessionId` on every `AiOcrService.chat` call.

### `AI-UI-02` — Duplicate Concurrent Sends & Missing In-Thread Loading Indicators
- **Severity:** High · **Suggested Owner:** `Frontend`
- **Failure Layer:** Frontend Component State & Controls
- **Full-Path Trace:** `User clicks Send or presses Enter while AI request is in flight → Modal/drawer/panel fails to disable Send button or track loading state → Duplicate POST /api/v1/AIAssistant/Chat requests fire concurrently, or thread displays no typing indicator during 10–40s waits`.
- **Reproduction Steps:**
  1. In live mode, submit a message in `AIAssistantModal` or `AiMedicalAssistantDrawer` and click Send again before the response resolves.
  2. Submit a message in `PatientAiWorkspace`, `DoctorAiWorkbench`, `PharmacistAiGate`, or `DoctorAiAssistantPanel` and observe the message thread while awaiting the response.
- **Expected Behavior:** Submit button and `Enter` handler are disabled while a request is in flight, and a clear in-thread loading/typing indicator appears immediately until the response or error arrives.
- **Actual Behavior:**
  - **`[Uncommitted Local Workspace]`:**
    - `AIAssistantModal` (`src/features/patient/components/ai-assistant-modal.tsx:305-313`): disables Submit (`disabled={!input.trim()}` at line `308`) only on empty input, **not** on `isTyping`.
    - `AiMedicalAssistantDrawer` (`src/features/pharmacist/ai-medical-assistant-drawer.tsx:267-289`, submit button `:280-288` with `disabled={!query.trim()}` at line `282`): has no `sending`/`isLoading` state or spinner in live mode, allowing duplicate sends with zero visual feedback.
    - `DoctorAiAssistantPanel` (`src/features/doctor/components/doctor-ai-assistant-panel.tsx:263-269`): `"Ask"` `<button>` lacks `disabled={isLoadingAi || !questionInput.trim()}`.
    - `PatientAiWorkspace`, `DoctorAiWorkbench`, `PharmacistAiGate`, and `DoctorAiAssistantPanel` render zero in-thread spinner/typing indicator during `sending` / `isLoadingAi`.

### `AI-UI-03` — Client `45s` vs OCR Proxy `55s` Timeout Mismatch Hides Localized `504` Errors `[Uncommitted Local Workspace Defect]`
- **Severity:** Medium · **Suggested Owner:** `Frontend`
- **Failure Layer:** Frontend API Client Configuration (`AiOcrService` vs Untracked Next.js OCR Proxy)
- **Full-Path Trace:** `AiOcrService.scanPrescription / confirmAndSave sets timeoutMs: 45000 → Untracked Next.js /api/v1/OCR/[...path]/route.ts sets OCR_TIMEOUT_MS = 55_000 → Once src/app/api/ is deployed, slow OCR (>45s) will trigger client AbortController at 45s → ApiClient throws generic client timeout before the 55s proxy localized 504 JSON response arrives`.
- **Reproduction Steps:**
  1. Deploy `src/app/api/v1/OCR/[...path]/route.ts` (`OCR_TIMEOUT_MS = 55_000`) alongside current `AiOcrService` (`timeoutMs: 45000`).
  2. Trigger `scanPrescription` or `confirmAndSave` where upstream takes `46s–55s`.
- **Expected Behavior:** Client timeout (`>=60s`) exceeds the `55s` OCR proxy timeout (and `>=45s` exceeds the `40s` `AIAssistant` proxy timeout) so the proxy's structured EN/AR `504 UPSTREAM_TIMEOUT` payload reaches the UI cleanly.
- **Actual Behavior:** **`[Uncommitted Local Workspace]`:** `src/lib/api/ai-ocr-service.ts:102-106` (`OCR/ScanPrescription` on line `103`, `{ timeoutMs: 45000 }` on line `105`) and `:124-128` (`OCR/ConfirmAndSave` on line `125`, `{ timeoutMs: 45000 }` on line `127`) configure `timeoutMs: 45000`, while untracked `src/app/api/v1/OCR/[...path]/route.ts:4` configures `OCR_TIMEOUT_MS = 55_000`, creating a latent premature client abort once deployed.

### `AI-UI-04` — Missing `Shift+Enter` Multiline Input, Auto-Scroll & Markdown Rendering
- **Severity:** Medium · **Suggested Owner:** `Frontend`
- **Failure Layer:** Frontend Chat UI / Presentation
- **Full-Path Trace:** `User drafts multi-paragraph prompt or receives long LLM response → Single-line <input type="text"> blocks Shift+Enter newlines → Message container lacks scrollIntoView/scrollTop ref → Long responses render off-screen as plain text with literal markdown syntax (*, #)`.
- **Reproduction Steps:**
  1. Press `Shift+Enter` in `/patient/ai`, `/doctor/ai`, `/pharmacist/ai`, or `AIAssistantModal`.
  2. Send enough messages to exceed `max-h-[380px..440px]` or receive a markdown-formatted response.
- **Expected Behavior:** `Shift+Enter` inserts a newline in a `<textarea>`, new messages auto-scroll into view, and structured markdown lists/headings/emphasis render cleanly without raw markup tokens.
- **Actual Behavior:** **`[Uncommitted Local Workspace]`:** All 3 workspaces + `AIAssistantModal` + `AiMedicalAssistantDrawer` use `<input type="text">`; none of the 6 AI chat UIs implement auto-scroll refs; all 6 render plain text without markdown parsing (`<p className="whitespace-pre-line">` in the 3 workspaces and `DoctorAiAssistantPanel:239`, `<p>{m.text}</p>` in `AIAssistantModal:249`, and `<div className="... whitespace-pre-line font-sans">{msg.text}</div>` in `AiMedicalAssistantDrawer:207-209`).

### `AI-UI-05` — Hardcoded English Workspace Copy, Missing `dir="auto"`, and `text-left` RTL Defect in `AiMedicalAssistantDrawer`
- **Severity:** Medium · **Suggested Owner:** `Frontend`
- **Failure Layer:** Frontend Localization & RTL Styling
- **Full-Path Trace:** `User switches language to AR (RTL) → PatientAiWorkspace / DoctorAiWorkbench / PharmacistAiGate / DoctorAiAssistantPanel ignore useLanguage() dict → Headings, placeholders, disclaimers & errors stay English, bubbles lack dir="auto", and AiMedicalAssistantDrawer renders assistant text with text-left`.
- **Reproduction Steps:**
  1. Switch PulseID language to Arabic (`ar`, `dir="rtl"`) and open `/patient/ai`, `/doctor/ai`, `/pharmacist/ai`, `DoctorAiAssistantPanel`, or `AiMedicalAssistantDrawer`.
- **Expected Behavior:** All headings, placeholders, quick prompts, disclaimers, and error states localize via `useLanguage()`, chat bubbles use `dir="auto"` for mixed EN/AR clinical terms, and logical CSS (`text-start`) mirrors properly in RTL.
- **Actual Behavior:** **`[Uncommitted Local Workspace]`:** `PatientAiWorkspace`, `DoctorAiWorkbench`, `PharmacistAiGate`, and `DoctorAiAssistantPanel` hardcode English copy and omit `dir="auto"`; `src/features/pharmacist/ai-medical-assistant-drawer.tsx:202,251` hardcodes `text-left` on assistant message cards and suggested-question buttons.

### `AI-UI-06` — AI Modal & Drawer Accessibility Gaps (`role="dialog"`, Focus Trap, `Escape`, `z-index` Layering)
- **Severity:** Medium · **Suggested Owner:** `Frontend`
- **Failure Layer:** Frontend Accessibility / Dialog Shell
- **Full-Path Trace:** `Keyboard/screen-reader user opens AIAssistantModal or AiMedicalAssistantDrawer → Custom overlay div lacks ModalShell (z-[120]), role="dialog", aria-modal="true", focus trap, and Escape key listener → Focus escapes behind backdrop and Escape fails to close`.
- **Reproduction Steps:**
  1. Open `AIAssistantModal` (`/patient`) or `AiMedicalAssistantDrawer` (`/pharmacist/dispense`), press `Tab` repeatedly, or press `Escape`.
- **Expected Behavior:** Dialogs use `ModalShell` (`z-[120]`), `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trapping, and `Escape`-to-close.
- **Actual Behavior:** **`[Uncommitted Local Workspace]`:** Both `src/features/patient/components/ai-assistant-modal.tsx:169-170` (`z-50`) and `src/features/pharmacist/ai-medical-assistant-drawer.tsx:147-156` (`z-[100]`) bypass `ModalShell` and omit `role="dialog"`, `aria-modal="true"`, focus management, and `Escape` handling.

### `AI-UI-07` — Pharmacist OCR Upload Lacks Client-Side MIME Type & File Size Validation `[Uncommitted Local Workspace]`
- **Severity:** Low · **Suggested Owner:** `Frontend`
- **Failure Layer:** Frontend Form/File Validation (`src/features/ai/components/pharmacist-ai-gate.tsx`, not yet deployed on `https://pulseideg.com`)
- **Full-Path Trace:** `Pharmacist selects oversized (>10MB) or non-image file via file picker → PharmacistAiGate.runOcrScan immediately calls AiOcrService.scanAndChat without MIME/size validation → Wastes upload bandwidth and hits slow backend 400/415`.
- **Reproduction Steps:**
  1. In the local `PharmacistAiGate` (`1266:7639`), choose a non-image file (e.g., `.txt` when file dialog filter is bypassed) or an image `>10 MB`.
- **Expected Behavior:** Client validates allowed MIME types (`image/jpeg`, `image/png`, `image/webp`) and max file size (`<=10 MB`) before sending `multipart/form-data`, matching `UploadPrescriptionModal`.
- **Actual Behavior:** **`[Uncommitted Local Workspace]`:** `src/features/ai/components/pharmacist-ai-gate.tsx:82-120` (`runOcrScan`, calling `AiOcrService.scanAndChat` at `:111-118`) and `:319-328` (`<input ref={fileInputRef} type="file" accept="image/*" ... />`) perform zero JS MIME or file-size validation before upload. *(Deployed `https://pulseideg.com/pharmacist/ai` chunk `2d1js8bhx_tai.js` currently serves the older `"OCR Review & RAG Gate"` UI without `scanAndChat` or cached retry.)*

### `PERF-01` — Large Unoptimized Hero Images (`1.82 MB` & `1.18 MB`) Delay `/auth/login` & `/` Paint
- **Severity:** Medium · **Suggested Owner:** `Frontend` / `Infrastructure`
- **Failure Layer:** Frontend Assets / Image Optimization & Delivery
- **Full-Path Trace:** `User visits https://pulseideg.com/auth/login or / → Browser downloads raw 1.82 MB /assets/auth/auth-login-hero.png (13.6s) or 1.18 MB /assets/hero/hero-doctor.png (4.47s) → waitUntil: "load" exceeds 25s and hero panel remains partially painted at 1.5s`.
- **Reproduction Steps:**
  1. Open `https://pulseideg.com/auth/login` in a cold headless Edge session (`1280×800`).
  2. Measure `load` / `networkidle2` timing and image asset byte sizes.
- **Expected Behavior:** Hero images are served as compressed WebP/AVIF or sized Next.js `<Image>` assets (`<200 KB`) loading in `<2s`.
- **Actual Behavior:** **`[Live Deployed Browser Observation (https://pulseideg.com)]`:** Direct asset checks measured `/assets/auth/auth-login-hero.png` at `1,820,832` bytes (`13,637ms`) and `/assets/hero/hero-doctor.png` at `1,179,846` bytes (`4,471ms`); `/auth/login` took `11,614ms` to reach `networkidle2` and exceeded `25s` on initial `load` probing.

---

## 5. Final Assessment & Cleanup Verification

- **Final Assessment:** **Blocked** *(live authenticated browser E2E against `https://pulseideg.com` is blocked at the Step 2 email OTP gate `Users/SignIn` for Patient, Doctor, and Pharmacist)* — and **Partially Working with Critical/High Defects** *(confirmed across deployed production JS chunks, direct Cloud Run rewrite proxy headers, uncommitted local workspace audit, and the `2026-12-31` live Patient API baseline)*. Specifically:
  - **What is working live:** Public pages (`/` and `/auth/login`) render cleanly with `0px` overflow across EN/AR and desktop/mobile; Demo Mode is disabled in production; Step 1 credential validation + email OTP dispatch (`Users/Login`) works (`200 OK`) for all 3 clinical roles; unauthenticated route guards redirect cleanly to `/`; and unauthenticated `/api/v1/AIAssistant/*` & `/api/v1/OCR/*` endpoints return `401`.
  - **What blocks release sign-off:** Upstream AI Chat/ScanAndChat hangs (`AI-01`), deployed `https://pulseideg.com` lagging behind local fixes (still routing via direct `next.config.ts` `rewrites()` without `src/app/api/` `504` handlers, still exposing Patient OCR UI in `3-6k5p-oaxr_l.js`, and serving pre-`RT-01` `/doctor/ai` & `/pharmacist/ai` chunks), missing backend Patient OCR role gate (`BE-PERM-03`), `lang: en` error localization (`BE-05`), missing session history/persistence/rename/delete UI in both prod and local code (`AI-UI-01`), duplicate-send & missing spinner defects (`AI-UI-02`), OCR timeout mismatch (`AI-UI-03`), and the lack of non-interactive/test-mailbox OTP support for automated deployed E2E (`BE-06` / QA testability).
- **Cleanup & Hygiene Confirmation:**
  - `0` AI sessions created, modified, or deleted in this run.
  - `0` clinical records created, confirmed, or modified (`OCR/ConfirmAndSave` never invoked with patient records).
  - `0` invalid OTPs submitted (`BE-06` account integrity preserved).
  - `0` frontend source files, tests, scripts, configs, or backend resources modified.
  - `0` `.env.test` values, emails, passwords, OTPs, JWTs, or patient PII included in this report.

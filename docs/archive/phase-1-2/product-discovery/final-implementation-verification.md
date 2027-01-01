# PulseID — Final Implementation Verification Report

**Audit Date:** 2026-12-17  
**Workspace:** `e:\Technology\GitHub REPOS\PulseID` (Branch: `demo/patient-doctor`)  
**Target API:** `https://pulseid-api-566271518532.europe-west1.run.app` (`Clincs Plus API V1`, Swagger `v1`, `147` documented endpoints)  
**Audit Policy:** Strictly read-only inspection of application code (`src/**`, `next.config.ts`, etc.). Active Next.js dev server (`PID 7588` on port `3000`) was preserved untouched throughout verification. No destructive backend operations were performed on real accounts or records.

---

## 1. Git and Change Inspection

Running `git status --short` and `git diff --stat` against `HEAD` (`demo/patient-doctor`) shows:

- **Modified tracked files:** `65` files (`7,219 insertions(+)`, `2,686 deletions(-)`).
- **Untracked additions:** `28` new files/directories (`public/assets/figma/updates/`, `src/app/patient/access-requests/history/`, `src/app/patient/pharmacist/`, `src/app/patient/pharmacists/`, `src/features/patient/components/access-requests/history-detail-modals.tsx`, `src/features/patient/components/doctor-view/{visit-details-modal.tsx,visit-medication-modal.tsx}`, `src/features/patient/components/medical-info/{add-allergy-modal.tsx,add-chronic-condition-modal.tsx,add-surgery-modal.tsx,allergies-panel.tsx,chronic-conditions-panel.tsx,medications-panel.tsx,surgeries-panel.tsx}`, `src/features/patient/components/profile/account-settings-section.tsx`, `src/features/patient/components/records/{add-diagnosis-modal.tsx,add-lab-test-modal.tsx,add-radiology-modal.tsx,create-prescription-modal.tsx,diagnosis-card.tsx,lab-test-card.tsx,prescription-details-modal.tsx,prescriptions-panel.tsx,radiology-card.tsx}`, `src/lib/i18n/dictionaries/{patient-medical-info.ts,patient-otc-records.ts,patient-profile-delete.ts,patient-visits-history.ts}`).

### Unexpected Changes, Dead Code & Duplicated Implementations

| Category | Location | Observation | Impact |
| :--- | :--- | :--- | :--- |
| **Unexpected / Incidental Diff** | `.gitignore` | Added `todo` at line 70 (ignores local `todo/` directory). | Low — prevents committing `todo/todo.md`, leaves diff dirty if unintentional. |
| **Unexpected / Incidental Diff** | `next.config.ts` | Added `allowedDevOrigins: ["192.168.169.1", "127.0.0.1", "localhost"]`. | Intentional for LAN dev testing; keep if LAN dev access is desired. |
| **Unexpected / Incidental Diff** | `src/app/awards/page.tsx` | Refactored `export function AwardsPage()` + `export default AwardsPage;` into `export default function AwardsPage()` (`4` lines). | Low — functionally identical, outside `todo.md` scope. |
| **Orphaned / Dead Legacy Component** | `src/features/patient/components/medical-info/medical-info-panels.tsx` (`2,676` lines) | Still present in tree and modified (`+336` lines earlier), but has **zero imports** in the codebase after replacement by the 4 modular panels (`chronic-conditions-panel.tsx`, `allergies-panel.tsx`, `surgeries-panel.tsx`, `medications-panel.tsx`). | Code bloat / maintenance hazard (duplicated panel logic). |
| **Orphaned / Dead Legacy Component** | `src/features/patient/components/doctor-view/prescriptions-tests-tab.tsx` (`473` lines) | Retains internal export `PrescriptionsTestsTab`, unused after removal from `src/app/patient/doctors/[id]/page.tsx`. | Dead code (kept after removing the 3rd doctor tab per `todo.md`). |
| **Orphaned / Unused Modal Export** | `src/features/patient/components/patient-health-info-modal.tsx` (`542` lines) | Exported via `src/features/patient/index.ts`, unused by `src/app/patient/medical-info/page.tsx` or other pages. | Dead export. |
| **Partially Superseded Hook/Modal Path** | `src/features/patient/hooks/use-medical-info.ts` (`handleAddItem`) & `src/features/patient/components/medical-info/add-medical-item-modal.tsx` | `AddChronicConditionModal`, `AddAllergyModal`, and `AddSurgeryModal` replaced generic modal usage for 3 tabs, while `medications` on `src/app/patient/medical-info/page.tsx` still uses `AddMedicalItemModal` + `useMedicalInfo.handleAddItem`. `useMedicalInfo.handleAddItem` still keeps branches for `chronic`, `allergies`, and `surgeries` that are no longer invoked by `medical-info/page.tsx`. | Minor dead-branch duplication. |
| **Route Alias Forwarding** | `src/app/patient/doctor/[id]/page.tsx`, `src/app/patient/doctor/page.tsx`, `src/app/patient/pharmacist/[id]/page.tsx` | Thin 1-line re-exports forwarding singular routes (`/patient/doctor/[id]`, `/patient/pharmacist/[id]`) to plural canonical pages (`../../doctors/[id]/page`, `../../pharmacists/[id]/page`). | Safe alias wrappers (not duplicated business logic). |
| **Agent Config Preparation** | `.agents/agents/*.md` | All 6 files exist (`api-specialist.md`, `architect.md`, `code-reviewer.md`, `frontend-engineer.md`, `qa-engineer.md`, `ui-ux-reviewer.md`). | Gitignored via `.agents/` rule. |

---

## 2. Static Verification

Executed directly in `e:\Technology\GitHub REPOS\PulseID`:

```powershell
pnpm.cmd run typecheck
pnpm.cmd run lint
pnpm.cmd run test:i18n
```

| Check | Command | Exit Code | Result Summary |
| :--- | :--- | :---: | :--- |
| **TypeScript Typecheck** | `tsc --noEmit` | `0` | **PASS** — `0` errors. |
| **ESLint** | `eslint` | `0` | **PASS (with warnings)** — `0` errors, `34` warnings (`@next/next/no-img-element`, 3 `@typescript-eslint/no-unused-vars`, 2 `react-hooks/exhaustive-deps`, 1 unused eslint-disable). |
| **i18n Automated Suite** | `node --test tests/i18n.test.mjs` | `0` | **PASS** — `5` passed, `0` failed, `0` skipped (`2743.86ms`). Verified English/Arabic dictionary key parity, unique glossary terms, RTL direction helpers, localized backend reference fallbacks, and storage persistence. |

<details>
<summary>Notable ESLint warnings in modified patient/pharmacist files</summary>

- `src/app/pharmacist/prescriptions/page.tsx:281`: `React Hook useEffect has a missing dependency: 'language'` (`react-hooks/exhaustive-deps`).
- `src/features/patient/components/recent-medical-activity.tsx:222`: `React Hook useEffect has a missing dependency: 'dict'` (`react-hooks/exhaustive-deps`).
- `src/lib/api/patient-service.ts:41`: `'_options' is defined but never used` (`@typescript-eslint/no-unused-vars`).
- `src/app/pharmacist/otc/page.tsx:138, 236` and `src/features/patient/components/dicom-viewer-modal.tsx:537, 670`: `<img>` elements flagged by `@next/next/no-img-element`.

</details>

---

## 3. Production Build (Isolated Execution)

To verify `next build` without corrupting or disrupting the live `next dev` process (`PID 7588`, `.next/dev`), the exact current workspace source (excluding `.next`, `node_modules`, `.git`) was copied via `robocopy` to an isolated temporary directory (`E:\_pulseid-build-tmp`), installed cleanly from the local pnpm store (`pnpm.cmd install --offline --frozen-lockfile --ignore-scripts`), and compiled with `pnpm.cmd run build` (clearing local IDE HTTP proxy environment variables so Turbopack could fetch `Inter`, `IBM Plex Sans Arabic`, and `Space Grotesk` from `fonts.googleapis.com`).

> **Environment Note (Proxy Behavior):** When local MITM proxy env vars (`http_proxy` / `https_proxy` / `HTTP_PROXY` / `HTTPS_PROXY`) are active in the shell, Turbopack's Rust font loader fails TLS handshake to `fonts.googleapis.com`. With proxy env vars unset (`""`), `next build` fetches Google Fonts directly (`HTTP 200`) and completes cleanly.

| Build Stage | Result | Timing |
| :--- | :--- | :--- |
| `nextConfig` load (`cacheComponents: true`, `partialPrefetching: true`) | ✓ Passed | `94ms` |
| Turbopack production compile (`Next.js 16.4.6`) | ✓ Compiled successfully | `71s` |
| Build TypeScript validation | ✓ Finished | `41s` |
| Static page generation (`45/45` routes) | ✓ Generated (`45/45`) | `4.2s` |
| **Overall Exit Code** | **`0`** | **`0` errors, `0` build warnings** |

All `43` routes (`36` `○ Static` and `7` `◐ Partial Prerender` routes across `45/45` static generation tasks) built cleanly (`/doctor/patient/[id]`, `/doctor/patients/[id]`, `/patient/doctor/[id]`, `/patient/doctors/[id]`, `/patient/pharmacist/[id]`, `/patient/pharmacists/[id]`, `/pharmacist/patient/[id]`).

---

## 4. Browser Regression (`EN/AR × Desktop/Mobile`)

Executed headless Microsoft Edge (`puppeteer-core`) against the running dev server (`http://127.0.0.1:3000`) in Demo Sandbox mode across **all 4 matrices**:
- `en-desktop` (`1280×800`, `lang="en"`, `dir="ltr"`)
- `en-mobile` (`390×844`, `lang="en"`, `dir="ltr"`)
- `ar-desktop` (`1280×800`, `lang="ar"`, `dir="rtl"`)
- `ar-mobile` (`390×844`, `lang="ar"`, `dir="rtl"`)

*Script notes during initial run triage:* First run had test-script selector/hydration issues (`pulseid_language` vs `"pulseid-language"`, Pharmacist email-default tab on login, `"Upload Report"` header button on `/patient/records`, `[data-node-id="973:5474"] > div` card container). Those script selectors were corrected and re-executed cleanly in full (`issues=0, screenshots=0`).

### Coverage & Pass Matrix

| Feature Area Verified | EN Desktop (`1280×800`) | EN Mobile (`390×844`) | AR Desktop (`1280×800`) | AR Mobile (`390×844`) | Key Observations |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Email Registration Entry & Verify OTP** (`/auth/register`, `/auth/register/info`, `/auth/verify`) | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | Empty-email validation alert renders; valid email redirects to `/auth/register/info?email=...`; profile image `<input type="file">` present; `/auth/verify` empty OTP submit shows alert; `0px` horizontal overflow. |
| **Patient Profile & Delete Account Confirmation** (`/patient/profile`) | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | Avatar `+` edit badge (`971:5815`) present; `Delete Account` (`1004:6637`) opens confirmation modal (`536×395` EN / `536×339` AR desktop; `358×411` EN / `358×367` AR mobile); closes cleanly on `Escape` and `Cancel`. |
| **Access Request History** (`/patient/access-requests/history`) | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | Renders `4` decided cards (`[data-node-id="973:5474"] > div`); search query `"Laila"` filters to `1` card; `View permission` popup opens & closes on `Escape`; `REASON FOR ACCESS` popup opens & closes on `Escape`; doctor card links to `/patient/doctors/dr-laila-mostafa`. |
| **Doctor Overview & Follow-up Tabs** (`/patient/doctors/[id]`) | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | Exactly **2 tabs** rendered (`Doctor Overview` / `نظرة عامة على الطبيب`, `Follow-up` / `المتابعة`); medical records tab removed; Follow-up tab (`583:6260`) renders cleanly in EN & AR; `0px` overflow. |
| **Visit Details & Medication Popup** (`/patient/doctors/[id]`) | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | `View Details` opens `VisitDetailsModal` (`999:14365`); clicking prescribed medication opens nested `VisitMedicationModal` (`583:6370`) above it cleanly; Escape closes nested modal first cleanly. |
| **Lab, Radiology & Diagnosis Modals** (`/patient/records?tab=labs\|radiology\|diagnoses`) | ✅ Pass | ⚠️ Tall mobile dialog | ✅ Pass | ⚠️ Tall mobile dialog | All 3 modals (`1005:7617`, `1005:8213`, `1005:8810`) open, validate required fields (`input:invalid`), have **zero internal nested scrollbars** (`innerScrollables: []`, `overflowY: 0`), and `overflowX: 0`. Note: on `390×844` mobile, `AddDiagnosisModal` height (`~850px`) exceeds `844px` viewport height (`fitsViewportHeight: false`, `top: 16, bottom: 866`), relying on backdrop vertical scroll (`overflow-y-auto`). |
| **Patient OTC Records & Pharmacist History** (`/patient/records?tab=otc`, `/patient/pharmacists/[id]`) | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | Renders `3` OTC cards; links cleanly to `/patient/pharmacists/mariam-adel-pharmd` with `0px` overflow in LTR & RTL. |
| **Medical Info: Chronic, Allergies, Surgeries, Medications** (`/patient/medical-info`) | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | All 4 panels (`999:11877`, `1004:5970`, `999:13165`, `567:2348`) render cleanly with `0px` overflow. Chronic (`999:12085`), Allergy (`1004:6244`), Surgery (`999:13353`), and Medication modals open and validate required inputs cleanly; edit trigger verified. |
| **Pharmacist OTC Dispensing** (`/pharmacist/otc`) | ✅ Pass | ✅ Pass | ✅ Pass | ✅ Pass | Clicking acknowledge button (`652:2622`) + `Review Safety Clearance` opens safety modal in all 4 matrices with `0px` horizontal overflow. *(See UI/functional gaps below regarding static Paracetamol card & RTL icon.)* |

### Console, Network & Layout Telemetry Findings

- **Page Errors (`uncaught`):** `0` across all 4 matrices.
- **Failed Network Requests / HTTP `>= 400` in Demo E2E:** `0` across all 4 matrices.
- **Horizontal Overflow (`scrollWidth > innerWidth`):** `0px` overflow on every audited screen in EN/LTR and AR/RTL across Desktop (`1280×800`) and Mobile (`390×844`).
- **Dev-Mode Next.js 16 Console Errors (`10–12` per matrix):**
  `Error: Route "/patient/...": Could not validate that a segment in your UI has instant navigation.`
  Observed on `/patient`, `/patient/profile`, `/patient/access-requests/history`, `/patient/doctors/[id]`, `/patient/records`, `/patient/pharmacists/[id]`, `/patient/medical-info`, and `/pharmacist/otc`. Triggered in Next.js `16.4.6` dev mode by `cacheComponents: true` + `partialPrefetching: true` (`next.config.ts`) on dynamic/client segments without Suspense/static instant-navigation wrappers. Does not crash rendering or block `next build`.
- **UI Functional/Styling Defects Found by Inspection:**
  1. **Pharmacist OTC (`/pharmacist/otc`):**
     - `src/app/pharmacist/otc/page.tsx:284`: Medication heading is hardcoded as `"Paracetamol 500 mg"` rather than reflecting `searchQuery`, and `medRemoved` hides/restores that single hardcoded card (`searchQuery` only displays in toast and `OTCService.create({ name: searchQuery || ... })`).
     - `src/app/pharmacist/otc/page.tsx:315, 331`: `<ChevronDown className="... right-4 ...">` uses physical `right-4` instead of RTL-aware `end-4`.
  2. **Patient Profile Avatar Live Upload:** `PatientAvatar` upload works in Demo Mode, whereas Live Mode immediately displays a `blocked` banner because `POST /api/v1/Patient/Update` only accepts JSON (`UserAddUpdateDTO`).
  3. **Patient Medications Modal:** `Current Medications` (`567:2348`) has a new card layout (`MedicationsPanel`), while clicking Add/Edit still opens the legacy generic 2-field `AddMedicalItemModal` instead of a dedicated Figma modal with dosage/frequency/instructions inputs.

---

## 5. Live Mode Audit

Every feature was traced end-to-end across `UI -> hook -> API service -> endpoint -> request payload -> response parsing` and cross-checked against live `https://pulseid-api-566271518532.europe-west1.run.app/swagger/v1/swagger.json` plus safe unauthenticated runtime probes.

### Safe Live Runtime Probes Observed

- **Passed (`200 OK`):** `GET /api/v1/Countries/GetAll`, `GET /api/v1/States/GetAll`, `GET /api/v1/Citys/GetAll`, `GET /api/v1/BloodType/GetAll`. *(Note: DB still contains placeholder/sparse test rows: `Countries[0].nameEn = "string"`, `Citys[0].nameEn = "ff"`, `BloodType[0].nameEn = "C"`, and `StateId=2` has `0` cities.)*
- **Auth Login Reachable (`400: user not found` with CORS):** `POST /api/v1/Users/Login` with unknown credentials returned `400 {"code":404,"error":"user not found"}` with `Access-Control-Allow-Origin: http://localhost:3000`.
- **Blocked on Live Backend (`500` / SQL Server `error: 35`):**
  - `POST /api/v1/Registration/Registration`: Returned **`HTTP 500`** (`content-length: 0`, missing `Access-Control-Allow-Origin`, `~15.3s` timeout on 4 of 5 attempts) across all 5 payload variants tested (`StateId=2`, seeded `CountryId=1/StateId=1/CityId=2/BloodTypeId=2`, no FKs, `GenderTypeId=1` only, and with `ProfileImage` PNG). Empty `FormData` returned `400` (`NameAr`, `NameEn` required) WITH `Access-Control-Allow-Origin`, and `OPTIONS` preflight returned `204` WITH `Access-Control-Allow-Origin: http://localhost:3000`.
  - `POST /api/v1/Users/ResendOTp?UserId=...` & `POST /api/v1/Users/SignIn`: Both returned **`HTTP 400`** with:
    `A network-related or instance-specific error occurred while establishing a connection to SQL Server... (provider: TCP Provider, error: 35 - An internal exception was caught)`.
  - `GET /api/v1/Patient/GetAll`: Returned `401` when unauthenticated (auth guard enforced).

Because live registration cannot provision a non-destructive live test user without backend SQL Server remediation, **authenticated patient writes/deletes could not be safely exercised at runtime** and are honestly classified as `LIVE PARTIAL` (contract-verified against Swagger) or `BACKEND BLOCKED` rather than `LIVE VERIFIED`.

### End-to-End Traceability Matrix

| Feature | UI -> Hook / Page -> API Service | Swagger Endpoint & Payload Contract | Response Parsing & Fallback | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **Reference Lookups** (Countries, States, Cities, Blood Types) | `StateCitySelector` -> `useReferenceData` -> `ReferenceService` | `GET /api/v1/{Countries,States,Citys,BloodType}/GetAll` | Unwraps `PaginatedResult`; filters `"string"`/`"ff"` placeholders cleanly. BloodType falls back to `PRESENTATION_ONLY_BLOOD_TYPES` for display (`isLiveSeeded=false`). | **LIVE VERIFIED** |
| **Email Registration Entry & Full Registration** | `RegisterEntryForm` -> `PatientRegisterForm` / `DoctorRegisterForm` / `PharmacistRegisterForm` -> `AuthService.register*` | `POST /api/v1/Registration/Registration` (`multipart/form-data`) | Parses `userId` / `id`, never stores token on registration. **Note:** `PatientRegisterForm` omits `countryId`/`bloodTypeId`, though backend `500` occurs even when provided. | **BACKEND BLOCKED** |
| **Email OTP Verification & Resend** | `OtpVerification` -> `AuthService.verifyOtp` / `resendOtp` -> `/auth/login` | `POST /api/v1/Users/SignIn` (`{ userId, otp }`) & `POST /api/v1/Users/ResendOTp?UserId=...` | Extracts token, `userId`, `typeId`. Live endpoint fails with backend SQL Server `TCP Provider, error: 35`. | **BACKEND BLOCKED** |
| **Login** (`Users/Login`) | `LoginForm` -> `AuthService.login` -> `TokenStorage` + `AuthContext` | `POST /api/v1/Users/Login` (`{ loginType, userName, password }`) | Handles direct JWT response or `requiresOtp` when `userId` returned without token. Reachable live (`400 user not found` on invalid probe); real patient session untested due to reg blocker. | **LIVE PARTIAL** |
| **Profile Avatar Update (`+` icon)** | `PatientInfoCard` (`PatientAvatar` `971:5815`) -> `usePatientProfile.handleAvatarSelect` | `POST /api/v1/Patient/Update` (`application/json` `UserAddUpdateDTO`) | Demo updates local `dataUrl`. Live explicitly returns `status: "blocked"` because `Patient/Update` lacks multipart file upload (`Registration/Registration` only). | **BACKEND BLOCKED** |
| **Patient Profile Delete** | `AccountSettingsSection` + `DeletePatientAccountModal` -> `usePatientProfile.handleDeleteAccount` -> `PatientService.deletePatient` | `DELETE /api/v1/Patient/delete?id={id}` | Checks boolean `response.success`, handles `401` expiry redirect, calls `logout()` + `router.replace`. Unsafe to run `DELETE` without disposable test user. | **LIVE PARTIAL** |
| **Access Request History & Actions** | `AccessRequestHistoryPage` + `AccessRequestCard` + `history-detail-modals` -> `useAccessRequests` -> `PatientService` / `RequestsService` | `GET /api/v1/Patient/{GetPatientsRequetsAll,PatientsRequetsHistory,PatientRequestDetailById}`, `GET /api/v1/DashBoard/PatientRequestsStatusTypeCount`, `POST /api/v1/DashBoard/PatientsRequetsApprove` | Merges & deduplicates by request ID, resolves `statusId` (`1/2/3`), maps `Revoke` to `statusId=3` (`Reject` — Swagger lacks status `4`). Minimal `RequestsDTO` lacks rich permissions/hospital/avatar unless backend enriches Patient endpoint responses. | **LIVE PARTIAL** |
| **Doctor Profile, Visit History & Follow-up** | `PatientDoctorProfilePage` (`/patient/doctors/[id]`) + `VisitHistoryTab` + `ClinicalFollowupTab` + `VisitDetailsModal` + `VisitMedicationModal` | `GET /api/v1/Doctor/getById`, `GET /api/v1/Patient/PatientsDoctorVisits?PatientId=...&DoctorId=...`, `GET /api/v1/Patient/PatientsDoctorVisitsCount?PatientId=...&DoctorId=...` | Defensive mapper handles array or `{ result \| visits }`. **Swagger gap:** `200` response schema for `PatientsDoctorVisits` is undocumented in `swagger.json`; nested `medications[]` detail depth depends on live payload. | **LIVE PARTIAL** |
| **Lab Tests, Radiology, Diagnoses & Add Modals** | `RecordsListPanel` + `AddLabTestModal` / `AddRadiologyModal` / `AddDiagnosisModal` -> `useMedicalRecords` -> `LabTestsService` / `RadiologyTestsService` / `DiagnosesService` | `GET /api/v1/{LabTests,RadiologyTests,MedicalDiagnoses}/GetAll` & `POST .../Create` (`application/json`) | Client filters by `patientId` & maps fields to `MedicalRecordItem`. **Limitations:** JSON-only endpoints drop attached files (`PDF`/`DICOM`/images — modals show disclaimer); Diagnosis packs `severity` & `followUpDate` into `note`; prior audit noted `403` on clinician `Create` with `Users/Login` JWTs. | **LIVE PARTIAL** |
| **Prescriptions & Details** | `PrescriptionsPanel` + `CreatePrescriptionModal` + `PrescriptionDetailsModal` -> `PrescriptionService` & `PharmacistService.getPharmacistById` | `GET /api/v1/Prescription/GetAll`, `POST /api/v1/Prescription/Create` (`PrescriptionDTO`), `GET /api/v1/Doctor/getById` | Parses line-delimited regimen (`name · qty unit · dosage · freq`). Backend DTO lacks structured `medications[]`, `pharmacistId`, `dispensedDate`; `/patient/pharmacists/[id]` matches pharmacist name/ID substring inside `rx.results`/`rx.note`. | **LIVE PARTIAL** |
| **OTC Dispensing (Patient & Pharmacist)** | Patient `/patient/records?tab=otc` (`OTCService.getAll`); Pharmacist `/pharmacist/otc` (`OTCService.create`) | `GET /api/v1/OTC/GetAll?PatientId=...`, `POST /api/v1/OTC/Create` (`OTCDTO`) | Patient reads & date-filters OTC items; Pharmacist sends `{ patientId, doctorId, name, description, results, pharmacyName, statusId: 2, date }`. Live patient UUID must be entered manually; DDI interaction card is `DEMO ONLY` (live displays `noLiveAlerts`). | **LIVE PARTIAL** (DDI: **DEMO ONLY**) |
| **Medical Info (Chronic, Allergies, Surgeries, Medications)** | `MedicalInfoPage` + 4 Panels + `AddChronicConditionModal` / `AddAllergyModal` / `AddSurgeryModal` / `AddMedicalItemModal` -> `useMedicalInfo` -> `MedicalService` | `GET/POST /api/v1/{ChronicDiseases,AllergyMenu,PreviousSurgicalProcedures,CurrentMedications}/{GetAll,Create,Update}` | **Critical DTO Limit:** All 4 Swagger DTOs only accept `{ id, name, patientId, date }`. All secondary Figma fields (severity, status, reaction, surgeon, hospital, dosage, frequency, instructions) are UI-only / lost on reload in Live Mode (modals display `mi_live_secondary_note`). | **LIVE PARTIAL** |

---

## 6. Backend Limitations & Proposed Fixes (Awaiting Approval)

*Per audit rules, zero application files were modified during this verification. Recommended fixes are listed separately below for user approval.*

### Backend Limitations (Cloud Run / ASP.NET Core — Outside Frontend Control)

1. **`Registration/Registration`, `Users/SignIn`, `Users/ResendOTp` Broken DB Connection:** Backend fails with `provider: TCP Provider, error: 35` (`SQL Server not found / not accessible`, `15.3s` timeout + unhandled `500` on `Registration/Registration`). Also unhandled `500` omits `Access-Control-Allow-Origin`, causing browsers to report a CORS error (`blocked by CORS policy`).
2. **No Multipart Avatar Update Endpoint:** `POST /api/v1/Patient/Update` only accepts JSON (`UserAddUpdateDTO`) and cannot accept binary profile images (`ProfileImage`).
3. **JSON-Only Diagnostic Record Endpoints:** `/api/v1/LabTests/Create`, `/api/v1/RadiologyTests/Create`, and `/api/v1/MedicalDiagnoses/Create` do not store PDF reports, lab scans, or DICOM studies, and `MedicalDiagnosesDTO` lacks `severity` / `followUpDate` properties.
4. **Minimal Medical Info DTOs:** `ChronicDiseasesDTO`, `AllergyMenuDTO`, `CurrentMedicationsDTO`, and `PreviousSurgicalProceduresDTO` only store `{ id, name, patientId, date }`, discarding severity, status, reaction type, dosage, frequency, hospital, surgeon, and follow-up/complication notes in Live Mode.
5. **Minimal Requests & Prescriptions DTOs + Missing Revoked Status:** `RequestsDTO` lacks permissions categories/level/expiry fields, `RequestsStatusType` only defines `1=Pending`, `2=Approved`, `3=Rejected` (no `4=Revoked`), `PrescriptionDTO` lacks dispensed pharmacist FK/status fields, and no backend drug-drug interaction (DDI) check endpoint exists for `/pharmacist/otc`.
6. **Sparse/Placeholder Reference Seed Data:** `Countries` (`nameEn: "string"`), `Citys` (`nameEn: "ff"` only under `StateId=1`, `0` cities for `StateId=2`), and `BloodType` (`nameEn: "C"`) contain incomplete test seed rows.

### Proposed Frontend Fixes (Requires Approval Before Editing)

1. **Same-Origin Next.js API Proxy (Optional UX improvement for CORS-masked `500`s):** Route browser API calls through Next.js (e.g., `/api/proxy/[...path]`) so unhandled backend `500`s return HTTP `500` cleanly to `ApiClient.handleHttpError` instead of being blocked by CORS and reported as `Failed to connect to backend`. *(Note: still requires backend SQL Server fix for registration/OTP to succeed.)*
2. **Pass `countryId` & Reference-Validated IDs in `PatientRegisterForm` (`src/features/auth/components/PatientRegisterForm.tsx`):** Surface valid country selection (when seeded) or pass `countryId` into `AuthService.registerPatient` alongside Doctor/Pharmacist forms.
3. **Fix Pharmacist OTC UI & RTL Alignment (`src/app/pharmacist/otc/page.tsx`):** Replace hardcoded `"Paracetamol 500 mg"` heading (line `284`) with dynamic medication state tied to `searchQuery` / selection list, and change `<ChevronDown>` physical `right-4` (lines `315, 331`) to RTL-safe `end-4`.
4. **Fix Mobile Height & Custom Validation on Records Modals (`add-lab-test-modal.tsx`, `add-radiology-modal.tsx`, `add-diagnosis-modal.tsx`):** Add `noValidate` so unified inline React validation renders cleanly instead of browser tooltips, and use `items-start sm:items-center` on backdrop (`add-diagnosis-modal.tsx`) for comfortable `390×844` scrolling.
5. **Clean Dead / Legacy Files:** Remove or archive orphaned `src/features/patient/components/medical-info/medical-info-panels.tsx` (`2,676` lines), `src/features/patient/components/doctor-view/prescriptions-tests-tab.tsx`, and unused `patient-health-info-modal.tsx` export, and trim unreachable `chronic`/`allergies`/`surgeries` branches in `use-medical-info.ts`.
6. **Clean Next.js 16 Dev Instant-Navigation Warnings:** Audit `cacheComponents: true` + `partialPrefetching: true` (`next.config.ts`) or wrap dynamic client layout boundaries in `<Suspense>` so dev mode stops emitting `"Could not validate that a segment in your UI has instant navigation."` console errors.
7. **Fix `useEffect` Dependency Warnings:** Address pre-existing `react-hooks/exhaustive-deps` warnings in `src/app/pharmacist/prescriptions/page.tsx` and `src/features/patient/components/recent-medical-activity.tsx`.

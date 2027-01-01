# PulseID — Regression & Verification Test Report

**Audit Date:** 2026-12-24  
**Repository:** `e:\Technology\GitHub REPOS\PulseID` (branch `demo/patient-doctor`)  
**Backend Under Test:** `https://pulseid-api-566271518532.europe-west1.run.app` (`Clincs Plus API V1`)  
**Local Production Test Server:** `node_modules\.bin\next.cmd start -p 3099` (stopped after verification)

> **Important Note on Readiness:** Build and Demo/unauthenticated checks passed, but **authenticated live multi-role E2E journeys remain blocked** pending disposable QA credentials and a live Email OTP inbox, and the backend still reflects arbitrary CORS origins (`[P1]`). PulseID is **not yet ready for a Release Candidate**.

---

## 1. Automated Static, Unit, Contract & Build Results

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| TypeScript typecheck | `pnpm.cmd run typecheck` | **PASS** | `0` errors |
| ESLint validation | `pnpm.cmd run lint` | **PASS** | `0` errors (`32` pre-existing warnings) |
| i18n unit suite | `pnpm.cmd run test:i18n` | **PASS** | `5/5` passed |
| API service contract suite | `node --test tests/api-services.test.mjs` | **PASS** | `8/8` passed |
| Production build | `pnpm.cmd run build` | **PASS** | `45/45` static/PPR routes compiled cleanly |

### What `tests/api-services.test.mjs` Verified (`8/8` PASS)
1. `ApiClient` parses `FailureResponse.errors: string[]` without single-char indexing, persists refresh tokens, implements single-flight `tryRefreshAccessToken()`, and exposes `getBlob()`.
2. `ApiClient` does not clear sessions or fire logout events on `skipAuth: true` `401` responses.
3. `AuthService` fixes Email OTP login role misrouting (`typeId` matches `credentials.role`, no longer passes `loginType=2` as `fallbackTypeId`) and exposes `getMe`, `refreshToken`, `logout`, `forgotPassword`, `resetPassword`, `changePassword`.
4. `DoctorService` & `PharmacistService` send `multipart/form-data` (`FormData`) on `Update` and `Filter.TypeId=2`/`3` on `GetAll`.
5. `ReferenceService` marks public lookups `skipAuth: true` (`>= 10` occurrences) and exposes `Lookups/{GenderTypes,Specializations,UserTypes,Values}`.
6. All 6 new Swagger domain services (`account-service`, `attachments-service`, `consultation-service`, `pharmacy-service`, `notifications-service`, `ai-ocr-service`) exist and are exported from `src/lib/api/index.ts`.
7. Patient access requests query & submit `statusId = 4` (`Revoked`), use `?RequestId=` for `PatientRequestDetailById`, and expose `/api/v1/Patient/CompleteProfile`.
8. P0 clinical safety & Live/Demo leak fixes exist in source (`use-doctor-patient-chart.ts`, `radiology-details-modal.tsx`, `dicom-viewer-modal.tsx`, `src/app/pharmacist/otc/page.tsx`, `use-doctor-find-patient.ts`, `Header.tsx`).

---

## 2. Automated Browser E2E Suites

| Suite | Command / Target | Result | Details |
| :--- | :--- | :--- | :--- |
| Demo E2E | `node scripts/test-demo-e2e.mjs` | **PASS** | `23/23` passed |
| Live + Demo E2E | `scripts/verify-live-and-demo-e2e.mjs` (`http://localhost:3099`) | **32/33 PASS, 1 FAIL** | See Section 4 — stale assertion on Step 1 of 2-step `ClinicianRegisterWizard` |
| i18n Browser E2E | `tests/i18n.browser.mjs` (`http://localhost:3099`) | **PARTIAL (13 PASS, TIMEOUT)** | All `13` public/auth routes passed EN/AR; timed out at line `231` — see Section 4 |
| Responsive EN/AR Matrix | `responsive_regression.mjs` (`http://localhost:3099`) | **PASS** | `56/56` passed (`0` failed, `0` uncaught errors, `0` CORS console errors) |

### Responsive Matrix Breakdown (`56/56` PASS)
**Live Unauthenticated Browser Checks (`2/2` PASS):**
- `live-invalid-login-error-text`: **PASS** — live `POST /api/v1/Users/Login` invalid credentials surfaced full text `"Invalid user name or password."` (confirms `FailureResponse.errors[]` fix; no `"T"` truncation).
- `live-otc-no-safety-leak`: **PASS** — Live Mode `/pharmacist/otc` shows clean empty state with no hardcoded `"Paracetamol 500 mg"` or false contraindication clearance.

**Viewport & Locale Matrix (`52/52` PASS — `dir` verified, `overflow=0px`, `brokenImgs=0` on every cell):**
Routes tested across all 4 matrix combinations (`en` `ltr` / `ar` `rtl` × desktop `1280×800` / mobile `390×844`):
- Public/Auth (`3` routes): `/`, `/auth/login`, `/auth/role`
- Patient Demo (`4` routes): `/patient`, `/patient/medical-info`, `/patient/records`, `/patient/access-requests`
- Doctor Demo (`2` routes): `/doctor`, `/doctor/find-patient`
- Pharmacist Demo (`4` routes): `/pharmacist`, `/pharmacist/prescriptions`, `/pharmacist/otc`, `/pharmacist/patient`

*Calculation:* `13 routes × 2 locales × 2 viewports = 52` route checks + `2` live unauthenticated checks + `2` global hygiene checks (`zero-uncaught-pageerrors`, `zero-cors-console-errors`) = **`56/56` PASS**.

> **Note on lazy-loaded images:** Initial script flagged off-screen `loading="lazy"` images as `!img.complete` prior to scrolling; target files were confirmed present on disk, and the check was refined to `img.loading !== "lazy" && img.complete && img.naturalWidth === 0` for visible/eager image integrity.

---

## 3. Live Unauthenticated Backend Probes (Verified 2026-12-24)

| Area | Verification Result |
| :--- | :--- |
| Protected endpoint auth enforcement | **PASS** — `62/62` protected endpoints return `HTTP 401` with CORS headers (no unauthenticated PII/password/clinical leaks). |
| Legacy backdoors removed | **PASS** — `POST /api/Login/send`, `POST /api/Patient/AuthenticatUser`, `POST /api/v1/Patient/Login` all return `HTTP 404`. |
| Auth negative probes | **PASS** — `Users/Login` invalid → `401 Invalid user name or password.`; empty → `400`; dummy OTP → `400`; dummy refresh → `401`; `Users/ResendOTp?UserId=00000000-...` → `404 User not found.`. |
| SQLi / `SortModel` hardening | **PASS** — `pairAsSqlExpression` removed; `OrderByValue` allowlisted (`1;DROP TABLE` → `400`). |
| Reference data seeded & localized | **PASS** — `BloodType` (`8` items, **IDs `3..10`**), `Countries` (`2`: Saudi=`2`, Egypt=`3`), `States` (`40`: Egypt=`27`, Saudi=`13`), `Citys` (`107`), `PlacesType` (`4`: Clinic, Pharmacy, Lab, Hospital), `RequestsStatusType` (`4`: `1=Pending`, `2=Approved`, `3=Reject`, `4=Revoked`), `Lookups/{GenderTypes,Specializations,UserTypes,Values}`. |
| **CORS Origin Reflection** | **FAIL (`[P1]`)** — `OPTIONS` & `GET` reflect arbitrary `Origin: https://evil-untrusted.example.com` with `Access-Control-Allow-Credentials: true`. |
| `Places/GetAll` seeding | **PARTIAL (`[P2]`)** — returns `PaginatedResult` with `totalCount: 0` (no seeded facilities). |

Evidence stored in conversation scratch: `live_probes_2026_12_24.json`, `swagger_live.json` (`186` paths, `178` schemas).

---

## 4. Known Test-Script Failures (Verified Root Causes — Not Product Regressions)

1. **`scripts/verify-live-and-demo-e2e.mjs` — `"Pharmacist registration full form rendered"` (`FAIL`)**
   - **Root cause:** Line 161 asserts `/license/i.test(phmRegText)` immediately upon loading `/auth/register/info?role=pharmacist&phone=01555555555`. However, `PharmacistRegisterForm.tsx` renders the 2-step `ClinicianRegisterWizard.tsx` where **Step 1** collects Personal Information (`fullName`, `email`, `phone`, `password`, `nationalId`, `gender`, `country`, `state`, `city`, optional `birthDate`/`bloodType`) and **Step 2** (`353:9872`) contains the Medical/Pharmacy License and Professional ID uploads.
   - **Classification:** Stale test assertion (script was written prior to the 2-step wizard split). Test should advance from Step 1 to Step 2 before asserting `/license/i`.

2. **`tests/i18n.browser.mjs` — Timeout at line `231`**
   - **Root cause:** Lines 203–233 explicitly set `localStorage.setItem("pulseid_app_mode", "backend")` and then submit `form button[type="submit"]` on `/auth/login?target=demo&role=patient`, expecting navigation to `/patient`. Per our Demo/Live isolation fix, `LoginForm.handleSubmit()` always authenticates against the **live backend API** (`enterBackendMode()`), while Demo Mode is launched exclusively via the dedicated `Launch Patient/Doctor/Pharmacist Demo` buttons.
   - **Classification:** Stale test setup conflicting with intentional Demo/Live security isolation.

---

## 5. Blocked & Unverified Tests (Requires Authorized QA Environment)

The following **authenticated live workflows** could **not** be executed because no disposable QA credentials (Patient / Doctor / Pharmacist) or live Email OTP inbox were provided, and previously exposed JWTs are compromised and must not be reused:

- End-to-end Login → Email OTP `SignIn` → `Users/Me` hydration → `RefreshToken` rotation → `Logout` revocation (all 3 roles).
- Registration multipart file uploads (license, professional ID, profile image) and duplicate account `409` handling.
- Live Patient CRUD: profile edit, `CompleteProfile`, `Account/ProfileImage` upload/delete, allergies/chronic/medications/surgeries/past medical history, prescriptions, labs, radiology, diagnoses, OTC, `Attachments/*` upload & binary download.
- Live Doctor workflows: `Find Patient` search, access request creation (`permissionLevel`, `categories`, `expiresAt`, `reason`), Patient approval/rejection/revocation (`statusId = 4`), `Consultation/*` create/read, clinical chart authorization enforcement.
- Live Pharmacist workflows: `Pharmacy/GetDashboard`, `GetIncomingPrescriptions`, `Dispense`, `GetPatientSummary`, `Doctor/Update` multipart update (`License`, `PharmacyName`).
- Live `Notifications/*` unread count & mark-read, `AIAssistant/*` chat, `OCR/ScanPrescription`.
- Cross-role negative authorization checks (`HTTP 403` for Patient calling Doctor/Pharmacist endpoints, unauthorized Doctor viewing unapproved Patient chart).
- Manual physical-device testing (iOS Safari / Android Chrome), screen-reader accessibility pass, and live RTL visual sign-off for newly authenticated screens.

---

## 6. Release Readiness Verdict

- **Automated static/build/contract/demo/responsive verification:** Strong pass (`typecheck` 0 errors, `lint` 0 errors, `build` 45/45 routes, `test:i18n` 5/5, `api-services.test.mjs` 8/8, `test-demo-e2e.mjs` 23/23, EN/AR × 1280×800 & 390×844 matrix `56/56`).
- **Release Candidate Status:** **NO — Not ready for Release Candidate** until:
  1. Backend locks down CORS origin reflection (`[P1]`, currently mirrors arbitrary `Origin` with `Access-Control-Allow-Credentials: true`).
  2. Authenticated multi-role live E2E journeys (including Email OTP, CRUD, file upload/download, and cross-role `403` checks) are executed and passed using disposable QA accounts.
  3. Stale assertions in `scripts/verify-live-and-demo-e2e.mjs` and `tests/i18n.browser.mjs` are updated to match the 2-step registration wizard and Demo/Live isolation.

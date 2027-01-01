# PulseID — Frontend Issue Register (`FE-001` – `FE-026`) & Verification of `bugs.md`

**Document ID:** `FE-DOC-04`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

## 1. Direct Source Verification of `docs/manual-test/bugs.md`

| Bug | Tester Description | Verified Source Evidence | Audit Status |
| :--- | :--- | :--- | :--- |
| **#1** | `quote-card-665.svg` aspect ratio warning | `connects-everyone-section.tsx` (`19.6013×14.0006` SVG rendered at `24×18`, `34×25`, `24×18`, `28×20` without `height: "auto"`) | **FIXED (`FE-011`)** — matched `1.4:1` ratio + `style={{ height: "auto" }}` |
| **#2** | "in patient login remove the profile photo from the form" | **Absent** in `LoginForm.tsx`; optional Profile Photo IS in `PatientRegisterForm.tsx:545-599` & `ClinicianRegisterWizard.tsx:1236-1287` | **REQUIRES DECISION (`FE-013`, `Q-FE-003`)** |
| **#3** | State / Governorate select menu overlapping | `StateCitySelector.tsx:171` (`default` variant) had `px-3.5` instead of `ps-3.5 pe-10` under overlaid `▼` caret | **FIXED (`FE-012`)** |
| **#4** | HTTP `503` OTP email error | Backend SMTP outage (`BE-AUTH-02`, undocumented in Swagger) + FE dropped `statusCode` & lacked AR/`503` matcher | **FE FIXED (`FE-006`) / BE OPEN (`BE-AUTH-02`)** |

## 2. Complete Frontend Defect Register (`FE-001` – `FE-026`)

| ID | Sev | Location | Issue Summary | Action / Status |
| :--- | :---: | :--- | :--- | :--- |
| `FE-001` | **P0** | `src/app/admin/ai/page.tsx`, `src/app/ai/safety-states/page.tsx` | Unprotected routes (no `layout.tsx`, no `RoleGuard`; Admin `typeId=4` missing) | Open — Needs BE/Product Admin role decision |
| `FE-002` | **P0** | `LoginForm.tsx:455-568`, missing `middleware.ts` | Demo Mode buttons visible in prod; client-only auth guards | Open — Needs `Q-FE-001`/`Q-FE-008` |
| `FE-003` | **P1** | `OtpVerification.tsx`, `demo-service.ts`, `auth.ts` | Demo OTP 5-digit vs 4-digit mismatch made demo OTP impossible | **FIXED** (standardized to `12345` / 5 digits) |
| `FE-004` | **P1** | `src/app/pharmacist/patient/[id]/page.tsx`, `page.tsx` | Dynamic `[id]` path param ignored (only read `?id=`) | **FIXED** (`useParams()` fallback added) |
| `FE-005` | **P1** | `types.ts`, `ai-ocr-service.ts`, `src/features/ai/*` | AI DTO drift vs live Swagger (`role`, `safetyState`, `citations`, omitted `sessionId`/`patientId`, dropped `ocrResult`) | Open — Needs `Q-AI-001`/`Q-FE-005` |
| `FE-006` | **P1** | `auth-service.ts`, `present-auth-error.ts`, Swagger | `AuthResponse` dropped `statusCode`; AR lacked `503`/OTP matcher | **FE FIXED** (`BE-AUTH-02` & Swagger `503` remain open) |
| `FE-007` | **P1** | `auth-service.ts:223` | `loginType` fallback conflated role `typeId` (`2=Doctor, 3=Pharmacist`) | **FIXED** (`userName.includes("@") ? 2 : 1`) |
| `FE-008` | **P1** | `src/lib/api/client.ts` | `tryRefreshAccessToken()` lacked timeout & hardcoded `lang: "en"`; `getBlob()` duplicates fetch/error logic | **Refresh FIXED** (`getBlob` refactor remaining) |
| `FE-009` | **P1** | `src/app/` (`error.tsx`, `global-error.tsx`, `loading.tsx`, `not-found.tsx`) | Zero error/loading boundaries; 404 shows generic `unexpectedError` copy | Open — Frontend P1 |
| `FE-010` | **P1** | `admin-ai-console.tsx` | Hardcoded Cloud Run revisions & KPIs shown outside demo; misuses `BloodType/GetAll` | Open — Needs `Health*` / AI telemetry decision |
| `FE-011` | **P2** | `connects-everyone-section.tsx` | `quote-card-665.svg` aspect ratio warning (`bugs.md` #1) | **FIXED** |
| `FE-012` | **P2** | `StateCitySelector.tsx:171` | State/City select text overlapped caret (`bugs.md` #3) | **FIXED** |
| `FE-013` | **P2** | `PatientRegisterForm.tsx:545-599` | `bugs.md` #2 Photo field is in Registration, not Login | Open — Needs Product/Design decision |
| `FE-014` | **P2** | `src/features/auth/context/AuthContext.tsx`, `RegisterForm.tsx` | Duplicate orphaned legacy `AuthContext` & `RegisterForm` exported | Open — Needs cleanup approval |
| `FE-015` | **P2** | `patient/doctor*`, `doctor/patient*`, `auth/info` | Redundant singular/plural alias routes; missing `/patient/pharmacists` list | Open — Needs route decision |
| `FE-016` | **P2** | `patient-ai-workspace.tsx` | `URL.createObjectURL` leak & uncancelled demo `setTimeout` | **FIXED** |
| `FE-017` | **P2** | `src/features/ai/components/*.tsx`, `ai-assistant-modal.tsx` | Hardcoded English strings only (no AR/RTL localization) | Open — Needs Designer/FE i18n pass |
| `FE-018` | **P2** | `47` files `>500` lines in `src/` + `3` in `admin-console` | High regression risk monoliths (`medical-info-panels.tsx` 2,676 lines) | Open — Refactor post-release |
| `FE-019` | **P2** | `auth-service.ts:482-490` | Silent registration defaults (`1995-01-01`, gender `2`, `NameAr = NameEn`) | Open — Needs `Q-FE-012` |
| `FE-020` | **P2** | `client.ts:749-757` | `normalizeSuccessResponse` unwraps any object with `data`, dropping sibling metadata | Open — Needs envelope confirmation |
| `FE-021` | **P3** | `theme-context.tsx`, `layout.tsx:28` | `ThemeProvider` `useState` init; hardcoded `viewport.colorScheme="light"` | Open — Low-risk polish |
| `FE-022` | **P3** | `role-guard.tsx`, `DemoModeBanner.tsx`, `client.ts`, `auth-context.tsx` | `13` `// TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX` hooks active | Open — Retire post-`BE-AUTH-02` |
| `FE-023` | **P3** | `AGENTS.md`, `client.ts:5`, service comments | Stale Next/TW/ESLint versions & endpoint comments | Open — Doc polish |
| `FE-024` | **P3** | `admin-console/src/components/AdminDashboardApp.tsx`, `vite.config.ts` | Hardcoded Cloud Run prod URL (no `.env` override) | Open — Config polish |
| `FE-025` | **P3** | `src/lib/api/client.ts:873-880` | `403` handler dropped backend error message | **FIXED** |
| `FE-026` | **P3** | `src/components/auth/role-guard.tsx` | Redirects unauth users to `/` instead of `/auth/login`; inline array prop | Open — Needs UX decision |

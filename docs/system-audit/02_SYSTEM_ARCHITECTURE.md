# PulseID — System Architecture

**Document ID:** `SYS-DOC-02`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

---

## 1. Confirmed vs. Demo vs. Unknown Architecture Layers

A rigorous architecture audit must separate **verified runtime components** from **hardcoded demo UI** and **unverifiable internal services**:

| Layer | Component | Status | Runtime Evidence |
| :--- | :--- | :---: | :--- |
| **Client — Public/Portals** | Next.js `16.4.6` App Router (`src/app/`) | **Confirmed** | `48` `page.tsx` routes, `52/52` build pages, standalone output, Turbopack |
| **Client — Admin Workbench** | Standalone Vite `7` + React `19` (`admin-console/`) | **Confirmed** (Gitignored) | `pnpm.cmd exec tsc --noEmit` exits `0`; calls live Swagger + `21` reference CRUD ops |
| **Client — AI Workspaces** | `src/features/ai/` + `/patient/ai`, `/doctor/ai`, `/pharmacist/ai`, `/admin/ai`, `/ai/safety-states` | **Demo / Contract-Drifted** | Uncommitted; uses hardcoded fixtures in demo & incompatible DTOs in live mode |
| **API Gateway / Backend** | Google Cloud Run (`europe-west1`): `pulseid-api-566271518532.europe-west1.run.app` | **Confirmed (`LIVE VERIFIED`)** | `.NET` / ASP.NET API (`Clincs Plus API V1`), `208` ops, `GET /Health → 200 (database: true)` |
| **Database** | Relational DB behind `pulseid-api` | **Confirmed Up / Schema `UNKNOWN`** | `GET /Health` reports `database: true`; exact DB engine/migrations not exposed |
| **Email / SMTP Provider** | Behind `Users/Login`, `Users/ResendOTp`, `Health/Email` | **Degraded / Unverified** | `BE-AUTH-02` `HTTP 503` (`2026-12-25`); `Health/Email` requires Admin JWT (`401`) |
| **Binary / Object Storage** | Behind `Account/ProfileImage`, `Attachments/Upload`, `Health/Storage` | **Degraded / Unverified** | `BE-STR-01/02` `HTTP 500` (`2026-12-24`); `Health/Storage` requires Admin JWT (`401`) |
| **Clinical RAG Microservice** | `pulseid-clinical-rag` (cited in Figma `1252:7557`) | **`UNKNOWN`** | Not directly reachable or documented in Swagger; internal IAM flagged unverified (`AI-006`) |
| **Medical LLM Service** | `pulseid-medgemma-ai` (cited in Figma `1252:7557`) | **`UNKNOWN`** | No model/version/latency telemetry in Swagger |
| **OCR VLM Service** | `medocr-qwen-32b-gpu` + `8B Bilingual v3` fallback (Figma `1252:7557`) | **`UNKNOWN`** | No bbox/processed-image/model metadata in Swagger |

---

## 2. Architectural Style & Trust Boundaries

### 2.1 Frontend Architecture (`Next.js 16.4.6` App Router)
- **Rendering model:** App Router with `cacheComponents: true` and `partialPrefetching: true`, yet **`189 / 306` files (`61.8%`) are `'use client'`**, making authenticated portals behave primarily as client-rendered SPAs inside static/PPR shells.
- **Route protection boundary:** **No `middleware.ts` or `proxy.ts` exists.** Protected routes rely solely on client-side `RoleGuard` (`src/components/auth/role-guard.tsx`), which reads `AuthContext` populated from `window.sessionStorage`. Full route HTML/JS shells are delivered before client redirect fires.
- **Token lifecycle:**
  - Access JWT (`~1h`) + rotating refresh token (`~30d`) stored in memory backed by `window.sessionStorage` (NOT `HttpOnly` cookies).
  - Multi-tab logout synchronized via `BroadcastChannel("pulseid_auth")` + `localStorage` fallback key `pulseid_auth_logout_at`.
  - Single-flight token refresh in `src/lib/api/client.ts` (`refreshInFlight` promise) — **now patched** in this audit with `AbortController` timeout and dynamic `lang` header.
- **Dual-Mode Architecture (`live` vs `demo`):**
  - `pulseid_app_mode` toggles live API vs `DemoService` / `demo-data.ts` / `demo-ai-data.ts`.
  - **`38` non-demo files** import demo modules directly (including `3` files inside `src/lib/api/`). Demo login buttons render unconditionally on `/auth/login` even in production builds (`FE-002`).
- **Missing Resilience Primitives:** `0` `error.tsx`, `0` `global-error.tsx`, `0` `loading.tsx` anywhere under `src/app/`.
- **Cross-Cutting Providers (`src/app/layout.tsx`):** `ThemeProvider` (reads `localStorage` via `useState`, minor hydration risk) → `LanguageProvider` (`useSyncExternalStore`, `en`/`ar`, `ltr`/`rtl`, sets `document.documentElement.lang` & `.dir`) → `AuthProvider` (`src/lib/auth/auth-context.tsx`, 768 lines; duplicate legacy `src/features/auth/context/AuthContext.tsx` still exists).

### 2.2 Backend Architecture (`pulseid-api`)
- **Surface:** `208` operations across `35` OpenAPI tags, `201` component schemas, `11` multipart upload endpoints, `1` HTTP `DELETE` vs `47` `POST` deletes, `0` `PUT`/`PATCH`.
- **Envelope:** `193/208` endpoints use `{"code": 200, "data": ...}`; `4` exceptions (`Users/Login`, `Users/ResendOTp` return flat `{message, success, typeId, userId}`; `VerificationDocument` & `Attachments/Download` return binary/string). `11` operations have empty `200` schemas.
- **CORS & Edge (`LIVE VERIFIED` `2026-12-28`):**
  - Google Frontend serves HTTPS/HTTP3 (`Alt-Svc: h3=":443"`).
  - Arbitrary CORS reflection is **closed** (`BE-SEC-01` PASS).
  - Allowlisted: `http://localhost:3000`, `https://pulseidfrontend-566271518532.europe-west1.run.app`.
  - **Missing:** `https://pulseideg.com` (`BE-001` P1).
  - **Missing HTTP security headers:** `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cache-Control: no-store` (`BE-004`).
- **Authentication & Authorization Boundary:**
  - `181` Bearer-protected operations + `27` public (`1` exception: `MedicationReminders/ProcessDue` is marked public in Swagger yet returns `403` live with hardcoded Arabic ignoring `lang: en`).
  - `48/48` probed protected endpoints return clean `401` + `WWW-Authenticate: Bearer`.
  - `Lookups/UserTypes` defines only `1=Patient, 2=Doctor, 3=Pharmacist`, leaving `Account/PendingVerifications`, `Account/Verify`, `Health/Email`, and `Health/Storage` admin privileges undocumented (`BE-008`).

### 2.3 Data Model Overview (Core Entities & Gaps)
- **Shared User & Provider Identity:** `User` handles Patients (`1`), Doctors (`2`), and Pharmacists (`3`). Doctors and Pharmacists share `DoctorAndPharmacy` (`/api/v1/Doctor/*`) and `UserAddUpdateDoctorDTO`.
- **Consent Graph:** `Requests` connects `patientId ↔ doctorId` (also used by Pharmacists!) with `categories` CSV (`13` allowed tokens), `permissionLevel` (`Read`/`ReadWrite`), `statusId` (`1 Pending`, `2 Approved`, `3 Reject`, `4 Revoked`), and `expiresAt` (no `5 Expired` status enum).
- **Clinical Records:** `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PastMedicalHistory`, `PreviousSurgicalProcedures`, `EmergencyContact`, `Consultation`, `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`, `OTC`, `MedicationReminders`, `Notifications`, `RecordAttachment` (polymorphic `RecordType + RecordId`).
- **Structural Data Gaps:**
  1. `PrescriptionDTO` is a **flat single-medication header** — cannot track multi-drug line items or decrement partial-dispense quantities (`BE-010`).
  2. `MedicalHistory` and `PastMedicalHistory` overlap with incompatible schemas (`BE-014`).
  3. `Places/GetAll` returns `totalCount: 0` (`BE-DATA-01` / `BE-009`).
  4. `AIChatResponse` carries no `modelVersion`, `promptVersion`, `ragVersion`, or `correlationId` (`AI-014`).
  5. `RagWarningDto` & `ClinicalSafetyWarning` carry `message_ar` only — missing `message_en` (`AI-009`).

---

## 3. Architectural Diagrams

All 10 required architecture, workflow, sequence, and dependency diagrams are maintained in [`shared/SYSTEM_DIAGRAMS.md`](./shared/SYSTEM_DIAGRAMS.md) with explicit visual styling differentiating **Confirmed / Live**, **Frontend Demo / Mocked**, **Broken / Drifted**, and **Proposed / Unknown** components.

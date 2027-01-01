# PulseID — Quick System Overview (Developer Onboarding Guide)

**Date:** `2026-12-29` · **Version:** `1.0` · **Reading Time:** ~5 minutes  
**Detailed Archive:** [`00_SYSTEM_OVERVIEW.md`](./00_SYSTEM_OVERVIEW.md) · [`shared/SYSTEM_DIAGRAMS.md`](./shared/SYSTEM_DIAGRAMS.md) · [`MASTER_ACTION_TRACKER.md`](./MASTER_ACTION_TRACKER.md)

---

## 1. What Is PulseID?

PulseID is a bilingual (**English / Arabic, LTR / RTL**) healthcare platform built around a consent-gated electronic health record (EHR) and prescription workflow — connecting Patients, Doctors, Pharmacists, and System Admins — plus a proposed **AI Assistant, Prescription OCR, and Clinical RAG** subsystem.

> *Note:* Older repo docs (`AGENTS.md`, `PRODUCT_SCOPE.md`) still describe Phase 1 as a landing-page-only site. The actual system today is a multi-role web platform backed by a live Cloud Run API.

---

## 2. User Roles

| Role | `typeId` | Purpose | Current State |
| :--- | :---: | :--- | :--- |
| **Patient** | `1` | Manages own profile, medical info, records, uploads, consent approvals/revocations, and AI companion | Core CRUD & consent working historically; OTP & uploads blocked |
| **Doctor** | `2` | Finds patients, requests scoped access, reads authorized records, writes consultations/diagnoses/Rx | Consent reads verified; clinical writes hit `403` (`BE-PERM-01`) |
| **Pharmacist** | `3` | Finds patients, views incoming Rx, dispenses medications, logs OTC entries, runs OCR safety gate | **Dispense button unwired in Live Mode (`FE-03`)**; OTC blocked by OTP outage |
| **System Admin** | *TBD (`4` in Figma)* | Monitors Zero-PHI AI/Cloud health, verifies clinicians (`Account/Verify`), manages reference data | `/admin/ai` is currently **unguarded (`FE-01`)**; `admin-console/` is standalone |
| **Pharmacy Super Admin** | *None* | Requested in a single Figma comment (`2008717249`) to manage pharmacy staff | Not built, not specified (`PD-06` recommends Phase 2) |

---

## 3. Main System Components

- **Web Portal (`src/`):** Next.js `16.4.6` App Router, React `19.3.0`, TypeScript `^5` (`strict: true`), Tailwind CSS `^4`, Turbopack, `pnpm@11.6.0`. **`48` `page.tsx` routes** (`52/52` build pages). `61.8%` of files (`189/306`) are `'use client'`.
- **Admin Developer Workbench (`admin-console/`):** Standalone Vite `7` + React `19` Swagger explorer & reference CRUD tool (currently gitignored).
- **Live Backend API (`pulseid-api`):** `.NET` / ASP.NET API on Google Cloud Run (`europe-west1`: `https://pulseid-api-566271518532.europe-west1.run.app`). OpenAPI `3.0.1` (`208` paths/ops, `35` tags, `201` schemas). `GET /api/v1/Health` returns `200` (`database: true`).
- **Supporting Infra:** Relational DB (UP), Email/SMTP provider (**historical `503` outage**), Object Storage / GCS (**historical `500` crash**).
- **AI / OCR / RAG Surface:** `14` live Swagger endpoints (all `401`-protected). Internal LLM/VLM/RAG services are **not directly observable** via Swagger or repo (`UNKNOWN` internals).
- **Canonical Design Source:** Figma `F-Pulse-ID` (`vKlQgpBzbeZrrwZOMhs9cG`) — `3` pages (`APP`, `WEEB`, `tesst`).

---

## 4. How the Roles Interact

1. **Consent Gate:** A Doctor or Pharmacist creates an access request (`Requests/Create`, `Pending = 1`). The Patient inspects it and sets `Approved = 2`, `Reject = 3`, or `Revoked = 4`. Once approved, clinicians can read authorized categories (`200`); rejecting/revoking immediately returns `403`.
2. **Clinical Care Loop:** After approval, the Doctor is intended to write consultations, diagnoses, medical history, and prescriptions (`Prescription/Create`), which appear in the Pharmacist's `IncomingPrescriptions` queue for dispensing (`Pharmacy/Dispense`).
3. **Broken Escalations:** Figma AI screens promise instant Doctor DDI alerts and Pharmacist *"Flag to Prescriber"* escalations, **but no clinician inbox or offline-prescriber SLA exists yet**.

---

## 5. How AI Fits Into the Product

- **Intended:** Patient OCR scanner + bilingual health companion (`1251:7492`), Doctor RAG Co-Pilot (`1251:7593`), Pharmacist OCR dispensing safety gate (`1251:7671`), Shared safety/recovery states (`1252:7491`), and Admin Zero-PHI governance (`1252:7557`).
- **Actual Today:** Live Swagger has **`14` AI/OCR ops**, yet the frontend wires only **`3`** (`Chat`, `ScanAndChat`, `ScanPrescription`) with mismatched DTOs (`role`, `safetyState`, `citations` vs `status`, `sources`, `warnings`, `sessionId`, `clarificationQuestions`). `ConfirmAndSave` and `5` `Sessions*` endpoints are unwired. Internal models (`MedGemma V2`, `Qwen3-VL-32B`, `8B`) and clinical validation (`423` cases) remain **`UNVERIFIED`**.

---

## 6. How Frontend Communicates With Backend

- Centralized `src/lib/api/client.ts` + **`20` service modules** (`130/130` unique `/api/` literals match live Swagger; `0` HTTP method mismatches).
- Explicitly requires `NEXT_PUBLIC_API_BASE_URL` (no silent fallback to prod).
- Auth tokens (`~1h` access JWT + `~30d` rotating refresh token) live in `window.sessionStorage` (no `HttpOnly` cookies, no Next.js `middleware.ts`).
- Automatic `Bearer` + `lang: en|ar` headers, single-flight token refresh on `401` (with timeout & `lang`), and cross-tab logout via `BroadcastChannel("pulseid_auth")`.
- **CORS:** Arbitrary reflection (`BE-SEC-01`) is **fixed**; `localhost:3000` and Cloud Run FE work, **but `https://pulseideg.com` is missing (`BE-02`)**.

---

## 7. Complete vs. Incomplete Workflows (`18` Tracked)

| Status | Count | Workflows |
| :--- | :---: | :--- |
| **Working (`LIVE VERIFIED` — `2026-12-24` baseline)** | **`5`** | Patient profile CRUD (`WF-2`), Patient medical info CRUD (`WF-3`), Consent approve/reject/revoke (`WF-5`), Doctor authorized reads (`WF-6`), Logout & session expiration (`WF-18`) |
| **Failing / Disconnected (`FAIL — REPRODUCED`)** | **`5`** | Access requests category/level drift (`WF-4`), Dispensing unwired (`WF-12`), Attachment upload `500` + missing R/D UI (`WF-13`), Profile image upload `500` (`WF-14`), AI contract drift & unguarded `/admin/ai` (`WF-15`) |
| **Blocked by Backend (`BLOCKED — BACKEND`)** | **`6`** | Auth/OTP `503` (`WF-1`), Doctor consultation/Dx/Rx writes `403` (`WF-7..9`), Pharmacist patient lookup & Rx queue (`WF-10..11`) |
| **Not Yet Tested Live (`NOT TESTED`)** | **`2`** | AI `ConfirmAndSave` & session history (`WF-16`), Live notification persistence (`WF-17`) |

---

## 8. Key Current Limitations & Top 5 Priorities

- **Demo Mode Leakage:** `38` non-demo files import demo modules; `/auth/login` displays Demo Mode buttons in production.
- **No SSR Auth / Error Boundaries:** Missing `middleware.ts`, `error.tsx`, `global-error.tsx`, `loading.tsx`.
- **Heavy Monoliths & Untracked Tests:** `47` files `>500` lines (`medical-info-panels.tsx`: `2,676`, `dispense/page.tsx`: `1,982`); `/tests` and `/admin-console/` are gitignored; `test:e2e:i18n` currently fails (`EXIT=1`).
- **Top 5 Actions to Unblock PulseID:** **`BE-01`** (restore SMTP OTP `503`) · **`BE-02`** (allowlist `https://pulseideg.com` CORS) · **`FE-01`** (guard `/admin/ai` & strip infra IDs) · **`FE-02`** (block `ocrError` Rx saves & remove fail-open `SUPPORTED_SPL`) · **`FE-03`** (wire live `/pharmacist/dispense`).

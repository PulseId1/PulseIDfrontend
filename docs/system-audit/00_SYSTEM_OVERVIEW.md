# PulseID — System Overview

**Document ID:** `SYS-DOC-00`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Repository:** `E:/Technology/GitHub REPOS/PulseID` (Branch `demo/patient-doctor`, baseline `90dc888` + uncommitted AI/stabilization additions)  
**Backend Base URL:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Canonical Figma File:** `vKlQgpBzbeZrrwZOMhs9cG` (`F-Pulse-ID`)  
**Release Verdict:** **`NOT RELEASE READY`**

---

## 1. What Is PulseID?

PulseID is a bilingual (**English / Arabic, LTR / RTL**) healthcare technology platform designed to connect **Patients**, **Doctors**, **Pharmacists**, and **System Administrators** around a unified, consent-gated electronic health record (EHR) and prescription lifecycle — augmented by a newly proposed **AI Assistant, Prescription OCR, and Clinical RAG** subsystem.

> **Important Scope Distinction:** Existing repository documentation (`docs/PRODUCT_SCOPE.md`, `AGENTS.md`) still describes Phase 1 as a zero-backend countdown landing page. The actual system observed on `2026-12-28` comprises a multi-role Next.js portal, a standalone Vite/React `admin-console/`, a live `.NET`/ASP.NET Cloud Run API with `208` endpoints, a rich Figma workspace across `3` pages (`57,368` XML nodes), and uncommitted AI/OCR frontend routes.

---

## 2. System Composition (Evidence-Backed Snapshot)

| System Layer | Confirmed Artifact / Runtime | Exact Version / Scale | Integration State |
| :--- | :--- | :--- | :--- |
| **Public Web & Role Portals** | Next.js App Router (`src/app/`) | Next.js `16.4.6`, React `19.3.0`, TypeScript `^5` (`strict: true`), Tailwind CSS `^4`, Turbopack (`pnpm@11.6.0`) | **`48` `page.tsx` routes** (`52/52` build pages); `306` TS/TSX files (`189` `'use client'` = `61.8%`) |
| **Admin Developer Workbench** | Standalone Vite app (`admin-console/`) | Vite `^7.0.0`, React `19.3.0`, Tailwind `^4.1.0`, TS `5.9.3` | Gitignored (`.gitignore:71`); dynamically calls `21` reference CRUD ops + Swagger explorer |
| **Frontend API Client Layer** | `src/lib/api/*.ts` (`20` service/hook modules) | `130` unique `/api/` literals | **`130 / 130` matched** to live Swagger (`0` HTTP method mismatches); `6+` DTO mismatches |
| **Live Backend API** | Google Cloud Run (`europe-west1`) | OpenAPI `3.0.1` (`Clincs Plus API V1`), `v1` | **`208` paths / `208` ops**, `35` tags, `201` schemas (`GET 81`, `POST 126`, `DELETE 1`); `Health: 200 (database: true)` |
| **AI / OCR / RAG Backend Surface** | Live Swagger `AIAssistant` + `OCR` tags | **`14` endpoints** (`9` canonical `/api/v1/*` + `5` unversioned aliases) | All `14` return `401` unauth (`LIVE VERIFIED`); **internal model/GPU/RAG services are `UNKNOWN`** |
| **AI / OCR Frontend Surface** | Uncommitted `src/features/ai/` + `5` routes | `5` routes, `9` feature files, `4` portal components, `87` orphaned `public/assets/ai/` files | **Demo-heavy & contract-drifted**; `/admin/ai` & `/ai/safety-states` unprotected |
| **Design Source of Truth** | Figma `F-Pulse-ID` (`vKlQgpBzbeZrrwZOMhs9cG`) | `3` pages (`APP`, `WEEB`, `tesst`), `57,368` XML nodes, `122` comments (`83` open) | `4/4` target apps + `3/3` dark siblings + `19` Patient mobile artboards verified (`get_screenshot` blocked by edit access) |
| **Automated QA & Verification** | Node tests + `puppeteer-core` `25.17.0` (Edge) | `14` static regex checks, `5` i18n unit tests, `4` browser scripts | Static checks pass; `test:e2e:i18n` **fails (`EXIT=1`)**; `/tests` is gitignored |

---

## 3. Stakeholders & Roles in PulseID

| Role | `typeId` (Swagger) | Portal Routes | Core Intended Purpose | Current Operational Reality |
| :--- | :---: | :---: | :--- | :--- |
| **Patient** | `1` | `14` routes (`/patient/*`) | Owns medical profile, medical info, records, uploads, access-request approvals/revocations, AI companion & reminders | Core CRUD & consent `LIVE VERIFIED` (`2026-12-24` baseline); OTP login (`BE-AUTH-02`) & uploads (`BE-STR-01/02`) blocked |
| **Doctor** | `2` | `7` routes (`/doctor/*`) | Searches patients, requests scoped consent, reviews authorized records, writes consultations/diagnoses/Rx, uses AI Co-Pilot | Consent reads `LIVE VERIFIED`; clinical writes `403` (`BE-PERM-01`); AI omits `patientId` & sends non-Swagger `role` |
| **Pharmacist** | `3` | `10` routes (`/pharmacist/*`) | Searches patients, requests access, reviews incoming Rx, dispenses medications, logs OTC entries, runs OCR safety gate | **P1 `QA-001`:** live **Confirm Dispense** never calls `PharmacyService.dispense()`; OTC live blocked by `BE-AUTH-02` |
| **System Admin** | Undocumented (`4` in Figma) | `/admin/ai` + standalone `admin-console/` | Zero-PHI AI/Cloud health monitoring, clinician verification (`Account/Verify`), reference data CRUD | **`/admin/ai` unprotected (`FE-001` / `AI-003`)**; hardcodes Cloud Run revisions & KPIs; `auth-context.tsx` lacks `"admin"` |
| **Pharmacy Super Admin** | **None** | **None** | Comment `2008717249` requests pharmacy-level admin to approve/reject pharmacists | **100% undocumented** — no Figma screens, no API endpoints, no DB schema |

---

## 4. Fundamental Audit Question — Answered Directly

> **Does every part of PulseID make sense, connect correctly, and work as part of a complete system?**

**NO — not yet.** The individual layers show strong engineering momentum and high visual craft, **but they do not currently form one coherent, verified end-to-end healthcare platform**:

1. **Authentication & Storage Blockers:** Live Email OTP outage (`BE-AUTH-02` `503`), profile-image upload crash (`BE-STR-01` `500`), attachment upload crash (`BE-STR-02` `500`), and missing production CORS origin `https://pulseideg.com` (`BE-001`) prevent end-to-end live operation.
2. **Broken Cross-Role Links:** Doctor-to-Pharmacist Rx dispensing is severed at the UI layer (`QA-001`); Pharmacist dynamic URL `/pharmacist/patient/[id]` ignored `[id]` *(fixed safely in this audit)*; Doctor/Pharmacist access-request categories diverge across `5`, `9`, `11`, and `13` tokens (`"OTC Dispensing"` silently dropped — *fixed safely in this audit*).
3. **Disconnected AI Subsystem:** Live Swagger declares **`14` AI/OCR endpoints** (including `ConfirmAndSave` and `5` chat session endpoints), yet the frontend wires only `3`, sends incompatible DTOs (`role`, `safetyState`, `citations`), defaults missing `safetyState` to **`SUPPORTED_SPL`** (fail-open clinical risk), bypasses `ConfirmAndSave` in `UploadPrescriptionModal`, and exposes `/admin/ai` without authentication.
4. **Unresolved Product & Legal Contradictions:** Figma, comments, docs, and API disagree on **SMS vs. Email OTP**, **Emergency unconsented PHI access vs. Law 151/2020 `HTTP 403`**, **Read-Only vs. Write consent**, **Pharmacist prescribing vs. OTC-only**, and **AI regulatory liability / PHI de-identification**.

---

## 5. Evidence Classification Legend

Every claim across this documentation package uses one of six strict QA evidence tags or contract labels:

- `LIVE VERIFIED` — Directly observed against the live Cloud Run backend (`2026-12-28` non-destructive probes, or explicitly labeled `2026-12-24` authenticated baseline).
- `AUTOMATED/MOCKED` — Verified via local static analysis, unit/regex checks, or `puppeteer-core` Demo Mode browser runs (NOT proof of live integration).
- `FAIL — REPRODUCED` — Defect directly reproduced in live HTTP/browser/code execution.
- `BLOCKED — BACKEND` — Cannot be re-verified due to open backend blocker (`BE-AUTH-02`, `BE-STR-01`, `BE-STR-02`, `BE-PERM-01`).
- `BLOCKED — ACCESS` — Tool/permission boundary (e.g., Figma standalone `get_screenshot` edit-access denial).
- `NOT TESTED` — Not yet executed end-to-end against live backend.
- Contract labels: `CONTRACT EVIDENCE` (from live `swagger_live.json`), `FIGMA` / `COMMENT` (from `vKlQgpBzbeZrrwZOMhs9cG`), `UNKNOWN` / `NOT SPECIFIED`.

---

## 6. Documentation Package Map (`docs/system-audit/`)

| Directory | Documents | Primary Audience |
| :--- | :--- | :--- |
| **Root Executive** | `00_SYSTEM_OVERVIEW.md`, `01_EXECUTIVE_AUDIT_REPORT.md`, `02_SYSTEM_ARCHITECTURE.md`, `03_RELEASE_READINESS.md` | Founders, PO, Tech Leads, All Teams |
| **`design/`** | `FIGMA_INVENTORY.md`, `FIGMA_TO_FRONTEND_TRACEABILITY.md`, `PRODUCT_REQUIREMENTS_GAPS.md`, `USER_JOURNEYS.md` | Designer, Product Owner |
| **`frontend/`** | `FRONTEND_ARCHITECTURE.md`, `ROUTE_AND_COMPONENT_INVENTORY.md`, `FRONTEND_TO_API_MAPPING.md`, `FRONTEND_ISSUES.md` | Frontend Engineer |
| **`backend/`** | `API_INVENTORY.md`, `API_CONTRACT_AUDIT.md`, `BACKEND_REQUIREMENTS_GAPS.md`, `BACKEND_HANDOFF.md` | Backend Engineer |
| **`ai/`** | `AI_FEATURE_INVENTORY.md`, `AI_ARCHITECTURE_AND_DATA_FLOW.md`, `AI_INTEGRATION_AUDIT.md`, `AI_REQUIREMENTS_GAPS.md` | AI Engineer, Clinical/Security |
| **`qa/`** | `END_TO_END_WORKFLOW_MATRIX.md`, `CROSS_ROLE_INTEGRATION_AUDIT.md`, `TEST_EXECUTION_REPORT.md`, `DEFECT_REGISTER.md` | QA Engineer, Release Manager |
| **`shared/`** | `REQUIREMENTS_AMBIGUITY_REGISTER.md`, `CROSS_TEAM_QUESTIONS.md`, `DECISIONS_REQUIRED.md`, `INTEGRATION_DEPENDENCY_MATRIX.md`, `SYSTEM_DIAGRAMS.md` | Cross-Functional Leadership |
| **`pdf/`** | **8 stakeholder PDFs** generated directly from the Markdown single source of truth | All Stakeholders |

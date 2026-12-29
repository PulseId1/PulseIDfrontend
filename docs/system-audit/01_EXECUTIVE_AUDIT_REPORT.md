# PulseID — Executive System Audit Report

**Document ID:** `SYS-DOC-01`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Orchestration:** Lead System Architect + 5 Independent Specialist Agents  
**Release Readiness Verdict:** **`NOT RELEASE READY`**

---

## 1. Mission & Investigation Method

Five independent specialist agents audited PulseID concurrently against **exact live sources of truth**:
1. **Agent 1 (`figma-product-analyst`)** — Live Figma `vKlQgpBzbeZrrwZOMhs9cG` (`3/3` pages, `57,368` XML nodes, `122/122` comments, `14/14` `get_design_context`, `7/7` `get_variable_defs`) + `8` product docs.
2. **Agent 2 (`frontend-arch-analyst`)** — Full Next.js `16.4.6` App Router repo (`306` TS/TSX files, `48` routes, `20` API modules) + `admin-console/` + `git diff` + `docs/manual-test/bugs.md`.
3. **Agent 3 (`backend-api-analyst`)** — Live Swagger JSON (`208` paths/ops, `35` tags, `201` schemas) + **`85` safe non-destructive live HTTP probes** (`2026-12-28`).
4. **Agent 4 (`ai-integration-analyst`)** — Figma AI section `1251:7491` (`5/5` frames) + all `src/features/ai/` & portal AI code + `14` live Swagger AI/OCR endpoints + `14` unauth runtime probes.
5. **Agent 5 (`qa-integration-analyst`)** — Executed static checks (`typecheck`, `lint`, `test:i18n`, `api-services.test.mjs`, `build`, `admin-console tsc`) + `4` browser suites (`puppeteer-core` + Edge) + challenged prior audit reports + built the `18`-workflow E2E matrix.

All findings were then reconciled across the full traceability chain:
`Product Requirement → Figma → Frontend → API Contract → Backend Behavior → Data Persistence → User-visible Result → QA Evidence`
*(and for AI: `AI Input → AI Service/Model → Output Schema → Validation → Human Review → Persistence/Action`).*

---

## 2. Executive Quantitative Scorecard

| Dimension | Exact Result | Source / Verification Note |
| :--- | :---: | :--- |
| **Figma Coverage** | `3/3` pages (`57,368` nodes), `4/4` target apps, `3/3` dark siblings, `122/122` comments (`83` open), `19` Patient mobile artboards | `get_screenshot` blocked (`0/3`, edit access); `get_design_context` `14/14` OK |
| **Frontend Routes & Code** | **`48`** `page.tsx` (`52/52` build pages), `306` TS/TSX (`189` client), `47` monolithic files `>500` lines + `3` in `admin-console` | `0` `any`, `0` `console.log`, `0` `middleware.ts`/`error.tsx`/`loading.tsx` |
| **API Surface & Matching** | **`208`** Swagger ops (`35` tags, `201` schemas); **`130/130`** unique `src/lib/api` literals matched (`0` missing, `0` method mismatch) | `78` unused by Next.js (`21` used by `admin-console`, `57` unused anywhere) |
| **Live Non-Destructive Probes** | **`85` HTTP probes** (`2026-12-28`): `Health: 200`, `11/11` public refs `200` (`Places` empty!), `48/48` auth `401`, `1` `403` AR (`ProcessDue`), `5` `404` removed legacy | `BE-SEC-01` **PASS**; **NEW P1 `BE-001`**: `https://pulseideg.com` NOT in CORS allowlist! |
| **AI / OCR / RAG Status** | **`14`** live Swagger AI/OCR ops (`9` canonical + `5` aliases); **`3/14`** called by FE; **`16`** field mismatches; `87` orphaned `public/assets/ai/` files | Internal model/GPU/RAG services **`UNKNOWN`** (unverifiable via Swagger) |
| **18-Workflow E2E Matrix** | **`5`** `LIVE VERIFIED` (2026-12-24) · **`5`** `FAIL — REPRODUCED` · **`6`** `BLOCKED — BACKEND` · **`2`** `NOT TESTED` | `0` mocked counted as live E2E |
| **Reconciled Unified Issues** | **`66` deduplicated unique findings** (excl. resolved `BE-SEC-01` & fixed subset) — **`11` P0 · `24` P1 · `23` P2 · `8` P3** | See Section 4 & `qa/DEFECT_REGISTER.md` for full 15-field registry |
| **Safe Frontend Fixes Applied** | **`9` targeted pure-frontend edits** across `10` source files (`FE-003`, `FE-004`, `FE-006` FE, `FE-007`, `FE-008`, `FE-011`, `FE-012`, `FE-016`, `FE-025`, `QA-005` alias) | Verified with `typecheck`, `lint`, `test:i18n`, `api-services.test.mjs`, `next build` |
| **Cross-Team Questions** | **`115` raw agent questions** (`32` DES/PO, `12` FE, `15` BE, `22` AI, `8` QA — deduplicated & indexed in `shared/CROSS_TEAM_QUESTIONS.md`: **`89` unique actionable IDs**) | Zero unresolved product ambiguities silently guessed |

---

## 3. Critical Cross-Layer Contradictions Caught by Reconciliation

These contradictions would have remained invisible in any single-layer review:

1. **`bugs.md` #2 Misattribution (Agent 1 vs Agent 2):** Manual QA and Agent 1 reported "remove profile photo from patient **login**". Agent 2 proved directly in source code that `LoginForm.tsx` has **NO** profile photo field — the optional Profile Photo block lives in **`PatientRegisterForm.tsx:545-599`** (and `ClinicianRegisterWizard.tsx:1236-1287`). **Owner: `NEEDS DECISION` / `PRODUCT OWNER` + `DESIGNER`.**
2. **Stale `BE-SEC-01` Claim vs Live Reality (Agent 1/Docs vs Agent 3/5):** Prior docs still flagged arbitrary CORS reflection (`BE-SEC-01`). Live probes on `2026-12-28` proved `BE-SEC-01` is **FIXED / PASS**, while discovering a **NEW P1 blocker `BE-001`**: custom domain `https://pulseideg.com` receives **no CORS headers**.
3. **Prior "0 Mobile Artboards" Error (Docs vs Agent 1):** Prior parity reports claimed `0` mobile artboards exist. Live Figma `vKlQgpBzbeZrrwZOMhs9cG` contains **`19` `390px` Patient Light artboards** (`364:1129`), **`20` native `390px` frames** (`0:1` `APP`), and **`1` mobile landing frame** (`218:419`). Only Doctor, Pharmacist, AI, and Dark Mode genuinely lack mobile artboards.
4. **Prior `STAB-PHM-05` Misclassification (Docs vs Agent 5):** Stabilization docs blamed `BE-AUTH-02` for blocking Pharmacist Dispense. Agent 5 proved **`src/app/pharmacist/dispense/page.tsx:1822-1825` NEVER calls `PharmacyService.dispense()` in Live Mode** and displays a stale message claiming Swagger lacks the endpoint (`QA-001`).
5. **Consent Category Taxonomy Chaos (4-Way Split):**
   - Patient modal `583:5341`: **per-record, read-only (5 records, no future uploads)**
   - Doctor chart modals (`DoctorChartModals`): **5 categories**
   - `SimpleAccessRequestCard` / historical tests: **9 categories** (with `"OTC Dispensing"` silently dropped before our fix!)
   - Figma AI `1251:7593`: **11 categories**
   - Live Swagger `Lookups/Values`: **13 exact tokens**
6. **AI Banner & DTO Reality Inversion (Agent 2/4/5):** `BackendCompatibilityBanner` falsely tells users *"Cached backend Swagger (72 paths) does not yet declare AI/OCR routes"* while live Swagger declares **`14` AI/OCR endpoints** (`208` total paths!). Every AI DTO in `src/lib/api/types.ts` diverges from Swagger, and `PatientAiWorkspace`/`DoctorAiWorkbench`/`PharmacistAiGate` **fail open** to `"SUPPORTED_SPL"`.
7. **ID Collision & Dropped Blockers in Historical Docs (Agent 5):** `CRITICAL_BUGS_AND_BLOCKERS.md` used `BE-AUTH-02` for P3 JWT `iat`/cookie hardening; `BACKEND_BLOCKERS.md` reused `BE-AUTH-02` for P1 Email OTP `503`, silently dropping the P3 JWT finding, `BE-VAL-01`, and `BE-DATA-01`.
8. **Cross-Screen Persona Clinical Contradiction (Agent 1 & 4):** Patient `Ahmed Hassan` (`PT-10482`) has **Ibuprofen-only** allergy in `1251:7492` & `1251:7593` (no beta-lactam allergy), yet the exact same patient is **hard-blocked for Penicillin allergy** on `Hibiotic` in Pharmacist `1251:7671` (and Age `34` vs `48`, PLAVIX `setid` `de8b0b67` vs `de8a19c2`).

---

## 4. Issue Distribution Summary (Consolidated, Deduplicated)

### By Severity
| Severity | Count | Key Themes |
| :--- | :---: | :--- |
| **P0 — Critical / Release-Blocking** | **11** | Unprotected `/admin/ai` & `/ai/safety-states`; prod Demo login cards & no SSR middleware; AI unsafe live write bypassing `ConfirmAndSave`; fail-open `SUPPORTED_SPL`; IAM hardening note; OTP channel conflict; Law 151/2020 emergency access vs `403`; Read-Only vs Write consent; Pharmacist Rx vs OTC legal scope; undocumented `Pharmacy Super Admin`; AI SaMD/clinical liability |
| **P1 — High / Required Before Release** | **24** | `BE-AUTH-02` OTP `503`, `BE-001` missing `pulseideg.com` CORS, `BE-STR-01/02` upload `500`s, `QA-001` unwired live dispense, `QA-003`/`FE-005`/`AI-001` AI contract drift, missing `patientId` in Doctor/Pharm AI, hardcoded `DoctorAiWorkbench` consent & `AdminAiConsole` KPIs, `message_ar`-only safety warnings, missing `error.tsx`/`loading.tsx`, missing AI/Pharm/Admin auth/mobile/dark frames, unverified AI clinical claims, missing PHI consent/traceability |
| **P2 — Medium / Required for Complete Workflows** | **23** | `BE-PERM-01` `403` clinical writes, `BE-AUTH-01` 1-typo OTP kill, `BE-002..010` (`ProcessDue`, Arabic `403`, missing security headers, OpenAPI hygiene, non-v1 aliases, empty `Places`, flat `PrescriptionDTO`), `QA-002`/`004`/`005`/`006`/`008`/`009`/`011`/`012`, monoliths (`47+3`), legacy `AuthContext`, duplicate routes, AI i18n/RTL, `45s` vs `180s` timeout, `411` Delete header, `bugs.md` #2 |
| **P3 — Low / Improvements & Hygiene** | **8** | `BE-011..014` REST verbs/envelopes/JWT claims/MedicalHistory overlap, `FE-021..024`/`026`, `AI-025` orphaned 87 assets, `QA-010`/`013` notifications & `e2e-helpers` |
| **Total Open/Tracked Issues** | **66** | *(Excludes **`BE-SEC-01`** verified fixed & **pure-FE items fixed in this audit**)* |

### By Owner (Exact 8-Owner Taxonomy)
| Owner | Count | Primary Responsibilities |
| :--- | :---: | :--- |
| **`BACKEND ENGINEER`** | **18** | `BE-AUTH-02`, `BE-001` (`pulseideg.com`), `BE-STR-01/02`, `BE-PERM-01`, `BE-AUTH-01`, `BE-002..014`, `OcrConfirmAndSave` / warning localization |
| **`FRONTEND ENGINEER`** | **16** | `QA-001` dispense wiring, `FE-001`/`QA-007` `/admin/ai` guard, `FE-005` AI DTO sync, `ConfirmAndSave`, `Sessions*`, `upload-report-modal`, `i18n.browser.mjs`, monoliths, AI i18n |
| **`AI ENGINEER`** | **7** | Model/RAG/SPL verification, `validate_citations()`, Emergency 123 SLA, PHI redaction pipeline, `ocrResult` & bbox schema, traceability metadata |
| **`DESIGNER`** | **8** | Canonical Figma file cleanup, missing mobile/auth/dark frames, role navbars/footers, empty/error/`503` states, RTL artboards, token hygiene, sample data |
| **`PRODUCT OWNER`** | **7** | Phase scope (`PRODUCT_SCOPE.md` v2), OTP channel, Law 151/2020 break-glass, Pharmacy Super Admin, Rx/OTC legal scope, AI liability, retention policy |
| **`QA ENGINEER`** | **3** | Track `/tests` in git, fix `e2e-helpers.mjs`, real behavioral unit tests, live re-execution post-`BE-AUTH-02` |
| **`SHARED / ARCHITECTURE`** | **4** | Canonical consent enum matrix (`9`/`11`/`13`), cross-role escalation inbox, `Admin` `typeId=4` auth model, cookie/SSR auth strategy |
| **`NEEDS DECISION`** | **3** | `bugs.md` #2 (photo in Registration vs Login), `Walk 5,000 Steps / EGP 10` card, `MedicalHistory` vs `PastMedicalHistory` consolidation |

---

## 5. Safe Frontend Fixes Applied & Verified in This Audit

Per Section 10 (only evidence-backed, pure-frontend, zero invented business rules, zero hidden backend blockers):

| Issue ID | File(s) Modified | Change Applied | Result |
| :--- | :--- | :--- | :--- |
| **`FE-011`** (`bugs.md` #1) | `src/features/landing/components/connects-everyone-section.tsx` | Matched `quote-card-665.svg` `1.4:1` ratio (`24×17`, `34×24`, `28×20`) + `style={{ height: "auto" }}` | Eliminates Next.js `<Image>` aspect-ratio warning |
| **`FE-012`** (`bugs.md` #3) | `src/features/auth/components/StateCitySelector.tsx` | Changed `default` variant `px-3.5` → `ps-3.5 pe-10` | Fixes State/Governorate label overlap with `▼` caret |
| **`FE-003`** | `src/lib/demo/demo-service.ts`, `src/features/auth/components/OtpVerification.tsx`, `src/lib/i18n/dictionaries/auth.ts` | Standardized Demo OTP to 5 digits (`"12345"`, `/^\d{5}$/`) matching `OTP_LENGTH = 5` & EN dict | Unblocks Demo OTP flow |
| **`FE-004`** | `src/app/pharmacist/patient/page.tsx` | Added `useParams<{ id?: string }>()` fallback when `?id=` query param absent | Fixes `/pharmacist/patient/[id]` ignoring path param |
| **`FE-006`** (FE half) | `src/lib/api/auth-service.ts`, `src/features/auth/utils/present-auth-error.ts` | Preserved `statusCode` on `AuthResponse`; added AR matcher for `503` / OTP email unavailable | Proper AR/EN error UX for `503` (backend outage remains open!) |
| **`FE-007`** | `src/lib/api/auth-service.ts` | Fixed `loginType` fallback (`userName.includes("@") ? 2 : 1`) instead of `requestedRoleTypeId` | Prevents Doctor/Pharmacist `typeId` corrupting `loginType` |
| **`FE-008` + `FE-025`** | `src/lib/api/client.ts` | Added `AbortController` timeout + dynamic `lang` to `tryRefreshAccessToken()`; preserved backend `403` error message | Prevents indefinite refresh hangs & silent `403` detail loss |
| **`FE-016`** | `src/features/ai/components/patient-ai-workspace.tsx` | Added `URL.revokeObjectURL` cleanup & demo `setTimeout` cleanup on unmount | Eliminates blob URL & timer leaks |
| **`QA-005`** (alias) | `src/lib/api/requests-service.ts` | Added `"otc dispensing": "OTC"` to `REQUEST_CATEGORY_ALIASES` | Prevents silent category drop on Doctor requests |

> **Not fixed intentionally (require BE/AI/Design/PO decision):** `FE-001` (`/admin/ai` needs `typeId=4` Admin contract), `FE-002` (Demo Mode prod policy), `FE-005`/`AI-001`/`AI-002`/`QA-003`/`QA-008` (AI schema & `ConfirmAndSave` sign-off), `QA-001` (`/pharmacist/dispense` payload vs flat `PrescriptionDTO`), `FE-013` (`bugs.md` #2 Registration vs Login ambiguity).

---

## 6. Release Verdict

**Verdict: `NOT RELEASE READY`**  
Refer to [`03_RELEASE_READINESS.md`](./03_RELEASE_READINESS.md) for the full gate criteria and prioritized P0–P3 action plan.

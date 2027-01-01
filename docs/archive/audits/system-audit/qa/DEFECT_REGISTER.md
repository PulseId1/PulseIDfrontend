# PulseID — Consolidated Defect Register (Unified Cross-Layer Model)

**Document ID:** `QA-DOC-04`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Total Tracked Open Issues:** **`66`** (**`11` P0 · `24` P1 · `23` P2 · `8` P3**) — *excludes `BE-SEC-01` (verified fixed) & pure-FE defects fixed in this audit.*

## 1. Unified QA-Discovered Defects (`QA-001` – `QA-014`)

| ID | Sev | Area / File | Affected Roles | Issue Summary & Evidence | Owner | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **`QA-001`** | **P1** | `pharmacist/dispense/page.tsx:1822-1825` | Pharmacist | Live **Confirm Dispense** never calls `PharmacyService.dispense()`; displays stale error claiming Swagger lacks endpoint | `FRONTEND ENGINEER` | Open |
| **`QA-002`** | **P2** | `account-service.ts:69` | Doctor, Pharmacist | `uploadVerificationDocuments()` has **0 UI call sites** | `FRONTEND ENGINEER` | Open |
| **`QA-003`** | **P1** | `types.ts`, `src/features/ai/*` | P / D / Ph | AI OpenAPI drift (sends `role`, drops `sessionId`/`patientId`, reads `safetyState`/`citations` vs `status`/`sources`/`warnings`) | `FRONTEND ENGINEER` + `BACKEND ENGINEER` | Open |
| **`QA-004`** | **P2** | `attachments-service.ts`, `upload-report-modal.tsx` | Patient, Doctor | `getAll`/`download`/`delete` have **0 UI call sites**; `upload-report-modal.tsx` is dead UI | `FRONTEND ENGINEER` | Open |
| **`QA-005`** | **P2** | `requests-service.ts`, `doctor-chart-modals.tsx` | Doctor | `"OTC Dispensing"` silently dropped *(alias **fixed**)*; `DoctorChartModals` has `5` categories vs `9` vs `13` | `FRONTEND ENGINEER` + `SHARED` | Alias Fixed / UI Open |
| **`QA-006`** | **P2** | `patient-medical-records-workspace.tsx`, `pharmacist-patient-hub.tsx` | Doctor, Pharmacist | Doctor omits `categories`/`permissionLevel`; Pharmacist sends `"View"` vs `"Read"`/`"ReadWrite"` | `FRONTEND ENGINEER` | Open |
| **`QA-007`** | **P1** | `src/app/admin/ai/page.tsx`, `ai/safety-states/page.tsx` | Admin, Public | Missing `RoleGuard`/`layout.tsx`; fake health check (`BloodType/GetAll`) + hardcoded KPIs | `FRONTEND ENGINEER` + `BACKEND ENGINEER` | Open |
| **`QA-008`** | **P2** | `patient-ai-workspace.tsx`, `pharmacist-ai-gate.tsx` | Patient, Pharmacist | Live `scanAndChat` never populates OCR `items`; `ConfirmAndSave` & `5` `Sessions*` unwired; local `gateStatus` | `FRONTEND ENGINEER` | Open |
| **`QA-009`** | **P2** | `tests/i18n.browser.mjs:231`, `LoginForm.tsx` | QA / Auth | `test:e2e:i18n` fails (`EXIT=1`) — `LoginForm` ignores `?target=demo` | `QA ENGINEER` + `FRONTEND ENGINEER` | Open |
| **`QA-010`** | **P3** | `src/components/common/Header.tsx` | All | Notification `markRead`/`markAllRead` optimistic fire-and-forget; no polling/focus refresh | `FRONTEND ENGINEER` | Open |
| **`QA-011`** | **P2** | `.gitignore:71-72` | QA / DevOps | Both `/tests` and `/admin-console/` are gitignored — fresh clones lose all test suites | `QA ENGINEER` | Open |
| **`QA-012`** | **P2** | `docs/stabilization/*`, `docs/figma-implementation/*` | All | Stale `47/47` route count, arithmetic error (`15` vs `18`/`19`), "Playwright" mislabel, "14 unit tests" mislabel, `BE-AUTH-02` collision | `QA ENGINEER` | Superseded by this audit |
| **`QA-013`** | **P3** | `tests/e2e-helpers.mjs`, `ai-routes-qa.mjs` | QA | Writes wrong `pulseid_lang` key; skips `loading="lazy"` broken imgs & `390px` shots | `QA ENGINEER` | Open |
| **`QA-014`** | **P3** | `GET /api/v1/Places/GetAll` (`BE-DATA-01`) | All | `LIVE VERIFIED` `totalCount: 0` | `BACKEND ENGINEER` | Open |

## 2. Cross-Reference Index to Domain Registers
- **Product & Design (`REQ-001..020`, `DES-001..012`):** [`../design/PRODUCT_REQUIREMENTS_GAPS.md`](../design/PRODUCT_REQUIREMENTS_GAPS.md)
- **Frontend (`FE-001..026`):** [`../frontend/FRONTEND_ISSUES.md`](../frontend/FRONTEND_ISSUES.md)
- **Backend (`BE-AUTH-02`, `BE-SEC-01`, `BE-STR-01/02`, `BE-PERM-01`, `BE-AUTH-01`, `BE-VAL-01`, `BE-DATA-01`, `BE-001..014`):** [`../backend/BACKEND_HANDOFF.md`](../backend/BACKEND_HANDOFF.md)
- **AI Safety & Integration (`AI-001..026`):** [`../ai/AI_REQUIREMENTS_GAPS.md`](../ai/AI_REQUIREMENTS_GAPS.md)

## 3. Unified Issue Counts by Severity & Owner (Deduplicated Across All 5 Agents)
- **P0 (`11`):** `FE-001/AI-003/QA-007` (unprotected `/admin/ai`), `FE-002` (prod Demo Mode), `AI-002` (`UploadModal` bypasses `ConfirmAndSave`), `AI-004` (fail-open `SUPPORTED_SPL`), `AI-006` (IAM/secret rotation), `REQ-001` (OTP channel), `REQ-002` (Law 151/2020 break-glass), `REQ-003` (Read-Only vs Write consent), `REQ-005` (Pharm Rx vs OTC), `REQ-006` (Pharmacy Super Admin), `REQ-008` (AI clinical liability).
- **P1 (`24`):** `BE-AUTH-02`, `BE-001`, `BE-STR-01`, `BE-STR-02`, `QA-001`, `FE-005/AI-001/QA-003`, `AI-005`, `AI-007`, `AI-008`, `AI-009`, `AI-010`, `AI-011`, `AI-012`, `AI-013`, `AI-014`, `AI-015`, `AI-016`, `FE-009`, `FE-010`, `DES-001`, `DES-002`, `DES-003`, `DES-004`, `DES-005`.
- **P2 (`23`):** `BE-PERM-01`, `BE-AUTH-01`, `BE-VAL-01`, `BE-002..010`, `QA-002`, `QA-004`, `QA-005/006`, `QA-008`, `QA-009`, `QA-011`, `FE-013`, `FE-014`, `FE-015`, `FE-017/018/019/020`, `AI-017..023`, `DES-006..012` (deduplicated).
- **P3 (`8`):** `BE-011..014`, `FE-021..024/026`, `AI-025`, `QA-010/013`.

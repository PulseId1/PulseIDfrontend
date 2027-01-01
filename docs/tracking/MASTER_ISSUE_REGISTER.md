# PulseID — Master Issue Register (Single Source of Truth)

**Last Verified:** `2026-12-30` · **Supersedes:** [`../archive/audits/system-audit/MASTER_ACTION_TRACKER.md`](../archive/audits/system-audit/MASTER_ACTION_TRACKER.md) *(preserved as historical snapshot)*  
**Status Legend:** `VERIFIED FIXED` · `PARTIALLY FIXED` · `OPEN` · `BLOCKED` · `NEEDS DECISION` · `UNVERIFIED` · `SUPERSEDED`

---

## 1. Release Summary

- **Release-Critical Blockers (`2`):** `AI-01` (upstream AI/OCR `503`/hang `>60s` + Arabic ignoring `lang: en`), `AUTHZ-01` (empty `categories: ""` wildcard consent escalation).
- **High-Priority Open Work (`6`):** `RT-04` (duplicate routes), `AUTHZ-02`–`AUTHZ-04` (unauthenticated `ProcessDue`, missing Next.js `middleware.ts`, `Requests/Update` contract), `BE-07`, `BE-02` (direct API CORS — mitigated in Next.js via same-origin proxy `9e39de5`).
- **Verified Resolved (`26`):** `BE-01`, `BE-03`, `BE-04` *(partial)*, `BE-SEC-01`, `FE-01`–`FE-02`, `FE-05`, `FE-10`–`FE-15`, `RT-01`–`RT-03`, `RT-05`, `RT-07`, `STAB-01`–`STAB-08` (all 8 concrete stabilization bugs from `todo/bugs/flow.md`).

---

## 2. Authoritative Issue Register

### A. Routing & Navigation (Newly Audited `2026-12-30`)

| ID | Title | Category | Severity | Status | Owner | Affected Roles | Source / Latest Evidence | Next Action |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| `RT-01` | Cross-role AI links bounce users through `RoleGuard` (`doctor-ai-workbench.tsx:174`, `admin-ai-console.tsx:150`, `rag-safety-states-view.tsx`) | Routing | **High** | `VERIFIED FIXED` | Frontend | Doctor, Pharmacist, Admin | `stabilization-regressions.test.mjs` + `next build` `2026-12-30` | Closed — role-scoped links only |
| `RT-02` | `/pharmacist/prescriptions` passed `?id=${rx.rxNumber}` (`RX-8`) to `/pharmacist/dispense`, failing to match numeric `p.id` | Routing | **High** | `VERIFIED FIXED` | Frontend | Pharmacist | `prescriptions/page.tsx` sends `?rx=${encodeURIComponent(rx.id)}&patient=...`; `dispense/page.tsx` matches `p.id \|\| p.rxNumber` | Closed |
| `RT-03` | `/pharmacist/dispense` stepper `goToStep()` wiped `rx`/`id`/`patient` query params | Routing | **High** | `VERIFIED FIXED` | Frontend | Pharmacist | `dispense/page.tsx` preserves `URLSearchParams(searchParams.toString())` + `stabilization-regressions.test.mjs` | Closed |
| `RT-04` | Duplicate & inconsistent route patterns (`/patient/doctor` vs `/doctors`, `/doctor/patient/[id]` vs `patients/[id]`, `/pharmacist/patient?id=` vs `/[id]`, missing `/patient/pharmacists`) | Routing | **Medium** | `OPEN` | Frontend | Patient, Doctor, Pharmacist | Route inventory `2026-12-30` | Consolidate canonical routes & keep clean redirects |
| `RT-05` | Header dropdown `"My Profile"` and `"Personal Information"` pointed to identical URL for Doctor & Pharmacist | Navigation | **Low** | `VERIFIED FIXED` | Frontend | Doctor, Pharmacist | `Header.tsx` hides Row 2 when `personalInfoHref === profileHref` | Closed |
| `RT-06` | AI workspaces (`/patient/ai`, `/doctor/ai`, `/pharmacist/ai`) absent from primary desktop/mobile navbars | Navigation | **Medium** | `OPEN` | Frontend / Design | Patient, Doctor, Pharmacist | `Header.tsx:144-160`, `mobile-bottom-nav.tsx` | Confirm intended entry points (`DES-02`) |
| `RT-07` | Temporary `dev-preview` bypass (`isActiveDevPreview`) in `RoleGuard.tsx` | Auth / Routing | **Medium** | `VERIFIED FIXED` | Frontend | All | Removed from `src/components/auth/role-guard.tsx` + regression test | Closed |
| `RT-08` | Unverified CTO recording/notes not present in repository | Governance | **High** | `NEEDS DECISION` | Product / CTO | All | Repo search `2026-12-30` (note: manual bugs supplied in `todo/bugs/flow.md`) | User to supply any additional CTO notes |

### A2. Stabilization Bugs from `todo/bugs/flow.md` (`2026-12-30`)

| ID | Title | Category | Severity | Status | Owner | Affected Roles | Evidence / Fix |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| `STAB-01` | Patient Records `?tab=prescriptions` retained previously visited tab (stale state under `cacheComponents`) | Navigation | **Critical** | `VERIFIED FIXED` | Frontend | Patient | Created `record-tabs.ts`; `use-medical-records.ts` syncs authoritatively with `useSearchParams()` & pushes URL on tab switch; `<Suspense>` wrapper in `records/page.tsx`; `RecentMedicalActivity` routes `history` → `?tab=history` |
| `STAB-02` | Dashboard Quick Actions circular/missing tab targets | Navigation | **High** | `VERIFIED FIXED` | Frontend | Patient, Doctor, Pharmacist | Patient Records card → `?tab=history`; Doctor `"My Patients"` → `/doctor#recent-patients` (anchor added); fixed stale `ai-assistant-modal.tsx` live greeting |
| `STAB-03` | Authenticated Navbar had `LanguageToggle` inside center `<nav>` pill instead of beside `ThemeToggle` | UI / Layout | **High** | `VERIFIED FIXED` | Frontend | All | Moved `LanguageToggle` outside `<nav>` next to `ThemeToggle` in `Header.tsx`; visually verified in `pharmacist-otc-selected.png` & DOM probe (`langInNav: false, langOutside: true`) |
| `STAB-04` | `Failed to proxy /api/v1/AIAssistant/Chat — socket hang up / ECONNRESET` | Proxy / AI | **Critical** | `VERIFIED FIXED` *(FE proxy)* / `BLOCKED` *(Upstream AI `>60s` hang)* | Frontend + Backend | All | Added `src/lib/server/ai-proxy.ts` + Route Handlers `/api/v1/AIAssistant/[...path]` (`40s`) & `/api/v1/OCR/[...path]` (`55s`) returning structured JSON `504`/`503` (runtime-tested EN/AR) |
| `STAB-05` | Created Chronic/Allergy/Surgery/Medication fields rendered as `"Not recorded"` or wrong status | Data Integrity | **Critical** | `VERIFIED FIXED` | Frontend | Patient, Doctor | Added `medical-info-mappers.ts`, updated all 4 panels + 3 modals, replaced generic 2-field modal with `AddMedicationModal` sending all DTO fields; verified against exact `flow.md` payloads |
| `STAB-06` | First-time Patient Health Info onboarding threw `"Your role cannot add these records!"` (`403`) | Authorization / Integration | **Critical** | `VERIFIED FIXED` | Frontend | Patient | `sync-medical-profile.ts` switched from forbidden `MedicalHistory/Create` to authorized `PastMedicalHistory/{Create,Update,delete}`; updated onboarding, `profile/edit`, and `use-patient-profile.ts` |
| `STAB-07` | `/patient/records` Lab/Radiology missing required `Results`; `UploadReportModal` lacked target record picker; live Patient saw 403 add buttons on Diagnoses/Prescriptions | Forms / AuthZ | **High** | `VERIFIED FIXED` | Frontend | Patient, Doctor | Added required `Results` to `AddLabTestModal` & `AddRadiologyModal`; sent `results` in `AddDiagnosisModal` & `CreatePrescriptionModal`; added target record picker in `UploadReportModal`; added `AddPastHistoryModal`; gated live Patient `diagnoses`/`prescriptions` actions |
| `STAB-08` | `/pharmacist/otc` showed `"No medication selected for dispensing."` with no picker & omitted `pharmacyDescription` | Workflow | **High** | `VERIFIED FIXED` | Frontend | Pharmacist | Replaced single-string state with explicit `selectedMedications[]`, added Quick-Select chips, per-item controls, duplicate/double-submit guards, and `pharmacyDescription`; fixed stale `/api/v1/OTC/AddUpdate` copy → `OTC/Create` |

### B. Authorization & Security

| ID | Title | Category | Severity | Status | Owner | Affected Roles | Source / Latest Evidence | Next Action |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| `AUTHZ-01` | Empty `categories: ""` on `Requests/Create` acts as wildcard granting access to ALL categories (incl. `Consultation`) | Authorization | **Critical** | `NEEDS DECISION` / `OPEN` | Backend + Product | Patient, Doctor, Pharmacist | Live `403` msg + `e2e_clinical_loop.mjs` `2026-12-29` | Require explicit categories or Patient-side confirmation before wildcard grant |
| `AUTHZ-02` | `POST /api/v1/MedicationReminders/ProcessDue` has `sec=False` in OpenAPI (`BE-05`) | Security | **High** | `OPEN` | Backend | System / Patient | `swagger_latest.json` `2026-12-29` | Enforce `X-Cron-Secret` or Admin role and declare security in OpenAPI |
| `AUTHZ-03` | No Next.js `middleware.ts`; all route guards (`RoleGuard`) are client-side only | Security / Auth | **Medium** | `OPEN` | Frontend | All | `Test-Path src/middleware.ts` = `False` | Evaluate cookie-backed session or document SPA/client-guard threat model |
| `AUTHZ-04` | `POST /api/v1/Requests/Update` modifies `note` only (does not enforce `statusId`/`categories` changes — uses `DashBoard/PatientsRequetsApprove`), but FE `RequestsService.update` still sends `statusId`/`categories` | Integration / AuthZ | **Medium** | `OPEN` | Frontend + Backend | Patient, Doctor | `swagger_latest.json` + live `400 Note is required` | Align `RequestsService.update` DTO and deprecate ambiguous fields |
| `FE-01` | `/admin/ai` & `/ai/safety-states` guards, infra ID removal, prod Demo Mode gating | Security | **Critical** | `VERIFIED FIXED` | Frontend | Admin / Public | Verified Edge `PROD_DEMO_BTNS=0`, `NO_CLOUD_RUN_ID=true` (`7e4e215`, `0cbfaf0`) | Re-test Admin access once `BE-07` (`UserType=4`) exists |
| `BE-07` | Admin claim (`UserType=4`) undocumented in OpenAPI; defensive security headers missing | Security | **High** | `OPEN` | Backend | Admin | `Health/Email` & `Storage` `403` for `1/2/3`; `PD-06` | Document Admin role & add HSTS/XFO/nosniff headers |
| `BE-SEC-01` | Arbitrary CORS origin reflection | Security | **Critical** | `VERIFIED FIXED` | Backend | All | Live `OPTIONS` probes `2026-12-28`/`29` | Closed |

### C. Backend & Storage (`BE-*`)

| ID | Title | Category | Severity | Status | Owner | Affected Roles | Source / Latest Evidence | Next Action |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| `BE-01` | Email OTP `503` outage (`BE-AUTH-02`) | Backend / Auth | **Critical** | `VERIFIED FIXED` | Backend | All | Live `Login`, `ResendOTp`, `SignIn` `200 OK` for all 3 roles `2026-12-29` | Keep SMTP monitoring on `Health/Email` |
| `BE-02` | Direct API CORS rejects `https://pulseideg.com` & `www` | Backend / Infra | **High** | `PARTIALLY FIXED` *(FE proxy)* / `OPEN` *(BE)* | Backend | All | FE proxy (`9e39de5`) verified `200` on `127.0.0.1:3099`; direct `OPTIONS` to `run.app` still omits `ACAO` for `pulseideg.com` | Backend add `https://pulseideg.com` to `WithOrigins(...)` for direct clients |
| `BE-03` | Profile image & Attachment GCS storage `500` (`BE-STR-01/02`) | Backend | **High** | `VERIFIED FIXED` | Backend | All | Live `ProfileImage` `200`, `Attachments/Upload` `200`, `Download` `200`, `.txt` `400` (`2026-12-29`) | Closed |
| `BE-04` | Doctor clinical write `403` (`BE-PERM-01`) + dynamic `expiresAt` | Backend / AuthZ | **High** | `PARTIALLY FIXED` | Backend | Doctor, Patient | `Consultation`, `Diagnosis`, `Rx` writes `200 OK` live `2026-12-29`; `expiresAt` enforcement not yet live-verified | Verify `expiresAt` expiry enforcement & distinct `403` codes |
| `BE-05` | `ProcessDue` auth/EN `403` & `AI/Sessions/{id}/Delete` `411` | Backend | **Medium** | `OPEN` | Backend | System, AI | `swagger_latest.json` (`2026-12-29`) | Fix `ProcessDue` security & `Sessions/{id}/Delete` empty-body handling |
| `BE-06` | Single-attempt OTP invalidation (`BE-AUTH-01`) | Backend / Auth | **Medium** | `OPEN` | Backend | All | Historical `2026-12-24`; awaiting `PD-02` | Allow 3–5 attempts before invalidating active code |
| `BE-08` | `PrescriptionDTO` lacks structured line items; `Places/GetAll` empty | Backend | **Medium** | `NEEDS DECISION` | Backend / Product | Doctor, Pharmacist | `swagger_latest.json` + `PD-04` | Confirm line-item vs flat Rx model (`PD-04`) |

### D. AI & OCR (`AI-*`)

| ID | Title | Category | Severity | Status | Owner | Affected Roles | Source / Latest Evidence | Next Action |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| `AI-01` | Upstream AI Chat & OCR Scan return `503` (Arabic error ignoring `lang: en`); missing typed schemas & traceability | AI / Backend | **Critical** | `OPEN` / `BLOCKED` | AI Engineer + Backend | Patient, Doctor, Pharmacist | Live `AIAssistant/Chat` `503`, `OCR/ScanPrescription` `503` (`2026-12-29`) | Restore upstream AI/OCR services, honor `lang: en`, publish schemas |
| `AI-CL-01..04` | Internal Cloud Run IAM, model/validation manifest (`423` cases), PHI redaction, latency/rate SLOs | AI / Ops | **High** | `UNVERIFIED` | AI Engineer | All | Not inspectable from repo/Swagger | AI Engineer to provide signed manifest & IAM confirmation |

### E. Frontend Implementation (`FE-*`)

| ID | Title | Category | Severity | Status | Owner | Affected Roles | Source / Latest Evidence | Next Action |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| `FE-02` | OCR `ocrError` save block, `ConfirmAndSave` wiring, fail-closed `UNVERIFIED` badge | AI / Safety | **Critical** | `VERIFIED FIXED` *(FE)* / `BLOCKED` *(Live E2E)* | Frontend | Patient, Doctor, Pharmacist | `210ef43` + `api-services.test.mjs` `18/18` | Re-run live OCR E2E once `AI-01` `503` is resolved |
| `FE-03` | Live `/pharmacist/dispense` Confirm wired to `POST /api/v1/Pharmacy/Dispense` | Integration | **High** | `VERIFIED FIXED` *(Code)* / `READY FOR QA` *(UI)* | Frontend | Pharmacist | `51460fc` + live `Pharmacy/Dispense` `200`/`409` | Click-through UI dispense test in QA |
| `FE-04` | AI DTO alignment, `sessionId`/`patientId`, `Sessions*`, `<AiResponseDetails>` | AI / Integration | **High** | `READY FOR QA` *(Code)* / `BLOCKED` *(Live)* | Frontend | Patient, Doctor, Pharmacist | `a075ebb`, `7e4e215` | Live verify once `AI-01` is online |
| `FE-05` | Removed hardcoded Doctor consent badge & fake `BloodType` Admin health probe | Integration | **High** | `VERIFIED FIXED` | Frontend | Doctor, Admin | `7e4e215` | Closed |
| `FE-06` | Unified access-request `permissionLevel` (`Read`/`ReadWrite`) & `categories` | Integration | **Medium** | `PARTIALLY FIXED` | Frontend | Doctor, Pharmacist | `9802229`, `51460fc`; awaiting `PD-03` for `13`-category parity | Align remaining `5`- vs `9`-category modals after `PD-03` |
| `FE-07` | Tracked `/tests`, fixed `e2e-helpers.mjs` (`pulseid-language`), updated `i18n.browser.mjs` | Testing | **Medium** | `VERIFIED FIXED` | Frontend / QA | All | `34dfb84`, `13/13` public/auth Edge routes pass | Enable `NEXT_PUBLIC_ENABLE_DEMO_MODE=true` when running demo portal E2E |
| `FE-08` | Wired `UploadReportModal` to `AttachmentsService.upload`; record list/download/delete UI & Verify docs upload | Integration | **Medium** | `PARTIALLY FIXED` | Frontend | Patient, Doctor, Pharmacist | `210ef43` (`UploadReportModal` fixed); list/download/delete & Verify docs UI still minimal | Wire attachment list/download/delete in record detail modals |
| `FE-09` | App Router `error.tsx`/`global-error.tsx`/`loading.tsx`, 404 copy, AI disclaimers | UX / Boundary | **Medium** | `PARTIALLY FIXED` | Frontend | All | `fd40447`, `7e4e215`; full AI AR/RTL copy awaits `PD-05`/`DES-04` | Complete AI i18n dictionary after `PD-05` |
| `FE-10` | Doctor `/doctor/patient/[id]` `.toLowerCase` crash on numeric `lp.id` | Frontend | **High** | `VERIFIED FIXED` | Frontend | Doctor | `9802229` + Edge screenshot `doctor-patient-chart-fixed.png` | Closed |
| `FE-11` | Pharmacist `/pharmacist/patient/[id]` raw `#5` blood type display | Frontend | **Medium** | `VERIFIED FIXED` | Frontend | Pharmacist | `51460fc` + Edge screenshot `pharmacist-patient-hub-fixed.png` (`A+`) | Closed |
| `FE-12` | `/pharmacist/activities` status fetching (`2`,`3`), badges & completed count | Frontend | **Medium** | `VERIFIED FIXED` | Frontend | Pharmacist | `51460fc` + Edge screenshot `polish-pharmacist-activities.png` | Closed |
| `FE-13` | Neutral initials avatar fallback in live Pharmacist views (`QP`) | Frontend | **Medium** | `VERIFIED FIXED` | Frontend | Pharmacist | `51460fc` + Edge screenshots | Closed |
| `FE-14` | EN/AR `formatPluralCount()` in Records sidebar, Prescriptions & Activities | i18n / UX | **Medium** | `VERIFIED FIXED` | Frontend | Patient, Pharmacist | `0cbfaf0`, `210ef43`, `51460fc` | Closed |
| `FE-15` | Same-origin Next.js API proxy (`next.config.ts`, `client.ts`) + Patient registration photo removed | Integration / UX | **High** | `VERIFIED FIXED` | Frontend | All | `9e39de5`, `1dbe21f` + Edge `127.0.0.1:3099` `200 OK` | Closed (`PD-08` photo item resolved for Patient) |

### F. Product & Design Decisions (`PD-*`, `DES-*`)

| ID | Summary | Status | Owner | Notes |
| :--- | :--- | :---: | :--- | :--- |
| `PD-01`–`PD-07`, `PD-09` | RC1 AI scope, OTP policy, Law 151/2020 consent & `categories: ""` wildcard, Pharmacy scope, AI disclaimers, Admin scope, Retention, Prod domain/legal URLs | `NEEDS DECISION` | Product Owner / Legal | See [`PRODUCT_DECISIONS_REQUIRED.md`](../handoffs/PRODUCT_DECISIONS_REQUIRED.md) |
| `PD-08` | Registration photo (`Patient` removed per user `1dbe21f`; `EGP 10` banner, QR/Biometrics, Lab provenance still open) | `PARTIALLY RESOLVED` | Product Owner | Patient photo removed; remaining 3 extras need decision |
| `DES-01`–`DES-05` | Canonical Figma cleanup, Pharmacist/Admin auth frames, Dark/font unification, Empty/`503`/RTL state kit, copy typos | `OPEN` | Designer | See [`archive/audits/system-audit/handoffs/DESIGNER_ACTIONS.md`](../archive/audits/system-audit/handoffs/DESIGNER_ACTIONS.md) |

| `STAB-09` | `/patient/medical-info` `?tab=` URL persistence (`medical-info-tabs.ts`, `useMedicalInfo`, `Suspense`) | `VERIFIED FIXED` | Frontend | [`medical-info-tabs.ts`](../../src/features/patient/utils/medical-info-tabs.ts), [`use-medical-info.ts`](../../src/features/patient/hooks/use-medical-info.ts) |
| `STAB-10` | Global dropdown/enum alignment against `Lookups/Values` (`enums.ts`, Medication, Chronic, Allergy, Diagnosis) | `VERIFIED FIXED` | Frontend | [`DROPDOWN_AND_ENUM_COMPATIBILITY_AUDIT.md`](../audits/DROPDOWN_AND_ENUM_COMPATIBILITY_AUDIT.md) |
| `STAB-11` | Radiology & Lab `note` -> `instructions` mapping + complete entity field matrix | `VERIFIED FIXED` | Frontend | [`MEDICAL_RECORD_FIELD_MAPPING_AUDIT.md`](../audits/MEDICAL_RECORD_FIELD_MAPPING_AUDIT.md) |
| `STAB-12` | Removed misleading `"Recorded by your physician"` / `"Issued by your doctor"` attribution | `VERIFIED FIXED` | Frontend | [`records-list-panel.tsx`](../../src/features/patient/components/records/records-list-panel.tsx) |
| `STAB-13` | Forgot Password 4-screen Figma flow (`1318:6646`, `1318:6753`, `1318:6719`, `1318:6785`) wired to `Users/ForgotPassword` & `Users/ResetPassword` | `VERIFIED FIXED` | Frontend | [`ForgotPasswordFlow.tsx`](../../src/features/auth/components/ForgotPasswordFlow.tsx), [`/auth/forgot-password`](../../src/app/(auth)/auth/forgot-password/page.tsx) |
| `BE-DTO-03` | Radiology `requestingDoctorName` vs `radiologyDoctorName` separate persistence | `BACKEND REQUIRED` | Backend | [`BACKEND_DEVELOPER_HANDOFF.md`](../handoffs/BACKEND_DEVELOPER_HANDOFF.md) |
| `BE-PERM-02` | Patient self-entry (`403`) on `MedicalDiagnoses/Create` & `Prescription/Create` vs Figma `1005:8810` / `1006:9557` | `NEEDS DECISION` / `BACKEND REQUIRED` | Product / Backend | [`BACKEND_DEVELOPER_HANDOFF.md`](../handoffs/BACKEND_DEVELOPER_HANDOFF.md) |
| `BE-DEL-01` | Soft-delete, auditability, ownership & `403`/`409` protection on dispensed `Prescription`/`OTC`/`Consultation` `/delete` endpoints | `BACKEND REQUIRED` | Backend | [`BACKEND_DEVELOPER_HANDOFF.md`](../handoffs/BACKEND_DEVELOPER_HANDOFF.md) |
| `BE-PERM-03` | Enforce `403` for Patient (`typeId: 1`) on `OCR/ScanPrescription`, `OCR/ConfirmAndSave`, `AIAssistant/ScanAndChat` | `BACKEND REQUIRED` | Backend | [`BACKEND_DEVELOPER_HANDOFF.md`](../handoffs/BACKEND_DEVELOPER_HANDOFF.md) |
| `FE-16` | Post-registration redirect straight to `/auth/login?registered=true` (removed broken post-register OTP trap; login OTP preserved) | `VERIFIED FIXED` | Frontend | `PatientRegisterForm.tsx`, `ClinicianRegisterWizard.tsx`, `OtpVerification.tsx`, `LoginForm.tsx` |
| `FE-17` | Shared `DatePicker` (`src/components/ui/date-picker.tsx`) replacing all 24 native `type="date"` inputs (0 remaining) | `VERIFIED FIXED` | Frontend | `src/components/ui/date-picker.tsx` + 18 form/filter files |
| `FE-18` | Visible delete actions + `ConfirmDeleteDialog` across Medical Info, Medical Records (non-OTC), and Emergency Contacts | `VERIFIED FIXED` | Frontend | `confirm-delete-dialog.tsx`, `delete-medical-record.ts`, `patient/records/page.tsx`, `patient-medical-records-workspace.tsx`, `emergency-contact-modal.tsx` |
| `FE-19` | Doctor chart defaults to Medical History; explicit `View`/`Edit` segmented control; 12 ACL categories; `formatAclError` wrapping | `VERIFIED FIXED` | Frontend | `doctor-medical-info-tab.tsx`, `simple-access-request-card.tsx`, `format-acl-error.ts`, record modals |
| `FE-20` | Patient OCR triggers gated in `QuickActions` and `/patient/ai` (chat preserved) | `VERIFIED FIXED` | Frontend | `quick-actions.tsx`, `patient-ai-workspace.tsx` |
| `FE-21` | Pharmacist Figma `1257:7547` floating AI pill, debounced `usePatientLookup`, shared `PatientSearchResultCard`, clickable OTC modal | `VERIFIED FIXED` | Frontend | `pharmacist-ai-cta.tsx`, `use-patient-lookup.ts`, `patient-search-result-card.tsx`, `otc-transaction-details-modal.tsx` |
| `FE-22` | Separate Pharmacy Admin console (`/admin/pharmacy`) decoupled from `/pharmacist/profile` (live `UserType=4` pending `BE-07`) | `VERIFIED FIXED` *(FE)* / `BLOCKED` *(Live `BE-07`)* | Frontend / Backend | `src/app/admin/pharmacy/page.tsx`, `src/app/pharmacist/profile/page.tsx` |

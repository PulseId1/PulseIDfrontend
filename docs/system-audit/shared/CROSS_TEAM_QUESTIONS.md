# PulseID — Cross-Team Questions Register (`89` Actionable Questions)

**Document ID:** `SHARED-DOC-02`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

Every unresolved ambiguity is routed to its exact accountable owner with priority, evidence, impact if unanswered, and acceptance criteria. *(Full expanded 9-field question tables live in the specialist reports; this master register consolidates all **89 unique questions**: `16` Designer + `16` Product Owner + `12` Frontend + `15` Backend + `22` AI + `8` QA.)*

---

## 1. Designer Questions (`Q-DES-001` – `Q-DES-016`)

| ID | Pri | Question | Evidence / Impact | Acceptance Criteria |
| :--- | :-: | :--- | :--- | :--- |
| `Q-DES-001` | **P0** | Which Figma file (`vKlQgpBzbeZrrwZOMhs9cG` vs `J3PP41Oqdb6Jaw2OgRVAKV` vs `7apqJ0Hdd9iajliuGdw9jo`) is canonical, and can `tesst ` + 19 loose frames be archived? | 3 file keys; stale comments on `tesst ` | Single canonical URL; archive done |
| `Q-DES-002` | **P0** | Will you deliver `390px` mobile artboards for Doctor, Pharmacist, AI/OCR/RAG, and Dark Mode, or mark them desktop-only? | `0` mobile frames outside Patient Light | Mobile artboards or desktop-only sign-off |
| `Q-DES-003` | **P0** | Where are Pharmacist, System Admin, and Pharmacy Super Admin auth/onboarding/verification frames in `WEEB`? | `609:3674` & `1252:7557` lack auth | Complete auth + pending/rejected frames |
| `Q-DES-004` | **P1** | Which Dark Mode card surface token is canonical: `#3f4042`, `#0a1324`, or `#1a2332`/`#232b3b`? | 3 incompatible dark palettes | Single variable-bound dark palette |
| `Q-DES-005` | **P1** | Will you update Pharmacist Dark (`859:9964`) to v2 and add Light `1251:7671` + Dark AI frames? | `859:9964` omits Req/Activities; AI 4L/1D | 100% Light/Dark parity |
| `Q-DES-006` | **P1** | Can you standardize role Navbars/Dropdowns and remove marketing newsletter footers from clinical apps? | Doctor nav on Admin; `About/Contact` on Pharm | 4 strict headers + compact app footer |
| `Q-DES-007` | **P2** | Will you fix variable typos (`actachin`, `reduse/acatin`, `strok/sacan`) and replace 77 raw hexes in `1251:7492`? | Variable drift blocks token automation | Clean semantic token JSON |
| `Q-DES-008` | **P1** | Canonical Typography (`Inter` + `Cairo`?) and Brand Wordmark (`PulseID`)? Why is `Cairo` missing in `1251:7671`? | 6 fonts mixed; AR text lacks `Cairo` | Unified typography & wordmark spec |
| `Q-DES-009` | **P1** | Can you add annotated click-through flows for Doctor (`1042:*`) and Pharmacist (`609:3674`)? | 8+ open dev confusion comments | Every open flow comment resolved |
| `Q-DES-010` | **P1** | Where are Empty, Skeleton, `401/403/500/503`, Offline, Rx `Expired`, and `Out of Stock` state designs? | Zero states outside AI edge cards | Reusable state template library |
| `Q-DES-011` | **P1** | Missing modals: `+ Add Reminder`, `See All History`, `Camera/Crop`, `Edit Photo`, `Patient Delete Account`, `Visit Note`, `Pharmacy Picker`, `DDI Override`, `Dispense Receipt`? | Dead-end primary buttons | Every primary CTA linked to frame |
| `Q-DES-012` | **P1** | Can you provide canonical AR/RTL artboards + Western vs Eastern numeral rules for drug doses? | `0` RTL artboards; mixed digits | 3 RTL refs + numeral rule |
| `Q-DES-013` | **P2** | Updates for `bugs.md` #2/#3 and Doctor Home inline search vs CTA card? | Parity audit + manual bugs | Updated frames verified |
| `Q-DES-014` | **P2** | WCAG 2.1 AA contrast & `≥12px` font floor + `44px` touch target pass on `1251:7491`? | `9.5px` clinical badges | AA contrast audit sheet |
| `Q-DES-015` | **P2** | Clean persona contradictions (`Pharmacist [Name]`, `AH`, Ahmed Hassan age/allergy, `FOLLOW THE SUMMIT:`, `DEMO`)? | Confusing clinical demos | One canonical persona sheet |
| `Q-DES-016` | **P2** | Exact OCR viewer interaction spec (zoom/rotate/pan/multi-page/add-missing-item)? | Static `115%`/`125%` zoom only | Annotated OCR spec |

---

## 2. Product Owner Questions (`Q-PO-001` – `Q-PO-016`)

| ID | Pri | Question | Evidence / Impact | Acceptance Criteria |
| :--- | :-: | :--- | :--- | :--- |
| `Q-PO-001` | **P0** | Official RC1/RC2 scope: AI/OCR/RAG, Admin Governance, and `EGP 10` Step Rewards IN or deferred? | `PRODUCT_SCOPE.md` lags badly | Signed `PRODUCT_SCOPE.md` v2 |
| `Q-PO-002` | **P0** | **SMS OTP or Email OTP** (or both), retry limits, TTL, and `503` messaging? | `USER_JOURNEYS.md` vs live API | Signed Auth Channel Spec |
| `Q-PO-003` | **P0** | Emergency unconsented PHI access vs strict Law 151/2020 `HTTP 403`? | Comments vs `1252:7491` State 05 | Legal/DPO-signed policy |
| `Q-PO-004` | **P0** | Read-Only (`583:5341`) vs Read+Append consent, and `9`/`10`/`11`/`13` canonical categories? | Blocks `BE-PERM-01` & FE requests | Signed JSON category matrix |
| `Q-PO-005` | **P0** | Can Pharmacists create Rx or strictly dispense + OTC? May they edit qty (`+`/`-`) or substitute brands? | `1206:15894` vs `1251:7671` | Signed Pharmacy Scope Matrix |
| `Q-PO-006` | **P0** | Is `Pharmacy Super Admin` (`2008717249`) approved, and can pharmacists belong to multiple branches? | Undocumented role | Role definition + `UserType` ID |
| `Q-PO-007` | **P0** | EDA/SaMD classification & clinical liability policy for AI triage (`123`), dosing previews, meal advice, overrides? | Legal/patient-safety risk | Signed AI Liability Policy |
| `Q-PO-008` | **P1** | Complete System Admin scope: verification queue, suspend vs delete Pharmacist (`2055393856`)? | No way to approve `verificationStatusId=1` | Approved Admin permission matrix |
| `Q-PO-009` | **P1** | Soft-delete/anonymize policy on account deletion & legality of `Max 20 chats` auto-prune? | Law 151/2020 retention conflict | Signed Retention Policy |
| `Q-PO-010` | **P1** | Cross-role clinical escalation SLA (DDI alert & `Flag Hibiotic to Prescriber`) + offline-doctor fallback? | False safety promise | Documented SLA & fallback copy |
| `Q-PO-011` | **P1** | Lab/Radiology Center portal timing & provenance badges (`Self-Reported` vs `Doctor-Attached` vs `Verified`)? | Mixed comment assumptions | Provenance badge rules |
| `Q-PO-012` | **P1** | Prescription lifecycle state machine (expiry, partial dispense, out-of-stock, double-dispense lock)? | Unspecified states | Signed Rx state diagram |
| `Q-PO-013` | **P2** | Concurrent multi-doctor consent & "Visits" KPI definition (don't count profile views!)? | Comments `2008524947`/`2044825075` | Concurrency + KPI rules |
| `Q-PO-014` | **P1** | `180s` cold-start SLA & mandatory badge disclosure when `8B` fallback processes an Rx? | State 06 silent downgrade risk | Signed SLA + rate limit |
| `Q-PO-015` | **P2** | Keep/Remove/Phase: `EGP 10` Step Rewards, Biometric login, QR Digital Medical ID? | Unbacked promises / doc drift | Explicit decision per item |
| `Q-PO-016` | **P2** | Canonical domain (`pulseideg.com`), `admin@pulseidegypt.com`, Privacy/Terms URLs, EN vs AR/Egyptian tone? | Legal/SEO/CORS (`BE-001`) | Signed Brand & Legal checklist |

---

## 3. Frontend Engineer Questions (`Q-FE-001` – `Q-FE-012`)

| ID | Pri | Question | Evidence |
| :--- | :-: | :--- | :--- |
| `Q-FE-001` | **P0** | Hide `/auth/login` "Explore Demo Mode" buttons in production (`NODE_ENV === "production"`) or gate via env flag? | `LoginForm.tsx:455-568` (`FE-002`) |
| `Q-FE-002` | **P0** | Intended auth model for `/admin/ai` & `/ai/safety-states`; keep `admin-console/` separate or merge under `/admin`? | `FE-001`, `FE-024` |
| `Q-FE-003` | **P2** | For `bugs.md` #2, remove optional Profile Photo from **Patient Registration** (and Clinician Wizard)? | `PatientRegisterForm.tsx:545-599` |
| `Q-FE-004` | **P1** | Add dedicated `503` retry countdown/banner for OTP email outage (`BE-AUTH-02`)? | `FE-006` |
| `Q-FE-005` | **P1** | Confirm authoritative AI contract (live Swagger vs uncommitted FE `types.ts`)? | `FE-005` |
| `Q-FE-006` | **P1** | Wire `5` `AIAssistant/Sessions*` + `OCR/ConfirmAndSave` and localize all AI screens in AR? | `FE-017`, `AI-011` |
| `Q-FE-007` | **P2** | Confirm 5-digit Demo OTP (`12345`) standardization applied in this audit? | `FE-003` (fixed to 5 digits) |
| `Q-FE-008` | **P1** | Migrate tokens from `sessionStorage` to `HttpOnly` cookies (enabling SSR `middleware.ts`), or accept client `RoleGuard`? | `FE-002`, `BE-013` |
| `Q-FE-009` | **P2** | Consolidate duplicate singular/plural routes (`/patient/doctor*`, `/doctor/patients*`, `/auth/info`) & build `/patient/pharmacists`? | `FE-015` |
| `Q-FE-010` | **P3** | Retire all `13` `// TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX` dev hooks post-`BE-AUTH-02`? | `FE-022` |
| `Q-FE-011` | **P3** | Delete orphaned legacy `RegisterForm.tsx`, `features/auth/context/AuthContext.tsx`, `VerificationSuccessModal.tsx`? | `FE-014` |
| `Q-FE-012` | **P2** | Collect `NameAr` separately from `NameEn` and make `birthDate`/`gender` required instead of defaulting `1995-01-01`/`2`? | `FE-019` |

---

## 4. Backend Engineer Questions (`Q-BE-001` – `Q-BE-015`)

| ID | Pri | Question | Evidence |
| :--- | :-: | :--- | :--- |
| `Q-BE-001` | **P1** | Is Cloud Run SMTP restored & what caused the `2026-12-25` `503` outage (`BE-AUTH-02`)? | `Health/Email` `401` |
| `Q-BE-002` | **P1** | Which exact prod origins are in CORS? Add `https://pulseideg.com` immediately (`BE-001`)! | Live probe `ACAO=None` |
| `Q-BE-003` | **P1** | What exception appeared for Trace IDs `0HNR1O0OMOGS7:00000001`, `0HNR1O0OMOGTK:00000001`, `0HNR1O0OMOGT6:00000001` (`BE-STR-01/02`)? | `2026-12-24` `500`s |
| `Q-BE-004` | **P1** | Is `verificationStatusId == 2` mandatory for clinical writes (`BE-PERM-01`)? Return distinct `403` codes? | `2026-12-24` `403`s |
| `Q-BE-005` | **P2** | How is `Requests.expiresAt` enforced (dynamic vs job; no `5 Expired` enum), and is `"Reject"` typo kept? | `RequestsStatusType` |
| `Q-BE-006` | **P2** | What role/claim grants access to `Account/PendingVerifications`, `Account/Verify`, `Health/{Email,Storage}`? | `UserTypes` lists `1,2,3` only |
| `Q-BE-007` | **P2** | Are clinical `delete`/`DeleteList` hard or soft deletes? Can a patient delete a doctor-authored record? | Swagger CRUD |
| `Q-BE-008` | **P2** | Keep flat `PrescriptionDTO` for v1 or add child `PrescriptionItems[]` for partial dispense? | `BE-010` |
| `Q-BE-009` | **P2** | Should `PharmacyDoctorName` remain mandatory for Patient self-logged OTC (`BE-VAL-01`)? | `2026-12-24` `400` |
| `Q-BE-010` | **P2** | Confirm `/api/v1/AIAssistant/*` & `/api/v1/OCR/*` canonical and deprecation timeline for `5` non-v1 aliases? | `BE-007` |
| `Q-BE-011` | **P2** | What auth header protects `MedicationReminders/ProcessDue` (`BE-002`), and fix Arabic `403` (`BE-003`)? | Live probe `403` AR |
| `Q-BE-012` | **P2** | Allow 3–5 OTP attempts before invalidation (`BE-AUTH-01`)? | `2026-12-24` `400` |
| `Q-BE-013` | **P2** | Seed `Places` facilities (`BE-DATA-01`) or keep free-text clinic/pharmacy fields? | `totalCount: 0` |
| `Q-BE-014` | **P3** | Clarify domain split between `MedicalHistory` & `PastMedicalHistory` (`BE-014`)? | `12` overlapping ops |
| `Q-BE-015` | **P3** | Are `MedicalLicenseName`/`ProfessionalIDName` ignored on `Registration`? Add HSTS/nosniff/Cache-Control (`BE-004`)? | Header probe |

---

## 5. AI Engineer Questions (`Q-AI-001` – `Q-AI-022`)

| ID | Pri | Question | Evidence |
| :--- | :-: | :--- | :--- |
| `Q-AI-001` | **P0** | Canonical JSON schema (enums, required) for `ocrResult`, `ScanPrescription`, `status`, `RagWarningDto`, `ClinicalSafetyCheckResult`? | `AI-001`, `AI-010` |
| `Q-AI-002` | **P0** | Confirm FE should drop `role` on `AIChatRequest` & server enforces role strictly from JWT? | `additionalProperties: false` |
| `Q-AI-003` | **P0** | Are internal AI/RAG/OCR Cloud Run services configured `--no-allow-unauthenticated` & legacy secrets rotated? | Figma `1268:8035` (`AI-006`) |
| `Q-AI-004` | **P0** | Official Admin `typeId` (`4` vs `UserTypes` `1,2,3`) & Admin auth flow? | `AI-003` |
| `Q-AI-005` | **P0** | Must `OCR/ConfirmAndSave` be the ONLY allowed save path after OCR (blocking direct `Prescription/Create`)? | `AI-002` |
| `Q-AI-006` | **P0** | Are `Qwen3-VL-32B`, `8B v3`, `MedGemma V2`, `20,838` drugs, `45` SPL, `423` cases, `8/8`, `13.06s` real & deployed today? | `AI-012` |
| `Q-AI-007` | **P1** | Exact PHI/PII redaction before calling OCR/LLM models; are any third-party LLM APIs called? | `AI-013` |
| `Q-AI-008` | **P1** | Approved EN/AR explicit patient opt-in consent wording before AI/OCR processing? | `AI-013` |
| `Q-AI-009` | **P1** | Will `message_en` (or `lang`-localized `message`) be added to `RagWarningDto` & `ClinicalSafetyWarning`? | `AI-009` |
| `Q-AI-010` | **P1** | Server-side Emergency `123` short-circuit rules (AR+EG+EN), exact `status`, and latency SLA? | `AI-016` |
| `Q-AI-011` | **P1** | How does `validate_citations()` handle unindexed drug pairs (`INSUFFICIENT_EVIDENCE` vs `unverified`)? | `AI-010` |
| `Q-AI-012` | **P1** | Can responses include `traceId`, `modelVersion`, `promptVersion`, `ragIndexVersion`, `fallbackUsed`? | `AI-014` |
| `Q-AI-013` | **P1** | Exact `maxRetentionLimit`, raw image TTL, and hard vs soft delete on `Sessions/{id}/Delete`? | `AI-022` |
| `Q-AI-014` | **P1** | Deprecate `5` unversioned aliases & fix `HTTP 411` on `Sessions/{id}/Delete`? | `AI-015`, `AI-023` |
| `Q-AI-015` | **P1** | Real p50/p95/cold-start latency, client timeout (`45s` vs `180s`), and `429` rate limits? | `AI-017` |
| `Q-AI-016` | **P2** | Expose AI-specific health endpoints, Zero-PHI audit feed, & Ops Assistant — or defer from `/admin/ai`? | `AI-026` |
| `Q-AI-017` | **P2** | Resolve `Ahmed Hassan` allergy & PLAVIX `setid` (`de8b0b67` vs `de8a19c2`) contradictions? | `AI-020` |
| `Q-AI-018` | **P2** | Does `OCR/ScanPrescription` return bounding boxes & preprocessed image URL? | Figma `1262:7615` |
| `Q-AI-019` | **P2** | Server-side enforcement preventing Pharmacists from creating `Prescription` via `ConfirmAndSave`? | `OcrConfirmAndSaveRequest` |
| `Q-AI-020` | **P2** | Is food/lifestyle photo chat (`1285:7811`) supported by `ScanAndChat` today? | Figma `1285:7811` |
| `Q-AI-021` | **P2** | Allowed MIME types, max file size (`10MB`), and malware validation rules for `image` uploads? | `AI-021` |
| `Q-AI-022` | **P2** | Delete or wire the `87` orphaned files in `public/assets/ai/`? | `AI-025` |

---

## 6. QA Engineer Questions (`Q-QA-001` – `Q-QA-008`)

| ID | Pri | Question | Evidence |
| :--- | :-: | :--- | :--- |
| `Q-QA-001` | **P1** | Current output of Admin `GET /Health/Email` & `/Health/Storage` and ETA for `BE-AUTH-02` / `BE-STR-01/02`? | `2026-12-28` probe `401` |
| `Q-QA-002` | **P1** | Does `BE-PERM-01` require `verificationStatusId == 2`, category grants, or both? | `2026-12-24` `403` |
| `Q-QA-003` | **P1** | Should `POST /api/v1/Pharmacy/Dispense` accept partial line items or Rx-level status only? | `QA-001` |
| `Q-QA-004` | **P2** | Canonical `permissionLevel` (`"View"` vs `"Read"` vs `"ReadWrite"`)? Confirm `"otc dispensing": "OTC"` alias? | `QA-005`, `QA-006` |
| `Q-QA-005` | **P1** | Does `additionalProperties: false` reject `role` with `400` live? Require `patientId` on Doctor/Pharm AI? | `QA-003` |
| `Q-QA-006` | **P1** | Gate `/admin/ai` in Next.js or move into `admin-console/`? Restrict `/ai/safety-states`? | `QA-007` |
| `Q-QA-007` | **P2** | Un-ignore `/tests` in `.gitignore` so clean clones & CI can run `test:i18n` & `test:e2e:i18n`? | `QA-011` |
| `Q-QA-008` | **P2** | Should `PharmacyDoctorName` remain mandatory for Patient self-logged OTC (`BE-VAL-01`)? | `BE-VAL-01` |

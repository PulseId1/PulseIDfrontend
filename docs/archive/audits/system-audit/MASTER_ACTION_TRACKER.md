# PulseID — Master Action Tracker & Audit Reconciliation

**Date:** `2026-12-29` · **Version:** `1.0`  
**Original Detailed Archive:** [`01_EXECUTIVE_AUDIT_REPORT.md`](./01_EXECUTIVE_AUDIT_REPORT.md) · [`qa/DEFECT_REGISTER.md`](./qa/DEFECT_REGISTER.md)  
**Handoffs:** [`DESIGNER_ACTIONS.md`](./handoffs/DESIGNER_ACTIONS.md) · [`BACKEND_ACTIONS.md`](./handoffs/BACKEND_ACTIONS.md) · [`AI_ENGINEER_ACTIONS.md`](./handoffs/AI_ENGINEER_ACTIONS.md) · [`FRONTEND_ACTIONS.md`](./handoffs/FRONTEND_ACTIONS.md) · [`PRODUCT_DECISIONS_REQUIRED.md`](./handoffs/PRODUCT_DECISIONS_REQUIRED.md)

> **Purpose:** Transform the `66` tracked issues and `89` questions from the full investigation archive into **one deduplicated, evidence-challenged, manageable execution backlog of `39` unique items** (`35` active + `4` deferred post-RC1 improvements). Original archive reports remain untouched.

---

## 1. Audit Reconciliation & Triage Corrections

Before assigning work, every original finding was challenged for evidence, duplication, severity inflation, and historical vs. live accuracy:

| Correction Type | Count | Exact Reconciliation |
| :--- | :---: | :--- |
| **Duplicates / Overlaps Consolidated** | **`15` issue entries removed** | `FE-001` = `AI-003` = `QA-007` (1 issue: `FE-01`); `FE-005` = `AI-001` = `QA-003` = `BE-005` FE half (1 gap: `FE-04`); `FE-010` = `AI-026` (1 gap: `FE-05`); `AI-011` = `QA-008` (merged into `FE-04`); `BE-DATA-01` = `BE-009` = `QA-014` (1 gap: `BE-08`); `BE-002` + `BE-003` (merged into `BE-05`); `AI-009` + `AI-010` + `AI-014` (merged into `AI-01`); `AI-002` + `AI-004` (merged into `FE-02`); `QA-012` (superseded by archive reconciliation); `FE-013` moved to `PD-08` *(question, not bug)*. |
| **Questions Eliminated as Duplicate / Answered** | **`16` questions removed** | Cross-agent overlaps collapsed (e.g., `Q-AI-001`/`Q-FE-005`/`Q-BE-010`/`Q-QA-005`; `Q-AI-004`/`Q-BE-006`/`Q-QA-006`; `Q-BE-001`/`Q-QA-001`; `Q-BE-004`/`Q-QA-002`; `Q-BE-009`/`Q-QA-008`; `Q-BE-008`/`Q-QA-003`). `bugs.md` #2 (`Q-FE-003`) & #1/#3/#4 already resolved or routed cleanly to `PD-08`. Remaining questions live directly inside their owning `PD`/`DES`/`AI-CL` item — **questions are NOT counted as bugs**. |
| **`UNVERIFIED` Claims Demoted from Defects** | **`4` demoted to clarifications** | `AI-006` (internal Cloud Run IAM/secret rotation), `AI-012` (model/dataset/423-case claims), `AI-013`/`AI-016` (PHI redaction, Emergency `123` SLA, citation abstention), and `AI-017`/`AI-022` (latency SLO, `429`, bbox/image, retention) were demoted to **`AI-CL-01..04` (`TECHNICAL CLARIFICATION`)** because internal AI services are not inspectable from Swagger or repo. |
| **Reconsidered `P0` Classifications** | **`4` downgraded from P0 → P1/P2** | Original audit listed `11` P0s by treating product questions (`REQ-001..008`) as defects alongside code bugs. Now only **`5` items** are true **P0 execution/stop-ship blockers** (`BE-01`, `BE-02`, `FE-01`, `FE-02`, `AI-CL-01` verify) plus **`5` P0 decisions** (`PD-01..05`). Design framing (`DES-01..04`) moved to **P1**. |
| **Historical Failures vs. Current Live Probes** | **Explicitly separated** | `BE-01` (`BE-AUTH-02`, `2026-12-25`), `BE-03` (`BE-STR-01/02`, `2026-12-24`), `BE-04` (`BE-PERM-01`, `2026-12-24`), and `BE-06` (`BE-AUTH-01`, `2026-12-24`) are **historical reproductions** — not freshly re-triggered `2026-12-28` to avoid email spam/mutations. **`BE-SEC-01` (arbitrary CORS reflection) is CLOSED/PASS**; **`BE-02` (`https://pulseideg.com` CORS)**, **`BE-05` (`ProcessDue` AR `403` / `411`)**, and **`Places` empty** were **live verified `2026-12-28`**. |
| **Factual Corrections Preserved** | **`4` archive errors fixed** | (1) `BE-AUTH-02` ID collision fixed (P3 JWT/cookie re-homed to `BE-013` under `IMP-01`); (2) `bugs.md` #2 profile photo is in **Registration**, NOT Login; (3) `STAB-PHM-05` was **unwired in UI (`FE-03`)**, not merely blocked by `BE-AUTH-02`; (4) Figma **DOES** contain `19` Patient Light `390px` mobile frames (`364:1129`). |

---

## 2. Classification Breakdown (`39` Unique Tracker Items)

| Classification | Count | Item IDs |
| :--- | :---: | :--- |
| **`CONFIRMED BUG`** | **8** | `BE-01`, `BE-02`, `BE-03`, `BE-04`, `BE-05`, `BE-06`, `FE-02`, `FE-07` |
| **`CONFIRMED SECURITY ISSUE`** | **1** | `FE-01` |
| **`CONFIRMED INTEGRATION GAP`** | **9** | `BE-07`, `BE-08`, `AI-01`, `FE-03`, `FE-04`, `FE-05`, `FE-06`, `FE-08`, `FE-09` |
| **`DESIGN DECISION` / `REQUIREMENT GAP`** | **4** | `DES-01`, `DES-02`, `DES-03`, `DES-04` |
| **`PRODUCT DECISION`** | **9** | `PD-01`, `PD-02`, `PD-03`, `PD-04`, `PD-05`, `PD-06`, `PD-07`, `PD-08`, `PD-09` |
| **`TECHNICAL CLARIFICATION` (`UNVERIFIED`)** | **4** | `AI-CL-01`, `AI-CL-02`, `AI-CL-03`, `AI-CL-04` |
| **`IMPROVEMENT` (`DEFERRED` post-RC1)** | **4** | `DES-05`, `IMP-01`, `IMP-02`, `IMP-03` |
| **Total Unique Tracker Items** | **39** | **`9` Confirmed Defects · `9` Integration Gaps · `17` Decisions/Clarifications · `4` Deferred** |

> *Already `VERIFIED` fixed in code prior to this consolidation (excluded from open count): `BE-SEC-01` (CORS reflection) + `9` safe FE fixes (`FE-003`, `FE-004`, `FE-006` FE, `FE-007`, `FE-008` refresh, `FE-011`, `FE-012`, `FE-016`, `FE-025`, `QA-005` alias).*

---

## 3. Smallest Set of Actions to Make PulseID Functional (Top 5 Release-Critical)

1. **`BE-01`** — Restore Cloud Run Email OTP delivery (`BE-AUTH-02`, `503`) so real users and QA can sign in.
2. **`BE-02`** — Allowlist `https://pulseideg.com` in CORS (`BE-001`) so production browsers can call the API.
3. **`FE-01`** — Guard/hide `/admin/ai` & `/ai/safety-states`, strip hardcoded internal Cloud Run IDs, and gate prod Demo Mode.
4. **`FE-02`** — Stop `UploadPrescriptionModal` from writing `ocrError` to live `Prescription.note` and remove fail-open `"SUPPORTED_SPL"` defaults.
5. **`FE-03`** (paired with `BE-03` uploads & `BE-04` consent writes) — Wire `/pharmacist/dispense` live Confirm button to `POST /api/v1/Pharmacy/Dispense`.

---

## 4. Consolidated Master Action Table (`39` Unique Items — Ordered by Priority & Dependency)

| ID | Priority | Action | Owner | Dependency | Status | Acceptance criteria |
| :--- | :---: | :--- | :--- | :--- | :---: | :--- |
| `BE-01` | **P0** | Restore Cloud Run Email OTP delivery (`BE-AUTH-02`, `503`) & document `503` | Backend | SMTP creds | `VERIFIED` | `Health/Email` healthy; `Users/Login` `200` + OTP delivered for P/D/Ph; `503` in OpenAPI *(Verified live `2026-12-29` for P/D/Ph)* |
| `BE-02` | **P0** | Add `https://pulseideg.com` (+ `www` per `PD-09`) to CORS allowlist (`BE-001`) | Backend | `PD-09` | `OPEN` | `GET`/`OPTIONS` return `ACAO` + `ACAC: true`; untrusted origins still stripped |
| `FE-01` | **P0** | Guard/hide `/admin/ai` & `/ai/safety-states`, strip infra IDs & gate prod Demo | Frontend | `PD-01`, `PD-06`, `BE-07` | `VERIFIED` | Unauth/non-admin blocked; zero internal Cloud Run IDs or unflagged Demo buttons in prod |
| `FE-02` | **P0** | Disable Save on `ocrError`, route OCR via `ConfirmAndSave`, remove fail-open `SUPPORTED_SPL` | Frontend | `AI-01` *(live E2E)* | `VERIFIED` | Failed OCR blocks Save; unknown AI `status` renders neutral `"Unverified"` badge |
| `AI-CL-01` | **P0** | Verify internal AI/RAG Cloud Run IAM (`--no-allow-unauthenticated`) & secret rotation | AI Engineer / DevOps | Cloud Run IAM | `OPEN` | Written IAM export proving invoker-only access + secret rotation date |
| `PD-01` | **P0** | Lock RC1 vs RC2 scope (AI/OCR/RAG) & production Demo Mode policy | Product Owner | None | `NEEDS DECISION` | Signed `PRODUCT_SCOPE.md` v2 defining RC1/RC2/Demo rules |
| `PD-02` | **P0** | Confirm canonical OTP channel (Email-only MVP vs SMS) & retry/TTL policy | Product Owner | None | `NEEDS DECISION` | Signed Auth Spec with channel, TTL, attempts, and resend cooldown |
| `PD-03` | **P0** | Approve Law 151/2020 break-glass vs `403`, `13`-cat Read vs Append matrix & concurrency | Product Owner | Legal/DPO | `NEEDS DECISION` | Signed consent matrix covering Read/Append, defaults, expiry & multi-doc |
| `PD-04` | **P0** | Decide Pharmacist scope (Dispense-only Rx vs OTC), partial dispense, expiry & OTC name | Product Owner | Pharmacy/Legal | `NEEDS DECISION` | Signed Pharmacy Scope & Rx Lifecycle matrix |
| `PD-05` | **P0** | Approve AI non-diagnostic positioning, EN/AR disclaimers, opt-in PHI & offline fallback | Product Owner | Clinical/Legal | `NEEDS DECISION` | Signed AI Safety Policy with exact EN/AR copy & fallback wording |
| `BE-03` | **P1** | Fix GCS/storage `500` on `ProfileImage` & `Attachments/Upload` (`BE-STR-01/02`) | Backend | Cloud Run logs | `VERIFIED` | Upload→list→download→delete verified live `2026-12-29` (`200 OK`, `.txt` `400`) |
| `BE-04` | **P1** | Fix `BE-PERM-01` (`403`), enforce dynamic `expiresAt`, return distinct `403` codes | Backend | `PD-03` | `VERIFIED` | Doctor Consultation/Dx/Rx writes `200 OK` live `2026-12-29`; category scoping & revocation return distinct `403` |
| `BE-07` | **P1** | Document Admin claim (`UserType=4`?) & add HSTS/nosniff/XFO/Cache-Control headers | Backend | `PD-06` | `OPEN` | OpenAPI documents Admin claim; live responses include all 5 defensive headers |
| `AI-01` | **P1** | Restore upstream AI/OCR (`503` + Arabic ignoring `lang: en` `2026-12-29`) & publish typed schemas/enums | AI Engineer | Backend / `PD-04` | `BLOCKED` | Live `Chat`/`ScanPrescription` return `200` in requested `lang` with concrete DTOs & traceability fields |
| `FE-03` | **P1** | Wire `/pharmacist/dispense` live Confirm to `POST /api/v1/Pharmacy/Dispense` | Frontend | `BE-08`, `PD-04` | `READY FOR QA` | Live dispense calls API, updates status & persists across reload |
| `FE-04` | **P1** | Sync AI DTOs, drop `role`, pass `patientId`/`sessionId`, wire `Sessions*` & `ocrResult` | Frontend | `PD-01`, `AI-01` | `READY FOR QA` | Zero undeclared fields; live citations/warnings/OCR rows & history work |
| `FE-05` | **P1** | Strip hardcoded Doctor consent badge & replace `BloodType` fake probe / static KPIs | Frontend | `BE-07` | `VERIFIED` | Live mode renders real API state or `"Not Connected"` only |
| `AI-CL-02` | **P1** | Verify deployed models, datasets (`20,838`/`45`), & clinical validation (`423` cases) | AI Engineer | Clinical Lead | `OPEN` | Signed 1-page manifest distinguishing deployed vs proposed claims |
| `AI-CL-03` | **P1** | Document PHI redaction, Emergency `123` server SLA & `validate_citations()` abstention | AI Engineer | `PD-05` | `OPEN` | Signed safety spec + positive/negative synthetic test outputs |
| `PD-06` | **P1** | Define System Admin scope & `/admin/ai` placement; defer `Pharmacy Super Admin` | Product Owner | None | `NEEDS DECISION` | Signed Admin role matrix & Phase 2 deferral note |
| `PD-07` | **P1** | Define soft-delete/anonymization, `Max 20 chats` & Rx image retention TTL | Product Owner | Legal/DPO | `NEEDS DECISION` | Signed Retention & Deletion Policy table |
| `PD-09` | **P1** | Confirm prod domain (`pulseideg.com`), support email, legal URLs & AR/EN tone | Product Owner | Marketing/Legal | `NEEDS DECISION` | Signed Brand/Legal checklist unblocking `BE-02` |
| `DES-01` | **P1** | Lock canonical Figma `vKlQgpBzbeZrrwZOMhs9cG` & archive `tesst ` + 19 loose frames | Designer | None | `OPEN` | Single canonical URL; zero active links to archived drafts; `715:2835` confirmed |
| `DES-02` | **P1** | Deliver Pharmacist/Admin auth frames & sign mobile (`390px`) vs desktop policy | Designer | `PD-01`, `PD-06` | `NEEDS DECISION` | Auth frames in `WEEB` + signed mobile/desktop policy per role |
| `DES-03` | **P1** | Unify dark token, Pharmacist Dark v2 (`859:9964`), `Inter+Cairo` & role nav/footers | Designer | `PD-01` | `OPEN` | Single dark palette, v2 dark parity, zero marketing footers in clinical apps |
| `DES-04` | **P1** | Deliver Empty/Loading/`503`/Expired states, missing modals, flow links & RTL specs | Designer | `PD-02..04` | `OPEN` | State kit linked, zero dead-end RC1 CTAs, 2–3 RTL refs + Western numeral rule |
| `BE-05` | **P2** | Fix `ProcessDue` OpenAPI auth + EN `403`, and `Sessions/{id}/Delete` `411` | Backend | None | `OPEN` | Swagger shows non-public auth; `lang: en` returns EN; delete works without manual CL |
| `BE-06` | **P2** | Allow 3–5 OTP attempts before invalidating active code (`BE-AUTH-01`) | Backend | `PD-02` | `OPEN` | 1 typo + valid OTP succeeds (`200`); excess attempts lock out |
| `BE-08` | **P2** | Resolve `PrescriptionDTO` items, `OTC` `PharmacyDoctorName`, & `Places` seed | Backend | `PD-04` | `NEEDS DECISION` | Updated OpenAPI contract; `Places` seeded or explicitly optional/free-text |
| `FE-06` | **P2** | Unify access-request categories (`5/9/11/13`) & `"View"` vs `"Read"`/`"ReadWrite"` | Frontend | `PD-03` | `READY FOR QA` | All request forms send allowlisted tokens & canonical `permissionLevel` |
| `FE-07` | **P2** | Fix `tests/i18n.browser.mjs` (`EXIT=1`), un-ignore `/tests`, fix `e2e-helpers.mjs` | Frontend | None | `READY FOR QA` | `pnpm.cmd run test:e2e:i18n` exits `0`; `/tests` trackable without secrets |
| `FE-08` | **P2** | Wire `Attachments` R/D/Delete, fix `upload-report-modal`, wire Verify docs | Frontend | `BE-03` | `BLOCKED` | Full UI round-trip passes for record attachments & clinician verification docs |
| `FE-09` | **P2** | Add `error.tsx`/`global-error.tsx`/`loading.tsx`, 404 copy, AI AR/RTL & disclaimers | Frontend | `PD-05`, `DES-04` | `READY FOR QA` | Crash boundary resets cleanly; AI screens localized RTL + visible disclaimers |
| `FE-10` | **P1** | Guard `lp.id` with `String(...)` in `use-doctor-patient-chart.ts` (`.toLowerCase` crash) | Frontend | None | `VERIFIED` | `/doctor/patient/[id]` unlocks cleanly & renders live Patient data (`2026-12-29`) |
| `FE-11` | **P2** | Resolve `bloodTypeId` via `ReferenceService.getBloodTypes()` in Pharmacist hub | Frontend | None | `VERIFIED` | `/pharmacist/patient/[id]` displays `A+` instead of `#5` (`2026-12-29`) |
| `FE-12` | **P2** | Fetch statuses `2`/`3`, map `statusId` badges & accurate completed count in `/pharmacist/activities` | Frontend | None | `VERIFIED` | `4 transactions (2 completed)`; `RX-6` Dispensed, `RX-7` Partially Dispensed, `RX-8` Pending, `OTC-6` Dispensed (`2026-12-29`) |
| `FE-13` | **P2** | Replace hardcoded stock male avatar with neutral initials in Live Pharmacist views | Frontend | None | `VERIFIED` | `QP` initials rendered on `/pharmacist/patient/[id]` & `/pharmacist/prescriptions` (`2026-12-29`) |
| `FE-14` | **P2** | Add EN/AR `formatPluralCount()` helper and wire into Records sidebar, Prescriptions & Activities | Frontend | None | `VERIFIED` | `1 medication`, `2 prescriptions`, `4 transactions (2 completed)`, `1 Record` (`2026-12-29`) |
| `AI-CL-04` | **P2** | Publish latency SLO (`45s` vs `180s`), `429` limits, bbox/image & retention specs | AI Engineer | `PD-07` | `OPEN` | Signed parameter table covering timeout, rate limits, bbox, TTL & MIME/size |
| `PD-08` | **P2** | Decide Registration photo (`bugs.md` #2), `EGP 10` steps, QR, Biometrics & Lab badges | Product Owner | None | `NEEDS DECISION` | Signed Keep/Remove/Phase table for all 4 items |
| `DES-05` | **P2** | Fix persona/copy contradictions, variable typos & WCAG AA `≥12px` font pass | Designer | None | `DEFERRED` | Zero placeholder text, consistent sample clinical data, clean token JSON |
| `IMP-01` | **P3** | OpenAPI hygiene, deprecate 5 aliases, v2 REST verbs, JWT `iat`/`nbf`, `MH`/`PMH` split | Backend | Post-RC1 | `DEFERRED` | Clean OpenAPI enums/`operationId`/v2 deprecation roadmap |
| `IMP-02` | **P3** | Legacy `AuthContext`, `87` AI assets, route aliases, temp hooks, monolith refactor | Frontend | Post-RC1 | `DEFERRED` | Dead code removed, `ThemeProvider` synced, top monoliths decomposed |
| `IMP-03` | **P3** | Future APIs: QA OTP sandbox, Audit Log, ShareLinks, standalone DDI, Push/SSE | Backend | Phase 2/3 | `DEFERRED` | Scoped Phase 2/3 backend RFCs & backlog |

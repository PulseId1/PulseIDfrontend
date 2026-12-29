# PulseID — Product & Design Requirements Gaps (`REQ-###` & `DES-###`)

**Document ID:** `DES-DOC-03`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

---

## 1. Product & Engineering Requirements Gaps (`REQ-001` – `REQ-020`)

| ID | Category | Priority | Status | Evidence | Exact Gap / Contradiction |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `REQ-001` | Scope / Auth | **P0** | Contradictory | `USER_JOURNEYS.md` vs Comments `2045072417`, `2044824646` | **SMS OTP vs Email OTP**; retry/TTL/lockout & `503` SMTP handling unspecified. |
| `REQ-002` | Consent / Legal | **P0** | Contradictory | Comments `2045074612`, `2045077674`, `2047950595` vs `1252:7491` State 05 | **Emergency unconsented PHI viewing** vs **Law 151/2020 `HTTP 403 PATIENT CONSENT LOCKED`**. |
| `REQ-003` | Permissions / RBAC | **P0** | Contradictory | `583:5341` vs `1041:17673`–`13697`, `1251:7593` | Patient modal promises **"View only · cannot edit · 5 listed records"**; Doctor screens create/write records across all categories. |
| `REQ-004` | Data Model / API | **P0** | Contradictory | `1251:7593` (`11`), `DoctorChartModals` (`5`), `SimpleAccessRequestCard` (`9`), Swagger (`13`) | Four conflicting consent category counts/lists across Figma, FE, and Backend! |
| `REQ-005` | Pharmacist Scope | **P0** | Contradictory | `1206:15894`, `1251:7671`, Comments `2055128983`, `2008716086`, `2008243851` | Pharmacist creating Rx vs **OTC-only**; banning `+`/`-` qty edit on Rx while allowing on OTC. |
| `REQ-006` | Missing Role | **P0** | Undocumented | Comment `2008717249` | **`Pharmacy Super Admin`** requested only in comment; 0 specs, screens, or APIs. |
| `REQ-007` | Admin Workflows | **P1** | `UNKNOWN` | `1252:7557`, Comment `2055393856` | No Admin clinician verification queue UI; conflict on whether Admin can delete pharmacist accounts. |
| `REQ-008` | AI Semantics / Legal | **P0** | `UNKNOWN` | `1251:7492/7593/7671`, `1206:16157` | Shifts from `DEMO` to clinical triage (`123`), dosing previews, meal advice — EDA/SaMD liability policy absent. |
| `REQ-009` | AI Escalation | **P1** | Incomplete | `1251:7492`, `1251:7671` | Promises "notified your doctor" & `Flag Hibiotic to Prescriber`, with **0 inbox or offline-doctor SLA**. |
| `REQ-010` | AI Retention / Privacy | **P1** | Incomplete | `1251:7492/7593/7671` (`Max 20 chats`) | Auto-prune after 20 chats may conflict with medical-record retention under Law 151/2020. |
| `REQ-011` | NFR — Latency / SLA | **P1** | Partial | `1251:7492`, `1252:7491` State 06 (`180s` vs `45s` FE) | Cold-start UX SLA, fallback `8B` disclosure, retry caps, and `429` limits unspecified. |
| `REQ-012` | Prescription Lifecycle | **P1** | Incomplete | Comments `2047995134`, `2048007946`, `2047984266` | Expired Rx, out-of-stock, partial dispense, refill & anti-double-dispense rules unspecified. |
| `REQ-013` | Lab/Radiology Provenance | **P1** | Ambiguous | Comments `2045079619`, `2045079783`, `2045080235` | No distinction between center-verified vs doctor-uploaded vs patient-self-reported results. |
| `REQ-014` | Consent Concurrency | **P2** | Ambiguous | Comment `2008524947` | Unclear whether multiple Doctors/Pharmacists can hold concurrent active consent. |
| `REQ-015` | Visit KPI Definition | **P2** | Ambiguous | Comments `2044427125`, `2044825075` | Counting profile views as "visits" inflates encounter counts. |
| `REQ-016` | Account Deletion Policy | **P1** | Incomplete | `1041:15459`, `Law 151/2020` | Hard delete vs anonymize/archive signed clinical Rx & audit logs unspecified. |
| `REQ-017` | Reward Feature Scope | **P2** | Undocumented | `364:4445` (`Walk 5,000 Steps / EGP 10 Daily`) | Financial reward promise with 0 legal/partner/sensor specification. |
| `REQ-018` | QR & Biometrics | **P2** | Doc Drift | `SCREEN_INVENTORY.md` | Promised QR Emergency ID & Biometric login absent from Figma & API. |
| `REQ-019` | Bilingual / Brand Policy | **P2** | Incomplete | `PRODUCT_SCOPE.md`, `1251:7492/7671` | Egyptian Arabic vs MSA medical tone, production domain, Privacy/Terms URLs unconfirmed. |
| `REQ-020` | Security / Law 151/2020 | **P0** | Incomplete | `1252:7557`, `BE-SEC-01` (fixed), `BE-001`, `BE-STR-01/02` | Public claims of Law 151/2020 & Zero-PHI lack DPO/pen-test sign-off while upload/CORS gaps persist. |

---

## 2. Design & UX Gaps (`DES-001` – `DES-012`)

| ID | Category | Priority | Exact Evidence | Description |
| :--- | :--- | :---: | :--- | :--- |
| `DES-001` | Mobile Artboards | **P0** | `353:11434`, `609:3674`, `1251:7491`, `859:*` | `0` mobile artboards for Doctor, Pharmacist, AI/OCR/RAG, and all Dark Mode views. |
| `DES-002` | Auth Screens | **P0** | `609:3674`, `1252:7557` | `0` auth/OTP/verification screens for Pharmacist (`WEEB`), System Admin, or Pharmacy Super Admin. |
| `DES-003` | Dark Mode Parity | **P1** | `859:9964`, `859:12521`, `859:3173`, `1251:7671` | Pharmacist Dark stuck on v1; AI mixes 4 Light + 1 Dark; Patient/Doctor Dark omit Add/Upload modals. |
| `DES-004` | Empty / Error / Loading | **P1** | Core portals, `bugs.md` #4 | No reusable empty, skeleton, offline, `401/403/500/503` states outside AI edge cards. |
| `DES-005` | Missing Action Modals | **P1** | `1251:*`, `973:5381`, comments | Missing `+ Add Reminder`, `See All History`, `Camera/Crop`, `Edit Photo`, `Patient Delete Account`, `Visit Note`, `Pharmacy Picker`, `DDI Override`, `Dispense Receipt`. |
| `DES-006` | Unmarked Flows | **P1** | Comments `2051861532`, `2050066453`, `2017772764` | No prototype connectors or click triggers; devs unsure how duplicate-looking frames connect. |
| `DES-007` | Token Hygiene & Drift | **P1** | `get_variable_defs` | `#3f4042` vs `#0a1324` vs `#1a2332`; typos (`actachin`, `reduse/acatin`, `strok/sacan`); 77 raw hexes. |
| `DES-008` | Form Bugs | **P1** | `bugs.md` #2, #3 | Overlapping Governorate select *(fixed in FE)*; Photo field in Registration vs Login report (`Q-FE-003`). |
| `DES-009` | Nav / Footer Leakage | **P1** | `1177:7259`, `1206:16157`, `1252:7491`, `1252:7557` | Marketing newsletter footer & mismatched role navbars/dropdowns across clinical/admin frames. |
| `DES-010` | Typography & Copy | **P2** | `1251:7492/7671`, `364:4445`, `1206:16157` | 6 mixed fonts; missing `Cairo` in `1251:7671`; `FOLLOW THE SUMMIT:`; `Pharmacist [Name]`; Ahmed Hassan contradictions. |
| `DES-011` | Arabic / RTL Specs | **P2** | `WEEB` | `0` Arabic/RTL artboards despite `عربي` toggle; inconsistent Western/Eastern digits on dosages. |
| `DES-012` | File Organization | **P2** | 3 file keys, `tesst `, 19 loose frames | Duplicate keys, missing `233:46`, and active comments on stale sandbox frames. |

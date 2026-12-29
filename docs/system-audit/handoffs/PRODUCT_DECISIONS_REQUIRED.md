# PulseID — Product Decisions Required

**Recipient:** Product Owner & Founders (with Legal/DPO & Clinical Lead input)  
**Date:** `2026-12-29` · **Version:** `1.0`  
**Detailed Archive:** [`shared/DECISIONS_REQUIRED.md`](../shared/DECISIONS_REQUIRED.md) · [`shared/REQUIREMENTS_AMBIGUITY_REGISTER.md`](../shared/REQUIREMENTS_AMBIGUITY_REGISTER.md)

> **Why These Matter:** Engineers and designers **must not invent legal, clinical, or product rules**. These `9` decisions (`5` P0, `3` P1, `1` P2) directly unblock `BE-02`, `BE-04`, `BE-07`, `BE-08`, `FE-01`, `FE-03`, `FE-04`, `FE-06`, `FE-09`, `DES-02`, `DES-04`, and `AI-CL-03/04`.

---

## Summary Decision Table (`9` Decisions)

| ID | Priority | Topic | Recommended Default | Unblocks |
| :--- | :---: | :--- | :--- | :--- |
| `PD-01` | **P0** | RC1 vs RC2 Scope (AI/OCR/RAG & Prod Demo Mode) | Core portals RC1; AI behind beta flag RC2; hide Demo in prod | `FE-01`, `FE-04`, `DES-02/03` |
| `PD-02` | **P0** | Canonical OTP Channel (Email vs SMS) & Attempt Limit | Email OTP for MVP (`5` attempts, `5m` TTL, `60s` resend) | `BE-06`, `DES-04` |
| `PD-03` | **P0** | Law 151/2020 Emergency Access & Consent Matrix | No silent unconsented PHI; `13`-cat Read vs Append; multi-doc OK | `BE-04`, `FE-06`, `DES-04` |
| `PD-04` | **P0** | Pharmacist Legal Scope (Rx vs OTC, Partial Dispense) | Dispense-only Rx + OTC writes; define partial/expiry/OTC name | `BE-08`, `FE-03`, `AI-01`, `DES-04` |
| `PD-05` | **P0** | AI Clinical Liability, Opt-in PHI Consent & Escalation | Non-diagnostic CDS + disclaimers + explicit opt-in + offline fallback | `FE-09`, `AI-CL-03` |
| `PD-06` | **P1** | System Admin Scope & `Pharmacy Super Admin` Role | Zero-PHI verification queue; defer `Pharmacy Super Admin` to Ph 2 | `BE-07`, `FE-01`, `DES-02` |
| `PD-07` | **P1** | Data Retention, Account Deletion & Chat Pruning | Soft-delete/anonymize signed Rx; clarify `20`-chat & image TTL | `AI-CL-04` |
| `PD-08` | **P2** | Registration Photo (`bugs.md` #2) & Legacy Extras | Keep/remove photo on Registration; drop `EGP 10` steps card | `DES-04` |
| `PD-09` | **P1** | Production Domain, Support Email, Legal URLs & Tone | Confirm `pulseideg.com` (`www`?), `admin@pulseidegypt.com`, AR/EN tone | `BE-02` |

---

## P0 Decisions — Required Before Release Architecture Lock

### `PD-01` — RC1 vs RC2 Product Scope & Production Demo Mode
- **Priority:** `P0` · **Classification:** `PRODUCT DECISION` · **Status:** `NEEDS DECISION`
- **Problem:** `PRODUCT_SCOPE.md` still describes a landing-page-only Phase 1, while live Figma and uncommitted code include full AI/OCR/RAG workspaces (`1251:7491`) and production `/auth/login` displays Demo Mode buttons unconditionally.
- **Actual Evidence:** `docs/PRODUCT_SCOPE.md`, `LoginForm.tsx:455-568`, uncommitted `src/features/ai/`.
- **Expected Behavior:** Signed scope per milestone and explicit rule on whether Demo Mode appears in production.
- **Required Decision:** (1) Ship Core Patient/Doctor/Pharmacist portals as **RC1** and keep AI/OCR/RAG behind a feature flag for **RC2** *(recommended)*, OR include AI in RC1 (adding `FE-04`/`AI-01` to RC1 gate)? (2) Hide Demo Mode in production builds (`NODE_ENV === "production"` or env flag) *(recommended)*?
- **Dependencies:** None.
- **Acceptance Criteria:** Updated signed `PRODUCT_SCOPE.md` v2 listing exact In-Scope / Beta / Deferred features and Demo Mode policy.
- **Verification Method:** Signed document in repo; `LoginForm` matches policy.

---

### `PD-02` — Canonical OTP Channel & Retry Policy
- **Priority:** `P0` · **Classification:** `PRODUCT DECISION` · **Status:** `NEEDS DECISION`
- **Problem:** `USER_JOURNEYS.md` specifies **SMS OTP**, whereas open Figma comments (`2045072417`, `2044824646`) and the live backend run **Email OTP**.
- **Actual Evidence:** `docs/USER_JOURNEYS.md` §2 vs `POST /api/v1/Users/Login` (`loginType: 2`).
- **Expected Behavior:** Single authoritative OTP channel, TTL, retry limit, and resend cooldown.
- **Required Decision:** Confirm **Email OTP only** for MVP *(recommended)* vs Email + SMS fallback; approve `5` attempts, `5`-minute TTL, and `60s` resend cooldown.
- **Dependencies:** None.
- **Acceptance Criteria:** Written Auth Spec approved by PO & Backend Lead.
- **Verification Method:** Matches `BE-06` config and `DES-04` auth screens.

---

### `PD-03` — Law 151/2020 Emergency Access & Canonical Consent Matrix
- **Priority:** `P0` · **Classification:** `PRODUCT DECISION` *(with Legal/DPO)* · **Status:** `NEEDS DECISION`
- **Problem:** Three direct contradictions exist: (a) open comments (`2045074612`, `2047950595`) request **unconsented emergency PHI viewing** vs `1252:7491` State 05 (`HTTP 403`); (b) Patient modal `583:5341` states **"View only · 5 listed records"** vs Doctor screens writing new records; (c) category counts conflict across `5` (`DoctorChartModals`), `9` (`SimpleAccessRequestCard`), `11` (`1251:7593`), and `13` (Swagger). Multi-doctor concurrency (`2008524947`) and "Visits" KPI definition (`2044825075`) are also disputed.
- **Actual Evidence:** Figma `583:5341`, `1251:7593`, `1252:7491`, open comments, `Lookups/Values`.
- **Expected Behavior:** Legally compliant, unambiguous consent matrix signed by Legal/DPO & PO.
- **Required Decision:** (1) Strict `403` always vs **audited break-glass** (verified Doctor, reason code, instant alert) vs opt-in Emergency Card; (2) Adopt canonical `13`-category **Read vs Append** matrix (default least-privilege unchecked; verified Doctors append, never overwrite); (3) Allow **concurrent multi-doctor/pharmacist consent** and count only real consultations as Visits; (4) Confirm whether `verificationStatusId == 2` is mandatory for clinical writes.
- **Dependencies:** Legal/DPO review of Egypt Law 151/2020.
- **Acceptance Criteria:** Signed JSON/table mapping every category to `CanRead`, `CanAppend`, `DefaultSelected`, `DefaultExpiry`, plus break-glass decision.
- **Verification Method:** Unblocks `BE-04`, `FE-06`, and `DES-04` modal copy.

---

### `PD-04` — Pharmacist Legal Scope & Prescription Lifecycle
- **Priority:** `P0` · **Classification:** `PRODUCT DECISION` *(with Pharmacy/Legal Lead)* · **Status:** `NEEDS DECISION`
- **Problem:** `1206:15894` & comment `2055128983` imply pharmacists *create prescriptions*; `1251:7671` restricts pharmacist saves to **`OTC Table (Not Prescription)`**; comment `2008716086` forbids `+`/`-` qty edit on Rx while `2008243851` allows it on OTC. Partial dispense, expiry window, out-of-stock handling, and whether Patient self-logged OTC requires `PharmacyDoctorName` (`BE-VAL-01`) are undecided.
- **Actual Evidence:** Figma `1206:15894`, `1251:7671`, comments `2055128983`/`2008716086`/`2047995134`, `BE-VAL-01`, `BE-010`.
- **Expected Behavior:** Legally compliant pharmacy dispensing scope and Rx state machine.
- **Required Decision:** (1) Confirm **Dispense-only Rx + OTC write** *(recommended)*; (2) RC1 flat Rx-level dispense vs multi-item `PrescriptionItems[]` partial dispense; (3) Rx expiry window (e.g., 30 days) & out-of-stock rule; (4) Make `PharmacyDoctorName` optional for Patient self-logged OTC.
- **Dependencies:** Egyptian pharmacy regulatory guidance.
- **Acceptance Criteria:** Signed Pharmacy Scope & Rx Lifecycle matrix.
- **Verification Method:** Unblocks `BE-08`, `FE-03`, `AI-01`, and `DES-04`.

---

### `PD-05` — AI Clinical Liability, PHI Opt-In Consent & Escalation Fallback
- **Priority:** `P0` · **Classification:** `PRODUCT DECISION` *(with Clinical & Legal Lead)* · **Status:** `NEEDS DECISION`
- **Problem:** AI Figma/UI shifts from `DEMO` (`1206:16157`) to clinical triage (`123`), dosing timing previews, meal advice, and promises like *"notified your doctor immediately"* / `Flag Hibiotic to Prescriber` — with **zero doctor inbox, zero offline-prescriber SLA, and zero patient opt-in consent before uploading raw PHI images**.
- **Actual Evidence:** Figma `1251:7492/7593/7671`, `src/features/ai/`.
- **Expected Behavior:** Clear non-diagnostic positioning, approved EN/AR disclaimer text, opt-in PHI notice, and honest offline-prescriber fallback copy.
- **Required Decision:** (1) Position AI strictly as **non-diagnostic Clinical Decision Support / Education** *(recommended)*; (2) Approve EN/AR disclaimer & explicit AI-upload consent copy; (3) Approve fallback wording when prescriber is offline/unregistered (*"not confirmed read — contact clinic directly"*); (4) Require badge disclosure whenever the smaller `8B` fallback model runs.
- **Dependencies:** Clinical & Legal review (`EDA`/SaMD).
- **Acceptance Criteria:** Signed AI Safety & Disclaimer Policy containing exact approved EN/AR copy.
- **Verification Method:** Copy verified across `FE-09` and `AI-CL-03`.

---

## P1 & P2 Decisions

### `PD-06` — System Admin Scope & `Pharmacy Super Admin` Role
- **Priority:** `P1` · **Classification:** `PRODUCT DECISION` · **Status:** `NEEDS DECISION`
- **Problem:** `1252:7557` shows Zero-PHI telemetry only (no verification approval queue for `verificationStatusId=1` doctors), comment `2055393856` forbids Admin deleting Pharmacist pages, and comment `2008717249` introduces an undocumented **`Pharmacy Super Admin`** role.
- **Actual Evidence:** Figma `1252:7557`, comments `2055393856` & `2008717249`.
- **Expected Behavior:** Clear Admin permission matrix and placement (`/admin/ai` inside Next.js vs standalone `admin-console/`).
- **Required Decision:** (1) Give System Admin a **Zero-PHI Verification Queue + Suspend (not hard-delete)** capability and decide whether `/admin/ai` lives in Next.js or `admin-console/`; (2) **Defer `Pharmacy Super Admin` to Phase 2** *(recommended)*.
- **Dependencies:** None.
- **Acceptance Criteria:** Written Admin Role Matrix + `Pharmacy Super Admin` phase decision.
- **Verification Method:** Unblocks `BE-07`, `FE-01`, and `DES-02`.

---

### `PD-07` — Data Retention, Account Deletion & AI Chat Auto-Prune
- **Priority:** `P1` · **Classification:** `PRODUCT DECISION` *(with Legal/DPO)* · **Status:** `NEEDS DECISION`
- **Problem:** Delete Account modal (`1041:15459`) implies permanent deletion while prescriptions require legal retention. AI sidebars specify `Max 20 chats · Auto-prune oldest`. Raw Rx image TTL is unspecified.
- **Actual Evidence:** Figma `1041:15459`, `1251:*`, Swagger `maxRetentionLimit`.
- **Expected Behavior:** Legally compliant retention & deletion rules across clinical records, accounts, chat transcripts, and uploaded Rx images.
- **Required Decision:** Approve **soft-delete/anonymize identity** while archiving signed Rx/dispense history; clarify `20` chats as UI window vs hard purge; set image retention TTL (days).
- **Dependencies:** Law 151/2020 legal guidance.
- **Acceptance Criteria:** Signed Retention & Deletion Policy table.
- **Verification Method:** Matches `AI-CL-04` and `BE` deletion behavior.

---

### `PD-08` — Registration Profile Photo (`bugs.md` #2) & Legacy Feature Extras
- **Priority:** `P2` · **Classification:** `PRODUCT DECISION` · **Status:** `NEEDS DECISION`
- **Problem:** `docs/manual-test/bugs.md` #2 asked to *"remove profile photo from patient login"*. Source check confirmed **no photo exists on Login** — it is an optional field on **Patient Registration** (`PatientRegisterForm.tsx:545-599`) and **Clinician Registration** (`ClinicianRegisterWizard.tsx:1236-1287`). Separately, mobile Figma `364:4445` promises **`Walk 5,000 Steps & Earn EGP 10 Daily`** (zero backing), and `SCREEN_INVENTORY.md` promises QR ID & Biometrics (absent in Figma/API). Lab provenance (`Self-Reported` vs `Doctor-Attached` vs `Lab-Verified`) is also undefined.
- **Actual Evidence:** `PatientRegisterForm.tsx:545-599`, `364:4445`, `SCREEN_INVENTORY.md`, comments `2045079619`/`9783`.
- **Expected Behavior:** Clear keep/remove decision for each item.
- **Required Decision:** (1) Keep or remove optional Profile Photo on Patient/Clinician Registration; (2) **Remove `EGP 10` banner** until partner contract exists *(recommended)*; (3) Defer QR Emergency ID & Biometrics; (4) Approve provenance badges for uploaded labs/imaging.
- **Dependencies:** None.
- **Acceptance Criteria:** Signed Keep/Remove/Phase table for all 4 items.
- **Verification Method:** Matches `DES-04` and registration form updates.

---

### `PD-09` — Production Domain, Support Email, Legal URLs & Bilingual Tone
- **Priority:** `P1` · **Classification:** `PRODUCT DECISION` · **Status:** `NEEDS DECISION`
- **Problem:** `BE-02` needs confirmation of exact production hostnames (`https://pulseideg.com`, `www`?). Authenticated footers expose `admin@pulseidegypt.com` & Law `151/2020` links without published legal URLs. AI tone mixes Egyptian Arabic slang & formal medical Arabic.
- **Actual Evidence:** `2026-12-28` CORS probe (`BE-001`), `PRODUCT_SCOPE.md` §4, Figma `1251:7492/7671`.
- **Expected Behavior:** Verified domain list, active support mailbox, published Privacy/Terms copy, and canonical AI language tone.
- **Required Action / Decision:** Confirm exact prod domain(s), active email mailbox, Privacy/Terms URLs, and tone (e.g., Egyptian AR for Patient AI, Clinical EN + AR counseling for clinicians).
- **Dependencies:** Marketing/Legal.
- **Acceptance Criteria:** Signed checklist with final URLs, email, and language tone.
- **Verification Method:** Unblocks `BE-02` immediately.

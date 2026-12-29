# PulseID — Designer Action Handoff

**Recipient:** Product Designer & Design System Owner  
**Date:** `2026-12-29` · **Version:** `1.0`  
**Canonical Figma File:** `F-Pulse-ID` (`vKlQgpBzbeZrrwZOMhs9cG`)  
**Detailed Archive:** [`design/FIGMA_INVENTORY.md`](../design/FIGMA_INVENTORY.md) · [`design/PRODUCT_REQUIREMENTS_GAPS.md`](../design/PRODUCT_REQUIREMENTS_GAPS.md)

> **Scope Rule:** This handoff contains **only design decisions, missing artboards, UX states, and design-system actions**. Technical API, backend, and code bugs are handled separately. Items marked `DEFERRED` are **not** required for Release Candidate 1 (RC1).

---

## Summary of Assigned Items (`5` Total — `4` Active, `1` Deferred)

| ID | Priority | Classification | Short Title | Status | Dependency |
| :--- | :---: | :--- | :--- | :---: | :--- |
| `DES-01` | **P1** | `DESIGN DECISION` | Lock canonical Figma file & archive duplicate/draft frames | `OPEN` | None |
| `DES-02` | **P1** | `DESIGN DECISION` | Missing auth screens & mobile (`390px`) coverage policy | `NEEDS DECISION` | `PD-01`, `PD-06` |
| `DES-03` | **P1** | `DESIGN DECISION` | Unify dark palette, Pharmacist Dark v2, typography & role shells | `OPEN` | `PD-01` |
| `DES-04` | **P1** | `REQUIREMENT GAP` / `DESIGN DECISION` | Core UI states, missing modals, flow links & RTL reference specs | `OPEN` | `PD-02`, `PD-03`, `PD-04` |
| `DES-05` | **P2** | `IMPROVEMENT` | Persona/copy hygiene, token typos & WCAG AA font-size pass | `DEFERRED` | None |

---

## Section A — Active Design Deliverables & Decisions (`DES-01` – `DES-04`)

### `DES-01` — Lock Canonical Figma File & Archive Stale Duplicates
- **Priority:** `P1` · **Classification:** `DESIGN DECISION` · **Status:** `OPEN`
- **Problem:** Repository docs reference **three distinct Figma file keys** (`vKlQgpBzbeZrrwZOMhs9cG`, `J3PP41Oqdb6Jaw2OgRVAKV`, `7apqJ0Hdd9iajliuGdw9jo`). Live page `tesst ` (`263:66`, 25 frames) and `19` loose frames on `WEEB` (`115:627`) still carry open developer comments, creating high risk of implementing outdated screens.
- **Actual Evidence:** Live audit confirmed `233:46` (cited in `FIGMA_DESIGN_SPEC.md`) is missing in `vKlQgpBzbeZrrwZOMhs9cG` and replaced by `715:2835` (`1280×7806`). See [`FIGMA_INVENTORY.md`](../design/FIGMA_INVENTORY.md) §1–2.
- **Expected Behavior:** One canonical Figma file URL, with obsolete drafts isolated on an `_ARCHIVE` page.
- **Required Action:** Confirm `vKlQgpBzbeZrrwZOMhs9cG` as the single source of truth; move `tesst ` (`263:66`) and the `19` loose frames to `_ARCHIVE`; update landing node reference to `715:2835`.
- **Dependencies:** None.
- **Acceptance Criteria:**
  1. Single canonical Figma file key/URL published for engineering.
  2. Zero active developer comment links pointing to draft/archived frames.
  3. `715:2835` confirmed as canonical desktop landing frame.
- **Verification Method:** Visual check of Figma page list (`APP`, `WEEB`, `_ARCHIVE`) and updated link in repo docs.

---

### `DES-02` — Missing Auth Screens & Mobile (`390px`) Coverage Policy
- **Priority:** `P1` · **Classification:** `DESIGN DECISION` · **Status:** `NEEDS DECISION`
- **Problem:** Pharmacist (`609:3674`) has **zero** login/register/OTP/verification screens in `WEEB` (only 2 early mobile frames exist on `0:1`). System Admin (`1252:7557`) has no login or clinician-verification screen. Separately, prior docs incorrectly claimed *"0 mobile artboards exist"*; live Figma actually has **`19` Patient Light `390px` frames** (`364:1129`) + `20` in `APP` + `1` mobile landing (`218:419`). However, **Doctor, Pharmacist, AI/OCR (`1251:7491`), and all Dark Mode views truly have `0` mobile frames**.
- **Actual Evidence:** Verified via live `get_metadata` across all 3 pages (`FIGMA_INVENTORY.md` §3–4).
- **Expected Behavior:** Every role in RC1 has approved auth/verification frames and an explicit mobile vs. desktop-only design decision.
- **Required Action:**
  1. Add Pharmacist auth/OTP/pending/rejected frames in `WEEB` (adapt Doctor auth frames `353:9640`–`9926`).
  2. Add System Admin login & clinician verification queue screens (if in scope per `PD-06`).
  3. Decide & document whether Doctor, Pharmacist, and AI/OCR (`1251:7491`) get `390px` mobile artboards or are formally **desktop/tablet-only (`≥1024px`)**. *(Note: Patient AI/OCR mobile camera capture is highest priority if AI ships.)*
- **Dependencies:** `PD-01` (AI in RC1 vs RC2), `PD-06` (System Admin scope; Pharmacy Super Admin deferred).
- **Acceptance Criteria:**
  1. Complete Pharmacist auth + pending/rejected verification frames in `WEEB`.
  2. Signed mobile-vs-desktop policy per role attached to the Figma cover/spec.
- **Verification Method:** Inspection of `WEEB` node inventory confirming auth frames and signed viewport policy.

---

### `DES-03` — Unify Dark Mode Palette, Pharmacist Dark v2, Typography & Role Shells
- **Priority:** `P1` · **Classification:** `DESIGN DECISION` · **Status:** `OPEN`
- **Problem:** Four visual-system inconsistencies cause cross-portal drift:
  1. **Three dark card palettes:** Figma variable `background/box background` = **`#3f4042`**, AI Pharmacist `1251:7671` hardcodes **`#0a1324`/`#0f1c34`**, and Frontend implemented **`#1a2332`/`#232b3b`**.
  2. **Pharmacist Dark (`859:9964`) is stuck on old v1 screens** (missing Access Requests, Dispensing Activities, Restricted Records, 7 modals). AI section `1251:7491` mixes **4 Light + 1 Dark** (`1251:7671`).
  3. **Typography:** `6` font families are mixed (`Inter`, `Roboto`, `Cairo`, `Manrope`, `Space Grotesk`, `SF Pro Text`). `Cairo` is **missing** in `1251:7671` despite containing Arabic counseling text.
  4. **Header/Footer Leakage:** `1177:7259`/`1206:16157` show `About | Contact` instead of Pharmacist nav; `1252:7491`/`1252:7557` reuse Doctor nav; Doctor/Pharmacist/Admin user dropdowns include `Medical Information`; authenticated portals include the public **marketing newsletter footer**.
- **Actual Evidence:** Live `get_variable_defs` (`7/7`) & `get_design_context` (`14/14`); [`FIGMA_INVENTORY.md`](../design/FIGMA_INVENTORY.md) §5.
- **Expected Behavior:** One dark surface token, theme parity across active screens, one EN/AR font pair, and strict role-specific headers/footers.
- **Required Action:**
  1. Select one canonical dark surface token (recommended: navy-slate `#1a2332`/`#232b3b` matching `#01091e` canvas).
  2. Update `859:9964` to match `609:3674` v2 (and add Light `1251:7671` + Dark AI frames if AI is in RC1).
  3. Standardize on **`Inter` (EN) + `Cairo` (AR)** and single wordmark **`PulseID`**.
  4. Publish 4 strict Header/Dropdown components (Patient / Doctor / Pharmacist / Admin) + 1 compact authenticated footer (no newsletter).
- **Dependencies:** `PD-01` (for AI Dark/Light priority).
- **Acceptance Criteria:**
  1. Signed token decision (`#1a2332` vs `#3f4042`) exported cleanly without duplicate casing/typos.
  2. Zero role headers/dropdowns containing another role's links or marketing newsletter forms.
  3. `859:9964` includes Access Requests, Dispensing Activities, and core modals.
- **Verification Method:** Figma `get_variable_defs` check + side-by-side frame audit of headers, footers, and dark surfaces.

---

### `DES-04` — Core UI States, Missing Modals, Click Flows & RTL Reference Specs
- **Priority:** `P1` · **Classification:** `REQUIREMENT GAP` / `DESIGN DECISION` · **Status:** `OPEN`
- **Problem:** Core portals lack reusable **Empty, Skeleton/Loading, Offline, `401/403/500/503` (OTP mail outage), Rx Expired, and Out-of-Stock** states. Several primary CTAs lead to **no target frame** (`Edit Profile Photo`, `Patient Delete Account`, `Request History Detail Popup`, `Doctor Visit Note Editor`, `Pharmacy Picker`, `DDI Override Modal`, `Printable Dispense Receipt`, and if AI is in scope: `+ Add Reminder`, `See All History`, `Camera/Crop OCR`). Developer comments (`2051861532`, `2050066453`, `2017772764`) note unclear click transitions between duplicate-looking frames, and **zero Arabic/RTL artboards** exist despite bilingual toggles and mixed Western/Eastern dosage digits.
- **Actual Evidence:** `122` Figma comments fetched (`83` open) + `docs/manual-test/bugs.md`; [`PRODUCT_REQUIREMENTS_GAPS.md`](../design/PRODUCT_REQUIREMENTS_GAPS.md) §2.
- **Expected Behavior:** Every primary workflow has clear empty/error/loading states, defined modal destinations, unambiguous transition labels, and RTL dosage formatting rules.
- **Required Action:**
  1. Deliver reusable component templates for: Empty State, Loading Skeleton, Error Banner (`503` OTP mail failure included), Rx `Expired` badge, `Out of Stock` notice.
  2. Design the RC1 missing modals: `Edit Profile Photo`, `Patient Delete Account`, `Request History Detail`, `Printable Dispense Receipt` *(defer AI-specific modals if `PD-01` places AI in RC2)*.
  3. Add annotated connector labels (`Trigger → Destination`) on Doctor (`1042:*`) and Pharmacist (`609:3674`) flows to close open confusion comments.
  4. Provide **2–3 canonical Arabic/RTL reference frames** (Patient Home, Pharmacist Dispensing, Patient AI if RC1) + explicit rule: always use Western digits (`0–9`) for drug dosages/IDs in both EN and AR.
- **Dependencies:** `PD-02` (OTP flow copy), `PD-03` (consent modal wording — replace "View only / 5 records" if Write scopes are approved), `PD-04` (Rx expired/partial-dispense states), `PD-08` (Registration photo confirmation).
- **Acceptance Criteria:**
  1. Reusable state kit linked in `WEEB`.
  2. Zero dead-end primary CTAs in RC1 flows.
  3. Signed RTL layout + Western-numeral clinical dosing rule.
- **Verification Method:** Walkthrough checking each open flow comment is resolved and each RC1 button maps to a frame ID.

---

## Section B — Deferred Design Improvements (`DEFERRED` — Post-RC1)

### `DES-05` — Persona/Copy Hygiene, Variable Typos & WCAG AA Pass
- **Priority:** `P2` · **Classification:** `IMPROVEMENT` · **Status:** `DEFERRED`
- **Problem:** Sample clinical data contradicts itself across AI screens (Patient `Ahmed Hassan`: Age `34` vs `48`; Allergy `Ibuprofen` in Patient/Doctor `1251:7492/7593` vs `Penicillin` hard-block in Pharmacist `1251:7671`; PLAVIX `setid` `de8b0b67` vs `de8a19c2`). Minor leftovers remain (`Pharmacist [Name]`, `AH / Ahmed H.` pasted onto Doctor/Admin/Pharm, `FOLLOW THE SUMMIT:` in `364:4445`, stray `DEMO` badge in `1206:16157`). Figma variable names have typos (`actachin`, `reduse/acatin`, `strok/sacan`, leading space in `strok/ primary color`), `1251:7492` has `77` raw hex colors, and some AI clinical badges drop to `9.5px–11px`.
- **Actual Evidence:** Live `get_variable_defs` & `get_design_context`; [`FIGMA_INVENTORY.md`](../design/FIGMA_INVENTORY.md) §5.
- **Expected Behavior:** One consistent clinical persona sheet, typo-free semantic design tokens, and WCAG 2.1 AA contrast (`≥12px` clinical body/badge floor, `44×44px` touch target for Emergency `123`).
- **Required Action:** Update persona/copy fixtures, normalize Figma variable names, replace raw hexes in `1251:7491`, and run AA contrast audit before AI general availability.
- **Dependencies:** None (non-blocking for core portal RC1).
- **Acceptance Criteria:** Zero placeholder strings (`[Name]`, `SUMMIT`), consistent allergy/age across all frames, clean variable JSON export, and AA contrast pass sheet.
- **Verification Method:** Automated text search + Figma contrast plugin report.

---

## Note on `docs/manual-test/bugs.md` Items
- **Bug #1 (`quote-card-665.svg` aspect ratio)** & **Bug #3 (State/Governorate select overlap):** Already fixed in frontend code; no design change required.
- **Bug #2 ("remove profile photo from patient login"):** Source check confirmed **no photo field exists on Login** — it is an optional field on **Patient Registration** (`PatientRegisterForm.tsx:545-599`). Awaiting `PD-08` before changing Registration design.
- **Bug #4 (`503` OTP error):** Frontend EN/AR error handling fixed; backend SMTP fix tracked under `BE-01`; error banner visual template covered by `DES-04`.

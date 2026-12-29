# PulseID — Figma Design Inventory

**Document ID:** `DES-DOC-01`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Live File Audited:** `vKlQgpBzbeZrrwZOMhs9cG` (`F-Pulse-ID`, session `c70798e7-0f78-4ae6-9395-1c71c4678070`)  
**Coverage:** `3/3` pages (`57,368` XML nodes), `4/4` target apps, `3/3` dark siblings, `122/122` comments (`83` open, `39` resolved), `14/14` `get_design_context`, `7/7` `get_variable_defs`, `0` rate-limit errors.  
**Access Limitation (`BLOCKED — ACCESS`):** Standalone `get_screenshot` returned `0/3` (`"Looks like you don't have edit access to this file"`); `get_design_context` succeeded normally.

---

## 1. File Key Reconciliation (3 Distinct Keys Across Repo)

| Source | Cited File Key | File Label | Status |
| :--- | :--- | :--- | :--- |
| **Live Audit (this report)** | `vKlQgpBzbeZrrwZOMhs9cG` | `F-Pulse-ID` | **Primary Live File** |
| `docs/figma-implementation/FIGMA_DESIGN_INVENTORY.md` | `J3PP41Oqdb6Jaw2OgRVAKV` | `F-Pulse-ID--Copy-` | Stale / Copy |
| `docs/design-system/FIGMA_DESIGN_SPEC.md` | `7apqJ0Hdd9iajliuGdw9jo` | `F-Pulse-ID--Copy---Copy-` | Stale / Copy (`233:46` missing!) |

---

## 2. Top-Level Pages (`vKlQgpBzbeZrrwZOMhs9cG`)

| Page ID | Name | Direct Children | XML Nodes | Role / Purpose | Hygiene Risk |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `0:1` | `APP` | 24 | 1,254 | Native mobile (`390px`) onboarding, auth, Patient Home/Profile, Doctor & Pharmacy reg | Contains typos (`Brov doctor`, `Brov pharmacy`); no Doctor/Pharm dashboards |
| `115:627` | `WEEB` | 29 (10 sections + 19 loose frames) | 45,994 | **Primary source of truth** — Light, Dark, AI/OCR/RAG, Patient Mobile, Landing | 19 orphaned loose frames outside sections; typo `WEEB` |
| `263:66` | `tesst ` | 25 | 10,120 | Older draft copies (`280:*`, `322:*`, `423:*`, `469:*`, `576:*`) | Still referenced by open comments (`469:4077`, `469:3824`, `469:4200`, `469:3897`) |

---

## 3. Four Target Applications + Dark-Mode Siblings

| Application | Light Node ID | XML Nodes | Desktop / Modals / Mobile | Dark Sibling Node ID | Dark Frames (Doc Total) | Key Gaps & Findings |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **AI / OCR / Clinical RAG** | `1251:7491` | `1,448` | `5` desktop (`4L / 1D`), `0` modals, `0` mobile | Mixed (`1251:7671` is Dark-only) | `1` Dark frame | Cross-screen allergy contradiction (`Ahmed Hassan`: Ibuprofen vs Penicillin); Doctor navbar copied onto Shared/Admin; 77 hardcoded hexes in `1251:7492` |
| **Patient** | `353:11437` | `6,767` | `23` desktop, `19` modals, `0` in section (*see `364:1129`*) | `859:12521` | `30` (`21D / 9M / 0 mob`) | Missing Delete Account modal & Photo Edit modal; Dark omits Request History, Pharmacist History, Add/Upload modals |
| **Doctor** | `353:11434` | `7,887` | `24` desktop, `21` modals, `0` mobile | `859:3173` | `29` (`37` nested; `0 mob`) | Dark omits verification doc modals & Add Chronic/Allergy/Surgery modals; AI modal precedents at `423:6415` / `859:5840` |
| **Pharmacist** | `609:3674` | `7,805` | `22` desktop, `12` modals, `0` mobile | `859:9964` | `14` (`16` nested; `0 mob`) | **NO Auth/Onboarding frames in `WEEB`!** Dark (`859:9964`) stuck on stale **v1** workflow (omits Access Requests, Dispensing Activities, Restricted Records, 7 modals) |

### 3.1 AI Section `1251:7491` Frame-by-Frame Inventory
| Node ID | Frame Name | Size (px) | Theme | Summary |
| :--- | :--- | :---: | :---: | :--- |
| `1251:7492` | `01 · Patient — AI Health Companion & OCR Scanner` | `1280 × 2645` | Light | 3-stage OCR, optical viewer `115%`, 4 bboxes, bilingual chat, DDI alert banner, reminders, chat history sidebar |
| `1251:7593` | `02 · Doctor — Clinical Co-Pilot & RAG Workbench` | `1280 × 2147` | Light | Consent bar (`11` categories), 4 SPL flags (`CAND-CIP-001`, `SIM-001`, `CLO-001`, `EV-LAB-RENAL`), MedGemma synthesis, `Copy Summary to Visit Note` (no target!) |
| `1251:7671` | `03 · Pharmacist — OCR Review & RAG Dispensing Safety` | `1280 × 1650` | **Dark** | Paper Rx `125%`, `ALG-001` Penicillin block, `DUP-PARA-001`, `74%` Ciprobay edit, AR counseling script (missing `Cairo`!), `Saves to: OTC Table` |
| `1252:7491` | `04 · Shared — Clinical RAG Safety & Evidence States` | `1280 × 1943` | Light | 6 core safety cards + **5 V3 edge/recovery cards** (`1289:7748`: `unclear`, `unverified/503`, `Switch Patient 400`, `See All` [`/SessionsAll` typo!], `MarkTaken`) |
| `1252:7557` | `05 · Admin — AI Governance, Consent Audit & Cloud Health` | `1280 × 1409` | Light | `HTTP 403 ZERO-PHI` (`UserType=4`), 4 KPIs, 4 Cloud Run services, IAM hardening note (`1268:8035`), Zero-PHI audit feed, Ops assistant (uses wrong Doctor nav!) |

---

## 4. Mobile Artboard Correction (Correcting Prior Parity Reports)

Prior repo reports wrongly claimed `0` mobile artboards exist. Verified live in `vKlQgpBzbeZrrwZOMhs9cG`:
- **`364:1129` (`app patient` on `WEEB`):** **`19`** Patient Light `390px` artboards (Home `364:4445` contains undocumented `Walk 5,000 Steps / Earn EGP 10 Daily` card & `FOLLOW THE SUMMIT:` leftover copy).
- **`0:1` (`APP`):** **`20`** native `390px` frames (Onboarding, Auth, Patient Home/Profile, Doctor & Pharmacy registration).
- **`218:419` (`lADING MOBAIL`):** **`1`** mobile landing frame (`390 × 3212`).
- **Genuinely `0` mobile artboards:** Doctor portal, Pharmacist portal, AI/OCR/RAG (`1251:7491`), **ALL Dark Mode views**, and **ALL Arabic/RTL views**.

---

## 5. Design Tokens & Cross-Role Inconsistencies (`get_variable_defs`)

- **Dark Surface Drift:** Figma variable `background/box background` = **`#3f4042`**; AI Pharmacist `1251:7671` hardcodes **`#0a1324` / `#0f1c34`**; Frontend implements **`#1a2332` / `#232b3b`**.
- **Variable Hygiene Typos & Duplicates:** `Text/primary color dark` vs `text/primary color dark`, `actachin 1/3/4/12`, `reduse/acatin 3`, `strok/sacan`, `strok/ primary color` (leading space). `77` hardcoded hexes in `1251:7492`, `69` in `1251:7671`, `53` in `1251:7593`.
- **Typography Fragmentation:** `6` fonts mixed (`Inter`, `Roboto`, `Cairo`, `Manrope`, `Space Grotesk`, `SF Pro Text`). `Cairo` missing in `1251:7671` despite Arabic counseling text!
- **Brand Wordmark:** `PULSEID` vs `PulseID` vs `Pulse ID`.
- **Navigation & Footer Leaks:** Marketing newsletter footer inside authenticated clinical apps; Doctor nav on Shared/Admin AI; `About/Contact` on Pharmacist Requests & Dispense Review; `Medical Information` inside Doctor/Pharmacist/Admin user dropdowns.
- **Persona & Placeholder Leaks:** Literal `Pharmacist [Name]`; `AH / Ahmed H.` copied onto Doctor/Shared/Admin/Pharmacist; Ahmed Hassan Age `34` vs `48`, Allergy `Ibuprofen` vs `Penicillin`; `DEMO` badge on `1206:16157`.

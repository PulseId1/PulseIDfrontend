# PulseID — Requirements Ambiguity Register

**Document ID:** `SHARED-DOC-01`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

| ID | Ambiguity / Contradiction | Conflicting Sources | Owner | Priority | Required Resolution |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `AMB-01` | **Product Scope:** Landing-only vs Core Portals vs Full AI/OCR/RAG + Step Rewards | `PRODUCT_SCOPE.md` vs Figma `1251:7491` vs `364:4445` | `PRODUCT OWNER` | **P0** | Publish signed `PRODUCT_SCOPE.md` v2 per RC milestone (`Q-PO-001`) |
| `AMB-02` | **OTP Channel:** SMS OTP vs Email OTP | `USER_JOURNEYS.md` vs Comments `2045072417`/`2044824646` vs Backend | `PRODUCT OWNER` + `BACKEND ENGINEER` | **P0** | Confirm Email-only MVP vs Email+SMS (`Q-PO-002`) |
| `AMB-03` | **Emergency Access vs Law 151/2020:** Unconsented PHI viewing vs strict `HTTP 403` | Comments `2045074612`/`77674`/`950595` vs Figma `1252:7491` State 05 | `PRODUCT OWNER` + Legal/DPO | **P0** | Strict `403`, audited break-glass, or opt-in summary card (`Q-PO-003`) |
| `AMB-04` | **Consent Granularity & Write Rights:** Read-only (5 records) vs Write across `5`/`9`/`11`/`13` categories | Modal `583:5341` vs `DoctorChartModals` vs `SimpleAccessRequestCard` vs `1251:7593` vs Swagger | `SHARED / ARCHITECTURE` | **P0** | Canonical JSON enum table separating Read vs Append (`Q-PO-004`, `Q-QA-004`) |
| `AMB-05` | **Pharmacist Prescribing & Qty Edit:** Create Rx vs OTC-only; `+`/`-` edit ban on Rx | `1206:15894` & Comment `2055128983` vs `1251:7671` & Comment `2008716086` | `PRODUCT OWNER` | **P0** | Legal Rx/OTC/partial-dispense matrix (`Q-PO-005`) |
| `AMB-06` | **`Pharmacy Super Admin` Role:** Exists in comment only | Comment `2008717249` vs `0` screens / `0` APIs | `PRODUCT OWNER` | **P0** | Confirm RC2 role + `UserType` ID vs Admin-only MVP (`Q-PO-006`) |
| `AMB-07` | **AI Clinical Positioning & Liability:** `DEMO` card vs production dosing/123 triage | `1206:16157` vs `1251:7492/7593/7671` | `PRODUCT OWNER` + Clinical/Legal | **P0** | Signed non-diagnostic CDS policy & disclaimers (`Q-PO-007`) |
| `AMB-08` | **Admin `UserType = 4` & Permissions:** Documented in Figma only; deletion conflict | Figma `1252:7557` vs Swagger `UserTypes (1,2,3)` vs Comment `2055393856` | `SHARED / ARCHITECTURE` | **P1** | Define Admin JWT claim, verification queue, suspend vs delete (`Q-AI-004`, `Q-BE-006`, `Q-PO-008`) |
| `AMB-09` | **Account Deletion vs Chat Auto-Prune (`20` chats)** | `1041:15459` vs `1251:*` vs Law 151/2020 | `PRODUCT OWNER` + Legal | **P1** | Soft-delete/anonymize + retention TTL (`Q-PO-009`, `Q-AI-013`) |
| `AMB-10` | **`bugs.md` #2 Target Form:** Profile photo in "patient login" vs Registration | `bugs.md` #2 vs `LoginForm.tsx` (absent) vs `PatientRegisterForm.tsx:545` | `NEEDS DECISION` | **P2** | Confirm keep/remove on Registration (`Q-FE-003`) |
| `AMB-11` | **Demo Mode in Production:** Visible buttons on `/auth/login` | `LoginForm.tsx:455-568` | `PRODUCT OWNER` | **P0** | Hide in prod vs feature-flag (`Q-FE-001`) |
| `AMB-12` | **`Walk 5,000 Steps / Earn EGP 10 Daily`:** Financial reward card in mobile Figma | `364:4445` vs `0` backend / partner spec | `NEEDS DECISION` | **P2** | Remove or scope wellness contract (`Q-PO-015`) |
| `AMB-13` | **`MedicalHistory` vs `PastMedicalHistory`:** Two overlapping CRUD entities | Live Swagger (`12` ops) | `NEEDS DECISION` | **P3** | Define domain split or merge in v2 (`Q-BE-014`) |
| `AMB-14` | **Dark Mode Surface Token:** `#3f4042` vs `#0a1324` vs `#1a2332`/`#232b3b` | `get_variable_defs` vs `1251:7671` vs FE CSS | `DESIGNER` | **P1** | Pick single canonical dark palette (`Q-DES-004`) |
| `AMB-15` | **AI Timeout (`45s` vs `180s`) & `8B` Fallback Disclosure** | `ai-ocr-service.ts` vs Figma `1252:7491` State 06 | `SHARED / ARCHITECTURE` | **P1** | Publish measured SLO & fallback badge rule (`Q-AI-015`, `Q-PO-014`) |

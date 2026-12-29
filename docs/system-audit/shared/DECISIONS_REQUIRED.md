# PulseID — Executive Decisions Required

**Document ID:** `SHARED-DOC-03`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

| Decision ID | Topic | Options | Recommended Path | Decision Owner | Blocking |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`DEC-001`** | **RC1 / RC2 Product Scope** | A) Core Portals RC1, AI RC2 · B) Core + Beta AI behind flag | **Option A** — ship stable core portals once `BE-AUTH-02`/`BE-001`/`BE-STR-*`/`QA-001` clear; keep AI behind beta flag until safety/contract gates pass | `PRODUCT OWNER` | Release Plan |
| **`DEC-002`** | **OTP Channel** | A) Email OTP only (MVP) · B) Email + SMS OTP | **Option A** — matches live backend; add SMS later if field testing demands | `PRODUCT OWNER` | `BE-AUTH-02`, Auth UX |
| **`DEC-003`** | **Emergency Access (Law 151/2020)** | A) Strict `403` always · B) Audited Break-Glass (verified Doctor, reason, alert) · C) Opt-in Emergency Card | **Legal/DPO sign-off** between **B** & **C** (never silent unconsented viewing) | `PRODUCT OWNER` + Legal | Consent, Privacy |
| **`DEC-004`** | **Consent Model (Read vs Write & Categories)** | A) Per-record Read-Only · B) Canonical `13`-category Read vs Append scopes | **Option B** — least-privilege defaults; verified Doctors *append*, never overwrite | `SHARED / ARCHITECTURE` | `BE-PERM-01`, `QA-005/006` |
| **`DEC-005`** | **Pharmacist Scope (Rx vs OTC)** | A) Dispense-only Rx + OTC write · B) Allow Pharmacist Rx authoring | **Option A** — aligns with Egyptian law & `1251:7671` (`OTC Table`) | `PRODUCT OWNER` + Legal | `QA-001`, `BE-010`, `AI-019` |
| **`DEC-006`** | **Demo Mode in Production** | A) Hide behind env flag / dev-only · B) Public stakeholder demo | **Option A** (or separate staging demo deployment) | `PRODUCT OWNER` | `FE-002` |
| **`DEC-007`** | **Admin Auth & Console Placement** | A) `typeId=4` guard in Next.js `/admin/ai` · B) Move AI ops into `admin-console/` | **Option A** or **B** — never leave `/admin/ai` unguarded! | `SHARED / ARCHITECTURE` | `FE-001`, `AI-003`, `QA-007` |
| **`DEC-008`** | **AI Clinical Liability & Disclaimer** | A) Non-diagnostic CDS + HITL sign-off · B) Autonomous clinical advice | **Option A** — remove unverified clinical metrics & enforce disclaimers | `PRODUCT OWNER` + Clinical | `REQ-008`, `AI-012` |
| **`DEC-009`** | **`Pharmacy Super Admin` Role** | A) Defer to Phase 2 · B) Build now | **Option A** — System Admin verifies pharmacists for RC1 | `PRODUCT OWNER` | `REQ-006` |
| **`DEC-010`** | **`bugs.md` #2 Profile Photo** | A) Remove from Registration · B) Keep optional in Registration | **`NEEDS DECISION`** (verify tester intent — absent from Login!) | `PRODUCT OWNER` + `DESIGNER` | `FE-013` |
| **`DEC-011`** | **Canonical Figma File & Dark Surface Token** | A) Lock `vKlQgpBzbeZrrwZOMhs9cG` + Navy-slate `#1a2332` · B) Neutral grey `#3f4042` | **Option A** — matches `#01091e` canvas & FE implementation | `DESIGNER` | `DES-007`, `DES-012` |
| **`DEC-012`** | **Legacy Extras (`EGP 10` Steps, QR, Biometrics)** | A) Remove `EGP 10` banner, defer QR/Biometrics · B) Fund & spec | **Option A** — eliminate unbacked financial promises | `NEEDS DECISION` | `REQ-017`, `REQ-018` |

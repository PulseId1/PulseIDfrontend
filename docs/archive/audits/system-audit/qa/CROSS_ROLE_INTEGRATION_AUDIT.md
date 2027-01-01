# PulseID — Cross-Role Integration & Consistency Audit

**Document ID:** `QA-DOC-02`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

| Cross-Role Boundary | Expected System Contract | Observed Status | Defects / Evidence |
| :--- | :--- | :---: | :--- |
| **Doctor → Pharmacist Prescription Visibility** | Doctor creates Rx → appears in `IncomingPrescriptions` → Pharmacist dispenses → status syncs | **BROKEN & BLOCKED** | Upstream `BE-PERM-01` `403`, `BE-AUTH-02` `503`, AND **`QA-001` unwired live dispense button** |
| **Consent Grant / Reject / Revoke / Cancel** | Pending → Approve/Reject/Revoke immediately propagates `200`/`403` across Doctor & Pharmacist | **PARTIALLY VERIFIED** | Approve/Reject/Revoke & `409` `LIVE VERIFIED` (`2026-12-24`); category mismatch `5/9/11/13` (`QA-005`/`006`), Pharm sends `"View"` vs `"Read"` |
| **Record Visibility & Ownership Isolation** | Unconsented roles receive `403`; Patients cannot write clinical `MedicalHistory`/`Diagnoses`/`Prescription` | **LIVE VERIFIED** *(baseline)* | `XROLE-D1..D3` `403`, `PAT-MH-C`/`DIAG-C`/`RX-C` `403` (`2026-12-24`) |
| **AI Output Review & Persistence** | Role-scoped replies grounded by `patientId` consent; OCR saved via `ConfirmAndSave` | **BROKEN** | Doctor/Pharm omit `patientId`; contract drift (`QA-003`); `UploadModal` bypasses `ConfirmAndSave` (`AI-002`); `gateStatus` ephemeral (`QA-008`) |
| **Clinical Escalations (Patient/Pharm → Doctor)** | DDI alert & `Flag Hibiotic to Prescriber` reach Doctor with acknowledgement | **DESIGN/SYSTEM GAP** | No Doctor alert inbox, no substitution approval loop, no offline-prescriber fallback (`REQ-009`) |
| **Unauthorized Route Isolation** | Every protected route enforces `RoleGuard` | **PARTIALLY BROKEN** | `/patient/*`, `/doctor/*`, `/pharmacist/*` guarded; **`/admin/ai` & `/ai/safety-states` UNGUARDED (`FE-001`/`QA-007`)** |

## Prior QA Report Discrepancies Challenged & Corrected
1. **Stale route count:** Prior `FINAL_RELEASE_READINESS_REPORT.md` cited `47/47`; current build emits **`52/52`** pages (`48` `page.tsx` routes).
2. **Misclassified `STAB-PHM-05`:** Previously blamed `BE-AUTH-02` alone; actually **unwired in UI (`QA-001`)**.
3. **Arithmetic error:** `RELEASE_ACCEPTANCE_REPORT.md` claimed `15` PASS while listing `18` IDs (`TEST_EXECUTION_MATRIX.md` actually has `28` rows: `19` PASS + `9` BLOCKED).
4. **Overclaimed "14 unit tests":** `tests/api-services.test.mjs` contains **static regex source checks** (`fs.readFileSync` + `assert.match`), NOT runtime unit tests.
5. **Misnamed browser tool:** Reports cited "Playwright"; actual dependency is **`puppeteer-core` `25.17.0`** driving Microsoft Edge.
6. **Dropped blockers via `BE-AUTH-02` ID collision:** P3 JWT/cookie finding (`BE-013`), `BE-VAL-01`, and `BE-DATA-01` were dropped during doc updates.
7. **False "0 mobile artboards" claim:** Figma `364:1129` contains **`19` Patient Light `390px` artboards** (+ `20` in `APP` + `1` mobile landing).

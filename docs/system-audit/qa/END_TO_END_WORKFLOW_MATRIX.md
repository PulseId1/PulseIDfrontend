# PulseID — End-to-End 18-Workflow Verification Matrix

**Document ID:** `QA-DOC-01`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Strict Evidence Tags:** `LIVE VERIFIED` · `AUTOMATED/MOCKED` · `FAIL — REPRODUCED` · `BLOCKED — BACKEND` · `BLOCKED — ACCESS` · `NOT TESTED`

| # | Workflow | Actor(s) | Key API(s) | Backend / Persistence Expectation | Observed Result & Blockers | Evidence Tag |
| :-: | :--- | :--- | :--- | :--- | :--- | :---: |
| **WF-1** | Patient registration & authentication | Patient (+ D/Ph) | `Registration`, `Users/Login`, `Users/SignIn` | JWT (`1h`) + Refresh (`30d`); Email OTP | `2026-12-25` **`BE-AUTH-02` `503`** SMTP outage; `BE-AUTH-01` 1-typo OTP kill; `FE-003`/`006`/`007` fixed | `BLOCKED — BACKEND` |
| **WF-2** | Patient profile creation & update | Patient | `Patient/getById`, `Update`, `CompleteProfile`, `EmergencyContact` | Fields persist across reload | `2026-12-24` baseline CRUD passed (retest blocked by `BE-AUTH-02`) | `LIVE VERIFIED` |
| **WF-3** | Patient medical information | Patient | `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `Surgeries`, `PMH`, `LabTests`, `RadiologyTests` | `8/8` CRUD persisted; clinical write `403` | `2026-12-24` baseline passed incl. reload (retest blocked by `BE-AUTH-02`) | `LIVE VERIFIED` |
| **WF-4** | Doctor discovery & access requests | Doctor / Pharmacist | `Patient/GetAll`, `Requests/Create`, `Requests/delete` | Pending request visible on both sides | `"OTC Dispensing"` dropped *(alias **fixed**)*; `patient-medical-records-workspace` omits `categories`/`permissionLevel` (`QA-006`); Pharm sends `"View"` | `FAIL — REPRODUCED` |
| **WF-5** | Patient consent approve/reject/revoke | Patient | `PatientRequestDetailById`, `PatientsRequetsApprove` | `200` on transitions; `409` on Revoked→Approved | `2026-12-24` baseline passed (retest blocked by `BE-AUTH-02`) | `LIVE VERIFIED` |
| **WF-6** | Doctor viewing authorized records | Doctor | `Patient/getById`, `AllergyMenu`, `Consultation/GetAll` | `403` unconsented/revoked; `200` consented | `2026-12-24` `XROLE-D1`, `A5`, `B1`, `C1` passed | `LIVE VERIFIED` |
| **WF-7** | Doctor consultation | Doctor | `Consultation/Create`, `GetAll` | Persists on Doctor & Patient views | Prior `XROLE-A6` `403` (`BE-PERM-01`); retest blocked by `BE-AUTH-02` | `BLOCKED — BACKEND` |
| **WF-8** | Diagnosis creation | Doctor | `MedicalDiagnoses/Create` | Persists on Doctor & Patient views | Prior `XROLE-A7` `403` (`BE-PERM-01`); attachment hits `BE-STR-02` | `BLOCKED — BACKEND` |
| **WF-9** | Prescription creation | Doctor | `Prescription/Create` | Visible to Patient & Pharmacist | Prior `XROLE-A9` `403` (`BE-PERM-01`); upstream blocker for WF-11/12 | `BLOCKED — BACKEND` |
| **WF-10** | Pharmacist patient lookup | Pharmacist | `Patient/GetAll`, `Pharmacy/PatientSummary` | Authorized summary loads; unauth `403` | Live auth blocked by `BE-AUTH-02`; dynamic `[id]` **fixed (`FE-004`)** | `BLOCKED — BACKEND` |
| **WF-11** | Pharmacist prescription access | Pharmacist | `Pharmacy/IncomingPrescriptions` | New Doctor Rx appears | Blocked upstream by `BE-PERM-01` & `BE-AUTH-02` | `BLOCKED — BACKEND` |
| **WF-12** | Dispensing & OTC operations | Pharmacist | `Pharmacy/Dispense`, `OTC/Create`, `Pharmacy/OtcHistory` | Rx status updated; OTC persisted | **P1 `QA-001`:** `/pharmacist/dispense` **never calls `PharmacyService.dispense()`!** OTC needs `BE-VAL-01` | `FAIL — REPRODUCED` |
| **WF-13** | Attachment & medical file upload | Patient / Doctor | `Attachments/Upload`, `GetAll`, `Download`, `delete` | Store, list, download, delete | **`BE-STR-02` `500`** (`2026-12-24`); `getAll/download/delete` **0 UI callers**; `upload-report-modal` dead UI (`QA-004`) | `FAIL — REPRODUCED` |
| **WF-14** | Profile image upload | All 3 roles | `Account/ProfileImage` | URL persisted on `getById` | **`BE-STR-01` `500`** (`2026-12-24`) Patient & Doctor; Pharm blocked | `FAIL — REPRODUCED` |
| **WF-15** | AI feature usage | All roles (+ Admin) | `AIAssistant/Chat`, `ScanAndChat`, `OCR/ScanPrescription` | Grounded reply w/ `status`/`sources`/`warnings` | **`QA-003`/`AI-001`** contract drift; **`QA-007`/`AI-003`** unguarded `/admin/ai`; fake health check | `FAIL — REPRODUCED` |
| **WF-16** | AI result review & user action | Patient / Pharmacist | `OCR/ConfirmAndSave`, `AIAssistant/Sessions/*` | Confirmed items & chat history persisted | `0` FE callers for `ConfirmAndSave` & `5` `Sessions*` (`QA-008`); local `gateStatus` | `NOT TESTED` |
| **WF-17** | Notifications & status updates | All roles | `Notifications/{GetAll,UnreadCount,MarkRead,MarkAllRead}` | Cross-role events increment & persist read state | No live propagation test exists; optimistic fire-and-forget drops errors (`QA-010`) | `NOT TESTED` |
| **WF-18** | Logout & session expiration | All roles | `Users/RefreshToken`, `Users/Logout` | Single-flight refresh, revoke, multi-tab logout | `2026-12-24` baseline `AUTH-01..08`, `3/3` logout/guards passed; refresh timeout/lang **fixed (`FE-008`)** | `LIVE VERIFIED` |

## Evidence Tag Tally (`18` Workflows Total)
- **`LIVE VERIFIED`:** **`5`** (`WF-2`, `WF-3`, `WF-5`, `WF-6`, `WF-18` — `2026-12-24` baseline)
- **`AUTOMATED/MOCKED`:** **`0`** (Demo UI checks NOT counted as live E2E)
- **`FAIL — REPRODUCED`:** **`5`** (`WF-4`, `WF-12`, `WF-13`, `WF-14`, `WF-15`)
- **`BLOCKED — BACKEND`:** **`6`** (`WF-1`, `WF-7`, `WF-8`, `WF-9`, `WF-10`, `WF-11`)
- **`BLOCKED — ACCESS`:** **`0`**
- **`NOT TESTED`:** **`2`** (`WF-16`, `WF-17`)

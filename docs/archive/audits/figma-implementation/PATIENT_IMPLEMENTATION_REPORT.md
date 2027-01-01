# PulseID — Patient Experience Implementation Report

**Figma Source:** `J3PP41Oqdb6Jaw2OgRVAKV` (`F-Pulse-ID--Copy-`), Section `353:11437` (`42` desktop/modal nodes, **`0` mobile artboards**)  
**Date:** 2026-12-24

---

## 1. Screen & Route Status Matrix

Statuses strictly follow: `PASS`, `FAIL`, `BLOCKED`, `NOT IMPLEMENTED`, `NOT TESTED`.

| Route | Figma Node(s) | Implementation Status | Visual QA (`EN`/`AR` × `1280`/`390`) | Live API / Functional Status |
| :--- | :--- | :---: | :---: | :--- |
| `/patient` | `299:4931` | Implemented | **PASS** (`4/4`) | Prior live auth/session/reload **PASS** |
| `/patient/profile` | `971:5766` | Implemented | **PASS** (`4/4`) | Profile R/U **PASS**; EmergencyContact CRUD **PASS**; Profile Image **FAIL** (`BE-STR-01` `500`) |
| `/patient/profile/edit` | `971:5766` | Implemented | Verified via code + build | `birthDate` timezone-safe (`split("T")[0]`) |
| `/patient/medical-info` | `999:11725`, `1004:5818`, `999:13013`, `567:2221` | Implemented + RTL fixed | **PASS** (`4/4`) | Chronic, Allergy, Medication, Surgery, Past Medical History C→R→U→R→D→R **PASS** (`8/8` cleaned) |
| `/patient/records` | `1005:7286`, `1005:7902`, `1005:8499`, `1006:9616`, `526:10081` | Implemented | **PASS** (`4/4`) | LabTests & RadiologyTests CRUD **PASS**; Attachments **FAIL** (`BE-STR-02` `500`); MH/Diag/Rx patient write blocked by role (`403`) |
| `/patient/access-requests` | `583:4970`, `973:5381` | Implemented | **PASS** (`4/4`) | Approve (`2`), Reject (`3`), Revoke (`4`), Detail (`200`), Invalid transition (`409`) **PASS** |
| `/patient/pharmacists/[id]` | `1006:10046` | Updated (`pharmacyName` precedence) | **NOT TESTED** (dynamic ID route) | Reads `dto.pharmacyName \|\| dto.clinic_Hospital \|\| dto.address` |

---

## 2. Changes Applied in This Pass
1. **Fixed `FE-RTL-01` ([mobile-patient-header.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/patient/components/mobile-patient-header.tsx)):** Added `whitespace-nowrap shrink-0` and tightened mobile icon spacing so `"PULSE ID"` sits cleanly on one line at `390px` AR (`patient-medical-info-ar-390.png` verified).
2. **Fixed `FE-RTL-02` ([patient-info-card.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/patient/components/patient-info-card.tsx), [formatters.ts](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/i18n/formatters.ts)):** Set `whitespace-nowrap shrink-0` on `"Pulse ID:"` label, `break-all dir="ltr"` on UUIDs, and clean LTR blood group codes (`O+`, `A+`, etc.) in Arabic instead of `"(موجب) A+"`.
3. **Pharmacist History Metadata ([page.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/app/patient/pharmacists/%5Bid%5D/page.tsx)):** Updated pharmacy display name precedence to `dto.pharmacyName || dto.clinic_Hospital || dto.address`.
4. **DOB Timezone Safety:** Confirmed `src/app/patient/profile/edit/page.tsx` slices ISO date prefixes directly (`split("T")[0]`) and sends date strings without local-timezone shifting.

---

## 3. Open Backend Blockers Affecting Patient
- `BE-STR-01` (**P1**): `POST /api/v1/Account/ProfileImage` returns `HTTP 500`.
- `BE-STR-02` (**P1**): `POST /api/v1/Attachments/Upload` returns `HTTP 500`.
- `BE-SEC-01` (**P1**): CORS reflects arbitrary `Origin` with credentials (`ACAO=https://evil.example.com`, `ACAC=true`).

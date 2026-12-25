# PulseID — Doctor Experience Implementation Report

**Figma Source:** `J3PP41Oqdb6Jaw2OgRVAKV` (`F-Pulse-ID--Copy-`), Section `353:11434` (`45` desktop/modal nodes, **`0` mobile artboards**)  
**Date:** 2026-12-24

---

## 1. Screen & Route Status Matrix

| Route | Figma Node(s) | Implementation Status | Visual QA (`EN`/`AR` × `1280`/`390`) | Live API / Functional Status |
| :--- | :--- | :---: | :---: | :--- |
| `/doctor` | `1041:14437` | Implemented | **PASS** (`4/4`) | `GetDoctorsDashBoard` (`200`) **PASS** |
| `/doctor/profile` | `1041:14908` | Updated (live verification badge) | **PASS** (`4/4`) | Profile R/U **PASS**; `Account/Verification` **PASS**; Profile Image **FAIL** (`BE-STR-01` `500`); Doc uploads **NOT TESTED** |
| `/doctor/find-patient` | `1041:15474`, `1041:15739` | Updated (9 request categories) | **PASS** (`4/4`) | `Requests/Create` (`200`) **PASS**; Duplicate (`409`) **PASS**; 9-category live write **NOT TESTED** (awaiting fresh OTP) |
| `/doctor/access-requests` | `1041:16022`, `1041:16283` | Implemented | **PASS** (`4/4`) | Request buckets verified in live cross-role audit |
| `/doctor/patient/[id]` | `1041:16725`, `1041:12089`, `1041:12430`, `1041:12991`, `1041:13409`, `1041:13720`, `1041:11409` | Implemented | **NOT TESTED** (dynamic ID route) | Authorized read `AllergyMenu` **PASS** (`200`); `Consultation`/`Diagnoses`/`MedicalHistory`/`Prescription` writes **FAIL** (`403`, `BE-PERM-01`) |

---

## 2. Changes Applied in This Pass
1. **Dynamic Verification Status ([use-doctor-profile.ts](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/doctor/hooks/use-doctor-profile.ts), [doctor-profile-banner.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/doctor/components/profile/doctor-profile-banner.tsx), [page.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/app/doctor/profile/page.tsx)):**
   - Fetches `AccountService.getVerification()` in parallel with doctor profile load.
   - Replaces hardcoded `"Pending Review"` badge with live `verificationStatusId === 2 ? Verified : Pending Review`.
2. **Expanded Access Request Categories ([simple-access-request-card.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/doctor/components/access-requests/simple-access-request-card.tsx)):**
   - Added `Medical History`, `Consultations`, `Allergies`, and `Chronic Conditions` alongside `Lab Tests`, `Prescriptions`, `OTC Dispensing`, `Radiology`, and `Diagnoses` (9 selectable categories normalized to exact backend CSV tokens by `RequestsService.create`).

---

## 3. Open Backend Blockers Affecting Doctor
- `BE-PERM-01` (**P2**): Doctor writes to `Consultation`, `MedicalDiagnoses`, `MedicalHistory`, and `Prescription` returned `403` when `reqAId=5` omitted those categories and Doctor `verificationStatusId=1`. Re-test with the new 9-category picker once fresh OTPs are provided (and confirm whether `verificationStatusId=2` is also required).
- `BE-STR-01` (**P1**): `POST /api/v1/Account/ProfileImage` returns `HTTP 500`.
- `BE-SEC-01` (**P1**): CORS arbitrary origin reflection with credentials.

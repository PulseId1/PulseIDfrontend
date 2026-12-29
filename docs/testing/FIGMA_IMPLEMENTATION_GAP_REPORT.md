# PulseID — Figma Implementation Gap Report

**Date:** `2026-12-29`  
**Canonical Figma File:** `F-Pulse-ID` (`vKlQgpBzbeZrrwZOMhs9cG`) — Pages: `APP` (`0:1`), `WEEB` (`115:627`), `tesst ` (`263:66`)  
**Inspected Node Targets:** Patient `353:11437`, Doctor `353:11434`, Pharmacist `609:3674`, AI `1251:7491`  
**Live Comparison Origin:** `http://localhost:3000` (Edge screenshots in `scratch/audit-screenshots/`)

---

## 1. Special Investigation — Registration Profile Photo Discrepancy

| Check | Evidence Found |
| :--- | :--- |
| **Figma Patient Personal Info (`116:1028`)** | Contains Full Name, Phone Number (+20), Password, National ID, Gender (Female/Male), Country, State, City, Terms checkbox, Next button. **NO profile photo upload field.** |
| **Figma Doctor Personal Info (`353:9772`)** | Contains the same fields as `116:1028`. **NO profile photo upload field.** |
| **Figma Role Selector (`990:5529`) & Login (`116:956`)** | **NO profile photo upload field.** |
| **Implemented Code** | `PatientRegisterForm.tsx:545-599` (added in commit `4564212`) renders an optional **Profile Photo** upload (`profileImageFile`). |
| **Live Backend Contract** | `POST /api/v1/Registration/Registration` accepts an **optional** `ProfileImage` binary field, and `POST /api/v1/Account/ProfileImage` (now verified `200 OK` live!) handles post-login profile photo upload/replacement. |
| **Existing Manual Bug Report** | `docs/manual-test/bugs.md` #2 noted: *"in patient login remove the profile photo from the form"* (misidentified Login instead of Registration). |
| **Classification** | **Confirmed Design Mismatch + Product/Design Clarification Required (`PD-08`)** |
| **Action Taken** | **Not removed automatically.** Awaits explicit decision from Product Owner / Designer on whether to keep optional `ProfileImage` during signup or move it solely to post-login Profile Edit (`/patient/profile/edit`). |

---

## 2. Screen-by-Screen Comparison Summary

| Role / Area | Figma Node(s) | Live App Observation | Status |
| :--- | :--- | :--- | :--- |
| **Patient Home & Records** | `299:4931`, `1301:7748` | Clean layout, hero gradient card, category sidebar counts (`2,1,1,1,3,1`), `0px` horizontal overflow, `0` broken images, proper `QC` initials fallback. | Aligned (minor copy: `"1 Records"` singular/plural) |
| **Patient Profile & Access Requests** | `971:5766`, `583:4970` | Loaded live EN/AR without errors or overflow; `390px` mobile RTL verified (`dir=rtl`, `overflow=0`). | Aligned |
| **Doctor Find Patient & Chart** | `1041:15474`, `353:11434` | **Fixed `FE-10`:** chart now unlocks and matches Patient banner, blood group (`A+`), tabs, and category counts cleanly. | Aligned after `FE-10` |
| **Pharmacist Home / Find / Requests / Hub** | `1177:6263`, `1177:6735`, `1177:7259`, `1177:8041` | **Fixed `FE-11`:** blood group now renders `A+` instead of `#5`. Displays allergies, chronic diseases, and current meds clearly. | Aligned after `FE-11` |
| **Pharmacist Prescriptions & Activities** | `1206:21130`, `1184:6983` | Live `IncomingPrescriptions` (`RX-8`, `RX-7`) and `Activities` (`RX-7`, `RX-8`, `OTC-6`) load cleanly. **Mismatch:** `/pharmacist/activities` shows `"Pending"` badge & `"3 completed transactions"` header for `statusId: 4` (Partially Dispensed) and `statusId: 1` (Pending). | Minor FE defect logged |
| **Avatar Fallback Consistency** | Cross-role | `/patient/records` and `/doctor/patient/[id]` show initials (`QC`) when no avatar exists; `/pharmacist/patient/[id]` & `/pharmacist/prescriptions` show a **stock male portrait** even for a female patient. | Minor FE defect logged |
| **AI Workspaces** | `1251:7491` | Clinical disclaimers, fail-closed `UNVERIFIED` badge, and role protections verified; live upstream AI/OCR currently returns `503`. Full AR/RTL AI copy awaits `PD-05`/`DES-04`. | Blocked / Needs Decision |
| **Auth / Footer Copy** | `990:5529`, `116:956` | Production Demo Mode hidden (`PROD_DEMO_BTNS=0`). Role selector Figma `990:5624` has broken Arabic line break (`ي / مكنك`); app renders clean Arabic. | Aligned / `DES-04` |
| **Grammar & Pluralization** | Cross-role | Live cards show `"1 medications"` / `"1 Records"` instead of singular `"1 medication"` / `"1 Record"`. | Minor polish |

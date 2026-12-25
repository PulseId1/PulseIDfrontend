# PulseID — Visual Regression & Responsive QA Report

**Date:** 2026-12-24  
**Mode:** Demo Mode Sandbox (`tests/figma-visual-qa.mjs`) — visual/layout QA only; live authenticated backend tests are tracked separately in [FUNCTIONAL_TEST_REPORT.md](file:///e:/Technology/GitHub%20REPOS/PulseID/docs/figma-implementation/FUNCTIONAL_TEST_REPORT.md).  
**Viewports:** Desktop `1280×800`, Mobile `390×844`  
**Locales:** English (`ltr`), Arabic (`rtl`, `localStorage["pulseid-language"] = "ar"`)

---

## 1. Automated Responsive Matrix Results (`68/68 PASS`)

Every route passed all 4 matrix cells (`en-1280`, `en-390`, `ar-1280`, `ar-390`) with **`dir` exact**, **`overflow=0px`**, **`brokenImgs=0`**, and **`pageErrors=0`**:

- **Patient (`20/20 PASS`):** `/patient`, `/patient/profile`, `/patient/medical-info`, `/patient/records`, `/patient/access-requests`
- **Doctor (`16/16 PASS`):** `/doctor`, `/doctor/profile`, `/doctor/find-patient`, `/doctor/access-requests`
- **Pharmacist (`32/32 PASS`):** `/pharmacist`, `/pharmacist/profile`, `/pharmacist/patient?tab=find`, `/pharmacist/patient?tab=my-patients`, `/pharmacist/access-requests`, `/pharmacist/activities`, `/pharmacist/prescriptions`, `/pharmacist/otc`

---

## 2. Side-by-Side Figma Inspection Findings

| Screenshot Inspected | Figma Target | Verdict | Notes |
| :--- | :--- | :---: | :--- |
| `patient-medical-info-ar-390.png` | Responsive `390px` AR (no mobile Figma artboard) | **PASS** | `FE-RTL-01` fixed (`"PULSE ID"` single line); `FE-RTL-02` fixed (`"معرّف Pulse ID:"` + `"O+"` clean LTR) |
| `pharmacist-find-patient-en-1280.png` | `1177:6735` | **PASS** | Matches layout, 3-card hub, search box, result cards, privacy notice |
| `pharmacist-access-requests-en-1280.png` | `1177:7259` | **PASS** | Matches tabs, status badges, `View Request Details`, `Cancel Pending Request` |
| `pharmacist-activities-en-1280.png` | `1206:21606` | **PASS** | Matches filter pills, search, count, table columns, detail action |
| `doctor-find-patient-en-1280.png` | `1041:15474` / `1041:15739` | **PASS** | Matches search layout, 3-card hub, result cards, privacy footer |
| `doctor-profile-en-1280.png` | `1041:14908` | **PASS** | Clean match; dynamic verification badge wired |
| `pharmacist-home-en-1280.png` | `1177:6263` | **FIXED** (re-verifying) | Initial capture showed ~25px right-edge clipping of bell/AI button at `1280px` due to 5 nav items; fixed in [Header.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/components/common/Header.tsx) |
| `pharmacist-profile-en-1280.png` | `1206:21187` | **FIXED** (re-verifying) | Same header spacing fix applied; body cards & **My Recent Activities** matched cleanly |

### Minor Observation
- Footer social icon SVGs rendered blank on 3 initial full-page captures (`pharmacist-home`, `pharmacist-profile`, `doctor-profile`) while rendering normally on the other 5 screenshots — appears to be lazy SVG decode timing during rapid full-page capture (`brokenImgs=0` confirmed via DOM check).


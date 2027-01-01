# PulseID — Remaining Discrepancies, Blockers & Release Recommendation

**Date:** 2026-12-24  
**Release Recommendation:** **NO — Not ready for Release Candidate**

---

## 1. Open Backend Blockers (Must Be Fixed by Backend Team)

| Severity | ID | Endpoint / Area | Exact Evidence | Impact |
| :---: | :--- | :--- | :--- | :--- |
| **P1** | `BE-SEC-01` | CORS Policy | Re-verified `2026-12-24`: `Origin: https://evil.example.com` → `ACAO: https://evil.example.com`, `ACAC: true` (`HTTP 200`). | Critical cross-origin credential exposure risk. |
| **P1** | `BE-STR-01` | `POST /api/v1/Account/ProfileImage` | Patient (`Trace id: 0HNR1O0OMOGS7:00000001`) & Doctor (`Trace id: 0HNR1O0OMOGTK:00000001`) return `HTTP 500`. | Blocks profile photo uploads across all 3 roles. |
| **P1** | `BE-STR-02` | `POST /api/v1/Attachments/Upload` | `LabTests` attachment upload (`Trace id: 0HNR1O0OMOGT6:00000001`) returns `HTTP 500`. | Blocks medical record attachments & clinician verification docs. |
| **P2** | `BE-AUTH-01` | `POST /api/v1/Users/SignIn` | Single wrong OTP immediately invalidates active emailed OTP. | Forces full resend on 1 typo. |
| **P2** | `BE-PERM-01` | Doctor writes (`Consultation`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`) | Returned `403` in prior run with partial categories (`reqAId=5`) & `verificationStatusId=1`. | Needs clarification & re-test with 9-category request / verified doctor. |
| **P3** | `BE-DATA-01` | `GET /api/v1/Places/GetAll` | Returns `totalCount: 0`. | No seeded places data. |

---

## 2. Design & Frontend Discrepancies

| Item | Status | Notes |
| :--- | :---: | :--- |
| Missing Mobile Figma Frames (`375px`/`390px`) | Documented | All 3 new Figma sections (`353:11437`, `353:11434`, `609:3674`) contain only `1280px` desktop frames + modals (`0` mobile artboards). Responsive `390×844` layouts verified at `overflow=0px`. |
| `FE-RTL-01` (`390px` AR `"PULSE ID"` wrap) | **FIXED & PASS** | Verified in `patient-medical-info-ar-390.png`. |
| `FE-RTL-02` (`390px` AR `"Pulse ID:"` & blood group) | **FIXED & PASS** | Verified in `patient-medical-info-ar-390.png`. |
| `FE-OTC-01` (`pharmacyDoctorName: undefined`) | **FIXED** (live re-test `NOT TESTED`) | Pre-filled + validated editable inputs added; awaiting fresh Pharmacist OTP for live `200` check. |
| `1280px` Pharmacist Header right-edge clipping (pages w/ AI button) | **FIXED** (re-verifying) | Tightened `Header.tsx` brand width and center nav padding. |
| Dynamic sub-routes (`/doctor/patient/[id]`, `/pharmacist/patient/[id]`, `/patient/pharmacists/[id]`) | **NOT TESTED** in Demo QA matrix | Require real/demo entity IDs; covered by TypeScript & production build. |
| Footer social SVG decode on 3 initial full-page screenshots | Minor observation | `brokenImgs=0` in DOM; rendered cleanly on other 5 screenshots. |

---

## 3. Gate to Release Candidate
1. Backend resolves **`BE-SEC-01`** (CORS allowlist) and **`BE-STR-01` / `BE-STR-02`** (storage `500`s).
2. Re-run live OTP-authenticated pass on the newly wired **Pharmacist** (`OTC/Create`, `Doctor/Update`, `Requests/Create`, `Requests/delete`), **Doctor** (9-category grant → clinical writes), and downstream **`Pharmacy/Dispense`**.
3. Re-verify `pharmacist-home-en-1280.png` and `pharmacist-profile-en-1280.png` after the `Header.tsx` rebuild.


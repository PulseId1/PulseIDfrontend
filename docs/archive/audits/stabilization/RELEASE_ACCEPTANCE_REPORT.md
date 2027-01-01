# PulseID — Stabilization Release Acceptance Report

**Branch:** `demo/patient-doctor` (`90dc888`, pushed cleanly to `origin/demo/patient-doctor`)  
**Backend Under Test:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Date:** 2026-12-25  
**Release Recommendation:** **NO — Not accepted for Release Candidate**

---

## 1. Executive Summary
The PulseID frontend implementation of the new Figma designs (`J3PP41Oqdb6Jaw2OgRVAKV`) is statically clean (`tsc`, `eslint`, `14/14` unit tests, `next build` `47/47` routes) and visually verified across `68/68` Demo Mode EN/AR desktop/mobile checks. During stabilization on `2026-12-25`, **`BE-SEC-01` (CORS arbitrary origin reflection) was independently verified as FIXED** on the backend. However, attempting authorized Phase 3 live testing revealed a **new P1 backend outage (`BE-AUTH-02`)**: `POST /api/v1/Users/Login` returns **`HTTP 503`** (`"The OTP email could not be sent, please try again later."`) across all 3 test accounts (`patient`, `doctor`, `pharmacist`), blocking live verification of the newly integrated Pharmacist/Doctor write flows and retesting of `BE-STR-01` / `BE-STR-02` (`HTTP 500` upload errors).

---

## 2. Features Implemented
- **Patient:** Fixed `FE-RTL-01` (`390px` `"PULSE ID"` header wrap), `FE-RTL-02` (`"معرّف Pulse ID:"` + clean LTR blood group codes), `pharmacyName` precedence in `/patient/pharmacists/[id]`, medical-info secondary metadata, and record attachment upload triggers.
- **Doctor:** Live `AccountService.getVerification()` status badge in `/doctor/profile`, expanded 9-category access request selector in `SimpleAccessRequestCard`.
- **Pharmacist:** Shared `PharmacistPortalHub`, `Find Patient` + inline `Selected patient` + `Request Access` modal + `My Patients`, new `/pharmacist/access-requests` (`Cancel Pending Request` via `RequestsService.delete`), new `/pharmacist/activities` (Rx & OTC detail modals), full `/pharmacist/profile` CRUD + avatar picker + recent activities preview, `OTC/Create` `pharmacyDoctorName` + `pharmacyName` fix, and `1280px` shared `Header.tsx` spacing fix.

---

## 3. Features Independently Verified
| Area | Status | Scope & Date |
| :--- | :---: | :--- |
| CORS allowlist (`BE-SEC-01`) | **PASS** | Live `GET` & `OPTIONS` verified `2026-12-25`: `evil.example.com` & `:3099` → `ACAO=null`; `localhost:3000` → `ACAO=http://localhost:3000`, `ACAC=true` |
| Static TypeScript, ESLint, Unit Tests, Production Build | **PASS** | `TSC_EXIT=0`, `ESLINT_EXIT=0`, `14/14` tests, `47/47` routes (`next build`) |
| Demo Mode Responsive & RTL Visual QA | **PASS** | `68/68` cells (`17` routes × EN/AR × `1280`/`390`), `overflow=0px`, `brokenImgs=0`, `pageErrors=0` (Demo Mode UI only) |
| Auth & Refresh-Token Lifecycle + Patient CRUD + Cross-Role Read/Approve/Reject/Revoke | **PASS** | Verified live `2026-12-24` (`AUTH-01..08`, `26` Patient CRUD ops w/ `8/8` cleaned, `XROLE-D1..D3, A1..A5, B1, C1..C2`) |
| Phase 3 Newly Wired Write Flows (`STAB-PHM-01..05`, `STAB-DOC-01..02`) | **BLOCKED** | Blocked at login by `BE-AUTH-02` (`HTTP 503` Email OTP outage on `2026-12-25`) |
| Binary Uploads (`BE-STR-01`, `BE-STR-02`) | **BLOCKED** | Returned `HTTP 500` on `2026-12-24`; retest blocked by `BE-AUTH-02` (`503`) |

---

## 4. Test Coverage & Results (`TEST_EXECUTION_MATRIX.md`)
- **Total Matrix Cases:** `24`
- **PASS:** `15` (`STAB-PAT-01..06`, `STAB-XROLE-01..05`, `STAB-AUTH-01..03`, `STAB-ERR-01`, `STAB-UI-01..02` [Demo Mode UI], `STAB-STAT-01`)
- **BLOCKED:** `9` (`STAB-PHM-01..05`, `STAB-DOC-01..02`, `STAB-UPL-01..02`)
- **FAIL:** `0` (in current stabilization run; prior `BE-STR-01`/`02` & `XROLE-A6..A9` are tracked as `BLOCKED` pending retest)
- **NOT TESTED:** `0` (all planned Phase 3 cases were attempted and hit `BE-AUTH-02`)

---

## 5. Open Defects by Severity
- **P1 (`BE-AUTH-02`):** `POST /api/v1/Users/Login` (`loginType: 2`) fails with `HTTP 503: "The OTP email could not be sent, please try again later."` for Patient, Doctor, and Pharmacist.
- **P1 (`BE-STR-01`):** `POST /api/v1/Account/ProfileImage` returns `HTTP 500` (Trace IDs: `0HNR1O0OMOGS7:00000001`, `0HNR1O0OMOGTK:00000001`).
- **P1 (`BE-STR-02`):** `POST /api/v1/Attachments/Upload` returns `HTTP 500` (Trace ID: `0HNR1O0OMOGT6:00000001`).
- **P2 (`BE-PERM-01`):** Doctor clinical writes (`Consultation`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`) returned `403` in prior partial-category run; awaiting retest with 9-category request.
- **P2 (`BE-AUTH-01`):** Single wrong OTP immediately invalidates active emailed OTP (`400`).

---

## 6. Backend Dependencies
1. Restore SMTP / Email OTP dispatch on Cloud Run (`BE-AUTH-02`).
2. Restore binary storage permissions/config for `Account/ProfileImage` and `Attachments/Upload` (`BE-STR-01`, `BE-STR-02`).
3. Confirm Doctor clinical write authorization requirements (`BE-PERM-01`: category grant vs `verificationStatusId=2`).

---

## 7. Security Findings
- **Resolved (`BE-SEC-01`):** Backend CORS now enforces an explicit origin allowlist (`localhost:3000` allowed; `evil.example.com` and `:3099` receive `ACAO=null`).
- **Verified Controls:** `sessionStorage`-only token storage, refresh-token rotation rejecting old tokens (`401`), logout revocation (`401`), `BroadcastChannel` multi-tab logout, and `403` cross-role isolation.
- **Open:** Single-attempt OTP invalidation (`BE-AUTH-01`) and JSON token transport vs `HttpOnly` cookies (`BE-AUTH-02` in critical audit).

---

## 8. Visual & Design Discrepancies
- **Missing Mobile Figma Frames:** Sections `353:11437`, `353:11434`, and `609:3674` contain `0` mobile (`375/390px`) artboards (`NOT APPLICABLE` for mobile Figma parity; responsive `390×844` verified at `overflow=0px`).
- **Fixed Visual Items:** `FE-RTL-01`, `FE-RTL-02`, and `1280px` Pharmacist Header right-edge clipping & pill overlap are verified fixed.

---

## 9. Known Limitations
- Local browser E2E testing against the live backend must run on **`http://localhost:3000`** (not `:3099`) due to the backend's new strict CORS allowlist.
- Dynamic ID sub-routes (`/doctor/patient/[id]`, `/pharmacist/patient/[id]`, `/patient/pharmacists/[id]`) were not part of the static Demo Mode route matrix.

---

## 10. Release Recommendation
**NO — Do NOT promote to Release Candidate.**  
Three P1 backend issues (`BE-AUTH-02` Email OTP `503`, `BE-STR-01` ProfileImage `500`, `BE-STR-02` Attachments `500`) currently block login and file uploads in the live environment. Once the backend team restores Email OTP delivery and binary uploads, execute `STAB-PHM-01..05`, `STAB-DOC-01..02`, and `STAB-UPL-01..02` on `http://localhost:3000` before re-evaluating release acceptance.

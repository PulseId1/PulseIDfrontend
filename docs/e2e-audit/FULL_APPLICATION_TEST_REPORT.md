# PulseID — Full End-to-End Application Test Report

**Audit Date:** 2026-12-24  
**Target Frontend:** `http://localhost:3099` (`next start`, branch `demo/patient-doctor`)  
**Target Backend:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Test Accounts (Synthetic, Verified via User-Supplied Email OTPs):**
- **Patient:** `abdelrahmanataa17+patient@gmail.com` (`userId: 19c42d11-7d8a-4ea6-8f17-5a2b95343528`)
- **Doctor:** `abdelrahmanataa17+doctor@gmail.com` (`userId: 52862850-66cc-4500-a73e-0609b02a1196`)
- **Pharmacist:** `abdelrahmanataa17+pharmacist@gmail.com` (`userId: 8eda0575-1fc8-468e-9996-e0caf7bfb7c4`)

---

## 1. Executive Summary & Metrics

| Category | Executed | Passed | Failed / Contract Bug | Notes |
| :--- | :---: | :---: | :---: | :--- |
| Registration & Validation (3 roles) | 6 | 6 | 0 | After fixing `UserName`, `BirthDate`, `GenderTypeId`, `CountryId` |
| OTP Verification (`Users/SignIn`) | 4 | 3 | 1 (negative/policy) | All 3 roles verified; invalid `00000` test revealed 1-attempt OTP invalidation |
| Login / Session / Refresh / Logout | 10 | 10 | 0 | `Users/Login` requires OTP on every login; `RefreshToken` + `Logout` `200` |
| Patient Profile & Medical Info CRUD | 28 | 26 | 2 | Profile + 6 sub-collections `100%` CRUD verified; `Account/ProfileImage` `500`, `LabTests` `400` |
| Doctor & Pharmacist Profiles & Dashboards | 4 | 4 | 0 | `Doctor/Update` multipart + `Pharmacy/Dashboard` + `IncomingPrescriptions` `200` |
| Cross-Role Access Control & Negative Tests | 10 | 7 | 3 | `403`/`401`/`400` enforced cleanly; `Requests/Create` & `PatientsRequetsApprove` payload/param bugs found |
| Live Authenticated Browser UI (`1280×800` & `390×844`) | 60 | 30 (EN) | 30 (AR `dir=ltr` via `localStorage` key) | `overflow=0px`, `brokenImgs=0`, `pageerrors=0` on all 60 cells; EN/AR toggle previously verified `56/56` via UI button |

---

## 2. Account Registration & Authentication Results

1. **Duplicate Email Validation:** Attempting Patient registration with `abdelrahmanataa17@gmail.com` returned `"This email is already registered for this user type."` — **PASS**.
2. **Gmail `+` Alias Support:** `abdelrahmanataa17+patient@gmail.com`, `abdelrahmanataa17+doctor@gmail.com`, and `abdelrahmanataa17+pharmacist@gmail.com` all registered cleanly and delivered 5-digit OTPs to the same Gmail inbox — **PASS**.
3. **OTP Policy Finding:** Submitting an invalid OTP (`00000`) immediately invalidated the active OTP (`78326` subsequently returned `HTTP 400: "The OTP is not valid."`).
4. **Login Flow:** `POST /api/v1/Users/Login` enforces Email OTP on every login for all 3 roles (`hasToken=false`, `userId` returned, `Users/SignIn` returns JWT + `refreshToken`).
5. **Token Rotation & Revocation:** `POST /api/v1/Users/RefreshToken` (`200`) and `POST /api/v1/Users/Logout` (`200`) succeeded for all 3 roles.

---

## 3. Screens & Viewports Tested (Authenticated Live Sessions)

Tested across **Desktop (`1280×800`)** and **Mobile (`390×844`)** with live JWTs:
- **Patient:** `/patient`, `/patient/profile`, `/patient/medical-info`, `/patient/records`, `/patient/doctors`, `/patient/access-requests`
- **Doctor:** `/doctor`, `/doctor/find-patient`, `/doctor/access-requests`, `/doctor/profile`
- **Pharmacist:** `/pharmacist`, `/pharmacist/prescriptions`, `/pharmacist/otc`, `/pharmacist/patient`, `/pharmacist/profile`

All `60` live page loads had **`overflow=0px`**, **`brokenImgs=0`**, and **`0` uncaught `pageerror`s**. *(Note: setting `localStorage.pulseid_language` directly in `live-full-crud-audit.mjs` did not flip `document.documentElement.dir` to `rtl` for `ar` — `LanguageProvider` reads its toggle/cookie state; UI toggle-based RTL was verified `56/56` in `REGRESSION_TEST_REPORT.md`.)*

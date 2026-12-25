# PulseID — Bugs, Contract Mismatches & Blockers

**Audit Date:** 2026-12-24

---

## 1. Backend Issues Discovered During Live E2E

| Severity | Endpoint / Area | Observed Behavior | Impact |
| :---: | :--- | :--- | :--- |
| **P1** | Global CORS Policy | Reflects arbitrary `Origin` with `Access-Control-Allow-Credentials: true` | Cross-origin security risk (reported in `REMAINING_BACKEND_ACTIONS.md`) |
| **P1** | `POST /api/v1/Account/ProfileImage` | Uploading a valid PNG with `ProfileImage` multipart field returns **`HTTP 500`** (`Trace id: 0HNR1K28KOT4T:00000001`) | Live profile image upload fails on backend storage |
| **P2** | `POST /api/v1/DashBoard/PatientsRequetsApprove` | JSON body `{ requestId, statusId }` returns `400 ("The RequestId field is required.")` | Blocks approve/reject/revoke unless sent via expected query/form binding |
| **P2** | `POST /api/v1/Requests/Create` | Extended payload (`permissionLevel`, `categories`, `reason`) returned `400 ("The parameter field is required.")`, while minimal `{ doctorId, patientId, statusId: 1 }` returned `200`; also rejects Patient-initiated requests (`403`) | Frontend patient-initiated "Request Doctor Access" flow conflicts with backend rule (`Only doctors and pharmacists can send access requests.`) |
| **P2** | `POST /api/v1/LabTests/Create` | Requires `LabDescription` (`400: "LabDescription is required."`) | Blocks lab test creation unless `labDescription` is sent |
| **P2** | `POST /api/v1/Users/SignIn` (OTP Policy) | A single invalid OTP attempt (`00000`) immediately invalidates the active OTP | Any typo forces user to Resend OTP |

---

## 2. Frontend Bugs Found & Fixed During This Audit

1. **FIXED — Registration `CountryId` Missing / Masked Empty Default:**
   - `PatientRegisterForm.tsx` omitted `countryId` when sending `stateId`, and `ClinicianRegisterWizard.tsx` defaulted `<option value="">Egypt</option>` (`countryId = undefined`), causing `400: "CountryId is required when StateId is sent."`.
   - Fixed in `PatientRegisterForm.tsx`, `ClinicianRegisterWizard.tsx`, `StateCitySelector.tsx`, and `use-reference-data.ts`.
2. **FIXED — Doctor & Pharmacist Registration `UserName`, `BirthDate`, `GenderTypeId`:**
   - `DoctorService.registerDoctor` & `PharmacistService.registerPharmacist` sent email (`@`/`+`) as `UserName` (rejected by backend regex `^[a-zA-Z0-9._-]{3,50}$`), and `ClinicianRegisterWizard` left `BirthDate` & `GenderTypeId` optional when backend requires both.
   - Fixed and verified live (`200` + OTP delivery for all 3 roles).

---

## 3. Remaining Frontend / Test Items
- Update `use-reference-data` / `requests-service` / `patient-service` `PatientsRequetsApprove` & `LabTests/Create` (`labDescription`) parameter bindings once backend confirms exact Swagger binding.
- Update `live-full-crud-audit.mjs` language setup to use the UI language toggle button rather than setting `localStorage.pulseid_language` directly.

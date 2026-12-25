# PulseID — Doctor & Pharmacist Audit Report

**Doctor Account:** `abdelrahmanataa17+doctor@gmail.com` (`userId: 52862850-66cc-4500-a73e-0609b02a1196`)  
**Pharmacist Account:** `abdelrahmanataa17+pharmacist@gmail.com` (`userId: 8eda0575-1fc8-468e-9996-e0caf7bfb7c4`)  
**Audit Date:** 2026-12-24

---

## 1. Doctor & Pharmacist Evidence Matrix

| Account Role | Feature | Operation | UI Result | API Result | Persistence | Error | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Doctor | Registration (2-Step Wizard + OTP) | Create | Pass | `HTTP 200` | Verified | — | `SignIn 200`, `Users/Me 200` (`typeId=2`) |
| Doctor | Doctor Profile (`Doctor/getById`) | Read | Pass (`/doctor/profile`) | `HTTP 200` | Verified | — | Returned doctor DTO |
| Doctor | Profile, Specialization, Clinic, License (`Doctor/Update` multipart) | Update | N/A (API) | `HTTP 200` | Verified | — | `spec=Cardiology & Cardiovascular Medicine`, `clinic=QA Updated Heart Clinic` persisted |
| Doctor | Dashboard (`GetDoctorsPatients`, `GetDoctorsPatientsRequets`) | Read | Pass (`/doctor`) | `HTTP 200` | Verified | — | Status buckets `1..4` all returned `200` |
| Doctor | Unauthorized Patient Read (`AllergyMenu`, `Patient/getById`) | Read | N/A (API) | `HTTP 403` | N/A | — | Strictly blocked without approved access |
| Doctor | Send Access Request (`Requests/Create`) | Create | N/A (API) | `HTTP 200` (minimal payload) / `400` (with `permissionLevel`/`categories`) | Partial | `The parameter field is required.` on `GetDoctorsPatientsRequets` / extended payload | `dupReq` minimal payload succeeded (`200`, created `req2Id=3`) |
| Doctor | RefreshToken & Logout | Update/Delete | N/A (API) | `HTTP 200` / `HTTP 200` | Verified | — | `rotated=true`, `logoutOk=true` |
| Pharmacist | Registration (2-Step Wizard + OTP) | Create | Pass | `HTTP 200` | Verified | — | `SignIn 200`, `Users/Me 200` (`typeId=3`) |
| Pharmacist | Pharmacy Dashboard (`Pharmacy/Dashboard`) | Read | Pass (`/pharmacist`) | `HTTP 200` | Verified | — | Live dashboard loaded cleanly |
| Pharmacist | Incoming Prescriptions (`Pharmacy/IncomingPrescriptions`) | Read | Pass (`/pharmacist/prescriptions`) | `HTTP 200` | Verified | — | Live list returned `200` |
| Pharmacist | Unauthorized Patient Summary (`Pharmacy/PatientSummary`) | Read | N/A (API) | `HTTP 403` | N/A | `You do not have access to this patient.` | Strictly enforced access control |
| Pharmacist | Pharmacist Profile (`Doctor/Update` multipart) | Update | N/A (API) | `HTTP 200` | Verified | — | `ok=true` |
| Pharmacist | RefreshToken & Logout | Update/Delete | N/A (API) | `HTTP 200` / `HTTP 200` | Verified | — | `rotated=true`, `logoutOk=true` |

---

## 2. Implemented vs. Unavailable / Blocked Capabilities
- **Implemented & Verified:** Registration + OTP verification, `Users/Me` hydration, multipart `Doctor/Update` (specialization, clinic/pharmacy, license), Doctor dashboard buckets (`1..4`), `Pharmacy/Dashboard`, `Pharmacy/IncomingPrescriptions`, `403` enforcement on unauthorized patient data, `RefreshToken` + `Logout`.
- **Blocked / Partial:** `Requests/Create` + `PatientsRequetsApprove` parameter binding mismatch (see `ACCESS_CONTROL_AUDIT.md` & `BUGS_AND_BLOCKERS.md`); `Account/ProfileImage` upload returned `500` on backend; `Pharmacy/Dispense` not exercised with a live prescription because `LabTests`/prescription creation requires updated DTO field mapping.

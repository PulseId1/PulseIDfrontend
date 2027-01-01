# PulseID — Doctor Full CRUD Test Report

**Account:** `abdelrahmanataa17+doctor@gmail.com` (`52862850-66cc-4500-a73e-0609b02a1196`, `verificationStatusId=1`)

| ID | Feature | Operation | Status | HTTP | Verified Evidence / Notes |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `DOC-PROF-R` | Doctor Profile (`Doctor/getById`) | READ | **PASS** | `200` | Full `UserListDoctorDTO` returned |
| `DOC-PROF-U` | Doctor Profile & Specialization (`Doctor/Update` multipart) | UPDATE + READ | **PASS** | `200` | `specialization` & `clinic_Hospital` persisted (verified in prior live pass) |
| `DOC-DASH-R` | Dashboard & Verification (`GetDoctorsDashBoard`, `Account/Verification`) | READ | **PASS** | `200` | `rejectedRequests: 1`, `verStatus=1` returned |
| `DOC-IMG-U` | Profile Image (`Account/ProfileImage`) | CREATE | **FAIL** | `500` | Backend storage error (`Trace id: 0HNR1O0OMOGTK:00000001`) |
| `DOC-VER-UP` | Verification Documents Upload | CREATE | **NOT TESTED** | — | Skipped since binary uploads (`ProfileImage` & `Attachments`) currently throw backend `500` |
| `XROLE-A1` | Create Access Request (`Requests/Create`) | CREATE | **PASS** | `200` | `reqAId=5` with normalized CSV `categories` |
| `XROLE-A6` | Create `Consultation` (while approved for `AllergyMenu,ChronicDiseases,LabTests`) | CREATE | **FAIL** | `403` | `"You do not have access to this patient's records."` (granular category scope or unverified doctor) |
| `XROLE-A7` | Create `MedicalDiagnoses` | CREATE | **FAIL** | `403` | `"You do not have access to this patient's records."` |
| `XROLE-A8` | Create `MedicalHistory` | CREATE | **FAIL** | `403` | `"You do not have access to this patient's records."` |
| `XROLE-A9` | Create `Prescription` | CREATE | **FAIL** | `403` | `"You do not have access to this patient's records."` |
| `UI-DOC-*` | `/doctor/find-patient`, `/doctor/access-requests` (EN/AR × `1280`/`390`) | UI Check | **PASS** | — | `8/8` cells `overflow=0px`, `brokenImgs=0`, `pageErrors=0` |
| `AUTH-LOGOUT-DOCTOR` | `Users/Logout` | DELETE | **PASS** | `200` | Subsequent refresh rejected (`401`) |

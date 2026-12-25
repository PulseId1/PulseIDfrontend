# PulseID — Test Data Cleanup Report

**Audit Date:** 2026-12-24  
**Scope:** Synthetic QA records created during live E2E & CRUD testing under `abdelrahmanataa17+patient@gmail.com` (`19c42d11-7d8a-4ea6-8f17-5a2b95343528`), `abdelrahmanataa17+doctor@gmail.com` (`52862850-66cc-4500-a73e-0609b02a1196`), and `abdelrahmanataa17+pharmacist@gmail.com` (`8eda0575-1fc8-468e-9996-e0caf7bfb7c4`).

---

## 1. Test-Created Records Deleted & Verified (`6/6`)

| Role | Resource Type | ID | Cleanup Endpoint | Post-Delete Check | Status |
| :--- | :--- | :---: | :--- | :--- | :--- |
| Patient | Emergency Contact | `4` | `POST /api/v1/EmergencyContact/delete?id=4` | `stillExists=false` | **Deleted & Verified** |
| Patient | Chronic Conditions | `6` | `POST /api/v1/ChronicDiseases/delete?id=6` | `stillExists=false` | **Deleted & Verified** |
| Patient | Allergies | `8` | `POST /api/v1/AllergyMenu/delete?id=8` | `stillExists=false` | **Deleted & Verified** |
| Patient | Current Medications | `6` | `POST /api/v1/CurrentMedications/delete?id=6` | `stillExists=false` | **Deleted & Verified** |
| Patient | Previous Surgeries | `4` | `POST /api/v1/PreviousSurgicalProcedures/delete?id=4` | `stillExists=false` | **Deleted & Verified** |
| Patient | Past Medical History | `3` | `POST /api/v1/PastMedicalHistory/delete?id=3` | `stillExists=false` | **Deleted & Verified** |

---

## 2. Sensitive Local Artifacts Cleaned
- `scratch/live_sessions.json` (temporary runtime JWT/refreshToken file): **Deleted** immediately after `Logout` revocation.
- `.env.test`: Retained locally (confirmed gitignored by `.gitignore:34:.env*`, **never** committed).

---

## 3. Retained Resources & Reasons
- **Test Accounts (`abdelrahmanataa17+patient@gmail.com`, `+doctor`, `+pharmacist`, and earlier pending `7after2+...` registrations):** Retained per policy (*"Never delete the test accounts themselves without explicit user approval"*).
- **Access Request `id=3`:** Created by Doctor's minimal `Requests/Create` call; left in `Pending` state after `PatientsRequetsApprove` returned `400 ("The RequestId field is required.")` and before `Requests/delete` was triggered. Can be deleted via `POST /api/v1/Requests/delete?id=3` if desired.
- **Unrelated Patient / Production Accounts:** Zero existing or unrelated records touched.

# PulseID — Patient CRUD Audit Report

**Account:** `abdelrahmanataa17+patient@gmail.com` (`userId: 19c42d11-7d8a-4ea6-8f17-5a2b95343528`)  
**Audit Date:** 2026-12-24

---

## 1. Patient CRUD Evidence Matrix

| Account Role | Feature | Operation | UI Result | API Result | Persistence | Error | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Patient | Patient Profile | Read | Pass (live `/patient/profile`) | `HTTP 200` | Verified | — | `Patient/getById` returned `bloodTypeId=5` |
| Patient | Patient Profile (Name, DOB, Gender, BloodType, Address) | Update | N/A (API) | `HTTP 200` | Verified | — | `nameMatch=true`, `blood=5`, `gender=2` persisted on re-read |
| Patient | CompleteProfile | Update | N/A (API) | `HTTP 200` | Verified | — | `POST /api/v1/Patient/CompleteProfile` → `ok=true` |
| Patient | Profile Image (`Account/ProfileImage`) | Create | N/A (API) | `HTTP 500` | Not verified | `An unexpected error occurred. Trace id: 0HNR1K28KOT4T:00000001` | Valid 1×1 PNG with `ProfileImage` field; `delete` returned `HTTP 200` |
| Patient | Emergency Contact | Create | N/A (API) | `HTTP 200` | Verified | — | `createdId=4` (requires `phoneNumber`) |
| Patient | Emergency Contact | Read | N/A (API) | `HTTP 200` | Verified | — | `count=1, found=true` |
| Patient | Emergency Contact | Update | N/A (API) | `HTTP 200` | Verified | — | `id=4, updatedMatch=true` |
| Patient | Emergency Contact | Delete | N/A (API) | `HTTP 200` | Verified | — | `id=4, stillExists=false` |
| Patient | Chronic Conditions | Create | N/A (API) | `HTTP 200` | Verified | — | `createdId=6` (requires `name`) |
| Patient | Chronic Conditions | Read | N/A (API) | `HTTP 200` | Verified | — | `count=1, found=true` |
| Patient | Chronic Conditions | Update | N/A (API) | `HTTP 200` | Verified | — | `id=6, updatedMatch=true` |
| Patient | Chronic Conditions | Delete | N/A (API) | `HTTP 200` | Verified | — | `id=6, stillExists=false` |
| Patient | Allergies | Create | N/A (API) | `HTTP 200` | Verified | — | `createdId=8` (requires `name`) |
| Patient | Allergies | Read | N/A (API) | `HTTP 200` | Verified | — | `count=1, found=true` |
| Patient | Allergies | Update | N/A (API) | `HTTP 200` | Verified | — | `id=8, updatedMatch=true` |
| Patient | Allergies | Delete | N/A (API) | `HTTP 200` | Verified | — | `id=8, stillExists=false` |
| Patient | Current Medications | Create | N/A (API) | `HTTP 200` | Verified | — | `createdId=6` (requires `name`) |
| Patient | Current Medications | Read | N/A (API) | `HTTP 200` | Verified | — | `count=1, found=true` |
| Patient | Current Medications | Update | N/A (API) | `HTTP 200` | Verified | — | `id=6, updatedMatch=true` |
| Patient | Current Medications | Delete | N/A (API) | `HTTP 200` | Verified | — | `id=6, stillExists=false` |
| Patient | Previous Surgeries | Create | N/A (API) | `HTTP 200` | Verified | — | `createdId=4` (requires `name`) |
| Patient | Previous Surgeries | Read | N/A (API) | `HTTP 200` | Verified | — | `count=1, found=true` |
| Patient | Previous Surgeries | Update | N/A (API) | `HTTP 200` | Verified | — | `id=4, updatedMatch=true` |
| Patient | Previous Surgeries | Delete | N/A (API) | `HTTP 200` | Verified | — | `id=4, stillExists=false` |
| Patient | Past Medical History | Create | N/A (API) | `HTTP 200` | Verified | — | `createdId=3` (requires `name`) |
| Patient | Past Medical History | Read | N/A (API) | `HTTP 200` | Verified | — | `count=1, found=true` |
| Patient | Past Medical History | Update | N/A (API) | `HTTP 200` | Verified | — | `id=3, updatedMatch=true` |
| Patient | Past Medical History | Delete | N/A (API) | `HTTP 200` | Verified | — | `id=3, stillExists=false` |
| Patient | Lab Tests Record | Create | N/A (API) | `HTTP 400` | Not verified | `LabDescription is required.` | Requires `labDescription` field |
| Patient | Lab Tests Record | Read | N/A (API) | `HTTP 200` | Not verified | — | `count=0` |
| Patient | Medical Attachments | Create/Read | N/A (API) | `Upload 404, GetAll 404` | Not verified | `Record not found.` | Blocked because parent `LabTests/Create` failed |

---

## 2. Key Takeaways
- **6 of 6 core Patient health sub-collections** (Emergency Contact, Chronic Conditions, Allergies, Medications, Surgeries, Past Medical History) passed **full Create → Read → Update → Delete** with verified persistence.
- **2 backend/contract blockers** remain on Patient media/records: `Account/ProfileImage` returned `HTTP 500`, and `LabTests/Create` requires `LabDescription` (blocking dependent attachment upload/download verification).

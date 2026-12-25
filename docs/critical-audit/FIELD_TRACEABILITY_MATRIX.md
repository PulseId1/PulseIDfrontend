# PulseID — Field-by-Field Traceability Matrix

**Sources:** Live OpenAPI `swagger_live.json` (`178` schemas), live API payloads (`2026-12-24`), TypeScript DTOs (`src/lib/api/types.ts`), API services (`src/lib/api/*.ts`), React forms/modals, and verified live test runs.

Dispositions use strictly: `Implemented & verified`, `Implemented but unverified`, `Missing from frontend`, `Incorrectly mapped`, `Read-only by design`, `Backend unsupported`, `Not applicable`.

---

## 1. Account, Auth & Profile (`UserAddUpdateDTO` / `UserListDTO2` / `LoginResponse`)

| Field | Type | Required | Validation / Notes | Reference | API Req | API Resp | Form | Display | Persist Verified | Disposition |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `id` / `userId` | `string` (GUID) | Read-only | Server-generated | — | Yes | Yes | Read-only | Yes | Yes (`200`) | Implemented & verified |
| `nameEn` | `string?` | Yes (reg) | — | — | Yes | Yes | Editable | Yes | Yes | Implemented & verified |
| `nameAr` | `string?` | Optional | Falls back to `nameEn` on reg | — | Yes | Yes | Editable | Yes | Yes | Implemented & verified |
| `email` | `string?` | Yes | Unique per `typeId` (`409` dup) | — | Yes | Yes | Editable (reg) | Yes | Yes | Implemented & verified |
| `phone` | `string?` | Yes | 11-digit EG mobile | — | Yes | Yes | Editable | Yes | Yes | Implemented & verified |
| `userName` | `string?` | Yes (reg) | `^[a-zA-Z0-9._-]{3,50}$` (no `@`/`+`) | — | Yes (fixed) | Yes | Internal (phone) | No | Yes | Implemented & verified |
| `password` | `string?` | Yes (reg) | Min 6 chars; omitted on empty update | — | Yes | Never returned | Editable (reg) | Never | Yes | Implemented & verified |
| `nationalId` | `string?` | Yes (reg) | 14 digits | — | Yes | Yes | Editable (reg) | Masked | Yes | Implemented & verified |
| `birthDate` | `date-time` | **Yes (reg)** | Required even for clinicians (fixed) | — | Yes | Yes | Editable | Yes (age) | Yes | Implemented & verified |
| `genderTypeId` | `int?` | **Yes (reg)** | `1`=Male, `2`=Female (fixed) | `Lookups/GenderTypes` | Yes | Yes | Editable | Yes | Yes | Implemented & verified |
| `typeId` | `int` | Yes | `1`=Patient, `2`=Doctor, `3`=Pharmacist | `Lookups/UserTypes` | Yes | Yes | Route/role | Yes | Yes | Implemented & verified |
| `bloodTypeId` | `int?` | Optional | Validated FK (`99999` → `400`) | `BloodType/GetAll` (`3..10`) | Yes | Yes | Editable | Yes | Yes (`5`=A+) | Implemented & verified |
| `countryId` | `int?` | Req w/ `stateId` | `2`=Saudi, `3`=Egypt (fixed) | `Countries/GetAll` | Yes | Yes | Editable | Yes | Yes | Implemented & verified |
| `stateId` | `int?` | Optional | Filtered by `Filter.CountryId` | `States/GetAll` (`40`) | Yes | Yes | Editable | Yes | Yes | Implemented & verified |
| `cityId` | `int?` | Optional | Filtered by `Filter.StateId` | `Citys/GetAll` (`107`) | Yes | Yes | Editable | Yes | Yes | Implemented & verified |
| `address` | `string?` | Optional | — | — | Yes | Yes | Editable | Yes | Yes | Implemented & verified |
| `profileImageName` / `profileImageUrl` | `string?` | Optional | Base URL stripped on update | `Account/ProfileImage` | Yes | Yes | Upload | Yes | **NO (`500`)** | Implemented — **Backend `500` blocker** |
| `isProfileCompleted` / `profileCompletedAt` | `bool` / `date-time?` | Read-only | Server-managed via `CompleteProfile` | — | N/A | Yes | Read-only | Yes | Yes | Implemented & verified |
| `verificationStatusId` / `verifiedAt` | `int` / `date-time?` | Read-only | `1`=Pending | `Account/Verification` | N/A | Yes | Read-only | Yes | Yes | Implemented & verified |
| `token` / `accessTokenExpiresAt` | `string?` / `date-time?` | Auth | 1h JWT in `sessionStorage` | — | Header | Yes | Internal | Never | Yes | Implemented & verified |
| `refreshToken` / `refreshTokenExpiresAt` | `string?` / `date-time?` | Auth | 30d rotating token | `Users/RefreshToken` | Body | Yes | Internal | Never | Yes | Implemented & verified |

---

## 2. Patient Medical Info & Emergency Contacts

| Resource | Field | Type | Required | API Req | API Resp | Form | Persist Verified | Disposition |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `EmergencyContactDTO` | `id`, `patientId`, `name`, `phoneNumber`, `relationShip`, `date` | `int`, `string`, `date-time` | `phoneNumber` req | Yes | Yes | Editable | **PASS** (`id=7`, `stillExists=false`) | Implemented & verified |
| `ChronicDiseasesDTO` | `id`, `patientId`, `name`, `date` | `int`, `string`, `date-time` | `name` req | Yes | Yes | Editable | **PASS** (`id=9`) | Implemented & verified |
| `ChronicDiseasesDTO` | `clinicalStatus` | `string?` | Allowlist: `Active`, `Controlled`, `Resolved` | Yes (fixed) | Yes | Mapped dropdown | **PASS** (`Active` → `Controlled`) | Implemented & verified |
| `ChronicDiseasesDTO` | `severity`, `notes` | `string?` | Optional | Yes (fixed) | Yes | Editable | **PASS** (`Moderate`, `"Therapy: Inhaler 2x"`) | Implemented & verified |
| `AllergyMenuDTO` | `id`, `patientId`, `name`, `date`, `reaction`, `severity`, `notes` | `int`, `string`, `date-time` | `name` req | Yes (fixed) | Yes | Editable | **PASS** (`id=12`, `Hives`/`Severe`/`Strict avoidance`) | Implemented & verified |
| `CurrentMedicationsDTO` | `id`, `patientId`, `name`, `date`, `clinicalStatus`, `dosage`, `frequency`, `notes` | `int`, `string`, `date-time` | `name` req | Yes | Yes | Editable | **PASS** (`id=8`, `200mcg`/`BID`) | Implemented & verified |
| `PreviousSurgicalProceduresDTO` | `id`, `patientId`, `name`, `date`, `facilityName`, `surgeon`, `notes` | `int`, `string`, `date-time` | `name` req | Yes (fixed) | Yes | Editable | **PASS** (`id=6`, `QA Nile Hosp`/`Dr. QA Two`) | Implemented & verified |
| `PastMedicalHistoryDTO` | `id`, `patientId`, `name`, `date`, `clinicalStatus`, `notes` | `int`, `string`, `date-time` | `name` req; `clinicalStatus` allowlist | Yes | Yes | Editable | **PASS** (`id=5`, `Controlled`) | Implemented & verified |

---

## 3. Medical Records, Attachments & Consultations

| Resource | Fields | Live Result / Constraint | Disposition |
| :--- | :--- | :--- | :--- |
| `LabTestsDTO` | `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, `labName`, `labDescription`, `labDoctorName`, `date` | **`LabDescription` required** (fixed in `add-lab-test-modal.tsx`); **PASS** (`id=6`) | Implemented & verified |
| `RadiologyTestsDTO` | `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, `radiologyCenterName`, `radiologyDescription`, `radiologyDoctorName`, `date` | **PASS** (`id=2`) | Implemented & verified |
| `MedicalDiagnosesDTO` | `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, `date`, `severity`, `clinicName`, `followUpDate` | Patient write blocked (`403`); Doctor write blocked w/o category/verify (`403`) | Implemented, blocked by role/consent |
| `MedicalHistoryDTO` | `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, `date` | Patient write blocked (`403`); Doctor write blocked w/o category/verify (`403`) | Implemented, blocked by role/consent |
| `PrescriptionDTO` | `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, `pharmacistId`, `dispensedDate`, `receiptNumber`, `dispensingNotes`, `date` | Patient write blocked (`403`); Pharmacist reads `IncomingPrescriptions` (`200`) | Implemented, write unverified |
| `OTCDTO` | `id`, `patientId`, `doctorId`, `name`, `description`, `note`, `results`, `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, `date` | **`PharmacyDoctorName` required** (`400`); Pharmacist `OtcHistory` (`200`) | Implemented — `PharmacyDoctorName` check needed in create |
| `RecordAttachmentDTO` | `id`, `patientId`, `recordType`, `recordId`, `originalName`, `contentType`, `sizeBytes`, `uploadedBy`, `createDate`, `downloadUrl` | `RecordType` plural allowlist; **`Attachments/Upload` returns `HTTP 500`** | Implemented — **Backend `500` blocker** |
| `ConsultationDTO` | `id`, `patientId`, `doctorId`, `requestId`, `visitDate`, `symptoms`, `assessment`, `plan`, `notes`, `followUpDate`, `doctorNameAr/En` | Doctor write returned `403` without `Consultation` category | Implemented, blocked by category grant |

---

## 4. Doctor, Pharmacist & Access Requests

| Resource | Fields | Live Result | Disposition |
| :--- | :--- | :--- | :--- |
| Doctor/Pharmacist (`UserAddUpdateDoctorDTO`) | `license`, `specialization`, `clinic_Hospital`, `pharmacyName`, `medicalLicenseName`, `professionalIDName`, `medicalLicenseNamePath`, `professionalIDNamePath`, `verificationStatusId`, `verifiedAt` | Multipart `Doctor/Update` **`200` persisted** | Implemented & verified |
| `RequestsDTO` | `id`, `patientId`, `doctorId`, `statusId`, `note`, `date`, `permissionLevel`, `categories`, `expiresAt`, `reason` | `categories` must be CSV of 13 exact backend tokens (fixed in `requests-service.ts`!); **PASS** (`reqAId=5`) | Implemented & verified |
| `PatientRequestDetailDTO` | `request` (`PatientRequestRowDTO`), `permissions` (`canViewRecords`, `canApprove`, `canReject`, `canRevoke`), `records` | `GET /Patient/PatientRequestDetailById?RequestId=5` → **`200`** | Implemented & verified |
| `DoctorDashBoardDTO` | `totalPatient`, `pendingRequests`, `recentlyAccessed`, `approvedRequests`, `rejectedRequests`, `revokedRequests`, `consultationsThisMonth`, `prescriptionsThisMonth`, `diagnosesThisMonth` | `GET /DashBoard/GetDoctorsDashBoard` → **`200`** | Implemented & verified |
| `PharmacyDashboardDTO` | `totalPatients`, `pendingRequests`, `incomingPrescriptions`, `partiallyDispensed`, `dispensedToday`, `dispensedThisMonth`, `otcThisMonth` | `GET /Pharmacy/Dashboard` → **`200`** | Implemented & verified |
| Reference Lookups | `BloodType` (`3..10`), `Countries` (`2`=Saudi, `3`=Egypt), `States` (`40`), `Citys` (`107`), `PlacesType` (`4`), `Places` (`totalCount: 0`), `RequestsStatusType` (`1..4`), `Lookups/{GenderTypes,Specializations,UserTypes,Values}` | All verified live (`200`); `Places` unseeded | Implemented & verified (`Places` unseeded) |

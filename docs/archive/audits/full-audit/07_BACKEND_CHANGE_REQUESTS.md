# 07 — Backend Change Requests & API Target Architecture

This specification lists every mandatory backend fix and missing capability required for the live ASP.NET backend to support the designed PulseID product safely.

---

## P0 — Critical Blockers & Security Emergencies (Fix Immediately)

### BCR-001: Remove `/api/Patient/AuthenticatUser` Backdoor & Retire Legacy Login Clones
- **Target Endpoints:** `POST /api/Patient/AuthenticatUser`, `POST /api/Patient`, `POST /api/Users`, `POST /api/v1/Patient/Login`
- **Problem:** `AuthenticatUser` returns an Admin-level JWT (`unique_name: "Admin", Type: "3"`) for any arbitrary query username/password without checking credentials. Three other redundant login endpoints mirror `/api/v1/Users/Login`.
- **Required Fix:** Permanently remove `/api/Patient/AuthenticatUser`, disable `/api/Patient`, `/api/Users`, and `/api/v1/Patient/Login` (keep `/api/v1/Users/Login` as the single canonical login endpoint).

### BCR-002: Enforce Authentication (`[Authorize]`), Ownership & Role Claims Across All Controllers
- **Target Endpoints:** ALL `15` `GET /*/GetAll`, ALL `getById`, ALL `Create`/`Update`/`delete`/`DeleteList` across `Patient`, `DoctorAndPharmacy`, `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PastMedicalHistory`, `PreviousSurgicalProcedures`, `EmergencyContact`, `MedicalHistory`, `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `OTC`, `Prescription`, `Requests`, `DashBoard`.
- **Problem:**
  1. Unauthenticated callers currently get `200 OK` on **all** `GetAll` endpoints (exposing Patient/Doctor PII & passwords) and `200 OK` on `POST /*/Create` for `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, and `PreviousSurgicalProcedures`.
  2. Conversely, valid `Users/Login` JWTs for **Doctors (`TypeId=2`)** and **Pharmacists (`TypeId=3`)** get **`403 Forbidden`** on `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `OTC`, `Prescription`, `MedicalHistory`, and `Requests` because `Users/Login` omits `ClaimTypes.Role` / `Type` policy claims expected by authorization policies!
- **Required Fix:**
  - Map `TypeId` (`1=Patient`, `2=Doctor`, `3=Pharmacist`) consistently into standard JWT `sub`, `role` (`ClaimTypes.Role`), and `TypeId` claims in `/api/v1/Users/Login`, AND unify JWT signing/validation config across all controllers.
  - Return **`401 Unauthorized`** (with `WWW-Authenticate: Bearer`) when unauthenticated, and **`403 Forbidden`** only when authenticated role/consent lacks permission.
  - Enforce **resource-level ownership & consent verification**:
    - Patients can only read/write their OWN `Patient` profile, `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PastMedicalHistory`, `PreviousSurgicalProcedures`, `EmergencyContact`, and approve/reject/revoke their OWN `Requests`.
    - Doctors/Pharmacists can only read/write clinical records (`LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `Prescription`, `OTC`, `MedicalHistory`) for patients with an **Active Approved `Requests` consent grant** covering that record category & permission (`View` vs `Edit`).
  - **NEVER serialize or return `password` (plaintext or hash) in ANY API response!**

### BCR-003: Fix `Registration/Registration` Binary File Upload Crash (`500`), FK Crash (`500`), Duplicate Handling, & Align `/Create`
- **Target:** `POST /api/v1/Registration/Registration`, `/api/v1/Patient/Create`, `/api/v1/Doctor/Create`
- **Problem:**
  1. Uploading `MedicalLicense` / `ProfessionalID` binary files triggers `500` (likely Cloud Run ephemeral filesystem / missing `wwwroot/uploads` directory or path write failure).
  2. Sending `GenderTypeId` or `BloodTypeId` throws `500` because lookup tables are empty/unseeded.
  3. Duplicate email/phone/nationalId returns `200` with `userId: null` instead of `409 Conflict`.
  4. `Patient/Create` & `Doctor/Create` require manual client `Id` (`400`) and do not link ASP.NET Identity.
- **Required Fix:**
  - Persist `MedicalLicense` / `ProfessionalID` files to durable Cloud Storage (GCS/S3 bucket) or safe configurable stream path (no crash on Cloud Run read-only rootfs!).
  - Seed lookup tables (`BloodType`, `GenderType`, `Countries`, `States` [27 Egyptian governorates], `Citys`, `RequestsStatusType`) and validate invalid FK IDs cleanly with `400 Bad Request`.
  - Return `409 Conflict` with clear error code on duplicate phone, email, userName, or NationalId.
  - Deprecate `Patient/Create` and `Doctor/Create` (or lock to Admin-only) so `Registration/Registration` is the single canonical signup flow returning `{ id, userId, typeId, nameEn, ... }`.

### BCR-004: Fix `Patient/Update` & `Doctor/Update` Overwriting `userId` to `null` + Fix `Doctor/Update` Schema
- **Target:** `POST /api/v1/Patient/Update`, `POST /api/v1/Doctor/Update`
- **Problem:** Both `Update` handlers replace `userId` (and `password` if omitted) with `null`, severing login links; `Doctor/Update` declares `IFormFile` inside `application/json`.
- **Required Fix:** Update ONLY mutable profile fields, preserve `userId` & password hash, support partial updates cleanly, change `Doctor/Update` to `multipart/form-data` (or add dedicated file upload endpoint), and add missing clinician fields (`specialty`, `hospitalAffiliation`, `clinicAddress`, `consultationHours`, `bio`, `pharmacyName`, `branchAddress`).

### BCR-005: Fix `PastMedicalHistory/Create` (`500`), `EmergencyContact/Create` (`500`), and `DashBoard/GetDoctorsDashBoard` (`500`)
- **Problem:** All three endpoints throw unhandled `500` on newly registered synthetic users; `PastMedicalHistoryDTO` uses `userId` while `GetAll` filters on `Filter.PatientId`.
- **Required Fix:** Standardize `PastMedicalHistory` (or merge with `MedicalHistory`) to use `patientId`, fix EF Core FK/null-reference issues in `EmergencyContact/Create` and `DashBoard/GetDoctorsDashBoard`, and guard empty collections (`0` counts instead of null/500).

### BCR-006: Fix Broken Query Filtering (`Filter.PatientId`, `Filter.StateId`, `Filter.CountryId`) & Empty/Corrupted `DashBoard` Responses
- **Problem:** `GetAll?Filter.PatientId=<uuid>` returns records for **other patients**; `Citys/GetAll?Filter.StateId=1` returns `stateId: 0` rows; `DashBoard/GetPatientDetailsById` & `DashBoard/GetPatients` return `data: null`.
- **Required Fix:** Strictly apply `Where(x => x.PatientId == patientId)` before pagination, verify SQL/LINQ predicate on `StateId`/`CountryId`/`SearchWord` (`NameEn`, `NameAr`, `Phone`, `NationalId`, `Id`), and return structured JSON objects/`[]` instead of `null`.

### BCR-007: Configure CORS Middleware for Frontend Origins
- **Required Fix:** Configure ASP.NET CORS before auth/endpoints allowing `https://pulseideg.com`, `https://pulseidfrontend-566271518532.europe-west1.run.app`, and `http://localhost:3000` (dev), handling `OPTIONS` preflight with `204/200` + proper `Access-Control-Allow-*` headers (`Authorization`, `Content-Type`, `lang`).

---

## P1 — High-Priority Domain Schema Upgrades & Missing Core Workflows

1. **Add Missing `BloodType` & `GenderType` Reference Endpoints & Seed Egypt Geo Lookups:**
   - Implement `GET /api/v1/BloodType/GetAll` (`O+, O-, A+, A-, B+, B-, AB+, AB-`) and `GET /api/v1/GenderType/GetAll` (`Male, Female`). Seed all 27 Egyptian Governorates (`States`) & Cities (`Citys`) and `RequestsStatusType` (`1=Pending`, `2=Approved`, `3=Rejected`, `4=Revoked`, `5=Expired`).
2. **Unify `Login` Identifier Behavior & Include User Summary on Login:**
   - Either allow login with Phone OR Email OR Username seamlessly across all roles, OR document exact rule clearly and always return `id`, `userId`, `typeId`, `nameEn`, `nameAr`, `email`, `phone`, `token` inside `/Users/Login` response `data` + `role` claim in JWT.
3. **Upgrade Clinical DTOs to Support Figma Domain Fields:**
   - `ChronicDiseasesDTO`: add `status`, `diagnosedDate`, `primaryPhysician`, `latestReading`, `connectedDevice`, `assignedTherapy`, `triggers[]`, `emergencyProtocol`, `notes`.
   - `AllergyMenuDTO`: add `severity`, `reactionType`, `precautions`, `emergencyWarning`, `clinicalSource`.
   - `CurrentMedicationsDTO`: add `dosage`, `frequency`, `instructions`, `assignedBy`, `status`, `prescribedDate`, `relatedPrescriptionId`.
   - `PreviousSurgicalProceduresDTO`: add `surgeryType`, `hospital`, `city`, `surgeon`, `recoveryStatus`, `followUpNotes`.
   - `MedicalDiagnosesDTO`: **remove `pharmacy*` fields**; add `icd10Code`, `clinicalStatus`, `hospitalOrClinic`, `treatmentPlan`, `followUpDate`, `relatedVisitId`.
   - `LabTestsDTO`: add `priority`, `panelMarkers[]` (`name, value, unit, referenceRange, flag`), `collectedDate`, `reportFileUrl`.
   - `RadiologyTestsDTO`: add `modality`, `bodyArea`, `priority`, `clinicalIndication`, `studyReferenceId`, `attachments[]` (PDF + DICOM file metadata/URLs).
4. **Overhaul `Requests` Consent Model (Security + Granularity) & Replace `HTTP GET PatientsRequetsApprove`:**
   - Upgrade `Requests` to store `permissionLevel` (`View` | `Edit`), `allowedCategories[]` (`labs`, `radiology`, `prescriptions`, `diagnoses`, `history`, `medications`, `allergies`, `chronic`, `surgeries`), `reason`, `expiresAt`, `rejectionReason`, `revokedAt`.
   - Replace `GET /api/v1/DashBoard/PatientsRequetsApprove` with **`POST /api/v1/Requests/{id}/decision`** (strictly verifying caller is `request.PatientId`!) and **`POST /api/v1/Requests/{id}/revoke`**.
5. **Overhaul `Prescription` + Add Pharmacist Dispensing & Safety Workflow (`TypeId=3`):**
   - Support **1 Prescription header -> N medication line items** (`medicationName, activeIngredient, dosage, quantityPrescribed, quantityDispensed, frequency, duration, instructions`) + `status` (`Pending`, `PartiallyDispensed`, `Completed`, `Expired`, `Cancelled`) + `expirationDate`.
   - Add **`POST /api/v1/Prescription/{id}/dispense`** (Pharmacist-only) recording itemized dispensed quantities, generating an immutable `DispensingRecordId` receipt attributed to `{ dispensingPharmacistId, pharmacyName, branchAddress, dispensedAt }`, and computing **allergy / drug-interaction warnings** against the patient's `AllergyMenu` and `CurrentMedications`.
   - Add **`GET /api/v1/DashBoard/GetPharmacistDashboard`** (today's dispensing count, pending Rx count, patients served, recent activity).
6. **File Attachment / Medical Document Storage API (`PDF`, `JPG/PNG`, `DICOM`):**
   - Add `POST /api/v1/Documents/Upload` (`multipart/form-data`) and signed `GET /api/v1/Documents/{id}/download` linked to `LabTests`, `RadiologyTests`, `MedicalHistory`, `Prescription`, and clinician `MedicalLicense`/`ProfessionalID`.
7. **Clinical Visits / Consultations Entity (`VIS-*`) & Audit Trail:**
   - Add `Consultations` controller (`visitDate`, `visitType`, `symptoms`, `clinicalNotes`, `diagnosisIds`, `followUpRecommendations`, `nextAppointment`) to power Doctor `New Consultation` and Patient `Doctor Profile & Visit History` (`583:5512`), plus audit-log history (`actorId, role, reasonForChange, timestampUtc`) on medical record additions/edits.
8. **SMS OTP Verification Endpoints:**
   - Add `POST /api/v1/Auth/SendOtp` and `POST /api/v1/Auth/VerifyOtp` (plus uniqueness pre-check endpoint `POST /api/v1/Auth/CheckAvailability`).

---

## P2 / P3 — AI, Pharmacy Team, Engagement & Spec Hygiene

1. **P2 — AI Medical Assistant (Consent-Scoped RAG) & Prescription OCR Endpoints:**
   - Add `POST /api/v1/AI/QueryPatientContext` (accepts `patientId, question, conversationId`; server checks active consent grants & retrieves authorized Patient records only, returns answer + source record references) and `POST /api/v1/OCR/ExtractPrescription` (`multipart/form-data` image -> structured medication/doctor extraction).
2. **P2 — Pharmacist Join Requests (`609:12249`) & Share Record Links (`Share Record` button):**
   - Add pharmacy staff association / join-request endpoints and time-limited read-only record share token endpoints (`/api/v1/ShareLinks`).
3. **P2 — OpenAPI Spec Hygiene & Localization (`lang`):**
   - Document exact HTTP `200`/`400`/`401`/`403`/`404`/`409` schemas on all Swagger operations (`ProducesResponseType`), remove `[Authorize]` swagger tag from public Auth endpoints, honor `lang` header (`ar`/`en`) on error messages and localized lookups, and standardize HTTP verbs (`PUT`/`PATCH`/`DELETE`) cleanly in v2.
4. **P3 — Newsletter, Contact Us & Patient Step/Activity Endpoints:**
   - Add `POST /api/v1/Newsletter/Subscribe`, `POST /api/v1/Support/Contact`, and unified `GET /api/v1/Patient/RecentActivity`.

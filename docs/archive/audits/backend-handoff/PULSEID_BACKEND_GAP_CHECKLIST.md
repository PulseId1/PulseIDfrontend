# PulseID — Backend Gap & Handover Checklist

**Document ID:** `PID-GAP-CHECKLIST-2026-11` | **Target API:** `Clincs Plus API V1`  
**Audience:** Backend Engineering Team (Executive Read-First Companion)  
**Detailed Reference:** `PULSEID_BACKEND_REQUIREMENTS_AND_CHANGE_REQUESTS.md` / `.pdf`

> **Purpose:** This checklist summarizes what currently works, what is broken in production/staging, what needs structural updates, and what is missing entirely—so the backend team can prioritize fixes without reading the full 32-page technical specification first.

---

## 1. Overview

Frontend screens for Public, Patient, Doctor, and Pharmacist portals cannot be integrated safely with the live backend (`Clincs Plus API V1`) until critical security gaps, server crashes (`500`), missing CORS headers, broken filters, and blocked practitioner permissions (`403`) are resolved. Parts of the UI currently run on temporary local state/demo fixtures specifically because core backend workflows are either returning errors or do not exist yet.

| Status Category | Current Reality in Live Backend |
| :--- | :--- |
| **Working / Partially Working** | Public signup works via `POST /api/v1/Registration/Registration` **only when** binary files, `GenderTypeId`, and `BloodTypeId` are omitted. `POST /api/v1/Users/Login` issues JWTs when passed strict role-specific credentials. `Patient/getById`, `Doctor/getById`, `States`, `Citys`, and CRUD for `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, and `PreviousSurgicalProcedures` respond `200 OK` on basic 4-field schemas. |
| **Implemented but Broken** | Zero CORS headers block all browser calls. `POST /api/Patient/AuthenticatUser` acts as an unauthenticated Admin backdoor. All `16` read endpoints expose PII and stored `password` fields without authentication, while 4 personal-health `Create` routes accept anonymous writes. Verified Doctor/Pharmacist JWTs receive `403` across all clinical routes. `Update` resets `userId` to `null`. Multiple endpoints crash `500`, lookup tables are empty/unseeded, and `Filter.*` parameters fail to isolate patient/state records. |
| **Missing Completely** | OTP verification and password reset, `BloodType` & `GenderType` lookup endpoints, medical document & DICOM file storage, consultations/visit history, multi-item prescriptions with pharmacy partial dispensing, pharmacist dashboards/safety checks, share links, audit logs, AI assistant, OCR, Contact Us, and Newsletter endpoints. |
| **Needs Confirmation** | Domain ownership for **Pharmacist Join Requests** (`PharmacistJoinRequestsSection` — branch manager model vs platform admin), **Medical History** authorship rules (`MedicalHistory` vs `PastMedicalHistory`), **Connected IoT Device Telemetry** persistence on chronic conditions, and **Registration Login Identifier** rules (Phone + Email vs Role-specific). |

---

## 2. Critical Existing Problems (`[CONFIRMED DEFECTS]`)

Every item below was reproduced directly in live API tests (`Audit_1795689928`) against Swagger/Cloud Run:

| Problem | What needs to be checked/fixed |
| :--- | :--- |
| **CORS is not working** | Configure ASP.NET CORS middleware before authentication so browser requests (`localhost:3000`, `pulseideg.com`, Cloud Run frontend) receive valid `Access-Control-Allow-*` headers on preflight `OPTIONS` and API responses. |
| **Open authentication bypass backdoor** | Remove `POST /api/Patient/AuthenticatUser` immediately; it returns a valid Admin JWT (`Type: "3"`) without verifying credentials. |
| **Patient & clinical data exposed without auth** | Enforce `[Authorize]` globally; `16` `GetAll`/`DashBoard` routes and `4` medical-info `Create` routes currently return `200 OK` without a token or with an invalid token. Enforce patient ownership and active consent on every read/write. |
| **Plaintext/stored password leakage** | Stop serializing/returning `password` in `Patient/GetAll`, `Doctor/GetAll`, `getById`, and `Registration/Registration` responses. Confirm passwords are hashed (never stored plaintext). |
| **JWT claims & login token mismatch** | `Users/Login` omits standard `sub`, `role` (`ClaimTypes.Role`), `iss`, and `aud` claims (unlike the legacy issuer), causing downstream clinical controllers to reject valid Doctor/Pharmacist tokens. |
| **Login validation & null identity fields** | `Users/Login` rejects missing `loginType`, restricts Patients strictly to Phone (`loginType=1`) and Doctors/Pharmacists strictly to Email (`loginType=2`/`3`), returns `email: null` & `userName: null`, and returns HTTP `400 { code: 404 }` on bad credentials instead of `401`. |
| **Registration `500` crash on lookups & duplicate `200`** | `Registration/Registration` crashes `500` when passing `GenderTypeId` or `BloodTypeId` (unseeded FKs), and returns `200 OK` with `userId: null` instead of `409 Conflict` on duplicate emails/phones/national IDs. |
| **Registration crashes when uploading documents** | `Registration/Registration` throws `500` when binary `MedicalLicense` or `ProfessionalID` files are uploaded, blocking Doctor and Pharmacist KYC onboarding. Fix multipart storage/stream handling. |
| **Legacy `Create` endpoints reject server-side IDs** | `POST /api/v1/Patient/Create` and `Doctor/Create` fail `400` requiring the client to supply a GUID `Id`, and do not link ASP.NET Identity cleanly. Consolidate public signup cleanly and generate IDs server-side. |
| **Broken profile updates wipe `userId`** | `POST /api/v1/Patient/Update` and `Doctor/Update` overwrite `userId` to `null` (and omit partial-update safety). `Doctor/Update` also declares binary files inside a JSON schema. |
| **Multiple endpoints return HTTP `500`** | Fix unhandled `500` exceptions in `PastMedicalHistory/Create`, `EmergencyContact/Create`, `GET /api/v1/DashBoard/GetDoctorsDashBoard`, and `OrderByValue: []` sorting. |
| **Broken filtering and zeroed pagination** | `Filter.PatientId`, `Filter.StateId`, and `Filter.CountryId` do not filter results (leaking cross-patient and mismatched geo rows) and reset pagination metadata to `pageNumber: 0, pageSize: 0`. `Patient/GetAll` and `Doctor/GetAll` fail to filter by `TypeId`. |
| **Incorrect role permissions (`403` on clinical writes)** | Newly registered, authenticated Doctor (`TypeId=2`) and Pharmacist (`TypeId=3`) accounts receive `403 Forbidden` across `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`, `OTC`, and `Requests/Create`. Clarify whether claim mapping or KYC approval gating is the root cause. |
| **Missing or corrupted lookup data** | `Countries/GetAll` and `RequestsStatusType/GetAll` are empty (`0` rows); `States` and `Citys` contain placeholder `"string"` rows (`stateId: 0`); `lang` header does not localize names; `GET /api/v1/BloodType/GetAll` returns `404`. |
| **Unsafe `GET` endpoint mutates request status** | Replace `GET /api/v1/DashBoard/PatientsRequetsApprove` with a `POST` endpoint restricted strictly to the owning Patient. |

---

## 3. Existing Features That Need Attention

This section summarizes existing Swagger areas—what already works versus what is broken, incomplete, or must be extended to match product workflows.

### 3.1 Authentication and Accounts
- **Patient, Doctor, and Pharmacist Registration:** Core Identity creation via `Registration/Registration` works (`200`) **only without files or Gender/Blood FKs**. Needs: working binary license/ID uploads, seeded FKs, `409` duplicate checks, server-generated IDs, no password echo, plus Doctor (`License`, `Specialty`, `HospitalAffiliation`) and Pharmacist (`License`, `PharmacyName`, `PharmacyType`, `RegistrationId`, `PharmacyAddress`) fields. Confirm whether Pharmacists should have a dedicated signup route rather than sharing the Doctor controller.
- **Login and JWT Claims:** `Users/Login` verifies credentials and returns a JWT, but must standardize `sub`/`role`/`iss`/`aud` claims, populate non-null `email`/`userName`/`verificationStatus` in `data`, return `401` on invalid credentials, and confirm whether Phone + Email login should work uniformly across roles.
- **Profile Retrieval & Updates:** `Patient/getById` and `Doctor/getById` work (`200`), but `Patient/Update` & `Doctor/Update` reset `userId` to `null`, Doctors/Pharmacists share `DoctorAndPharmacy` without specialty/pharmacy fields, and unauthenticated `Patient/GetAll` / `Doctor/GetAll` leak user PII and `password`.
- **Practitioner Verification & Document Uploads:** UI allows uploading, viewing, updating, and removing Medical License, Professional ID, and verification bundles (`/doctor/profile`). Currently broken (`500` on Registration; binary fields trapped inside JSON `Doctor/Update`; no verification status badge `Pending | Verified | Rejected`).

### 3.2 Patient Medical Information
- **Allergies, Chronic Diseases, Current Medications, Previous Surgeries:** All four endpoints (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`) pass basic 4-field CRUD (`200`). **However:** all four lack `[Authorize]`, ignore `Filter.PatientId` (cross-patient leak), and lack required clinical fields (e.g., severity, reaction/emergency warning, dosage/frequency/instructions, surgeon/hospital/recovery status, therapy/physician). Confirm whether device telemetry readings on Chronic Conditions are manual notes or external device syncs.
- **Past Medical History (`PastMedicalHistory`):** **Broken (`500` on Create)**, uses `userId` instead of `patientId`, and conflicts with `/api/v1/MedicalHistory`. Should be fixed/consolidated.
- **Emergency Contacts (`EmergencyContact`):** **Broken (`500` on Create)**, has DTO property typo `relationShip`, lacks auth/patient filtering, and needs `isPrimary` flag.

### 3.3 Clinical and Pharmacy Functionality
- **Lab Tests (`LabTests`) & Radiology (`RadiologyTests`):** Endpoints exist, but **all `Create` probes return `403` to Doctors**. Schemas only store flat strings—missing structured biomarker panels (values, units, reference ranges, flags), priority (`Routine`/`STAT`), modality/body region, and PDF + DICOM `.dcm` file attachments.
- **Medical Diagnoses (`MedicalDiagnoses`) & Medical History (`MedicalHistory`):** Both **return `403` to Doctors** and carry copy-pasted pharmacy properties (`pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`) instead of ICD-10 codes, Active/Resolved status, treating facility, treatment summary, and follow-up timing.
- **Prescriptions (`Prescription`):** **Returns `403` to Doctors**. Supports only a single flat drug description string instead of a prescription header (`rxNumber`, `expirationDate`, `status`, linked visit) with **multiple medication line items** (name, dosage, quantity, frequency, duration, instructions).
- **OTC (`OTC`) & Pharmacy Workflows:** `OTC/Create` **returns `403` to Pharmacists** and misuses `doctorId` instead of `pharmacistId`. Needs multi-medication OTC support, active ingredient, strength, counseling/symptom notes, and pharmacy metadata—separate from prescribed Rx workflows.

### 3.4 Requests and Permissions
- **Patient Access Requests:** `Requests/Create` **returns `403` to Doctors**. Current schema (`id, patientId, doctorId, statusId, note, date`) has no way to specify requester role or clinical scopes.
- **Approve / Reject / Revoke:** `DashBoard/PatientsRequetsApprove` mutates state over `HTTP GET` without patient-only enforcement, and there are no dedicated `/approve`, `/reject`, `/revoke`, or `/cancel` transitions with optional `rejectionReason` or `expiresAt`.
- **View vs. Edit & Category Restrictions:** Backend must store and **actively enforce** granted permission levels (`View` vs `Edit`), category subsets (`labs`, `radiology`, `prescriptions`, `diagnoses`, `medical_info`, etc.), and access expiration across all clinical/file endpoints.

### 3.5 Dashboards and Directories
- **Patient Dashboard / Overview:** Relies on `Patient/getById`, `Requests`, medical info, and records; blocked by `Filter.PatientId` bugs, `403` clinical blocks, and missing consultation/activity endpoints.
- **Doctor Dashboard & Patient Details:** `DashBoard/GetDoctorsDashBoard` **crashes `500`**. `DoctorsRequestsStatusTypeCount`, `GetDoctorsPatientsRequets`, `GetDoctorsPatients`, and `GetPatientDetailsById` return `data: null` on synthetic accounts instead of counts/empty lists, and `GetPatientDetailsById` needs strict consent enforcement.
- **Pharmacist Dashboard:** Does not exist in Swagger (`DoctorAndPharmacy` mixes roles).
- **Patient and Practitioner Directories:** `DashBoard/GetPatients` returns `200` unauthenticated and `null` on synthetic searches (needs search by 14-digit National ID / Pulse ID / Name returning consent-safe summary pre-approval). `Patient/GetAll` & `Doctor/GetAll` both return mixed unfiltered users (`totalCount: 24` unauthenticated).

---

## 4. Completely Missing Features (`[PROPOSED NEW CAPABILITIES]`)

The following capabilities required by Figma designs and frontend components have **no usable backend endpoints** in `Clincs Plus API V1`:

| Missing Capability | Why It Is Needed (Product Scope) | Verification / Business Note |
| :--- | :--- | :--- |
| **SMS OTP & Password Recovery** | Verify phone numbers during signup (`OtpVerification`, 4-digit code + 50s resend countdown) and support Forgot/Reset Password. | Frontend currently simulates OTP locally. Requires TTL, attempt limit, and resend rate limit. |
| **Blood Type & Gender Lookup APIs** | Populate dropdowns and prevent `500` FK failures (`GET /api/v1/BloodType/GetAll` currently `404`). | Seed `8` blood groups + `Male`/`Female`. |
| **Secure Document Storage & Downloads** | Persist PDF/JPG/PNG/DICOM files for Lab reports, Radiology scans, Medical History PDFs, and Practitioner KYC licenses. | Needs consent-checked file download/signed URLs (safe on stateless Cloud Run). |
| **Lab & Radiology Attachments (+ DICOM)** | Doctor & Patient radiology modals display signed PDF reports alongside `.dcm` DICOM imaging studies & additional scan uploads. | Must support larger study uploads and PDF + DICOM links per study. |
| **Doctor Consultations & Visit History** | Powers Doctor `New Consultation` modal, Patient `Doctor Profile -> Visit History` timeline (`VIS-*`), and `Clinical Follow-up` plan cards. | Zero visit/follow-up endpoints exist today. |
| **Multi-Item Rx & Partial Dispensing** | Pharmacists review `Incoming Prescriptions` (`Pending` / `Partially Dispensed` / `Completed` / `Expired`), dispense partial quantities, exclude unavailable drugs with reason, and record allergy-alert acknowledgments. | Needs itemized dispensing transaction receipts attributed to supervising/dispensing pharmacist. |
| **Pharmacist Workflows & Join Requests** | Dedicated Pharmacist home KPIs, Patient Pharmacy Summary, and `/pharmacist/profile` `Pharmacist Join Requests` tab (`Approve`/`Reject` staff joining pharmacy). | **Needs Confirmation:** Confirm whether Join Requests represent Pharmacy Organization -> Staff approvals or Admin directory verification. |
| **Record Sharing & Expiring Share Links** | Doctor/Patient `Share Record` modal generates expiring links (`24 hours`, `7 days`, `30 days`) with copy/revoke controls. | Needs opaque unguessable tokens, TTL checks (`410` on expiry), and consent scoping. |
| **Immutable Activity / Consent Audit Log** | Tracks who viewed, added, updated, or uploaded records (`reasonForChange`, timestamp, previous/new snapshot) in Patient/Doctor views. | Required by UI designs & Law 151/2020 compliance. |
| **Consent-Scoped AI Assistant & OCR** | Doctor & Pharmacist `AI Medical Assistant` answers questions using **strictly consented** records with citations; `OCR` parses uploaded prescriptions/reports. | Must never surface unconsented records in AI responses. |
| **Contact Us & Newsletter Subscribe** | Footer `Subscribe` form and `/contact` inquiry form (`name, email, role, subject, message` -> `Admin@pulseideg.com`). | Currently static client-side confirmation only. |

---

## 5. Important API and Data Improvements

- **Narrow DTOs Missing Clinical Detail:** `AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`, `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`, `OTC`, and `Requests` need domain expansion to carry real Figma fields rather than single `name`/`description`/`results` text blobs.
- **Misplaced / Copy-Pasted Columns:** Remove `pharmacyName`, `pharmacyDescription`, and `pharmacyDoctorName` from `MedicalDiagnoses` and `MedicalHistory`. Replace `doctorId` on `OTC` with `pharmacistId`. Standardize `PastMedicalHistory.userId` -> `patientId` and fix typos (`relationShip`, `Citys`, `PatientsRequetsApprove`, `AuthenticatUser`, `"Sucsess"`).
- **Redundant & Overlapping Endpoints to Retire/Consolidate:**
  - Retire 3 duplicate login aliases (`POST /api/v1/Patient/Login`, `/api/Patient`, `/api/Users`) in favor of `POST /api/v1/Users/Login` (and delete `AuthenticatUser`).
  - Consolidate signup around `Registration/Registration` (lock down `Patient/Create` & `Doctor/Create` or fix server-side `Id` generation) and separate Pharmacist (`TypeId=3`) from `DoctorAndPharmacy`.
  - Merge `PastMedicalHistory` (`500`) and `MedicalHistory` (`403`) into one clean entity; replace `GET PatientsRequetsApprove` with `POST` transition routes; lock lookup `Create/Update/Delete` routes to Admin only.
- **Missing Search, Filter, Pagination & Sorting:** Fix ignored `Filter.PatientId`, `Filter.StateId`, `Filter.CountryId` predicates and `pageNumber: 0, pageSize: 0` bugs. Guard `OrderByValue` against empty array `500` crashes (prefer safe whitelisted `sortBy`/`sortDir` query params). Add search (National ID / Pulse ID / Name / Rx ID), date-range presets, and status tab filters (`Pending`, `Partial`, `Completed`, `Expired`).
- **Inconsistent HTTP Status Codes & Error Envelopes:** Missing `getById` records must return `404` (instead of `200 { data: null }`); failed logins must return `401` (not HTTP `400 { code: 404 }`); duplicate registrations must return `409` (not `200`); `500` crashes should return clean structured JSON envelopes.

---

## 6. Priority Checklist

### P0 — Security and Immediate Blockers
- [ ] **Enable CORS** across allowed frontend domains (`localhost:3000`, `pulseideg.com`, Cloud Run frontend) before Auth middleware (`BCR-001`).
- [ ] **Delete `/api/Patient/AuthenticatUser`** unauthenticated Admin backdoor (`BCR-002`).
- [ ] **Enforce `[Authorize]` & IDOR Ownership/Consent** on all protected `GetAll`, `getById`, `DashBoard`, and write endpoints—return `401` on missing/invalid JWTs (`BCR-003`).
- [ ] **Strip `password` fields** from all API responses (`Registration`, `GetAll`, `getById`) and verify non-plaintext password storage (`BCR-004`).
- [ ] **Fix JWT claims & login identity fields** (`sub`, `role`, `iss`, `aud` claims; non-null `email`/`userName`; `401` error mapping) (`BCR-004`).
- [ ] **Fix Registration `500` crashes** (binary file uploads `MedicalLicense`/`ProfessionalID` and seeded `GenderTypeId`/`BloodTypeId` FKs) + return `409` on duplicate accounts (`BCR-004`/`BCR-005`).
- [ ] **Fix `Update` nulling `userId`** on `Patient/Update` and `Doctor/Update` (`BCR-005`).
- [ ] **Fix unhandled HTTP `500` crashes** in `EmergencyContact/Create`, `PastMedicalHistory/Create`, `DashBoard/GetDoctorsDashBoard`, and `OrderByValue: []` (`BCR-006`).

### P1 — Core Application Functionality
- [ ] **Seed missing lookups** (`BloodType` + `GET /api/v1/BloodType/GetAll`, `GenderType`, `Countries`, `27` Egyptian `States`, `Citys`, `RequestsStatusType` `1..5`) and delete dummy `"string"` records (`BCR-008`).
- [ ] **Fix broken query filters & zeroed pagination** (`Filter.PatientId`, `Filter.DoctorId`, `Filter.StateId`, `Filter.CountryId`, `TypeId` filtering on `Patient/GetAll` vs `Doctor/GetAll`) (`BCR-007`).
- [ ] **Fix `403` block on verified Doctor & Pharmacist JWTs** across `Requests`, `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`, and `OTC` (`BCR-009`).
- [ ] **Fix server-side GUID generation** (`Patient/Create`, `Doctor/Create` or retire duplicates) & standardize `404` / delete envelopes (`BCR-011`/`BCR-012`).
- [ ] **Implement secure File/Document Upload & Download service** (for KYC licenses & clinical PDF/DICOM attachments) `[PROPOSED]`.
- [ ] **Implement SMS OTP Send/Verify** + Forgot/Reset Password `[PROPOSED]`.
- [ ] **Upgrade `Requests` consent workflow** (`permissionLevel`, `requestedCategories[]`, `approvedCategories[]`, `expiresAt`, `rejectionReason`, replace `GET PatientsRequetsApprove` with `POST /approve`, `/reject`, `/revoke`) and enforce consent checks across clinical reads/writes (`BCR-010`).

### P2 — Medical and Pharmacy Workflows
- [ ] **Expand Medical Info DTOs** (`AllergyMenu`, `ChronicDiseases`, `CurrentMedications`, `PreviousSurgicalProcedures`, `EmergencyContact`).
- [ ] **Upgrade clinical record schemas** (`LabTests` biomarker panels, `RadiologyTests` modality/findings/DICOM links, `MedicalDiagnoses` ICD-10 without `pharmacy*`, consolidated `MedicalHistory`).
- [ ] **Upgrade Prescriptions & Dispensing** (1 Rx header -> N medication line items, Rx expiry/status, partial dispensing receipts, allergy-interaction alert acknowledgment, `OTC` `pharmacistId` + counseling fields).
- [ ] **Implement Consultations (`VIS-*`), Clinical Follow-ups & Audit Logs** `[PROPOSED]`.
- [ ] **Fix Doctor Dashboards & Build Pharmacist Dashboards** (privacy-safe `GetPatients` search, safe empty-state stats instead of `null`, Pharmacist overview/patient summary/Rx queue, plus Pharmacist Join Requests after confirmation).
- [ ] **Implement Temporary Expiring Share Links** (`24h` / `7d` / `30d` TTL + revoke) `[PROPOSED]`.

### P3 — Additional Product Capabilities
- [ ] **Consent-Scoped AI Medical Assistant** (RAG constrained strictly to active patient consent + source citations) `[PROPOSED]`.
- [ ] **Prescription / Lab Document OCR** `[PROPOSED]`.
- [ ] **Public Contact Us & Newsletter Subscriptions** (forwarding/storing inquiries cleanly) `[PROPOSED]`.
- [ ] **API & Swagger Cleanup** (retire duplicate login/history endpoints, add typed `200` Swagger schemas, `lang` error localization).

---

## 7. What We Need From the Backend Developer

Before scheduling live frontend integration, please review this checklist and reply with the following confirmations and deliverables:

- [ ] **Issue-by-Issue Triage:** Review Sections `2`–`6` and mark each item as **Already Fixed**, **In Progress (with target milestone)**, or **Still Pending**.
- [ ] **Business Decisions Needed:** Confirm design/domain intent on: (1) `Pharmacist Join Requests` (branch staff vs admin onboarding), (2) unified Phone/Email login rules per role, (3) Patient vs Doctor permissions on `MedicalHistory` edits, and (4) `ChronicDiseases` telemetry reading fields.
- [ ] **Approved Contracts for New Endpoints:** Provide final route names and JSON schemas for any `[PROPOSED]` endpoints (OTP, `BloodType`/`GenderType`, Files, Consultations, Dispensing, Pharmacist Dashboard, Share Links, AI/OCR, Contact/Newsletter).
- [ ] **Updated OpenAPI / Swagger (`/swagger/v1/swagger.json`):** Include typed `200` response models, clean auth annotations, and deprecated markers on retired routes.
- [ ] **Working Staging Environment:** Live HTTPS staging API with CORS enabled for `localhost:3000`, `pulseideg.com`, and Cloud Run frontend, seeded non-dummy geo/reference data, and durable file storage configured.
- [ ] **Verified Test Accounts & Role Matrix:** Confirm working credentials and approved verification status (`TypeId` `1`, `2`, and `3`) for Patient, Doctor, and Pharmacist QA—plus the staging OTP bypass/sandbox rule.
- [ ] **Milestone Ready Sign-Off:** Notify the frontend team after **`P0`** (unblocks auth/CORS), **`P1`** (unblocks profiles, medical info, lookups, consent), and **`P2`** (unblocks full Doctor & Pharmacist workflows) are deployed so integration can proceed cleanly in batches.

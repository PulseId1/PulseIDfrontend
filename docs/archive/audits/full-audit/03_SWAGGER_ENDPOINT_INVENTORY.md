# 03 — Live Swagger / OpenAPI Endpoint Inventory

**Specification Source:** `https://pulseid-api-566271518532.europe-west1.run.app/swagger/v1/swagger.json`
- **API Title & Version:** `Clincs Plus API V1` (`v1`, `OpenAPI 3.0.1`)
- **Total Counts:** **127 Paths**, **127 Operations**, **22 Tags (Controllers)**, **24 Component Schemas**
- **Global Spec Gaps Found:**
  1. **Zero HTTP `200` Response Schemas:** `0 / 127` operations document any response payload schema in Swagger (`responses["200"]` has no `content` block anywhere). Actual envelope observed at runtime is `{ code: number, data: T | { pageNumber, pageSize, totalCount, totalCountNew, result: T[] } }` (and bare JWT string on `/api/Patient/AuthenticatUser`, bare `{ type, title, status, errors }` RFC9110 ValidationProblem on `400`).
  2. **Misleading Security Annotations:** `127 / 127` operations declare `security: [{"bearer": []}]` globally — including public `/api/v1/Users/Login` and `/api/v1/Registration/Registration` — whereas runtime enforcement omits `[Authorize]` on all `GetAll` / `getById` read endpoints AND on `AllergyMenu`/`ChronicDiseases`/`CurrentMedications`/`PreviousSurgicalProcedures`/`Patient` writes!
  3. **Verb Naming Anti-Pattern:** Deletes and updates use `POST` (`/Update`, `/delete`, `/DeleteList`) rather than RESTful `PUT`/`PATCH`/`DELETE`, and `DashBoard/PatientsRequetsApprove` mutates database state over **`HTTP GET`**.

---

## Complete Inventory by Swagger Category (22 Tags / 127 Operations)

### 1. Authentication & User Accounts

| Tag | Method & Path | Params / Content-Type & Schema | Frontend Usage |
| :--- | :--- | :--- | :--- |
| `Registration` (1) | `POST /api/v1/Registration/Registration` | `header:lang`; **`multipart/form-data`**: `NameAr, NameEn, BirthDate, GenderTypeId, TypeId, Email, NationalId, Address, Phone, BloodTypeId, CountryId, CityId, StateId, UserName, Password, MedicalLicense(file), ProfessionalID(file)` | **UNUSED** by frontend |
| `Users` (2) | `POST /api/v1/Users/Login` | `header:lang`; **`application/json` `LoginParamterDTO`**: `loginType, userName, password` | **USED** (bugs: omits `loginType`) |
| `Users` | `POST /api/Users` | Same `LoginParamterDTO` | **UNUSED** (redundant alias) |
| `Patient` (9) | `POST /api/v1/Patient/Login` | Same `LoginParamterDTO` | **UNUSED** (redundant alias) |
| `Patient` | `POST /api/Patient` | Same `LoginParamterDTO` | **UNUSED** (redundant alias) |
| `Patient` | `POST /api/Patient/AuthenticatUser` | `header:lang` (uses query params `userName`, `password` or empty body at runtime!) | **UNUSED** (**CRITICAL SECURITY BACKDOOR**: returns Admin JWT!) |

### 2. Patient & Provider Profile Management

| Tag | Method & Path | Params / Request Schema | Frontend Usage |
| :--- | :--- | :--- | :--- |
| `Patient` | `GET /api/v1/Patient/GetAll` | `PageNumber, PageSize, Filter(UsersFilter), OrderByValue, header:lang` | Wrapped in `PatientService.getPatients()`, unused in UI |
| `Patient` | `GET /api/v1/Patient/getById` | `id*(string), header:lang` | **USED** in `PatientService.getPatientProfile()` |
| `Patient` | `POST /api/v1/Patient/Create` | `UserAddUpdateDTO`: `id, nameAr, nameEn, birthDate, genderTypeId, typeId, email, nationalId, address, phone, bloodTypeId, userName, password, medicalLicenseName, professionalIDName, countryId, cityId, stateId` | **USED** by `AuthService.registerPatient()` (fails `400` without `Id`, sets `userId: null` vs `Registration`) |
| `Patient` | `POST /api/v1/Patient/Update` | `UserAddUpdateDTO` | **USED** in `PatientService.updatePatientProfile()` (wipes `userId: null`!) |
| `Patient` | `POST /api/v1/Patient/delete` | `id*(string), header:lang` | **UNUSED** |
| `Patient` | `POST /api/v1/Patient/DeleteList` | `application/json` untyped body (array of IDs) | **UNUSED** |
| `DoctorAndPharmacy` (6) | `GET /api/v1/Doctor/GetAll` | `PageNumber, PageSize, Filter(UsersFilter), OrderByValue, header:lang` | Wrapped in `Doctor/PharmacistService`, unused in UI |
| `DoctorAndPharmacy` | `GET /api/v1/Doctor/getById` | `id*(string), header:lang` | Wrapped in `Doctor/PharmacistService`, unused in UI |
| `DoctorAndPharmacy` | `POST /api/v1/Doctor/Create` | `multipart/form-data`: `Id, NameAr, NameEn, BirthDate, GenderTypeId, TypeId, Email, Phone, NationalId, Address, BloodTypeId, UserName, Password, StateId, CityId, License, MedicalLicense(file), ProfessionalID(file), MedicalLicenseName, ProfessionalIDName` | **USED** by `DoctorService.registerDoctor()` & `PharmacistService` (broken: `400` without `Id`, `500` on file/FK, `userId: null`) |
| `DoctorAndPharmacy` | `POST /api/v1/Doctor/Update` | **`application/json` `UserAddUpdateDoctorDTO`** (mismatch: includes binary file fields inside JSON schema!) | **UNUSED** (Doctor & Pharmacist profile pages use `localStorage`/static state!) |
| `DoctorAndPharmacy` | `POST /api/v1/Doctor/delete` | `id*(string), header:lang` | **UNUSED** (Doctor & Pharmacist delete buttons are UI-only!) |
| `DoctorAndPharmacy` | `POST /api/v1/Doctor/DeleteList` | `application/json` untyped | **UNUSED** |

### 3. DashBoard & Doctor/Patient Consent Workflow

| Tag | Method & Path | Params / Schema | Frontend Usage |
| :--- | :--- | :--- | :--- |
| `DashBoard` (7) | `GET /api/v1/DashBoard/GetDoctorsDashBoard` | `id*(string), header:lang` | Wrapped in `DashboardService`, **UNUSED in UI** |
| `DashBoard` | `GET /api/v1/DashBoard/GetDoctorsPatientsRequets` | `Id*(string), StatusId*(int), header:lang` | Wrapped in `DashboardService`, **UNUSED in UI** |
| `DashBoard` | `GET /api/v1/DashBoard/DoctorsRequestsStatusTypeCount` | `Id*(string), header:lang` | Wrapped in `DashboardService`, **UNUSED in UI** |
| `DashBoard` | `GET /api/v1/DashBoard/GetDoctorsPatients` | `Id*(string), header:lang` | Wrapped in `DashboardService`, **UNUSED in UI** |
| `DashBoard` | `GET /api/v1/DashBoard/GetPatients` | `SearchWord(string), header:lang` | **USED** in `/doctor/find-patient` |
| `DashBoard` | `GET /api/v1/DashBoard/GetPatientDetailsById` | `Id*(string), header:lang` | Wrapped in `DashboardService`, **UNUSED in UI** |
| `DashBoard` | `GET /api/v1/DashBoard/PatientsRequetsApprove` | `id*(int), StatusId(int), header:lang` | **USED** in `RequestsService.setRequestStatus()` via `useAccessRequests()` |
| `Requests` (6) | `GET /api/v1/Requests/GetAll` | `PageNumber, PageSize, Filter.PatientId, Filter.StatusId, OrderByValue, header:lang` | **USED** in `useAccessRequests()` (without `Filter.PatientId`) |
| `Requests` | `GET /api/v1/Requests/getById` | `id*(int), header:lang` | Wrapped, unused |
| `Requests` | `POST /api/v1/Requests/Create` | `RequestsDTO`: `id, patientId, doctorId, statusId, note, date` | **USED** in `/doctor/find-patient` & `patient-medical-records-workspace.tsx` (hardcoded `doctorId`) |
| `Requests` | `POST /api/v1/Requests/Update` | `RequestsDTO` | Wrapped, unused |
| `Requests` | `POST /api/v1/Requests/delete` | `id*(int), header:lang` | Wrapped, unused |
| `Requests` | `POST /api/v1/Requests/DeleteList` | `application/json` untyped | **UNUSED** |
| `RequestsStatusType` (6) | `GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList` | `RequestsStatusTypeDTO`: `id, nameAr, nameEn` | Only `GetAll` wrapped in `RequestsService`, unused in UI |

### 4. Personal Medical Info & Emergency Contacts (`6` Controllers × `6` CRUD Ops = `36` Endpoints)

Every controller below exposes the exact 6-operation CRUD pattern (`GetAll`, `getById?id=int`, `POST Create`, `POST Update`, `POST delete?id=int`, `POST DeleteList`):

| Tag | Filter Params on `GetAll` | DTO Schema & Fields | Frontend Usage |
| :--- | :--- | :--- | :--- |
| `AllergyMenu` (6) | `Filter.PatientId` | `AllergyMenuDTO`: `{ id, name, patientId, date }` | Wrapped in `MedicalService` (`GetAll, Create, delete` only) — **unused in UI**! |
| `ChronicDiseases` (6) | `Filter.PatientId` | `ChronicDiseasesDTO`: `{ id, name, patientId, date }` | Wrapped in `MedicalService` (`GetAll, Create, delete` only) — **unused in UI**! |
| `CurrentMedications` (6) | `Filter.PatientId` | `CurrentMedicationsDTO`: `{ id, patientId, name, date }` | Wrapped in `MedicalService` (`GetAll, Create, delete` only) — **unused in UI**! |
| `PastMedicalHistory` (6) | `Filter.PatientId` | `PastMedicalHistoryDTO`: `{ id, name, userId, date }` (**uses `userId`, NOT `patientId`!**) | Wrapped in `MedicalService` (`GetAll, Create` only) — **unused in UI**! |
| `PreviousSurgicalProcedures` (6) | `Filter.PatientId` | `PreviousSurgicalProceduresDTO`: `{ id, name, patientId, date }` | Wrapped in `MedicalService` (`GetAll, Create` only) — **unused in UI**! |
| `EmergencyContact` (6) | `Filter.PatientId` | `EmergencyContactDTO`: `{ id, patientId, name, phoneNumber, relationShip, date }` | Wrapped in `EmergencyContactService` (`GetAll, getById, Create, Update, delete`) — **unused in UI**! |

### 5. Clinical Records, Diagnostics & Pharmacy (`6` Controllers × `6` CRUD Ops = `36` Endpoints)

Each exposes `GetAll` (`Filter.PatientId`, `Filter.DoctorId`), `getById?id=int`, `POST Create`, `POST Update`, `POST delete?id=int`, `POST DeleteList`:

| Tag | DTO Schema & Exact Fields | Frontend Usage |
| :--- | :--- | :--- |
| `LabTests` (6) | `LabTestsDTO`: `{ id, patientId, doctorId, name, description, note, results, statusId, labName, labDescription, labDoctorName, date }` | Read in Patient (`records`, `doctor-view`), Created in Doctor (`patient-medical-records-workspace.tsx` with hardcoded `doctorId`) |
| `RadiologyTests` (6) | `RadiologyTestsDTO`: `{ id, patientId, doctorId, name, description, note, results, statusId, radiologyCenterName, radiologyDescription, radiologyDoctorName, date }` | Read only in Patient `/patient/records` (`use-medical-records.ts`). **Doctor Create unused**! |
| `MedicalDiagnoses` (6) | `MedicalDiagnosesDTO`: `{ id, patientId, doctorId, name, description, note, results, statusId, pharmacyName, pharmacyDescription, pharmacyDoctorName, date }` (**copy-paste `pharmacy*` fields!**) | Read only in Patient `/patient/records`. **Doctor Create unused**! |
| `MedicalHistory` (6) | `MedicalHistoryDTO`: `{ id, patientId, doctorId, name, description, note, results, statusId, pharmacyName, pharmacyDescription, pharmacyDoctorName, date }` (**copy-paste `pharmacy*` fields + duplicates `PastMedicalHistory`!**) | **COMPLETELY UNUSED** by frontend |
| `Prescription` (6) | `PrescriptionDTO`: `{ id, patientId, doctorId, name, description, note, results, date }` (**no status, no expiry, no multi-medication array, no pharmacist fields!**) | Read in Patient (`records`, `doctor-view`) & Pharmacist `/prescriptions`; Created in Doctor `/doctor/patient/[id]` |
| `OTC` (6) | `OTCDTO`: `{ id, patientId, doctorId, name, description, note, results, statusId, pharmacyName, pharmacyDescription, pharmacyDoctorName, date }` (note uses `doctorId` for pharmacist) | Read in Patient `/records`; Created in Pharmacist `/pharmacist/otc` (with hardcoded `"PT-10482"` / `"phm-current"`) |

### 6. Geographical Reference Lookups (`3` Controllers × `6` CRUD Ops = `18` Endpoints)

| Tag | Operations | DTO Schema | Frontend Usage |
| :--- | :--- | :--- | :--- |
| `Countries` (6) | `GetAll`, `getById`, `Create`, `Update`, `delete`, `DeleteList` | `CountriesDTO`: `{ id, nameAr, nameEn }` | **COMPLETELY UNUSED** by frontend |
| `States` (6) | `GetAll(Filter.CountryId)`, `getById`, `Create`, `Update`, `delete`, `DeleteList` | `StatesDTO`: `{ id, nameAr, nameEn }` | Only `GetAll` used in `ReferenceService` |
| `Citys` (6) | `GetAll(Filter.StateId)`, `getById`, `Create`, `Update`, `delete`, `DeleteList` | `CitysDTO`: `{ id, nameAr, nameEn, stateId }` | Only `GetAll` used in `ReferenceService` |

### 7. Non-Existent Backend Endpoints Expected by Frontend or Figma
- **`GET /api/v1/BloodType/GetAll`** — Called in `ReferenceService.getBloodTypes()`, returns **`404 Not Found`**.
- **Gender Lookup (`GenderType`)** — Referenced as FK `GenderTypeId` on User/Registration (`500` crash if `1`), no controller exists.
- **SMS OTP Send & Verify** — Required by `/auth/register` & `/auth/verify` (`116:903`, `116:1127`), no endpoints exist.
- **Prescription & Report OCR / AI Medical Assistant (RAG) / File Attachment / DICOM Storage** — Required across Patient, Doctor & Pharmacist Figma designs, zero endpoints exist.
- **Newsletter Subscription / Public Contact Form / Pharmacist Join Requests / Clinical Visits & Consultations / Dispensing Transactions & Partial Fills / Drug-Interaction Engine / Activity Feed & Telemetry** — Required by Figma, zero endpoints exist.

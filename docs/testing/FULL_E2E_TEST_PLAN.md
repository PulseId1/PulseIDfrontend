# PulseID — Full Live End-to-End Test Plan

**Date:** `2026-12-29`  
**Frontend:** Next.js `16.4.6` (App Router) at `http://localhost:3099` (`NEXT_PUBLIC_API_BASE_URL` → live Cloud Run)  
**Backend Baseline:** `https://pulseid-api-566271518532.europe-west1.run.app` · OpenAPI `v1` (`208` paths, `201` schemas) · `GET /api/v1/Health` → `200 OK` (`database: true`)  
**Canonical Figma:** `F-Pulse-ID` (`vKlQgpBzbeZrrwZOMhs9cG`) — Patient `353:11437`, Doctor `353:11434`, Pharmacist `609:3674`, AI `1251:7491`  
**Dedicated Test Accounts (`.env.test` — credentials never recorded here):**
- Patient (`typeId: 1`): `qa-patient@example.test` *(local `.env.test`)*
- Doctor (`typeId: 2`): `qa-doctor@example.test` *(local `.env.test`)*
- Pharmacist (`typeId: 3`): `qa-pharmacist@example.test` *(local `.env.test`)*

---

**Status Note (`2026-12-29`):** Execution complete — see [`FULL_E2E_EXECUTION_REPORT.md`](./FULL_E2E_EXECUTION_REPORT.md), [`CROSS_ROLE_WORKFLOWS.md`](./CROSS_ROLE_WORKFLOWS.md), and [`FIGMA_IMPLEMENTATION_GAP_REPORT.md`](./FIGMA_IMPLEMENTATION_GAP_REPORT.md) for live HTTP statuses, record IDs, and evidence.

## 1. Complete Route Inventory (`48` `page.tsx` Routes)

| Group | Routes | Live Mode Access |
| :--- | :--- | :--- |
| **Public (8)** | `/`, `/about`, `/awards`, `/contact`, `/data-protection`, `/privacy`, `/spark`, `/terms` | Public |
| **Auth (7)** | `/auth`, `/auth/info`, `/auth/login`, `/auth/register`, `/auth/register/info`, `/auth/role`, `/auth/verify` | Public |
| **Patient (14)** | `/patient`, `/patient/profile`, `/patient/profile/edit`, `/patient/medical-info`, `/patient/records`, `/patient/access-requests`, `/patient/access-requests/history`, `/patient/doctors`, `/patient/doctor`, `/patient/doctor/[id]`, `/patient/doctors/[id]`, `/patient/pharmacist/[id]`, `/patient/pharmacists/[id]`, `/patient/ai` | `typeId: 1` |
| **Doctor (7)** | `/doctor`, `/doctor/profile`, `/doctor/find-patient`, `/doctor/access-requests`, `/doctor/patient/[id]`, `/doctor/patients/[id]`, `/doctor/ai` | `typeId: 2` |
| **Pharmacist (10)** | `/pharmacist`, `/pharmacist/profile`, `/pharmacist/patient`, `/pharmacist/patient/[id]`, `/pharmacist/access-requests`, `/pharmacist/prescriptions`, `/pharmacist/dispense`, `/pharmacist/otc`, `/pharmacist/activities`, `/pharmacist/ai` | `typeId: 3` |
| **Admin / Shared AI (2)** | `/admin/ai`, `/ai/safety-states` | Blocked for non-admin in prod (`/admin/ai`); RoleGuard (`/ai/safety-states`) |

---

## 2. Feature & Workflow Test Matrix

### A. Authentication, Session & Security (`AUTH-*`)

| Test ID | Role | Route / Component | Action | API Endpoint & Method | Permission | Expected Backend & UI Outcome | Initial Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `AUTH-01` | All | `/auth/login` → `/auth/verify` | Email login + fresh OTP verify | `POST /api/v1/Users/Login`, `POST /api/v1/Users/SignIn`, `GET /api/v1/Users/Me` | Public | `200`, JWT + refresh issued, redirect to role dashboard | `PENDING` |
| `AUTH-02` | All | Role dashboard | Hard reload session persistence | `GET /api/v1/Users/Me` | Bearer JWT | Stays authenticated; user profile restored | `PENDING` |
| `AUTH-03` | All | API client | Token refresh lifecycle | `POST /api/v1/Users/RefreshToken` | Refresh token | `200`, new access token issued without re-OTP | `PENDING` |
| `AUTH-04` | All | Header Logout | Logout clears session | `POST /api/v1/Users/Logout` | Bearer JWT | Redirects to `/`, protected routes redirect away | `PENDING` |
| `AUTH-05` | Unauth/Non-admin | `/admin/ai`, `/ai/safety-states` | Guard enforcement in prod build | None (client guard) | Admin only / Auth | Unauth redirected; non-admin blocked; 0 prod Demo buttons | `PENDING` |

### B. Patient Workflows & Synthetic Data (`PAT-*`)

| Test ID | Route | Action | API Endpoint & Method | Expected Outcome | Initial Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `PAT-01` | `/patient/profile`, `/patient/profile/edit` | View, edit, validate & persist profile (`O+`, address, birthDate, gender) | `GET /api/v1/Patient/getById`, `POST /api/v1/Patient/CompleteProfile` / `Update` | `200`, persists after reload; empty required fields blocked | `PENDING` |
| `PAT-02` | `/patient/profile/edit` | Profile image upload (synthetic PNG) | `POST /api/v1/Account/ProfileImage` | Re-test `BE-STR-01` (`200` vs `500`); surface error honestly if failed | `PENDING` |
| `PAT-03` | `/patient/medical-info` | Allergies CRUD (`Penicillin`, `Sulfa Drugs` + temp delete test) | `POST/GET/PUT/POST-delete /api/v1/AllergyMenu/*` | Create/Edit/Delete persisted across reload & `/patient` dashboard | `PENDING` |
| `PAT-04` | `/patient/medical-info` | Chronic Diseases CRUD (`Type 2 Diabetes`, `Essential Hypertension` + temp delete test) | `POST/GET/PUT/POST-delete /api/v1/ChronicDiseases/*` | Create/Edit/Delete persisted; `ClinicalStatus` validated | `PENDING` |
| `PAT-05` | `/patient/medical-info` | Current Medications CRUD (`Metformin 500 mg`, `Lisinopril 10 mg`) | `POST/GET /api/v1/CurrentMedications/*` (verify Swagger path) | Persisted across reload | `PENDING` |
| `PAT-06` | `/patient/medical-info` | Past Medical History CRUD (`Childhood Asthma`, `Vitamin D Deficiency`) | `POST/GET/PUT/POST-delete /api/v1/PastMedicalHistory/*` | Persisted across reload | `PENDING` |
| `PAT-07` | `/patient/medical-info` | Surgeries CRUD (`Laparoscopic Appendectomy`) | `POST/GET/PUT/POST-delete /api/v1/PreviousSurgicalProcedures/*` | Persisted across reload with facility/surgeon/notes | `PENDING` |
| `PAT-08` | `/patient/records` | Lab Test, Radiology, Diagnosis, Prescription CRUD | `LabTests/*`, `RadiologyTests/*`, `MedicalDiagnoses/*`, `Prescription/*` | Synthetic records created, visible, persisted on reload | `PENDING` |
| `PAT-09` | `/patient/records` | Attachment upload (PDF/PNG), invalid MIME, oversize, GetAll/Download/Delete | `POST /api/v1/Attachments/Upload`, `GetAll`, `Download`, `delete` | Re-test `BE-STR-02`; client validation rejects invalid types | `PENDING` |
| `PAT-10` | `/patient/access-requests`, `/history` | View incoming requests, Approve, Reject, Revoke | `GET /api/v1/DashBoard/GetPatientsRequets`, `POST /api/v1/Requests/Update` | Transitions persisted & reflected across roles | `PENDING` |
| `PAT-11` | `/patient/doctors`, `/patient/doctor/[id]` | Browse directory & doctor detail | `GET /api/v1/Doctor/GetAll`, `Doctor/getById` | Directory loads real doctors cleanly | `PENDING` |
| `PAT-12` | `/patient/ai`, `AIAssistantModal` | Live AI chat & session history | `POST /api/v1/AI/Chat`, `GET /api/v1/AI/Sessions/*` | Real response, `status`/`sources`/`warnings` rendered, disclaimer shown | `PENDING` |
| `PAT-13` | `UploadPrescriptionModal`, `/patient/ai` | OCR scan, `ocrError` guard, review checkbox, `ConfirmAndSave` | `POST /api/v1/OCR/ScanPrescription`, `POST /api/v1/OCR/ConfirmAndSave` | Save disabled on `ocrError` & unchecked review; no auto-save | `PENDING` |
| `PAT-14` | Header Notifications & Settings/i18n | Bell count/list, EN↔AR/RTL switch, mobile `390px` | `GET /api/v1/Notifications/*` | Honest unread count, zero overflow, proper RTL mirroring | `PENDING` |

### C. Doctor Workflows (`DOC-*`)

| Test ID | Route | Action | API Endpoint & Method | Expected Outcome | Initial Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `DOC-01` | `/doctor`, `/doctor/profile` | Profile retrieval, edit, `verificationStatusId` display | `GET /api/v1/Doctor/getById`, `POST /api/v1/Doctor/Update` | Persisted; unverified badge matches `verificationStatusId: 1` | `PENDING` |
| `DOC-02` | `/doctor/find-patient`, `/doctor/patient/[id]` | Lookup Patient & verify pre-consent `403` block | `GET /api/v1/Patient/getById`, `AllergyMenu/GetAll` | Pre-consent reads return `403`; UI shows locked/request-access state | `PENDING` |
| `DOC-03` | `/doctor/find-patient`, `/doctor/access-requests` | Request scoped patient access (`categories`, `permissionLevel`) | `POST /api/v1/Requests/Create` | Request created (`statusId: 1`), visible on Patient & Doctor sides | `PENDING` |
| `DOC-04` | `/doctor/patient/[id]` | Post-approval scoped reads across categories | `Patient/getById`, `AllergyMenu`, `ChronicDiseases`, `PastMedicalHistory`, `PreviousSurgicalProcedures`, `LabTests`, `RadiologyTests`, `MedicalDiagnoses`, `Prescription` | Authorized categories return `200` with Patient data; unrequested categories return `403` | `PENDING` |
| `DOC-05` | `/doctor/patient/[id]` | Clinical writes (Consultation, Diagnosis, Allergy, History, Surgery) | `Consultation/Create`, `MedicalDiagnoses/Create`, `AllergyMenu/Create`, etc. | Verify `200` vs `403` (`BE-PERM-01` / `verificationStatusId=1`); verify provenance | `PENDING` |
| `DOC-06` | `/doctor/patient/[id]` | Create synthetic prescription | `POST /api/v1/Prescription/Create` | Verify `200` vs `403`; check Patient & Pharmacist visibility | `PENDING` |
| `DOC-07` | `/doctor/ai` | Live Doctor AI workbench with `patientId` & consent check | `POST /api/v1/AI/Chat` | Sends `patientId`/`sessionId`, no hardcoded consent expiry, no silent record writes | `PENDING` |

### D. Pharmacist Workflows (`PHM-*`)

| Test ID | Route | Action | API Endpoint & Method | Expected Outcome | Initial Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `PHM-01` | `/pharmacist`, `/pharmacist/profile` | Profile retrieval, edit, `verificationStatusId` display | `GET /api/v1/Pharmacist/getById`, `POST /api/v1/Pharmacist/Update` | Persisted; unverified badge matches `verificationStatusId: 1` | `PENDING` |
| `PHM-02` | `/pharmacist/patient`, `/pharmacist/access-requests` | Lookup Patient, verify pre-consent `403`, send access request | `POST /api/v1/Requests/Create`, `Pharmacy/PatientSummary` | Pre-consent blocked (`403`); request reaches Patient | `PENDING` |
| `PHM-03` | `/pharmacist/patient/[id]` | View permitted vs restricted patient categories (allergies, meds, Rx) | `Pharmacy/PatientSummary`, `AllergyMenu`, `Prescription`, etc. | Permitted categories visible; unauthorized remain `403` | `PENDING` |
| `PHM-04` | `/pharmacist/prescriptions`, `/pharmacist/dispense` | Incoming Rx list, full/partial dispense, exclusions, edge cases | `GET /api/v1/Pharmacy/IncomingPrescriptions`, `POST /api/v1/Pharmacy/Dispense` | Real status transitions persisted & reflected across roles | `PENDING` |
| `PHM-05` | `/pharmacist/otc`, `/pharmacist/activities` | Create OTC dispensing record & verify activity history | `POST /api/v1/Pharmacy/OTC`, `GET /api/v1/Pharmacy/OTCHistory` | Persisted in `/pharmacist/activities` & Patient pharmacy history | `PENDING` |
| `PHM-06` | `/pharmacist/ai` | Live Pharmacist AI safety gate with `patientId` & OCR scan | `POST /api/v1/AI/Chat`, `POST /api/v1/OCR/ScanPrescription` | Real status/warnings shown; unverified AI separated from verified backend data | `PENDING` |

### E. Cross-Role Integration Scenarios (`XROLE-*`)

| ID | Scenario |
| :--- | :--- |
| `XROLE-1` | Doctor requests access → Patient approves → Doctor reads authorized records |
| `XROLE-2` | Doctor adds authorized synthetic clinical record → Patient sees it → Pharmacist sees only permitted fields |
| `XROLE-3` | Doctor creates prescription → Patient views it → Pharmacist retrieves & dispenses → Doctor & Patient see updated status |
| `XROLE-4` | Patient adds allergy → Doctor & Pharmacist view it (where permitted) → Safety/AI reflects it |
| `XROLE-5` | Patient records medical history & surgery → Doctor views & acts → Patient sees changes |
| `XROLE-6` | Patient uploads synthetic OCR prescription → reviews & confirms → persists → Doctor & Pharmacist scoped visibility |
| `XROLE-7` | Patient rejects second request + revokes Doctor access → Doctor loses access (`403`, no stale UI exposure) → **Re-grant active Doctor & Pharmacist access for final populated demo state** |

---

## 3. Dependencies & Known Baseline Findings
- **Historical `BE-01` (`BE-AUTH-02`, Email OTP `503`):** **VERIFIED FIXED LIVE** (`2026-12-29` `Login`, `ResendOTp`, and `SignIn` returned `200 OK` for all 3 accounts).
- **Historical `BE-03` (`BE-STR-01/02`, storage `500`):** **VERIFIED FIXED LIVE** (`ProfileImage`, `Attachments/Upload`, `GetAll`, `Download` all `200 OK`, `.txt` rejected `400`).
- **Historical `BE-04` (`BE-PERM-01`, Doctor write `403`):** **VERIFIED FIXED LIVE** (`Consultation/Create`, `MedicalDiagnoses/Create`, `Prescription/Create` all `200 OK` with full consent).
- **Historical `BE-02` (`https://pulseideg.com` CORS):** **STILL OPEN** (empty `ACAO` for prod domain & `:3099`).
- **Upstream AI/OCR (`2026-12-29`):** **LIVE `503`** on `AIAssistant/Chat` and `OCR/ScanPrescription`, returning Arabic error text despite `lang: en`.
- **Registration Profile Photo (`PD-08`):** Tracked in `FIGMA_IMPLEMENTATION_GAP_REPORT.md` — Figma `116:1028` & `353:9772` omit it; Swagger `Registration` accepts optional `ProfileImage`.

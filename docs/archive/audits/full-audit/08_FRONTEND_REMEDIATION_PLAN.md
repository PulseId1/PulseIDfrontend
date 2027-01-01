# 08 — Frontend Remediation Plan

Even after backend blockers are resolved (and for issues already solvable purely on the frontend), the React / Next.js frontend requires targeted remediation to eliminate silent mocks, broken contracts, hardcoded IDs, and inconsistent state management.

---

## Part A: Purely Frontend Fixes (Can Be Fixed Immediately Without Waiting on Backend)

### 1. Authentication & Login Contract Fixes (`P0`)
- **`src/lib/api/auth-service.ts` (`AuthService.login`):**
  - Include `loginType` in `POST /api/v1/Users/Login` payload (`1` Patient, `2` Doctor, `3` Pharmacist), derived explicitly from a Role Selector in `LoginForm.tsx` (NOT solely from `?role=` URL parameter defaulting to `"patient"`!).
  - Notice backend expects **Phone** when `loginType=1` and **Email** when `loginType=2/3` — automatically select/enforce matching identifier input or hint in `LoginForm.tsx` based on selected role!
  - Extract user ID from **`data.userId`** (and **`data.id`**, **`data.nameEn`**, **`data.nameAr`**) — NOT `dataObj.user?.id` (`data.user` does not exist in backend responses!) — and persist `AUTH_USER_ID_KEY` and display name in `AuthContext` so `Header.tsx` displays the real clinician/patient name instead of a raw UUID.
- **`src/lib/api/auth-service.ts` + `PatientRegisterForm.tsx` + `DoctorRegisterForm.tsx`:**
  - Switch live registration endpoint from `/api/v1/Patient/Create` & `/api/v1/Doctor/Create` to **`POST /api/v1/Registration/Registration`** (`multipart/form-data`), passing real user-entered `BirthDate` (not hardcoded `"1994-05-12T00:00:00.000Z"`!).
  - Temporarily omit unseeded `GenderTypeId` / `BloodTypeId` until `BCR-003` is deployed so patient/doctor registrations do not crash `500`.
- **`src/features/auth/components/PharmacistRegisterForm.tsx`:**
  - Replace the static "Registration Specification In Progress" screen with a complete Pharmacist registration form (same personal, email, password, National ID, location, Pharmacy License no., document upload inputs) wired cleanly to `/api/v1/Registration/Registration` (`TypeId=3`).
- **`src/features/auth/components/RegisterEntryForm.tsx`:**
  - Guard `DemoService.isPhoneRegistered(cleanPhone)` so it ONLY runs when user explicitly picks Demo mode, never blocking real registration.

### 2. Default Mode, Error Surfacing & Mock Data Isolation (`P0`/`P1`)
- **Stop Silent Error Swallowing & Fake Success Toasts:**
  - In `doctor/find-patient/page.tsx` (`L160`), `doctor/patient/[id]/page.tsx` (`L777`), `patient-medical-records-workspace.tsx` (`L299, L417`), and `pharmacist/otc/page.tsx` (`L493`), remove `catch { showSuccessToast(...) }` blocks! Display real `ApiError` error banners whenever live requests fail (`403`, `400`, `500`, `401`).
- **Stop Mixing Hardcoded Mock Arrays Into Live User Views:**
  - `src/features/patient/hooks/use-medical-records.ts`: NEVER prepend `[...liveItems, ...DEFAULT_MEDICAL_RECORDS]` in live mode; fetch with `?Filter.PatientId=${userId}`, use `Promise.allSettled` instead of `Promise.all` (so one failed category doesn't discard the rest), and show honest empty states when live results are empty (`0` items). Compute sidebar counts dynamically instead of hardcoded `RECORD_CATEGORIES` counts (`2, 4, 4, 3, 3, 1`).
  - `src/features/patient/hooks/use-access-requests.ts`: Initialize `requests` to `[]` in live mode (NOT `PatientService.getAccessRequests()` demo fixtures!), pass `Filter.PatientId`, `await` status updates cleanly, and only update UI on HTTP `200`.
  - `src/app/doctor/find-patient/page.tsx`: Stop substituting `DEFAULT_PATIENTS` when live search returns empty (`pool = livePatients` in live mode).
  - `src/app/pharmacist/prescriptions/page.tsx`: Stop concatenating `[...livePrescriptions, ...prescriptions]` in live mode.
  - `src/features/patient/hooks/use-patient-profile.ts`: Do NOT force permanent redirect loop to `/patient/profile/edit?first_time=true` based solely on missing `bloodTypeId` while `BloodType` doesn't exist on backend.
- **Explicit Environment Banner / Mode Handling (`LoginForm.tsx`):**
  - Make `"Live Cloud Run API"` vs `"Demo Sandbox"` an intentional, obvious choice (or default to live in production builds via env flag) so QA/users don't accidentally authenticate against `DemoService`.

### 3. Wire Existing Unused API Services to UI Pages (`P1`)
- **Use `MedicalService` (`src/lib/api/medical-service.ts`) in `use-medical-info.ts`:**
  - Instead of calling `PatientService.updatePatientProfile(updated)` (which currently wipes `userId: null` on backend and ignores nested medical items), wire `+Add` to `MedicalService.createAllergy`, `createChronicDisease`, `createMedication`, `createSurgicalProcedure` and add Edit (`Update`) and Delete (`delete`) controls. Fix `PatientHealthInfoModal` `initialData` in `src/app/patient/medical-info/page.tsx:155-170` to bind `profile.birthDate`/`profile.bloodType` and update React state in demo mode.
- **Use `EmergencyContactService` (`src/lib/api/emergency-contact-service.ts`) in `use-patient-profile.ts`:**
  - Route Add/Edit/Delete emergency contacts to `EmergencyContactService` once `BCR-005` fixes the backend `500` error, instead of sending them inside `Patient/Update` (which strips them).
- **Wire Unused Doctor APIs & Fix Hardcoded IDs:**
  - Pass real `userId` from `useAuth()` instead of `"doc-current"`, `"doc-sherif"`, `"phm-current"`, `"PT-10482"` across `doctor/find-patient`, `doctor/patient/[id]`, `patient-medical-records-workspace.tsx`, and `pharmacist/otc`.
  - Hydrate `doctor/page.tsx` via `DashboardService.getDoctorDashboard`, `getDoctorRequestCounts`, `getDoctorPatientsRequests`, and `getDoctorPatients` (once backend `500` / `403` issues are resolved).
  - Hydrate `doctor/patient/[id]/page.tsx` patient banner dynamically from `DashboardService.getPatientDetailsById(patientId)` / `PatientService.getById(patientId)` and wire `RadiologyTestsService.create` & `DiagnosesService.create` (currently UI-only!).
  - Wire `doctor/access-requests/page.tsx` to `RequestsService` instead of 100% static state.
  - Wire `doctor/profile/page.tsx` and `pharmacist/profile/page.tsx` to `DoctorService.getById` (plus `Update`/`delete` once `BCR-004` lands) instead of `localStorage`/static cards.
- **Normalize Client-Side `Filter.PatientId` Safety Guard (Defense in Depth):**
  - Until backend `BCR-006` deploys, filter returned `GetAll` arrays strictly by `item.patientId === currentPatientId` on the client too so cross-patient rows leaked by backend filters are never rendered.

### 4. UI / Theme / Copy Consistency (`P2`/`P3`)
- Fix `viewport` in [layout.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/app/layout.tsx#L26-L31) to `colorScheme: "light"`, `themeColor: "#02307D"` to match the light-mode UI.
- Reconcile official email discrepancy (`Admin@pulseideg.com` in [constants.ts](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/constants.ts#L25) / [Footer.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/components/common/Footer.tsx#L221) vs `admin@pulseidegypt.com` in Figma designs).
- Add real portal EN/AR translation dictionaries (beyond `src/features/auth/utils/translations.ts` and `<html dir>` toggling) if Arabic language switching is required for release.
- Connect `UploadReportModal` (`src/features/patient/components/records/upload-report-modal.tsx`) file selection & submission once backend file upload exists.

---

## Part B: Frontend Work Strictly Blocked on Backend Changes

These Figma features **cannot** be completed cleanly in the frontend until the corresponding backend APIs/fixes exist:
1. **Real SMS OTP Registration Verification (`/auth/verify`)** -> Blocked on OTP endpoints.
2. **Doctor & Pharmacist License/ID File Uploads (`/auth/register/info`, `/doctor/profile`, `/pharmacist/profile`)** -> Blocked on fixing Cloud Run `500` upload crash & `Doctor/Update` multipart support (`BCR-003`, `BCR-004`).
3. **Blood Type & Gender Selection Sync (`/patient/profile/edit`, `/auth/register`)** -> Blocked on `BloodType` & `GenderType` endpoints/seeded tables (`BCR-003`, `P1 #1`).
4. **Doctor Clinical Writes (Rx, Lab, Radiology, Diagnosis) & Access Request Creation** -> Blocked on fixing `403 Forbidden` for authenticated Doctor JWTs (`BCR-002`).
5. **Pharmacist Dispensing Workflow (Step 1-2 partial quantities, receipts, OTC persistence) & Dashboard** -> Blocked on fixing `403` for Pharmacist JWTs, itemized Rx dispensing endpoints, & Pharmacist dashboard endpoint (`BCR-002`, `P1 #5`).
6. **Granular Patient Consent (`View` vs `Edit`, per-category scopes, expiry, revocation)** -> Blocked on upgrading `Requests` model & replacing `GET PatientsRequetsApprove` (`P1 #4`).
7. **Rich Clinical Card Metadata (Allergy severity/reaction, Chronic device readings, ICD-10, DICOM/PDF storage, Visits/Consultations, Audit logs)** -> Blocked on schema & storage upgrades (`P1 #3, #6, #7`).
8. **AI Medical Assistant (RAG), Prescription OCR, Pharmacist Join Requests, Share Record Links, Contact Us, Newsletter** -> Blocked on net-new backend endpoints (`P2 #1, #2`, `P3 #4`).
9. **SSR / HTTP-Only Cookie Route Protection (`middleware.ts` / BFF Auth)** -> Requires backend CORS + cookie or Next.js BFF token proxy (`BCR-007`).

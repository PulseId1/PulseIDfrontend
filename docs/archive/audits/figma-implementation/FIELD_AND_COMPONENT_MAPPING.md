# PulseID — Field & Component Mapping (New Figma ↔ Backend ↔ Frontend)

**Figma Source:** `J3PP41Oqdb6Jaw2OgRVAKV` (`F-Pulse-ID--Copy-`)  
**Backend API:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Date:** 2026-12-24

---

## 1. Shared Portal & Shell Components

| Component | File | Figma Nodes | Roles | Key Behaviors |
| :--- | :--- | :--- | :--- | :--- |
| `Header` | [Header.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/components/common/Header.tsx) | `299:4931`, `1041:14437`, `1177:6263` | All 3 | Role-scoped nav; Pharmacist `Dispensing History` updated to `/pharmacist/activities`; EN/AR toggle; live notifications count |
| `MobilePatientHeader` | [mobile-patient-header.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/patient/components/mobile-patient-header.tsx) | Responsive `390px` (no mobile Figma artboard) | Patient | Fixed `FE-RTL-01`: `whitespace-nowrap shrink-0` prevents `"PULSE ID"` 2-line wrap at `390px` AR |
| `PatientInfoCard` | [patient-info-card.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/patient/components/patient-info-card.tsx) | `971:5766`, `583:4970`, `526:10081` | Patient, Doctor | Fixed `FE-RTL-02`: `Pulse ID:` label `whitespace-nowrap shrink-0`, GUID `break-all dir="ltr"`, clean `A+`/`O+` Arabic display via `localizeBloodType` |
| `PharmacistPortalHub` | [pharmacist-portal-hub.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/pharmacist/pharmacist-portal-hub.tsx) | `1177:6735`, `1177:7259`, `1177:7615` | Pharmacist | Breadcrumb + 3-card switcher (`Find Patient`, `Access Requests`, `My Patients`) |
| `PharmacistPatientHubView` | [pharmacist-patient-hub.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/features/pharmacist/pharmacist-patient-hub.tsx) | `1177:6735`, `1177:7000`, `1177:7615` | Pharmacist | Real `PatientService.searchPatients`, inline `Selected patient` + `Request Access` modal (`RequestsService.create`), `My Patients` via `DashboardService.getDoctorsPatients` |

---

## 2. Pharmacist Field Mapping (`609:3674`)

| Screen / Node | Backend DTO & Field | Frontend Property & Component | Type / Validation | API Operation | Notes / Fixes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Profile (`1184:6984`, `1206:21187`) | `nameEn`, `nameAr` | `fullName` (`PersonalContactInfoCards`) | `string` (req) | `GET Doctor/getById`, `POST Doctor/Update` | Now persisted via `onSaveLive` |
| Profile | `birthDate` | `dob` (`<input type="date">`) | `YYYY-MM-DD` (no TZ shift) | `GET/POST Doctor/Update` | Slices ISO prefix directly (`slice(0,10)`) |
| Profile | `genderTypeId` | `gender` (`Male`=`1`, `Female`=`2`) | `int` | `GET/POST Doctor/Update` | Mapped cleanly on load & save |
| Profile | `nationalId` | `nationalId` | `string` | `GET/POST Doctor/Update` | Added to live profile mapping & save |
| Profile | `phone`, `email`, `address` | `contact` / `personal.address` | `string` | `GET/POST Doctor/Update` | Real error surfaced if backend rejects |
| Profile | `pharmacyName`, `clinic_Hospital` | `pharmacyName` (`ProfessionalInfoCard`, banner) | `string` | `GET/POST Doctor/Update` | Added `onSaveLive` (was local-only toast) |
| Profile | `license` | `licenseNumber` (`ProfessionalInfoCard`) | `string` | `GET/POST Doctor/Update` | Persisted on save |
| Profile | `verificationStatusId` | Badge (`ProfileOverviewBanner`, `ProfessionalInfoCard`) | `1`=Pending Review, `2`=Verified | `GET Account/Verification` | Shows real pending state instead of hardcoded Verified |
| Profile | `profileImageUrl` | Avatar upload (`ProfileOverviewBanner`) | `File` (`png/jpeg/webp`) | `POST Account/ProfileImage` | Wired; surfaces backend `HTTP 500` blocker (`BE-STR-01`) |
| Activities (`1206:21606`, `1206:21889`, `1206:21954`) | `IncomingPrescriptionDTO`, `OTCDTO` | `/pharmacist/activities` table + modals | Read-only details | `GET Pharmacy/IncomingPrescriptions`, `GET Pharmacy/OtcHistory` | Uses `dispensingNotes || note || receiptNumber` |
| Access Requests (`1177:7259`) | `DashboardDoctorRequestItem` | `/pharmacist/access-requests` | `statusId` `1/2/3/4` | `GET GetDoctorsPatientsRequets`, `POST Requests/delete?id=` | Cancel button calls real delete endpoint |
| OTC (`src/app/pharmacist/otc/page.tsx`) | `OTCDTO.pharmacyDoctorName`, `pharmacyName` | Editable inputs in Safety Review modal | `pharmacyDoctorName` **required** | `POST OTC/Create` | Fixed `undefined` bug that caused `HTTP 400` |
| OTC | `OTCDTO.patientId`, `doctorId`, `name`, `description`, `results` | Selected patient (supports `?patientId=`) & med form | `string` | `POST OTC/Create` | Pre-fills pharmacist name & pharmacy from profile |

---

## 3. Patient Field Mapping (`353:11437`)

| Screen / Node | Field / Component | Type / API Contract | Fix / Verification |
| :--- | :--- | :--- | :--- |
| Patient Profile (`971:5766`) | `birthDate` (`src/app/patient/profile/edit/page.tsx`) | `YYYY-MM-DD` via `split("T")[0]` | Timezone-safe verified |
| Patient Info Card (`971:5766`, `583:4970`) | `bloodTypeNameEn/Ar` (`localizeBloodType`) | `O+`, `A+`, `B+`, `AB+` (clean LTR symbol) | Removed garbled `"(موجب) A+"` ordering |
| Patient Info Card | `id` (`displayId`), `"Pulse ID:"` | `whitespace-nowrap` label + `break-all dir="ltr"` GUID | Fixed `390px` AR wrapping |
| Pharmacist History (`1006:10046`) | `pharmacyName` (`src/app/patient/pharmacists/[id]/page.tsx`) | `dto.pharmacyName \|\| dto.clinic_Hospital \|\| dto.address` | Fixed missing `pharmacyName` precedence |
| Mobile Header | `"PULSE ID"` wordmark (`mobile-patient-header.tsx`) | `whitespace-nowrap shrink-0` | Fixed 2-line wrap at `390px` AR |

---

## 4. Doctor Field Mapping (`353:11434`)

| Screen / Node | Field / Component | Backend Contract | Fix / Verification |
| :--- | :--- | :--- | :--- |
| Doctor Profile (`1041:14908`) | `verificationStatusId` (`useDoctorProfile`, `DoctorProfileBanner`) | `GET Account/Verification` (`1`=Pending, `2`=Verified) | Replaced hardcoded `"Pending Review"` with live status |
| Find Patient / Request (`1041:15739`) | `categories` (`SimpleAccessRequestCard`) | CSV of 13 exact backend tokens via `normalizeRequestCategories` | Expanded from 5 to **9 UI categories** (`Lab Tests`, `Prescriptions`, `OTC Dispensing`, `Radiology`, `Medical History`, `Consultations`, `Allergies`, `Chronic Conditions`, `Diagnoses`) |

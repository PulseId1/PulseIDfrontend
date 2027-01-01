# PulseID — Pharmacist Role Backend API & Frontend Compatibility Audit

**Date of Testing:** 2026-12-19  
**Target API:** `https://pulseid-api-566271518532.europe-west1.run.app` (`Swagger v1 — Clincs Plus API V1`)  
**Cross-Role Infrastructure Reference:** See [general-backend-audit.md](general-backend-audit.md) for shared Auth/OTP/Registration defects, global missing `[Authorize]` exposures, CORS on `HTTP 500`, unseeded reference data (`Places`, `PlacesType`, `BloodType`, geo lookups), and `0/147` OpenAPI response schemas.

---

## Executive Summary

### What Works
- **Basic shared account & OTC endpoints exist in Swagger:** Pharmacists share `DoctorAndPharmacy` (`/api/v1/Doctor/getById`, `/Update`, `/delete` with `typeId: 3`), `Registration/Registration`, and `OTC` (`GetAll`, `getById`, `Create`, `Update`, `delete`). `POST /api/v1/OTC/Create` is currently the **only** Pharmacist write workflow wired to hit the live backend.
- **Route/verb match on existing service calls:** All active calls in `pharmacist-service.ts`, `prescription-service.ts`, and `otc-service.ts` match Swagger v1 paths and verbs.
- **Unauthenticated guard on `Prescription/Create` & `Patient/*`:** Live `2026-12-19` probes verified `Patient/GetAll`, `Patient/getById`, and `Prescription/Create` return `HTTP 401` with valid CORS headers.

### What Does Not Work
- **The entire Pharmacist portal is effectively non-functional in Live Mode:**
  - **Zero dedicated Pharmacist backend controller or Dashboard endpoints** exist in Swagger v1.
  - **Pharmacist Dashboard (`/pharmacist`), Incoming Prescriptions (`/pharmacist/prescriptions`), and Dispensing Wizard (`/pharmacist/dispense`) fire ZERO HTTP requests in Live Mode** — all three call `PrescriptionService.getAllPrescriptions()` / `OTCService.getAll()` without a `patientId`, which short-circuit immediately to `[]` without calling `fetch()`. KPI cards permanently display `0` with no error banner.
  - **Dispensing Step 2 cannot save in Live Mode:** Swagger has no `Prescription/Dispense` endpoint, and `PrescriptionDTO` **lacks `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`** (which were copy-pasted onto `MedicalDiagnosesDTO`/`MedicalHistoryDTO` by mistake!), `medications[]`, `rxNumber`, `pharmacistId`, and `dispensedAt`.
  - **P0 Clinical Safety Bugs in Frontend:**
    - OTC Safety Clearance Modal (`/pharmacist/otc:529-532`) unconditionally states **`"Paracetamol 500 mg has no severe contraindications with Lisinopril or Metformin"`** in Live Mode for **any drug and any patient**, and the selected medication card hardcodes `"Paracetamol 500 mg"`.
    - Pharmacist Patient Chart (`/pharmacist/patient`) **never calls `MedicalService.*` sub-endpoints** (risking silent `"None recorded"` for life-threatening allergies/medications) and statically fakes an `"Authorized pharmacy access • Patient consent active"` banner with zero consent check.
  - **Broken Cross-Page Navigation & Silent Save Failures:** Dashboard passes `?q=` and `?rx=` (both ignored by target pages); `/pharmacist/patient/[id]` ignores `[id]`; `/pharmacist/prescriptions` ignores `?patient=`; `PharmacistService.updatePharmacist` catches errors without throwing so **every backend profile save failure shows a green success toast**; `Header.tsx` hijacks the Notifications bell to open the AI drawer on every Pharmacist page.
  - **P0 Backend Exposures (`2026-12-19`):** `Doctor/GetAll`, `Prescription/GetAll` + `getById`, and `OTC/GetAll` + `getById` all return `HTTP 200` without authentication; `Doctor/getById` returns `500` (no CORS); `PlacesType/GetAll` returns `500` (no CORS).

### Biggest Blockers
1. **[P0] Zero Pharmacist Backend Architecture:** No Pharmacist Dashboard, no incoming prescriptions queue (without `PatientId`), no `Prescription/Dispense` / partial-dispense mutation, no pharmacy-wide OTC history query, and no pharmacist consent/access endpoints.
2. **[P0] Broken `PrescriptionDTO` schema:** Missing `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, `medications[]`, `pharmacistId`, `dispensedAt`, `rxNumber`.
3. **[P0] Clinical Safety Bugs in Frontend:** Hardcoded `"Paracetamol 500 mg"` contraindication clearance in Live Mode (`/pharmacist/otc`), missing `MedicalService.*` allergy/medication fetches + fake consent banner (`/pharmacist/patient`), and hardcoded demo alerts/doctor names leaking into Live Mode (`/pharmacist/dispense`).
4. **[P0] Unauthenticated read exposures** on `Doctor/GetAll` (leaking `password`/PII), `Prescription/{GetAll,getById}`, and `OTC/{GetAll,getById}` + Email Login OTP misrouting pharmacists to `role=doctor` (`auth-service.ts:122-126,182`).
5. **[P1] Zero HTTP calls on Dashboard / Prescriptions / Dispense** + broken URL param wiring (`?q=`, `?rx=`, `?patient=`, `[id]`) + silent profile update failure toast.

### Most Important Next Actions
1. **[P0 — Backend]** Enforce `[Authorize]` + RBAC/consent on `Doctor/GetAll`, `Doctor/getById`, `Prescription/*`, `OTC/*`, and all clinical controllers ([general-backend-audit.md](general-backend-audit.md)).
2. **[P0 — Backend]** Fix `PrescriptionDTO` (add `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, structured `medications[]`, `pharmacistId`, `dispensedAt`, `rxNumber`) and expose Pharmacist endpoints: Dashboard KPIs, incoming Rx queue, `POST /api/v1/Prescription/Dispense`, pharmacy-scoped `OTC/GetAll`, and Pharmacist consent/access checks.
3. **[P0 — Frontend]** Immediately remove the hardcoded `"Paracetamol 500 mg"` safety clearance message & card title (`/pharmacist/otc`), purge Live Mode demo leaks on `/pharmacist/dispense`, fetch `MedicalService.*` sub-endpoints on `/pharmacist/patient`, remove the fake `"Authorized pharmacy access"` banner, and fix Email Login `fallbackTypeId` (`auth-service.ts:122-126,182`).
4. **[P1 — Frontend]** Wire `GET /api/v1/Patient/GetAll?SearchWord=` into `/pharmacist/patient` & `/pharmacist/otc`, fix URL params (`?q=`, `?rx=`, `?patient=`, `[id]`), fix `PharmacistService.updatePharmacist` error propagation & dropped `birthDate`/`genderTypeId`/`nationalId`/`license` fields, wire existing `Places`/`PlacesType` CRUD (after backend fixes `PlacesType` `500`), and fix `Header.tsx` bell hijack.

---

## Audit Metadata & Test Scope

- **Test Account / Role Used:** Unauthenticated live probes (`2026-12-19`) with safe dummy IDs (`00000000-0000-0000-0000-000000000000`, `99999999`). Zero real accounts, prescriptions, or OTC records were mutated.
- **Authenticated Live Pharmacist Flows (`Untested`):** End-to-end authenticated Pharmacist login → profile read/update → patient lookup → OTC create/read could not be safely executed on `2026-12-19` because no non-compromised disposable Pharmacist account + Email OTP inbox access was available.

---

## 1. Supported Features & Endpoint Lifecycle Matrix

| Feature Area | Read / List | Create | Update | Delete | Search / Filter / Pagination | File Upload | Lifecycle Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Pharmacist Profile** | Shared `Doctor/getById`, `Doctor/GetAll` (`typeId: 3`) | `Registration/Registration` (missing `License`) | `Doctor/Update` (JSON-only; missing pharmacy/avatar fields) | `POST Doctor/delete` | `UsersFilter` is `{}` (client-side `typeId===3` filter breaks pagination) | **Broken/Missing** | **Broken** |
| **Pharmacy Facility Info** | `Places/GetAll`, `PlacesType/GetAll` (`500`) — **unwired in FE** | `Places/Create` (**unwired**) | `Places/Update` (**unwired**) | `Places/delete` (**unwired**) | `TypeId` works on `Places/GetAll` | N/A | **Broken** (FE local state only; `PlacesType` 500) |
| **Pharmacist Dashboard** | **Missing** | N/A | N/A | N/A | **Missing** | N/A | **Missing** (FE fires 0 HTTP calls) |
| **Patient Search & Chart** | `Patient/GetAll` (**unwired in FE**), `Patient/getById` | N/A | N/A | N/A | `SearchWord` (no pagination) | N/A | **Partial** (missing consent & sub-domain fetches) |
| **Prescriptions Queue & Dispensing** | `Prescription/GetAll` (`PatientId` only), `getById` | Doctor creates | `Prescription/Update` (no dispense fields) | `Prescription/delete` | **No pharmacy queue filter** | N/A | **Broken / Missing** (0 FE HTTP calls; no dispense endpoint) |
| **OTC Dispensing** | `OTC/GetAll` (`PatientId` only — **no FE UI**), `getById` | `POST OTC/Create` (wired in FE) | `POST OTC/Update` (**no FE UI**) | `POST OTC/delete` (**no FE UI**) | **No pharmacist/pharmacy filter** | N/A | **Partial** (critical FE safety bug) |
| **Join Requests, Interactions, Notifications, AI** | **Missing** | **Missing** | **Missing** | **Missing** | **Missing** | **Missing** | **Missing** |

---

## 2. Tested Endpoints & Results (2026-12-19)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/Doctor/GetAll` & `GET /api/v1/Doctor/getById` (unauthenticated) | Broken | **[P0]** `GetAll` returns `HTTP 200` leaking `password`/PII for 24 accounts without auth; `getById` returns `HTTP 500` without CORS headers. See [general-backend-audit.md](general-backend-audit.md). | Add `[Authorize]`, strip `password`/PII, fix `getById` `500`, and add `TypeId` filter to `UsersFilter`. |
| `GET /api/v1/Prescription/GetAll`, `Prescription/getById`, `OTC/GetAll`, `OTC/getById` (unauthenticated) | Broken | **[P0]** All 4 returned `HTTP 200` with zero authentication on `2026-12-19` (probed safely with dummy `PatientId=00000000-...` / `id=99999999`). | Add `[Authorize]` and verify caller role + patient ownership/consent. |
| `GET /api/v1/Places/GetAll`, `Places/getById`, `PlacesType/GetAll`, `PlacesType/getById` | Broken | **[P1]** `Places/GetAll` returns a raw array (not `PaginatedResult`) with placeholder `"string"` row and invalid `cityId: 1` (`TypeId=99999` filters to `[]`). `Places/getById`, `PlacesType/GetAll`, and `PlacesType/getById` all return **`HTTP 500` without CORS headers**. | Fix `500` crashes, normalize `Places/GetAll` pagination, and seed Pharmacy place types & real facilities. |
| `GET /api/v1/Patient/GetAll`, `GET /api/v1/Patient/getById`, `POST /api/v1/Prescription/Create` (unauthenticated) | Working | **[Auth Check]** All 3 properly returned `HTTP 401` with valid CORS headers on `2026-12-19`. | Retain `[Authorize]`; add server-side pharmacist consent enforcement. |
| Authenticated Pharmacist CRUD (`Doctor/Update`, `Doctor/delete`, `OTC/Create`, `OTC/Update`, `OTC/delete`, `Places/Create`, `Places/Update`) | Untested | **[Auth Blocked]** Could not be safely executed on `2026-12-19` without a non-compromised disposable Pharmacist token. | Execute authenticated E2E regression once clean test credentials and missing Pharmacist APIs are available. |

---

## 3. Pharmacist Dashboard Deep Dive (`src/app/pharmacist/page.tsx`)

**Critical Finding:** In Live Mode, the Pharmacist Dashboard executes **0 HTTP requests** and masks total failure behind clean zero counters with no error message.

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| Dashboard Data Loader (`src/app/pharmacist/page.tsx:39-81`) | Broken | **[P0 — Missing Backend + Frontend Bug]** Calls `PrescriptionService.getAllPrescriptions()` and `OTCService.getAll()` with `patientId = undefined`. Both services (`prescription-service.ts:22-24`, `otc-service.ts:22-24`) short-circuit immediately to `{ totalCount: 0, result: [] }` **without calling `fetch()`**. Because both promises resolve, `liveError` (`L45-48`) **never triggers**. | **Backend:** Add dedicated Pharmacist Dashboard summary, incoming-Rx queue, and pharmacy-scoped OTC history endpoints. **Frontend:** Surface an explicit unavailable state instead of silent zeros when no queue API exists. |
| KPI Cards (`Today's Dispensing`, `Pending Prescriptions`, `Patients Served`) (`page.tsx:54-67,290-294`) | Broken | **[P1 — Frontend Bugs + Missing Backend]** All 3 cards permanently show `0` in Live Mode. Even if data loaded, the math is wrong: (1) `todayOpsCount = rxs.length + otcs.length` counts *all* fetched rows (including pending Rx & past days, capped at 20). (2) Pending count & unique patients are computed after `.slice(0, 8)` (hard cap of 8). (3) `Patients Served` excludes OTC patients entirely. (4) Status infers `r.results ? "Completed" : "Pending"` because `PrescriptionDTO` lacks `statusId`. | Replace client-side slice math with a dedicated backend Pharmacist KPI endpoint (and `PrescriptionDTO.statusId`). |
| Pending Prescriptions Table (`pending-prescriptions-table.tsx:21-304`) | Broken | **[P1 — Frontend Bugs + Missing Backend]** Always empty in Live Mode. `"Partially Dispensed"` tab can never match (`page.tsx:61` only emits `"Completed"`/`"Pending"`). Row actions are broken: `"View Details"` pushes `/pharmacist/patient?q=...` (ignored by `/pharmacist/patient`, plus passes `"Patient <guid>"` instead of ID); `"Dispense Medication"` pushes `/pharmacist/dispense?rx=...` (ignored by `/pharmacist/dispense`). | Add backend Rx queue endpoint with real status enum; fix row navigation to pass `?id=` and parse incoming params on target pages. |
| Recent Patients Grid (`page.tsx:303`, `recent-patients-section.tsx:10-230`) | Broken | **[P1 — Frontend Bug + Missing Backend]** `page.tsx:303` renders `<RecentPatientsSection />` **without passing `livePatients`**, making it permanently empty in Live Mode; `"View Medical Record"` (`L206`) links to ignored `?q=`. Swagger also has no recently-served pharmacy patients endpoint. | Add backend recently-served-patients endpoint; pass `livePatients` prop and fix link to `/pharmacist/patient?id={patientId}`. |
| Quick Action Find Patient (`quick-actions-section.tsx:16-23`) | Mismatch | **[P1 — Frontend Bug]** Submits `/pharmacist/patient?q={query}`, which `/pharmacist/patient/page.tsx:25` completely ignores (only reads `?id=`). | Read `?q=` on `/pharmacist/patient` and execute `PatientService.searchPatients(q)`. |
| AI Drawer & Verified Badge (`page.tsx:83-96,311`) | Mismatch | **[P2 — Frontend Bugs + Missing Backend]** `page.tsx:311` passes the logged-in **pharmacist's own `userName` as `patientName`** to `AiMedicalAssistantDrawer` in Live Mode! Hero unconditionally renders verified badge despite `UserAddUpdateDoctorDTO` lacking any verification flag. | Pass active patient name (not pharmacist name); add verification status field on backend. |

---

## 4. Prescription & Dispensing Functionality (`/pharmacist/prescriptions`, `/pharmacist/dispense`, `/pharmacist/otc`)

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| Incoming Prescriptions (`/pharmacist/prescriptions/page.tsx:227-320`) | Broken | **[P0 — Missing Backend + Frontend Bugs]** Calls `getAllPrescriptions()` with no `patientId` (0 HTTP calls), never reads `?patient=` (breaking links from `/pharmacist/patient`), search input is client-only, hardcodes `status: "pending"`, `expirationDate: "30 days"`, `quantity: "1 unit"`, demo avatar, and exposes a hardcoded demo date filter `"Before Oct 14, 2026"` in Live Mode. | **Backend:** Add pharmacy-wide incoming Rx queue endpoint (`GET /api/v1/Prescription/GetPharmacyQueue` or optional `PatientId` + status/search filters). **Frontend:** Read `?patient=`, wire backend lookup by Patient/Rx ID, remove demo filter & hardcoded strings. |
| Dispensing Wizard (`/pharmacist/dispense/page.tsx:46-96,1320-1885`) | Broken | **[P0 — Missing Backend + Frontend Bugs]** (1) Fires 0 HTTP calls (`getAllPrescriptions()` with no args) and ignores `?id=`, `?rx=`, `?patient=`. (2) `initialStep` defaults to `1` instead of `0`; `medications` is never populated in Live Mode (`[]`). (3) Step 2 blocks submission because Swagger has **no dispense endpoint** and **`PrescriptionDTO` lacks `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, `medications[]`, `pharmacistId`, `dispensedAt`, `receiptId`**. (4) **Hardcoded demo data leaks into Live Mode:** `"1 moderate alert..."` (`L1320`), `"Dr. Mohamed Ahmed"` (`L1406`), `"Nov 12, 2026 11:18 AM • Example timestamp"` (`L1763-1764`), `"Dr. Farida Amin • Pharmacist PH-1937"` (`L1773`), and `RCPT-2026-9042-8841` (`L1885`). (5) Step 0 -> 1 does not enforce `alertsAcknowledged`. | **Backend:** Add `PrescriptionDTO` dispensing/medication fields and `POST /api/v1/Prescription/Dispense` (supporting partial dispense, exclusions, and receipt/audit log). **Frontend:** Parse `?id=`/`?rx=`/`?patient=` via `Prescription/getById`, purge all hardcoded demo strings in Live Mode, populate `medications`, and enforce alert acknowledgment. |
| OTC Dispensing Safety Modal & Card (`src/app/pharmacist/otc/page.tsx:43,254-284,529-532`) | Broken | **[P0 — Clinical Safety Frontend Bug]** Selected medication card (`L284`) hardcodes **`"Paracetamol 500 mg"`** regardless of what the pharmacist typed, AND the Safety Clearance Modal (`L529-532`, `pharmacist.ts:408`) unconditionally claims **`"Paracetamol 500 mg has no severe contraindications with Lisinopril or Metformin"`** in Live Mode for **any drug and any patient**! `+ Add Another Medication` is fake, and removing the item still allows submission. | Immediately remove hardcoded `"Paracetamol 500 mg"` text and false safety clearance claim; disable safety clearance badge until a real drug-interaction API exists; validate non-empty medication list. |
| `POST /api/v1/OTC/Create` Payload & Missing History UI (`otc/page.tsx:192,550-576`) | Partial | **[P1 — Frontend Bugs + Missing Backend]** (1) UI notice quotes non-existent endpoint `/api/v1/OTC/AddUpdate`. (2) Demo mode calls live `OTCService.create` (missing `if (isDemo)` guard). (3) Hardcodes `pharmacyName: "PulseID Community Pharmacy"`, magic `statusId: 2`, fallback `"phm-current"`, and omits `pharmacyDoctorName`/`note`. (4) Walk-in `patientId: undefined` risks FK error or unqueryable records (`OTC/GetAll` only filters by `PatientId`). (5) Zero OTC history/edit/delete UI despite Swagger supporting `GetAll`/`getById`/`Update`/`delete`. | **Frontend:** Fix path label, add `isDemo` guard, populate `pharmacyDoctorName` & real pharmacy name, add OTC history/edit/delete UI. **Backend:** Add `PharmacistId`/pharmacy/date filters to `OTC/GetAll` and structured `dosage`/`quantity`/`items[]` on `OTCDTO`. |

---

## 5. Frontend Compatibility Audit: Profile, Patient Chart, Navigation & Auth

| Feature / Endpoint | Status | Finding | Required action |
| :--- | :--- | :--- | :--- |
| Email OTP Login Role Misrouting (`LoginForm.tsx:70-83`, `auth-service.ts:122-126,182`) | Broken | **[P0 — Frontend Bug]** Email login sends `loginType: 2`; `parseUserSessionData` falls back to `loginType` (`2` = Doctor) when `Users/Login` omits `typeId`, redirecting Pharmacists into the **Doctor** portal flow! (Also in [general-backend-audit.md](general-backend-audit.md).) | Pass `selectedRole` (not `loginType`) as fallback role; backend to always return `typeId` on `Users/Login`. |
| Pharmacist Profile Save & Read (`src/app/pharmacist/profile/page.tsx:45-126`, `personal-contact-info-cards.tsx:428-539`, `pharmacist-service.ts:163-178`) | Broken | **[P1 — Frontend Bugs + Contract Mismatch]** (1) `updatePharmacist` catches errors and returns `{ success: false }` instead of throwing, and `profile/page.tsx` ignores it -> **every backend error displays a false green success toast**! (2) Drops `birthDate`, `genderTypeId`, `nationalId` on read & write (always shows `"Not provided"`). (3) Reads `medicalLicenseName` (filename) instead of `license`. (4) Personal edit modal submits literal `"Not provided"` as `address` and omits non-nullable `birthDate`. (5) Clobbers `nameAr`/`nameEn` with single string. | Check/throw on `!res.success`, map `license`, read & send `birthDate`/`genderTypeId`/`nationalId` merged with cached DTO, strip `"Not provided"` sentinel, and preserve bilingual names. |
| Pharmacist Registration (`pharmacist-service.ts:85-117`) | Mismatch | **[P1 — Contract Mismatch]** Appends `License`, `MedicalLicenseName`, `ProfessionalIDName` to `POST /api/v1/Registration/Registration`, which are absent from Swagger's `Registration/Registration` schema (present only on unused `Doctor/Create`). | Backend to add `License` to `Registration/Registration` and fix multipart file storage. |
| Pharmacy Facility Info (`professional-info-card.tsx:275-281`) & Join Requests (`pharmacist-join-requests-section.tsx`) | Broken | **[P1 — Frontend Bug + Missing Backend]** `ProfessionalInfoCard` mutates local React state only (0 API calls) while toasting success, completely ignoring Swagger's `Places`/`PlacesType` CRUD (`PlacesType/GetAll` currently `500`; `PlacesDTO` still lacks license/registration/verification fields). Join Requests have zero backend endpoints. | **Backend:** Fix `PlacesType` `500`, extend `PlacesDTO`, and add Join Requests endpoints if in scope. **Frontend:** Wire `Places` CRUD and remove fake local-save success toast. |
| Patient Lookup & Chart (`/pharmacist/patient`, `/pharmacist/patient/[id]`) | Broken | **[P0 — Clinical Safety + Frontend Bugs + Missing Backend]** (1) Ignores `?q=` and dynamic `[id]` route param; never calls existing `GET /api/v1/Patient/GetAll?SearchWord=` (requires manual UUID paste in both `/pharmacist/patient` and `/pharmacist/otc`). (2) **Never calls `MedicalService.*` sub-endpoints** (unlike Doctor portal), risking silent `"None recorded"` for patient allergies/medications! (3) Statically renders `"Authorized pharmacy access • Patient consent active"` with zero consent verification. (4) Always displays `0 years`, raw `Blood Type #N`, stale red `"No live allergy warnings loaded"` even when allergies exist, and demo avatar image. | Wire `Patient/GetAll?SearchWord=`, read `[id]` and `?q=`, fetch all `MedicalService.*` sub-endpoints, compute age & blood type name, fix allergy warning logic, and remove fake consent banner until backend pharmacist consent exists. |
| Notifications Bell Hijack & Nav Routing (`Header.tsx:115-121,445-474`) | Mismatch | **[P2 — Frontend Bug + Missing Backend]** Passing `onOpenAiAssistant` hijacks the Notifications bell on every Pharmacist page (making Notifications unreachable; no backend notifications API exists). Top nav labels `/pharmacist/dispense` as `"Dispensing History"` and omits `/pharmacist/otc` completely. | Separate AI Assistant button from Notifications bell, fix `"Dispensing History"` nav label/route, and add `/pharmacist/otc` to Pharmacist nav. |

---

## 6. Missing Backend Capabilities (Pharmacist Role)

**Feature:** Dedicated Pharmacist Controller & Dashboard Metrics API  
**Missing:** Swagger v1 has no Pharmacist controller (`Doctor/GetAll` has empty `UsersFilter` and mixes roles) and zero Pharmacist dashboard KPI / recently-served-patients endpoints.  
**Required:** Expose `GET /api/v1/DashBoard/GetPharmacistDashBoard` (today's dispensed Rx/OTC counts, pending Rx count, unique patients served, recent patients) and server-side `TypeId` filtering on `Doctor/GetAll` (or a dedicated `/api/v1/Pharmacist/*` controller).  
**Frontend impact:** The Pharmacist Dashboard fires zero HTTP calls and permanently displays `0` across all metrics and tables.

**Feature:** Pharmacy Incoming Prescriptions Queue & Dispensing Workflow (`Prescription/Dispense`)  
**Missing:** `Prescription/GetAll` only filters by `PatientId` (no pharmacy-wide queue), `PrescriptionDTO` lacks `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, `medications[]`, `pharmacistId`, `dispensedAt`, `rxNumber`, and `expirationDate`, and no dispense/partial-dispense mutation exists.  
**Required:** Extend `PrescriptionDTO` with structured medication line items + dispensing metadata, add a filterable incoming queue endpoint, and add `POST /api/v1/Prescription/Dispense` (recording quantities, exclusions, status transitions, and receipt ID).  
**Frontend impact:** `/pharmacist/prescriptions` and `/pharmacist/dispense` cannot list incoming orders or confirm medication dispensing in Live Mode.

**Feature:** Pharmacy-Scoped OTC History & Structured OTC Schema  
**Missing:** `OTC/GetAll` only accepts `PatientId` (no `PharmacistId`, `PharmacyId`, or date filter), and `OTCDTO` lacks structured `dosage`, `quantity`, `unit`, `items[]`, and a medication catalog search endpoint.  
**Required:** Add pharmacy/pharmacist/date filtering on `OTC/GetAll`, clarify walk-in OTC (`patientId: null`) support, and add structured OTC item fields.  
**Frontend impact:** Pharmacists cannot view their pharmacy's OTC dispensing history or record structured multi-item OTC orders.

**Feature:** Pharmacist Patient-Consent / Scoped Summary Endpoint  
**Missing:** All access-request dashboard endpoints are Doctor-named (`GetDoctorsPatients`, `GetDoctorsPatientsRequets`) and `RequestsDTO` has no pharmacist role/scope model ("summary + prescriptions only").  
**Required:** Confirm whether Pharmacists use `Requests` consent or a scoped patient-summary endpoint (`GET /api/v1/Pharmacist/PatientSummary`), and enforce permissions server-side.  
**Frontend impact:** Pharmacist Patient Chart currently displays a static fake consent banner without backend authorization enforcement.

**Feature:** Drug-Interaction / Allergy Screening, Pharmacy Join Requests, Notifications & AI Assistant  
**Missing:** Zero endpoints in Swagger v1; `PlacesDTO` also lacks pharmacy license/registration/verification fields.  
**Required:** Confirm roadmap scope and provide dedicated endpoints (and fix `PlacesType/GetAll` `500` + extend `PlacesDTO` for pharmacy profiles).  
**Frontend impact:** Clinical interaction screening, staff join-request moderation, notifications, and AI drawer cannot operate live.

---

## 7. Recommended Actions (Prioritized)

| Priority | Owner | Action |
| :--- | :--- | :--- |
| **P0** | Backend | Enforce `[Authorize]` + RBAC/consent on `Doctor/GetAll`, `Doctor/getById`, `Prescription/*`, `OTC/*`, and all clinical controllers; strip `password` from `Doctor/GetAll`; fix `Doctor/getById` & `PlacesType` `500` crashes ([general-backend-audit.md](general-backend-audit.md)). |
| **P0** | Backend | Fix `PrescriptionDTO` (add `statusId`, `pharmacyName`, `pharmacyDescription`, `pharmacyDoctorName`, structured `medications[]`, `pharmacistId`, `dispensedAt`, `rxNumber`) and add Pharmacist Dashboard, incoming Rx queue, `Prescription/Dispense`, and pharmacy-scoped `OTC/GetAll`. |
| **P0** | Frontend | Remove hardcoded `"Paracetamol 500 mg"` safety clearance & card title (`/pharmacist/otc`); purge Live Mode demo leaks on `/pharmacist/dispense`; fetch `MedicalService.*` sub-endpoints on `/pharmacist/patient`; remove fake `"Authorized pharmacy access"` banner; fix Email OTP login role fallback (`auth-service.ts:122-126,182`). |
| **P1** | Frontend | Wire `Patient/GetAll?SearchWord=` into `/pharmacist/patient` & `/pharmacist/otc`; fix ignored URL params (`?q=`, `?rx=`, `?patient=`, `[id]`); throw/handle errors in `PharmacistService.updatePharmacist` & fix dropped `birthDate`/`genderTypeId`/`nationalId`/`license` and `"Not provided"` address leak; fix `0 years` & `Blood Type #N` on Patient Chart; fix `RecentPatientsSection` prop & Dashboard KPI math. |
| **P1** | Backend | Fix `PlacesType/GetAll` `500`, normalize `Places/GetAll` pagination, add `License` to `Registration/Registration`, add `TypeId` filter to `Doctor/GetAll`, and clarify/implement Pharmacist consent scopes. |
| **P2** | Frontend | Wire `Places` CRUD in `ProfessionalInfoCard`; add OTC history/edit/delete UI + `isDemo` guard on OTC submit; separate Notifications bell from AI drawer in `Header.tsx`; fix `"Dispensing History"` nav link & add `/pharmacist/otc` link; fix `page.tsx:311` passing pharmacist name as `patientName`. |
| **P2** | Backend | Publish OpenAPI response schemas; confirm roadmap for Drug-Interaction screening, Pharmacy Join Requests, Notifications, and AI Assistant. |

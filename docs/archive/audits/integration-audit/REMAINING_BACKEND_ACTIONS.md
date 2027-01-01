# PulseID — Remaining Backend Actions

**Date:** 2026-12-24  
**Target API:** `https://pulseid-api-566271518532.europe-west1.run.app`

The backend team resolved nearly all P0/P1 blockers reported on Dec 19 (`62/62` protected endpoints now enforce `401`, legacy backdoors removed, `ResendOTp` fixed, `BloodType`/`Countries`/`States`/`Citys`/`PlacesType`/`RequestsStatusType`/`Lookups/*` seeded, `Doctor/Update` multipart fixed, `Pharmacy/*`, `Consultation/*`, `Attachments/*`, `Account/*`, `Notifications/*`, `AIAssistant/*`, `OCR/*`, and `182/186` OpenAPI response schemas added).

The concise list below tracks **only what still requires backend action**:

| Priority | Item / Endpoint | Expected Behavior | Actual Behavior (Dec 24) | Frontend Impact |
| :---: | :--- | :--- | :--- | :--- |
| **P1** | **CORS Origin Allow-List** (All endpoints) | Only approved origins (`https://pulseideg.com`, Cloud Run frontend URL, `http://localhost:3000`) receive `Access-Control-Allow-Origin` + `Access-Control-Allow-Credentials: true`. | Arbitrary untrusted origin (`https://evil-untrusted.example.com`) receives `204`/`200` with reflected `ACAO` + `ACAC: true`. | Credentialed cross-origin security risk. |
| **P1** | **Disposable QA Test Accounts & OTP Sandbox** | Dedicated non-production Patient (`typeId=1`), Doctor (`typeId=2`), and Pharmacist (`typeId=3`) test credentials with inbox/sandbox OTP retrieval. | No authorized disposable credentials or OTP inbox available in this audit session. | Authenticated live E2E regression (`Login` -> `SignIn` OTP -> CRUD -> `Pharmacy/Dispense` -> `Consultation` -> `Attachments` -> `Account/ProfileImage` -> cross-role `403`) remains **UNVERIFIED**. |
| **P2** | **`GET /api/v1/Places/GetAll`** | Seed real clinics, hospitals, pharmacies, and labs mapped to valid `cityId`/`typeId` values. | Returns `200 OK` (`PaginatedResult`) with **`totalCount: 0`** (placeholder row removed, no real rows seeded yet). | Facility directory / pharmacy branch pickers return empty lists. |
| **P2** | **Unimplemented Product Capabilities** | Confirm roadmap scope & expose contracts if targeted for launch: Public Contact Us, Newsletter Subscribe, Expiring Share Links, Pharmacist Join Requests moderation, and Drug-Interaction Screening. | Absent from Swagger v1 (`186` paths). | Those UI features remain Demo-only or informational in Live Mode. |
| **P3** | **Route / DTO Spelling Consistency** | Optional v2 clean aliases (keep v1 backwards-compatible): `Citys`, `ResendOTp`, `GetPatientsRequets`, `PatientsRequetsApprove`, `relationShip`, `firistVisits`, `LoginParamterDTO`, `SignInParamterDTO`. | Typos retained (frontend matches them accurately). | No functional blocker; developer ergonomics only. |

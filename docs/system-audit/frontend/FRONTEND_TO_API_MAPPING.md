# PulseID — Frontend-to-API Mapping & Contract Drift

**Document ID:** `FE-DOC-03`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

- **Live Swagger Snapshot:** `208` paths / `208` ops across `35` tags (`swagger_live.json`).
- **Unique `/api/` literals in `src/lib/api/*.ts`:** **`130 / 130` matched** (`0` missing paths, `0` HTTP method mismatches). *(Reconciled: Agent 2's regex caught `93` single-line calls; Python AST/literal check confirmed `130` unique matched paths.)*
- **Unmatched by Next.js:** `78` Swagger ops (`21` dynamically invoked by `admin-console/ReferenceCrudStudio.tsx`; `57` unused anywhere, incl. `8` `MedicationReminders`, `5` `AIAssistant/Sessions*`, `OCR/ConfirmAndSave`, `3` `Health*`).

## 1. Confirmed Service & Payload Mismatches

| Service / Method | Endpoint | Swagger Contract | Frontend Behavior | Status |
| :--- | :--- | :--- | :--- | :--- |
| `AiOcrService.chat()` | `POST /api/v1/AIAssistant/Chat` | `{ message, patientId, sessionId }` → `{ status, sources, warnings, clarificationQuestions, sessionId, sessionTitle, reply, ... }` | Sends undeclared `role`, omits `sessionId`, Doctor/Pharm omit `patientId`; reads `safetyState`/`citations`/`emergencyTriggered` | **P1 Drift (`FE-005`/`AI-001`/`QA-003`)** |
| `AiOcrService.scanAndChat()` | `POST /api/v1/AIAssistant/ScanAndChat` | Multipart: `image`, `Message`, `PatientId`, `SessionId` | Omits `SessionId`; expects `pipelineLatencyMs`/`fallbackUsed`; UI drops `ocrResult` | **P1 Drift (`FE-005`/`AI-008`)** |
| `AiOcrService.scanPrescription()` | `POST /api/v1/OCR/ScanPrescription` | Multipart: `image`, `PatientId` | Omits `PatientId`; `UploadPrescriptionModal` bypasses `ConfirmAndSave` | **P0/P1 (`AI-002`)** |
| `AuthService.login()` | `POST /api/v1/Users/Login` | Responses `200/400/404/500` (no `503`!) | Returned `503` on SMTP outage (`BE-AUTH-02`); `loginType` & `statusCode` **fixed** (`FE-006`/`007`) | **BE Open / FE Fixed** |
| `AuthService.resendOtp()` | `POST /api/v1/Users/ResendOTp` | Responses `200/400/404/500` | `statusCode` preservation **fixed** (`FE-006`) | **BE Open / FE Fixed** |
| `PharmacyService.dispense()` | `POST /api/v1/Pharmacy/Dispense` | JSON `DispenseDTO` (7 fields) | Defined in service, **0 call sites in `src/`!** (`QA-001`) | **P1 Unwired (`QA-001`)** |
| `AccountService.uploadVerificationDocuments()` | `POST /api/v1/Account/VerificationDocuments` | Multipart: `MedicalLicense`, `ProfessionalID` | Defined in service, **0 call sites in `src/`!** (`QA-002`) | **P2 Unwired (`QA-002`)** |
| `AttachmentsService.{getAll,download,delete}` | `GET/POST /api/v1/Attachments/*` | Full CRUD lifecycle | Only `.upload()` called; read/download/delete **0 call sites (`QA-004`)** | **P2 Unwired (`QA-004`)** |
| `RequestsService.create()` / `.update()` | `POST /api/v1/Requests/{Create,Update}` | `categories` (13 allowlist), `permissionLevel` (`Read`/`ReadWrite`) | `"otc dispensing": "OTC"` **fixed (`QA-005`)**; `.update()` omits normalization; `patient-medical-records-workspace` omits `categories`/`permissionLevel`; Pharmacist sends `"View"` (`QA-006`) | **P2 Partial (`QA-005`/`006`)** |
| `DoctorService` / `PharmacistService` reg | `POST /api/v1/Registration/Registration` | 22 multipart fields (no `*Name` fields) | Appends extra `MedicalLicenseName`/`ProfessionalIDName` | **P3 Hygiene (`BE-015`)** |
| `AdminAiConsole` probe | `GET /api/v1/BloodType/GetAll` | Should use `GET /api/v1/Health*` | Misuses public reference table as API health indicator (`AI-026`) | **P1/P3 (`FE-010`)** |

## 2. Service Modules Overview (`src/lib/api/` — 20 Modules)
All 20 modules have ≥1 non-api reference (`patient-service.ts`, `reference-service.ts`, and `use-reference-data.ts` import demo modules guarded by `isDemoModeActive()`): `account-service`, `ai-ocr-service`, `attachments-service`, `auth-service`, `consultation-service`, `dashboard-service`, `diagnoses-service`, `doctor-service`, `emergency-contact-service`, `medical-service`, `notifications-service`, `otc-service`, `patient-service`, `pharmacist-service`, `pharmacy-service`, `prescription-service`, `reference-service`, `requests-service`, `tests-service`, `use-reference-data`.

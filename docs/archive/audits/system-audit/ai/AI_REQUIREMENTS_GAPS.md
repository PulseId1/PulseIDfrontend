# PulseID — AI Safety & Requirements Gap Register (`AI-001` – `AI-026`)

**Document ID:** `AI-DOC-04`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

| ID | Severity | Tag | Summary | Owner |
| :--- | :---: | :---: | :--- | :--- |
| `AI-001` | **P0/Crit** | `LIVE-CONTRACTED` | Severe DTO & banner drift vs `14` live Swagger AI/OCR endpoints | `FRONTEND ENGINEER` + `BACKEND ENGINEER` |
| `AI-002` | **P0/Crit** | `LIVE-CONTRACTED` | `UploadPrescriptionModal` bypasses `OCR/ConfirmAndSave` & saves `ocrError` text to live `Prescription.note` | `FRONTEND ENGINEER` |
| `AI-003` | **P0/Crit** | `DEMO` | `/admin/ai` lacks `RoleGuard` (`auth-context` lacks `"admin"`), exposes Cloud Run revisions/GPU/CSV & fake KPIs | `FRONTEND ENGINEER` + `BACKEND ENGINEER` |
| `AI-004` | **P0/Crit** | `DEMO` | Fail-open default: missing/unmapped `safetyState` renders **`SUPPORTED_SPL`** across all 3 role AI pages | `FRONTEND ENGINEER` |
| `AI-005` | **P1/Crit** | `LIVE-CONTRACTED` | `DoctorAiWorkbench` & `PharmacistAiGate` omit `patientId` & `sessionId` in live `chat()` | `FRONTEND ENGINEER` |
| `AI-006` | **P0/Crit** | `UNKNOWN` | Figma `1268:8035` notes unverified `--no-allow-unauthenticated IAM` & legacy secret rotation | `BACKEND ENGINEER` / DevOps |
| `AI-007` | **P1/High** | `DEMO` | `DoctorAiWorkbench` hardcodes `"Consent Verified · Expires Dec 28, 2026"` in live mode | `FRONTEND ENGINEER` |
| `AI-008` | **P1/High** | `LIVE-CONTRACTED` | `PatientAiWorkspace` discards `res.data.ocrResult` in live mode (panel stays blank) | `FRONTEND ENGINEER` |
| `AI-009` | **P1/High** | `LIVE-CONTRACTED` | `RagWarningDto` & `ClinicalSafetyWarning` emit **`message_ar` only** (no `message_en`) | `BACKEND ENGINEER` + `AI ENGINEER` |
| `AI-010` | **P1/High** | `LIVE-CONTRACTED` | Untyped Swagger `ocrResult`, `ScanPrescription`, `Sessions/All` items; 0 enums; `required: []` | `BACKEND ENGINEER` + `AI ENGINEER` |
| `AI-011` | **P1/High** | `LIVE-CONTRACTED` | `5` `Sessions*` endpoints & `OCR/ConfirmAndSave` unwired in `AiOcrService` | `FRONTEND ENGINEER` |
| `AI-012` | **P1/High** | `DEMO` / `UNKNOWN` | Unverified claims shown as live fact (`100%`, `8/8`, `13.06s`, `20,838`, `45 SPL`, `423` cases, model names) | `AI ENGINEER` + `PRODUCT OWNER` |
| `AI-013` | **P1/High** | `UNKNOWN` | No explicit AI-processing opt-in consent before uploading raw PHI images (`patientId`, handwriting, IDs) | `PRODUCT OWNER` + Legal + `FRONTEND ENGINEER` |
| `AI-014` | **P1/High** | `UNKNOWN` | Missing traceability fields (`modelVersion`, `promptVersion`, `ragIndexVersion`, `traceId`, `timestamp`) | `BACKEND ENGINEER` + `AI ENGINEER` |
| `AI-015` | **P1/High** | `LIVE-CONTRACTED` | `5` redundant unversioned legacy AI/OCR route aliases | `BACKEND ENGINEER` |
| `AI-016` | **P1/High** | `DEMO` | Narrow client Emergency `123` regex exists on `/patient/ai` only; server SLA unverified | `FRONTEND ENGINEER` + `AI ENGINEER` |
| `AI-017` | **P2/Med** | `LIVE-CONTRACTED` | `45s` client timeout vs `180s` Figma cold-start claim; no `429` or `503` retry backoff | `SHARED / ARCHITECTURE` |
| `AI-018` | **P2/Med** | `DEMO` | Missing clinical disclaimer banners on `PatientAiWorkspace`, `DoctorAiWorkbench`, `PharmacistAiGate`, `AIAssistantModal` | `FRONTEND ENGINEER` + `PRODUCT OWNER` |
| `AI-019` | **P2/Med** | `FIGMA-ONLY` | `RagSafetyStatesView` omits `5` V3 recovery cards (`1289:7748`) | `FRONTEND ENGINEER` + `DESIGNER` |
| `AI-020` | **P2/Med** | `DEMO` | Cross-screen contradiction (`Ahmed Hassan` Ibuprofen vs Penicillin; PLAVIX `setid` `de8b0b67` vs `de8a19c2`; `/SessionsAll` typo) | `DESIGNER` + `PRODUCT OWNER` |
| `AI-021` | **P2/Med** | `DEMO` | Single global `clarifiedSelection`; missing 10MB/MIME validation; no OCR upload on `/pharmacist/ai` *(blob leak **fixed** `FE-016`)* | `FRONTEND ENGINEER` |
| `AI-022` | **P2/Med** | `UNKNOWN` | Retention policy, image TTL, & `maxRetentionLimit` unspecified | `BACKEND ENGINEER` + `PRODUCT OWNER` |
| `AI-023` | **P2/Med** | `LIVE-CONTRACTED` | `POST .../Sessions/{id}/Delete` returns `HTTP 411` without `Content-Length: 0` | `BACKEND ENGINEER` + `FRONTEND ENGINEER` |
| `AI-024` | **P2/Med** | `DEMO` | `tests/ai-routes-qa.mjs` tests Demo only, masks `/admin/ai` guard using `role: "patient"`, omits AR/RTL | `QA ENGINEER` |
| `AI-025` | **P3/Low** | `DEMO` | `87` orphaned untracked assets in `public/assets/ai/` (468 KB, `0` refs) | `FRONTEND ENGINEER` |
| `AI-026` | **P3/Low** | `LIVE-CONTRACTED` | `AdminAiConsole` calls `BloodType/GetAll` instead of `/api/v1/Health*` | `FRONTEND ENGINEER` + `BACKEND ENGINEER` |

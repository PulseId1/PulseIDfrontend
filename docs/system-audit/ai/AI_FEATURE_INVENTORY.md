# PulseID — AI Feature Inventory

**Document ID:** `AI-DOC-01`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Classification Key:** `LIVE-CONTRACTED` · `DEMO/HARDCODED UI` · `FIGMA-ONLY/PROPOSED` · `UNKNOWN`

| Feature | Role(s) | Classification | Evidence & Current Reality |
| :--- | :--- | :---: | :--- |
| Authenticated AI RAG Chat (`POST /api/v1/AIAssistant/Chat`) | Patient, Doctor, Pharmacist | `LIVE-CONTRACTED` (broken FE map) | Swagger + `401` probe verified; FE sends undeclared `role`, drops `sessionId`, Doctor/Pharm omit `patientId`, misreads `status` as `safetyState` |
| Scan & Chat (`POST /api/v1/AIAssistant/ScanAndChat`) | Patient, Doctor, Pharmacist | `LIVE-CONTRACTED` (partial FE map) | Swagger + `401` probe verified; `PatientAiWorkspace` drops `ocrResult` (left panel stays empty) |
| Prescription OCR (`POST /api/v1/OCR/ScanPrescription`) | Patient, Doctor, Pharmacist | `LIVE-CONTRACTED` (untyped) | Swagger `ObjectSuccessResponse` + `401` probe; FE omits `PatientId`; `UploadPrescriptionModal` guesses keys |
| OCR Confirm & Save (`POST /api/v1/OCR/ConfirmAndSave`) | Patient, Doctor, Pharmacist | `LIVE-CONTRACTED` (FE unwired) | Swagger includes `safetyCheck`, `addedByRole`, `recordType`; **0 FE callers** |
| Chat Sessions (`Sessions`, `Sessions/All`, `Messages`, `Rename`, `Delete`) | Patient, Doctor, Pharmacist | `LIVE-CONTRACTED` (FE unwired) | `5` endpoints verified `401` (`411` edge on `Delete` w/o CL); **0 FE callers** |
| `5` Unversioned Legacy Aliases | Backend | `LIVE-CONTRACTED` (redundant) | `/api/AIAssistant/*`, `/api/OCR/*`, `/api/prescription/scan` all `401`-enforced |
| 3-Stage OCR Pipeline (`Auto-Trim`, `Qwen3-VL-32B`, `EDA 20,838`) | All | `DEMO/HARDCODED UI` + `UNKNOWN` | Static labels only; internal pipeline unverifiable |
| Optical Viewer / Bounding Boxes (`#1..#4`) & Zoom | Patient, Pharmacist | `FIGMA-ONLY/PROPOSED` / `DEMO` | Mock rows in `demo-ai-data.ts`; no bbox/processed-image schema in Swagger |
| Pharmacist Egyptian AR Counseling Script & Draft Prescriber Note | Pharmacist | `FIGMA-ONLY/PROPOSED` | Figma `1251:7671` only; absent from repo & Swagger |
| Pre-LLM Emergency `123` Short-Circuit (`<100ms`) | Patient (Figma: All) | `DEMO` (client regex on `/patient/ai`) + `UNKNOWN` (server) | Only `7` keywords on 1 page; absent from all other AI surfaces |
| Shared `6` RAG Safety Cards (`/ai/safety-states`) | Shared | `DEMO/HARDCODED UI` | Public static showcase; omits **5 V3 edge/recovery cards** (`1289:7748`) |
| V3 Edge/Recovery Cards (`unclear`, `unverified/503`, `Switch Patient 400`, `See All`, `MarkTaken`) | Shared | `FIGMA-ONLY/PROPOSED` | Figma `1289:7748` only (`GET /SessionsAll` typo vs `Sessions/All`) |
| V3 Reminders & Conflict Alerts in AI | Patient | `LIVE-CONTRACTED` (API) / `FIGMA-ONLY` (AI UI) | `MedicationReminders` (`8`) & `Notifications` (`4`) exist; unwired in `src/features/ai/` |
| V3 Patient Food / Lifestyle Photo Chat | Patient | `FIGMA-ONLY/PROPOSED` | Figma `1285:7811` only; no non-Rx image schema in Swagger |
| Admin AI Cloud Health Console | Admin | `DEMO/HARDCODED UI` + `FIGMA-ONLY` | **NO `RoleGuard`!** Hardcodes Cloud Run revisions & KPIs; misuses `BloodType/GetAll` |
| Admin Zero-PHI Audit Feed & Ops Assistant | Admin | `FIGMA-ONLY/PROPOSED` | No audit-log or ops-assistant endpoint in Swagger |
| Model Stack (`MedGemma V2`, `Qwen3-VL-32B`, `8B v3`, `NVIDIA L4`) | ML / Backend | `UNKNOWN` | Zero runtime evidence in Swagger or repo |
| Clinical Validation (`423` cases, `8/8` pass, `13.06s`, `45` SPL) | Clinical / ML | `UNKNOWN` | Claimed in Figma/`AdminAiConsole` with zero artifacts in repo |
| Internal IAM (`--no-allow-unauthenticated`) & Secret Rotation | DevOps / Sec | `UNKNOWN` | Flagged as *"Next Hardening Action"* in Figma `1268:8035` (`AI-006`) |

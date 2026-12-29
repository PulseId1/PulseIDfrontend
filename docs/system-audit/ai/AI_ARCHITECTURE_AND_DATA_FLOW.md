# PulseID — AI Architecture & Data Flow

**Document ID:** `AI-DOC-02`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

## 1. End-to-End Observed AI Topology

The complete AI data-flow diagram (explicitly marking **Confirmed/Live** vs **Demo/Drifted** vs **Unknown**) is in [`../shared/SYSTEM_DIAGRAMS.md`](../shared/SYSTEM_DIAGRAMS.md) (§7).

### 1.1 Dedicated Frontend AI Routes (All `5` Untracked in `git`)
| Route | Guard | Live API Called | Key Observations |
| :--- | :---: | :--- | :--- |
| `/patient/ai` | `patient` layout | `chat`, `scanAndChat` | Drops `ocrResult`; omits `sessionId`; sends `role`; fails open to `SUPPORTED_SPL`; blob/timer leaks **fixed (`FE-016`)** |
| `/doctor/ai` | `doctor` layout | `chat` | **Omits `patientId` & `sessionId`**; hardcodes `"Consent Verified · Expires Dec 28, 2026"` |
| `/pharmacist/ai` | `pharmacist` layout | `chat` | **Omits `patientId` & `sessionId`**; no OCR upload UI; local-only `gateStatus` |
| `/ai/safety-states` | **NONE** | None | Renders `6/11` Figma states |
| `/admin/ai` | **NONE** | `ReferenceService.getBloodTypes()` | Exposes internal Cloud Run revisions, GPU/model labels, `pharmacist_review_queue.csv`, hardcoded KPIs |

### 1.2 Portal-Embedded AI Surfaces (`4` Files)
- `src/features/patient/components/ai-assistant-modal.tsx` — sends `patientId`, omits `sessionId`, drops `sources`/`warnings`/`status`, no Emergency 123 check.
- `src/features/patient/components/upload-prescription-modal.tsx` — **`AI-002` CRITICAL:** bypasses `POST /api/v1/OCR/ConfirmAndSave`; guesses `ocrResult` keys; on OCR failure can write **`ocrError` text straight into live `Prescription.note`**!
- `src/features/doctor/components/doctor-ai-assistant-panel.tsx` — sends `patientId`, drops `warnings`/`status`/`clarificationQuestions`, shows footer disclaimer (`423:6532`).
- `src/features/pharmacist/ai-medical-assistant-drawer.tsx` — sends `patientId`, drops `warnings`/`status`/`clarificationQuestions`.

### 1.3 Orphaned Assets
- `public/assets/ai/`: **`87` untracked files** (`85` SVG + `2` PNG, `468,350` bytes) with **`0` references anywhere in `src/`** (`AI-025`).

## 2. Live Swagger AI/OCR Surface (`14` Endpoints — All `401`-Enforced)
`POST /api/v1/AIAssistant/Chat` (+ alias), `POST /api/v1/AIAssistant/ScanAndChat` (+ alias), `GET /api/v1/AIAssistant/Sessions`, `GET /api/v1/AIAssistant/Sessions/All`, `GET /api/v1/AIAssistant/Sessions/{sessionId}/Messages`, `POST /api/v1/AIAssistant/Sessions/{sessionId}/Rename`, `POST /api/v1/AIAssistant/Sessions/{sessionId}/Delete` *(returns **`411 Length Required`** without `Content-Length: 0`)*, `POST /api/v1/OCR/ScanPrescription` (+ 2 aliases), `POST /api/v1/OCR/ConfirmAndSave` (+ alias).

> **Note:** `GET /api/v1/AIAssistant/Sessions/{id}/*` expects **int32** (`404` on UUIDs). No AI/RAG/GPU health endpoint exists in Swagger.

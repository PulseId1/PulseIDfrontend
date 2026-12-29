# PulseID — AI Integration & Contract Drift Audit

**Document ID:** `AI-DOC-03`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

## 1. Field-by-Field Contract Mismatch Summary (`16` Distinct Mismatches)

> All live Swagger AI/OCR schemas declare `additionalProperties: false` and `required: []`.

| # | Schema / Endpoint | Live Swagger (`swagger_live.json`) | Frontend (`types.ts` / `ai-ocr-service.ts`) | Sev |
| :-: | :--- | :--- | :--- | :---: |
| 1 | `AIChatRequest.message` | `string \| null` | `string` (stricter, OK) | Low |
| 2 | `AIChatRequest.sessionId` | `int32 \| null` | **MISSING** | **High** |
| 3 | `AIChatRequest.role` | **NOT PRESENT** (`additionalProperties: false`!) | `role?: "patient"\|"doctor"\|"pharmacist"\|null` | **High** |
| 4 | `AIChatResponse.sessionId` | `int32 \| null` | **MISSING** | **High** |
| 5 | `AIChatResponse.sessionTitle` | `string \| null` | **MISSING** | Med |
| 6 | `AIChatResponse.status` | `string \| null` | `safetyState?: ...` **(Name mismatch → fails open to `"SUPPORTED_SPL"`!)** | **Crit** |
| 7 | `AIChatResponse.sources` | `RagSourceDto[]` (`source_id`, `title`, `publisher`, `url`, `section`, `version`) | `citations?: AICitationDTO[]` (`id`, `label`, `source`, `setId`, `section`, `severity`) | **Crit** |
| 8 | `AIChatResponse.warnings` | `RagWarningDto[]` (`type`, `rule_id`, `severity`, **`message_ar` only!**) | **MISSING** (drops clinical DDI/allergy warnings!) | **Crit** |
| 9 | `AIChatResponse.clarificationQuestions` | `string[] \| null` | **MISSING** | **High** |
| 10 | `AIChatResponse.emergencyTriggered` | **NOT PRESENT** | `emergencyTriggered?: boolean` | **High** |
| 11 | `AIScanChatResponse` | `ocrResult: nullable` (untyped) | Adds undeclared `pipelineLatencyMs`, `fallbackUsed`; UI discards `ocrResult` | **High** |
| 12 | `ScanAndChat` multipart | `image`, `Message`, `PatientId`, `SessionId` | Omits `SessionId` | Med |
| 13 | `ScanPrescription` multipart | `image`, `PatientId` | Omits `PatientId` | **High** |
| 14 | `OcrConfirmAndSave*` | Full HITL save + `ClinicalSafetyCheckResult` | **COMPLETELY MISSING** | **Crit** |
| 15 | `ChatSession*` (`5` ops) | List/All/Messages/Rename/Delete | **COMPLETELY MISSING** | **High** |
| 16 | `Sessions/All` response | Generic untyped `DataPagingSuccessResponse` | **MISSING** | Med |

## 2. False Compatibility Banner
`BackendCompatibilityBanner` (`src/features/ai/components/ai-shared-ui.tsx:69`) tells users *"Cached backend Swagger (72 paths) does not yet declare AI/OCR routes"*, whereas live Swagger declares **`208` paths including `14` AI/OCR endpoints**.

## 3. Transport & Test Findings
- **`AiOcrService` timeout:** `45s` vs Figma `180s` GPU cold-start claim (`AI-017`). No `429` contract or `503` retry backoff.
- **`tests/ai-routes-qa.mjs`:** Runs Demo Mode only, omits AR/RTL, passes `role: "patient"` for `/admin/ai` (masking missing guard!), skips live/error/upload/modal checks (`AI-024`).

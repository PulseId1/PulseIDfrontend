# PulseID — Backend API Contract Audit

**Document ID:** `BE-DOC-02`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

## 1. Contract Evolution (`Nov 26 → Dec 28, 2026`)
| Metric | Nov 26 | Nov 28 | Dec 24 | **Dec 28 (`swagger_live.json`)** |
| :--- | :---: | :---: | :---: | :---: |
| Paths / Operations | 127 | 140 | 186 | **208** |
| Component Schemas | 24 | 30 | 178 | **201** |
| Controller Tags | 22 | 25 | — | **35** |
| Auth Required / Public | Mixed | Partial | 62/62 probed `401` | **181 / 27** |
| Empty `200` Schemas | ~127 | ~110 | 4 | **11** |
| Password Fields in Read DTOs | — | — | 0 | **0** *(write DTOs only)* |

## 2. DTO Contract Mismatches (`8` Interfaces)
| TypeScript Interface | Swagger Schema | Only in Frontend `types.ts` | Only in Live Swagger | Severity |
| :--- | :--- | :--- | :--- | :---: |
| `AIChatRequest` | `AIChatRequest` | `role` | `sessionId` | **P1/P2** |
| `AIChatResponse` | `AIChatResponse` | `citations`, `emergencyTriggered`, `safetyState` | `sessionId`, `sessionTitle`, `sources`, `warnings`, `status`, `clarificationQuestions` | **P1** |
| `AIScanChatResponse` | `AIScanChatResponse` | `fallbackUsed`, `pipelineLatencyMs` | `clarificationQuestions`, `consentVerified`, `needsClarification`, `patientId`, `reply`, `sessionId`, `sessionTitle`, `sources`, `status`, `userType`, `warnings` | **P1** |
| `OTCDTO` | `OTCDTO` | — | `addedByName`, `addedByRole` | **P3** |
| `PrescriptionDTO` | `PrescriptionDTO` | — | `addedByName`, `addedByRole` | **P3** |
| `PastMedicalHistoryDTO` | `PastMedicalHistoryDTO` | `userId` (legacy alias) | — | **P3** |
| `EmergencyContactDTO` | `EmergencyContactDTO` | `fullName`, `phone`, `relationship` | — (Swagger typo `relationShip`) | **P3** |
| `UserAddUpdateDTO` | `UserAddUpdateDTO` | 18 read-model fields conflated with write DTO | — | **P3** |

## 3. Structural Contract Defects
1. **`5` Unversioned Duplicate Route Aliases (`BE-007`):** `/api/AIAssistant/chat`, `/api/AIAssistant/scan-and-chat`, `/api/OCR/confirm-and-save`, `/api/OCR/scan`, `/api/prescription/scan` duplicate `/api/v1/*`.
2. **`11` Empty `200` Response Schemas (`BE-006`):** `Sessions/{id}/Delete`, `Sessions/{id}/Rename`, `ProfileImage/delete`, `Attachments/delete`, `Consultation/delete`, `MedicationReminders/{Delete,MarkTaken,ProcessDue,Snooze,Toggle}`, `Notifications/MarkRead`.
3. **`4` Non-Standard `200` Envelopes (`BE-012`):** `Users/Login`, `Users/ResendOTp` return flat `{message, success, typeId, userId}`; `VerificationDocument` & `Attachments/Download` return binary/string.
4. **HTTP Verb & Tag Inconsistencies (`BE-011`):** `1` `DELETE` vs `47` `POST` deletes; `0` `PUT`/`PATCH`; `19` ops where tag ≠ route segment.
5. **Typos Retained for v1 Backwards Compat:** `Clincs Plus`, `Citys`, `GetPatientsRequets`, `GetDoctorsPatientsRequets`, `PatientsRequetsApprove`, `PatientsRequetsHistory`, `ResendOTp`, `relationShip`, `LoginParamterDTO`, `SignInParamterDTO`, `Reject` (vs `Rejected`).
6. **Mixed JSON Casing in RAG DTOs:** `RagSourceDto` (`source_id`) & `RagWarningDto` (`rule_id`, `message_ar`) use `snake_case` inside an otherwise `camelCase` contract.
7. **HTTP `411 Length Required` Edge Case (`AI-023`):** `POST /api/v1/AIAssistant/Sessions/{sessionId}/Delete` without `Content-Length: 0` fails at Google Frontend.
8. **Missing `429` & `503` Docs:** `Users/Login` & `Users/ResendOTp` omit `503` in Swagger (`BE-AUTH-02`); AI/OCR endpoints omit `429 Too Many Requests`.

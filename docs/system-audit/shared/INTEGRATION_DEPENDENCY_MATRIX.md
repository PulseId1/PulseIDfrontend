# PulseID — Integration Dependency Matrix

**Document ID:** `SHARED-DOC-04`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

| Downstream Workstream | Blocked By (Upstream Dependency) | Owner of Blocker | Unblock Verification Gate |
| :--- | :--- | :--- | :--- |
| **Fresh Live Authenticated E2E (`WF-1, 4, 7..17`)** | `BE-AUTH-02` (SMTP OTP `503`) | `BACKEND ENGINEER` | `POST /api/v1/Users/Login` `200` + OTP delivered for P/D/Ph |
| **Production Browser Calls on `pulseideg.com`** | `BE-001` (CORS missing custom domain) | `BACKEND ENGINEER` | `GET`/`OPTIONS` return `ACAO: https://pulseideg.com` + `ACAC: true` |
| **Live Avatar & Medical Attachment Round-Trips** | `BE-STR-01` & `BE-STR-02` (`HTTP 500`) + `QA-004` UI | `BACKEND ENGINEER` + `FRONTEND ENGINEER` | Upload → `GetAll` → `Download` → `delete` passes live |
| **Doctor Clinical Writes (`WF-7, 8, 9`)** | `BE-PERM-01` (`403`) + `DEC-004` (Consent matrix) + `Q-BE-004` | `PRODUCT OWNER` + `BACKEND ENGINEER` | Matrix test (unverified/verified × partial/full) matches spec |
| **Pharmacist Live Dispense (`WF-12`)** | `QA-001` (unwired UI) + `BE-010` (`PrescriptionDTO` shape) + `WF-9` | `FRONTEND ENGINEER` + `BACKEND ENGINEER` | Doctor Rx → Pharmacist `IncomingPrescriptions` → `Dispense` `200` |
| **Safe AI / OCR Integration (`WF-15, 16`)** | `Q-AI-001` (typed schemas/enums) + `AI-002` (`ConfirmAndSave`) + `AI-009` (`message_en`) | `AI ENGINEER` + `BACKEND ENGINEER` + `FRONTEND ENGINEER` | Aligned DTOs, zero fail-open badges, `ConfirmAndSave` live pass |
| **Guarded `/admin/ai` Console** | `DEC-007` (Admin `typeId=4` & console placement) + `BE-008` | `SHARED / ARCHITECTURE` + `BACKEND ENGINEER` | Non-admin/unauth blocked; live `/Health*` replaces `BloodType` |
| **AI Cloud Security Sign-Off** | `AI-006` (IAM `--no-allow-unauthenticated` + secret rotation) | `BACKEND ENGINEER` / DevOps | Verified IAM export + rotation confirmation |
| **AI/Portal Arabic RTL & Mobile Parity** | `DES-001` (mobile) + `DES-003` (dark) + `DES-011` (RTL specs) | `DESIGNER` | Approved Figma specs + RTL browser QA pass |
| **CI Test Reproducibility** | `QA-009` (`i18n.browser.mjs`) + `QA-011` (un-ignore `/tests`) | `QA ENGINEER` + `FRONTEND ENGINEER` | Clean clone runs `test:i18n` & `test:e2e:i18n` exit `0` |

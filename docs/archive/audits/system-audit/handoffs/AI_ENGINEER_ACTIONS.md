# PulseID — AI Engineer Action Handoff

**Recipient:** AI / ML Engineers (coordinating with Backend, Security/DevOps & Clinical Lead)  
**Date:** `2026-12-29` · **Version:** `1.0`  
**Live AI/OCR Surface:** `14` Swagger endpoints (`9` canonical `/api/v1/*` + `5` unversioned aliases; all `401`-enforced)  
**Detailed Archive:** [`ai/AI_INTEGRATION_AUDIT.md`](../ai/AI_INTEGRATION_AUDIT.md) · [`ai/AI_REQUIREMENTS_GAPS.md`](../ai/AI_REQUIREMENTS_GAPS.md)

> **Important Triage Correction:** During consolidation, **4 AI findings originally labeled P0/P1 defects were demoted to `UNVERIFIED` / `TECHNICAL CLARIFICATION`** because internal AI/RAG/OCR Cloud Run services are NOT exposed via Swagger or repository source. Only **`AI-01`** is a confirmed contract/integration gap that requires AI+Backend implementation right now; the remaining 4 items require **evidence and written answers** before release sign-off. Frontend AI bugs (`UploadModal`, fail-open badges, unguarded `/admin/ai`) are assigned strictly to [`FRONTEND_ACTIONS.md`](./FRONTEND_ACTIONS.md).

---

## Summary of Assigned Items (`5` Total — `1` Confirmed Integration Gap, `4` Technical Clarifications)

| ID | Priority | Classification | Short Title | Status | Dependency |
| :--- | :---: | :--- | :--- | :---: | :--- |
| `AI-01` | **P1** | `CONFIRMED INTEGRATION GAP` | Publish typed AI/OCR OpenAPI schemas, `message_en`, & traceability fields | `OPEN` | None |
| `AI-CL-01` | **P0** *(verify)* | `TECHNICAL CLARIFICATION` (`UNVERIFIED`) | Confirm internal Cloud Run IAM (`--no-allow-unauthenticated`) & secret rotation | `OPEN` | Cloud Run IAM |
| `AI-CL-02` | **P1** | `TECHNICAL CLARIFICATION` (`UNVERIFIED`) | Confirm deployed models, datasets (`20,838`/`45`), & clinical validation (`423` cases) | `OPEN` | Clinical Lead |
| `AI-CL-03` | **P1** | `TECHNICAL CLARIFICATION` (`UNVERIFIED`) | Document PHI redaction, Emergency `123` SLA, & `validate_citations()` abstention | `OPEN` | `PD-05` |
| `AI-CL-04` | **P2** | `TECHNICAL CLARIFICATION` (`UNVERIFIED`) | Publish latency SLO (`45s` vs `180s`), `429` limits, bbox/image & retention rules | `OPEN` | `PD-07` |

---

## Section A — Confirmed Integration Gap (`AI-01`)

### `AI-01` — Typed AI/OCR Schemas, Bilingual Warnings (`message_en`) & Traceability Fields
- **Priority:** `P1` · **Classification:** `CONFIRMED INTEGRATION GAP` · **Status:** `OPEN`
- **Problem:** Live Swagger exposes `14` AI/OCR endpoints, **but critical fields are untyped, Arabic-only, or missing**, blocking safe frontend integration:
  1. `ocrResult`, `POST /api/v1/OCR/ScanPrescription` response, and `GET /api/v1/AIAssistant/Sessions/All` items are untyped (`ObjectSuccessResponse` / generic `DataPagingSuccessResponse`), with `0` enums and `required: []` on every AI schema (`AI-010`).
  2. `RagWarningDto` and `ClinicalSafetyWarning` emit **`message_ar` only** — English-language users cannot read drug/allergy safety alerts (`AI-009`).
  3. Responses carry **no `modelVersion`, `promptVersion`, `ragIndexVersion`, `traceId`/`correlationId`, or `fallbackUsed`**, preventing clinical incident reconstruction (`AI-014`).
  4. `AIChatRequest` declares `additionalProperties: false` with **no `role` field**, while the frontend currently sends `role`.
  5. Mixed casing (`source_id`, `rule_id`, `message_ar` inside camelCase JSON).
- **Actual Evidence:** Live `swagger_live.json` inspection + `14/14` unauth probes (`2026-12-28`); see [`AI_INTEGRATION_AUDIT.md`](../ai/AI_INTEGRATION_AUDIT.md) §1.
- **Expected Behavior:** Strictly typed, versioned AI/OCR contract with bilingual safety warnings, concrete enums (`status`, `severity`, `type`, `category`), and traceability metadata.
- **Required Action:**
  1. Publish exact JSON schemas + OpenAPI enums + anonymized sample payloads for `ocrResult`, `ScanPrescription`, `Sessions/All`, `AIChatResponse.status`, `RagWarningDto`, and `ClinicalSafetyCheckResult`.
  2. Add `message_en` (or `lang`-header-localized `message`) to `RagWarningDto` & `ClinicalSafetyWarning`.
  3. Add `traceId`, `modelVersion`, `promptVersion`, `ragIndexVersion`, and `fallbackUsed` to AI/OCR responses.
  4. Confirm in writing that role is derived **strictly from JWT claims** (and frontend must drop `role` from `AIChatRequest`).
  5. Confirm server-side role routing on `POST /api/v1/OCR/ConfirmAndSave` (Pharmacists cannot create `Prescription` records; `addedByRole` cannot be spoofed — see `PD-04`).
- **Dependencies:** Backend engineer coordinates OpenAPI emission; `PD-04` for Pharmacist `ConfirmAndSave` routing.
- **Acceptance Criteria:**
  1. Updated OpenAPI snapshot defines concrete DTOs & enums for `ocrResult`, `status`, `severity`, `type`, `category`.
  2. English safety warning text returned when `lang: en` (or `message_en` present).
  3. Traceability fields emitted on every AI/OCR response.
  4. Unit/integration test proves spoofed `addedByRole` or Pharmacist→`Prescription` is rejected `403`.
- **Verification Method:** OpenAPI schema diff + authenticated anonymized sample request/response capture.

---

## Section B — Unverified Claims Requiring Technical Clarification (`AI-CL-01` – `AI-CL-04`)

> **Why Demoted:** Neither Swagger nor the frontend repository contains backend AI source code, deployment manifests, or validation reports. These items must be **answered with evidence** — not assumed broken or assumed working.

### `AI-CL-01` — Internal Cloud Run IAM Hardening & Legacy Secret Rotation (`AI-006`)
- **Priority:** `P0` *(verification gate before AI launch)* · **Classification:** `TECHNICAL CLARIFICATION` (`UNVERIFIED`) · **Status:** `OPEN`
- **Problem:** Figma screen `05` (`1268:8035`) states: *"Next Hardening Action: Enforce `--no-allow-unauthenticated` IAM ID tokens on internal AI/RAG services & rotate legacy secrets."* There is zero evidence in repo/Swagger showing whether this has been completed.
- **Actual Evidence:** Figma node `1268:8035` ([`AI_REQUIREMENTS_GAPS.md`](../ai/AI_REQUIREMENTS_GAPS.md) `AI-006`).
- **Expected Behavior:** Zero internal AI/RAG/OCR Cloud Run services accept unauthenticated public HTTP requests; no legacy/compromised secrets remain active.
- **Required Action:** Coordinate with DevOps/Security to verify IAM bindings on all internal AI/RAG/OCR services and confirm rotation status/date of any legacy secrets.
- **Dependencies:** GCP Cloud Run IAM access.
- **Acceptance Criteria:** Written confirmation (sanitized IAM policy export or CLI output) showing `--no-allow-unauthenticated` / invoker-only access + secret rotation date (or remediation ETA).
- **Verification Method:** Unauthenticated probe to internal service URLs returns `403` from Google IAM (not application `200`).

---

### `AI-CL-02` — Deployed Model Stack & Clinical Validation Evidence (`AI-012`)
- **Priority:** `P1` · **Classification:** `TECHNICAL CLARIFICATION` (`UNVERIFIED`) · **Status:** `OPEN`
- **Problem:** Figma `1251:7491` and `AdminAiConsole` display specific model & validation claims as live fact: **`Qwen3-VL-32B`**, **`8B Bilingual v3` fallback**, **`MedGemma V2 Multi-LoRA`**, **`20,838` EDA Egyptian drugs**, **`45` DailyMed SPL pairs**, **`423` physician-approved cases** (`pharmacist_review_queue.csv`), **`8/8` (`100%`) safety benchmark**, and **`13.06s` median latency**. None of these claims have supporting artifacts in the repo or Swagger.
- **Actual Evidence:** Hardcoded in `src/features/ai/components/admin-ai-console.tsx` & Figma `1251:7491` ([`AI_FEATURE_INVENTORY.md`](../ai/AI_FEATURE_INVENTORY.md)).
- **Expected Behavior:** Any model, dataset, or clinical validation claim shown to users/stakeholders is backed by verifiable production evidence; unverified claims are removed.
- **Required Action:** Provide a short signed manifest confirming: (a) exact deployed model/version per service, (b) exact drug/SPL catalog version & count, and (c) link/summary of actual clinical review results (`423` cases, `8/8` test). Clearly flag anything proposed/unvalidated so Frontend removes it.
- **Dependencies:** Clinical Lead sign-off for any medical accuracy/safety claim.
- **Acceptance Criteria:** Signed 1-page model & validation memo distinguishing `Deployed & Validated` vs `Experimental / Proposed`.
- **Verification Method:** Cross-check memo against Cloud Run revision manifest and test artifact.

---

### `AI-CL-03` — PHI Redaction, Emergency `123` SLA & Citation Abstention Rules (`AI-013`, `AI-016`)
- **Priority:** `P1` · **Classification:** `TECHNICAL CLARIFICATION` (`UNVERIFIED`) · **Status:** `OPEN`
- **Problem:** UI badges claim `"Zero-PHI De-identified"` and `"<100ms Egypt Emergency 123 Pre-LLM Short-Circuit"`, yet clients upload raw `patientId` and unredacted prescription images (containing patient names, national IDs, doctor names). Currently only `/patient/ai` has a narrow 7-keyword client regex. It is unknown how `validate_citations()` handles unindexed drug pairs vs `unverified` checks.
- **Actual Evidence:** Code & Figma audit ([`AI_REQUIREMENTS_GAPS.md`](../ai/AI_REQUIREMENTS_GAPS.md) `AI-013`, `AI-016`).
- **Expected Behavior:** Verified privacy boundary, deterministic bilingual Emergency `123` triage server-side (not just client regex), and safe abstention (zero false reassurance on unindexed pairs).
- **Required Action:** Document:
  1. Exact PHI/PII redaction pipeline for images and text, plus any **third-party external LLM APIs/sub-processors** and data region.
  2. Server-side Emergency `123` keyword/classifier rules (EN + MSA + Egyptian Arabic), exact `status` string returned, and measured latency.
  3. How `validate_citations()` works and exact `status` values for `INSUFFICIENT_EVIDENCE` vs `unverified`/`503`.
- **Dependencies:** `PD-05` (Legal/Clinical opt-in consent & liability policy).
- **Acceptance Criteria:** Signed 1-page AI Data-Flow & Safety spec covering sub-processors, Emergency `123` positive/negative test cases, and abstention behavior on out-of-catalog pairs.
- **Verification Method:** Review of spec + targeted test suite outputs on synthetic non-PII prompts.

---

### `AI-CL-04` — Latency SLOs, Rate Limits, OCR Payload & Data Retention (`AI-017`, `AI-022`)
- **Priority:** `P2` · **Classification:** `TECHNICAL CLARIFICATION` (`UNVERIFIED`) · **Status:** `OPEN`
- **Problem:** Operational parameters conflict or are missing:
  - Client timeout is **`45s`** (`ai-ocr-service.ts`) vs Figma **`180s`** GPU cold-start recovery claim.
  - Swagger documents **no `429 Too Many Requests`** despite claiming *"Rate-Limited"*.
  - Unknown whether `ScanPrescription` returns **bounding-box coordinates & ink-clarified image URL** (shown in Figma `1251:7492/7671`).
  - Unknown `maxRetentionLimit`, **raw Rx image TTL**, allowed **MIME types / max file size (10MB?)**, hard vs soft delete on `Sessions/{id}/Delete`, and whether food/lifestyle photo chat (`1285:7811`) is supported by `ScanAndChat`.
- **Actual Evidence:** `ai-ocr-service.ts:41,62,79`, `swagger_live.json`, Figma `1262:7615`, `1285:7811`.
- **Expected Behavior:** Documented operational contract enabling accurate frontend timeouts, retry caps, upload validation, and privacy disclosures.
- **Required Action:** Return concise numeric specs for: p50/p95/cold-start latency + recommended client timeout; `429` limits; bbox/processed-image availability (`yes/no`); `maxRetentionLimit` & image TTL; MIME/byte limits; food-photo scope (`yes/no`).
- **Dependencies:** `PD-07` (legal retention alignment).
- **Acceptance Criteria:** Single parameter table signed off by AI/Backend leads and handed to Frontend.
- **Verification Method:** Verification against `ai-ocr-service.ts` configuration & OpenAPI `429`/`413` responses.

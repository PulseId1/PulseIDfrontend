# PulseID — Critical Bugs, Security Findings & Blockers

**Audit Date:** 2026-12-24  
**Scope:** PulseID Frontend (`demo/patient-doctor`) & Live Backend (`https://pulseid-api-566271518532.europe-west1.run.app`)

---

## 1. Open Backend Blockers (Cannot Be Fixed in Frontend)

| Severity | ID | Area / Endpoint | Reproduction & Exact Evidence | Impact | Required Backend Action |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **P1** | `BE-SEC-01` | CORS Policy (All API endpoints) | Live API reflects arbitrary `Origin` header alongside `Access-Control-Allow-Credentials: true`. | High cross-origin credential/data exposure risk. | Replace origin reflection with an explicit allowlist of approved PulseID origins. |
| **P1** | `BE-STR-01` | `POST /api/v1/Account/ProfileImage` | Patient upload: `HTTP 500` (`Trace id: 0HNR1O0OMOGS7:00000001`). Doctor upload: `HTTP 500` (`Trace id: 0HNR1O0OMOGTK:00000001`). | Blocks profile image uploads for all roles. | Inspect Cloud Run storage bucket credentials/IAM permissions and error logs for the Trace IDs above. |
| **P1** | `BE-STR-02` | `POST /api/v1/Attachments/Upload` | Uploading attachment to valid `LabTests` record (`id=6`) returns `HTTP 500` (`Trace id: 0HNR1O0OMOGT6:00000001`). | Blocks all medical record file attachments (Lab, Radiology, Diagnosis) and verification doc uploads. | Fix underlying blob/storage exception referenced by Trace ID. |
| **P2** | `BE-AUTH-01` | `POST /api/v1/Users/SignIn` (OTP invalidation) | Submitting an invalid OTP (`00000`) immediately invalidates the previously valid emailed OTP (`78326` subsequently returned `400: "The OTP is not valid."`). | Single typo locks out user and forces a resend cycle. | Allow limited retry attempts (e.g. 3–5 attempts) with rate limiting before invalidating the active OTP. |
| **P2** | `BE-VAL-01` | `POST /api/v1/OTC/Create` | Returns `HTTP 400: "PharmacyDoctorName is required."` (`PAT-OTC-C`). | Blocks OTC record creation when pharmacy doctor name is omitted or unknown. | Confirm whether `PharmacyDoctorName` should remain mandatory for Pharmacist-only vs Patient self-logged OTC records, and document in OpenAPI schema. |
| **P2** | `BE-PERM-01` | Doctor Writes (`Consultation`, `MedicalDiagnoses`, `MedicalHistory`, `Prescription`) | With `reqAId=5` approved (`categories: "AllergyMenu,ChronicDiseases,LabTests"`) and Doctor `verificationStatusId=1`, all 4 writes returned `HTTP 403: "You do not have access to this patient's records."` (`XROLE-A6`–`A9`). | Blocks end-to-end verification of Doctor clinical writes and downstream Pharmacist dispensing (`PHM-DISP`). | Confirm exact authorization rule (explicit category grant vs `verificationStatusId == 2`), and return specific error message distinguishing missing category vs unverified account. |
| **P3** | `BE-DATA-01` | `GET /api/v1/Places/GetAll` | Returns `totalCount: 0`. | Place directory features have no seeded backend data. | Seed reference places data in staging/production or confirm deprecation. |
| **P3** | `BE-AUTH-02` | JWT claims & cookie transport | Backend JWT omits `iat`/`nbf`; tokens returned in JSON body instead of `HttpOnly; Secure; SameSite` cookies. | Prevents cookie-only XSS hardening (frontend currently uses `sessionStorage` + in-memory). | Consider `HttpOnly` refresh-token cookies and adding `iat` claim. |

---

## 2. Open Frontend / Tooling Issues

| Severity | ID | Area / File | Details | Status |
| :---: | :--- | :--- | :--- | :---: |
| **P3** | `FE-RTL-01` | Mobile AR Header (`390px`) | `"PULSE ID"` wordmark wraps onto 2 lines beside action icons in `patient-medical-info-ar-390.png`. Add `whitespace-nowrap` and tighten mobile icon gap. | Open (minor polish) |
| **P3** | `FE-RTL-02` | Mobile AR Patient Banner (`390px`) | `"معرّف Pulse :ID"` label wraps awkwardly next to full GUID and `"A+"` renders as `"(موجب) A+"`. Stack label/value and add `dir="ltr"` on UUIDs/blood-group tokens. | Open (minor polish) |
| **P3** | `FE-OTC-01` | OTC Create Modal / Service | Verify `pharmacyDoctorName` is always collected/validated before submitting `OTC/Create` to avoid backend `400`. | Open (low) |
| **External** | `TOOL-FIGMA-01` | Figma MCP `get_screenshot` | Returned edit-access/rate-limit error for nodes `1051:6207`, `609:11802`, `609:10815`, `609:10742`. Side-by-side visual comparison remains **BLOCKED**. | External blocker |

---

## 3. Frontend Bugs Fixed & Verified During This Audit

| ID | File(s) Fixed | Root Cause | Resolution | Verification |
| :--- | :--- | :--- | :--- | :---: |
| `FIX-01` | [client.ts](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/api/client.ts), [auth-context.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/auth/auth-context.tsx) | Expired access JWT cleared `RefreshTokenStorage`; no cross-tab logout sync; `getBlob()` lacked proactive refresh & `AbortSignal`. | `clearExpiredAccessTokenOnly()`, single-flight `refreshSession()`, `AUTH_TOKEN_REFRESHED_EVENT`, `BroadcastChannel("pulseid_auth")` + `localStorage` timestamp logout sync, `getBlob()` refresh + abort support. | **PASS** (`AUTH-01`..`08`, `3/3` logout, `3/3` guards) |
| `FIX-02` | [requests-service.ts](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/api/requests-service.ts) | Free-text category labels could violate backend's 13-token CSV allowlist; `normalizeRequestCategories` parameter rejected `null`. | Added `ALLOWED_REQUEST_CATEGORIES` (13 tokens), `REQUEST_CATEGORY_ALIASES`, and updated signature to `raw?: string \| null`. | **PASS** (`tsc`, `eslint`, unit tests, `XROLE-A1`) |
| `FIX-03` | `add-allergy-modal.tsx`, `add-chronic-condition-modal.tsx`, `add-surgery-modal.tsx` | Modals dropped secondary fields (`reaction`, `severity`, `facilityName`, `surgeon`, `notes`) or sent invalid `clinicalStatus`. | Mapped `clinicalStatus` to backend allowlist (`Active`/`Controlled`/`Resolved`) and sent all secondary fields. | **PASS** (`PAT-AL/CH/SURG` C→R→U→R→D→R) |
| `FIX-04` | `add-lab-test-modal.tsx`, `add-radiology-modal.tsx`, `add-diagnosis-modal.tsx` | `labDescription` / `radiologyDescription` omitted; attachment upload skipped after create. | Always send required description fields and invoke `AttachmentsService.upload(...)` post-create (uploads currently hit backend `BE-STR-02` `500`). | **PASS** (record CRUD; upload blocked by `BE-STR-02`) |
| `FIX-05` | `src/app/layout.tsx`, `medical-info-panels.tsx`, `subcategory-nav.tsx`, `records-sidebar.tsx` | Unused `Space_Grotesk` Google Font warning; Figma `526:10248` icon container colors differed. | Removed `Space_Grotesk`, switched to `font-sans`, updated icon background tokens. | **PASS** (visual inspection + build) |
| `FIX-06` | `PatientRegisterForm`, `ClinicianRegisterWizard`, `DoctorService`, `PharmacistService` | Earlier audit fixes: `CountryId` required with `StateId`, clinician `BirthDate`/`GenderTypeId` required, `UserName` rejected `@`/`+`. | Wired `CountryId` state filtering, required clinician fields, sanitized `UserName`. | **PASS** (prior live registration + unit tests) |

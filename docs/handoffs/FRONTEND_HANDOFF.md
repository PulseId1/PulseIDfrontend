# PulseID — Frontend Developer Handoff

**Date:** `2026-12-30` · **Baseline:** Next.js `16.4.6` (`demo/patient-doctor`, `52/52` pages built, `18/18` API tests, `5/5` i18n tests)

---

## 1. High-Priority Routing & Navigation Fixes (`RT-01`–`RT-07`)

| ID | Severity | File(s) & Exact Defect | Required Fix |
| :--- | :---: | :--- | :--- |
| `RT-01` | **High** | `VERIFIED FIXED` — `doctor-ai-workbench.tsx`, `admin-ai-console.tsx`, and `rag-safety-states-view.tsx` now restrict links to authorized role routes | Closed `2026-12-30` |
| `RT-02` | **High** | `VERIFIED FIXED` — `pharmacist/prescriptions/page.tsx` passes `?rx=${encodeURIComponent(rx.id)}&patient=...`; `dispense/page.tsx` matches `p.id \|\| p.rxNumber` | Closed `2026-12-30` |
| `RT-03` | **High** | `VERIFIED FIXED` — `pharmacist/dispense/page.tsx` `goToStep()` preserves existing `searchParams` (`rx`, `id`, `patient`) | Closed `2026-12-30` |
| `RT-04` | **Medium** | Duplicate route aliases (`/patient/doctor*` vs `/doctors*`, `/doctor/patient/[id]` vs `patients/[id]`, `/pharmacist/patient?id=` vs `/[id]`, missing `/patient/pharmacists`) | Standardize canonical routes and keep clean `redirect()` stubs where needed |
| `RT-05` | **Low** | `VERIFIED FIXED` — `Header.tsx` hides duplicate `"Personal Information"` row when `personalInfoHref === profileHref` | Closed `2026-12-30` |
| `RT-06` | **Medium** | `/patient/ai`, `/doctor/ai`, `/pharmacist/ai` missing from primary desktop/mobile navbars | Add nav entries per `PD-01` / `DES-02` |
| `RT-07` | **Medium** | `VERIFIED FIXED` — Removed `isActiveDevPreview` bypass from `src/components/auth/role-guard.tsx` | Closed `2026-12-30` |

## 2. Authorization & Integration Cleanup (`AUTHZ-03`, `AUTHZ-04`, `FE-06`, `FE-08`, `FE-09`)
- **`AUTHZ-04`:** `VERIFIED FIXED (2026-12-31)` — `RequestsService.update()` in `src/lib/api/requests-service.ts` now sends only `{ id, note }` matching Swagger (`"Changes the note only"`).
- **Access Request Card UX (`todo/bugs/bug3.md`):** `VERIFIED FIXED (2026-12-31)` — Compact 3-column category chip grid with live count badge, inline `Select all` / `Clear all`, segmented `View`/`Edit` control, and bottom CTA summary in `simple-access-request-card.tsx` and `pharmacist-selected-patient-card.tsx`.
- **Upload Report Modal (`PastMedicalHistory` `400` fix):** `VERIFIED FIXED (2026-12-31)` — `upload-report-modal.tsx` now filters attachable targets to the 7 backend-supported `RecordType` values (`LabTests`, `RadiologyTests`, `Prescription`, `MedicalDiagnoses`, `MedicalHistory`, `OTC`, `Consultation`).
- **`PatientAiWorkspace` stale error banner:** `VERIFIED FIXED (2026-12-31)` — clears `liveError` before sending each live chat message.
- **`AUTHZ-03`:** Evaluate cookie-backed Next.js `middleware.ts` if SSR route protection is required before client hydration.
- **`FE-06`:** Unify access-request category lists (`5` vs `9` vs `13` categories) after `PD-03` sign-off; prevent accidental empty `categories: ""` wildcard unless explicitly selected.
- **`FE-08`:** Wire `AttachmentsService.{getAll,download,delete}` into record detail views and `AccountService.uploadVerificationDocuments()` into clinician profiles.
- **`FE-09`:** Add Arabic/RTL dictionary for `src/features/ai/components/*` once `PD-05`/`DES-04` approve copy.

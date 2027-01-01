# PulseID — Product & Design Decisions Required

**Date:** `2026-12-30` · **Status:** Unresolved business, legal, and CTO governance questions requiring explicit sign-off before release.

| ID | Priority | Topic | Decision Needed | Blocks |
| :--- | :---: | :--- | :--- | :--- |
| `RT-08` | **High** | **CTO Review Record Missing** | Provide the CTO's review notes/transcript so reported navigation/business defects can be verified and tracked | Final CTO sign-off |
| `AUTHZ-01` | **Critical** | **Wildcard Consent (`categories: ""`)** | Should empty `categories` be rejected (`400`), mean "zero categories", or be an explicit "Full Record Access" option shown clearly to the Patient? | `BACKEND_DEVELOPER_HANDOFF`, `FE-06` |
| `PD-01` | **Critical** | **RC1 AI Scope & Demo Policy** | Confirm whether AI/OCR ships in RC1 (currently `503` live) or is deferred to RC2, and confirm prod Demo Mode policy (`NEXT_PUBLIC_ENABLE_DEMO_MODE`) | `AI-01`, `RT-06`, `FE-09` |
| `PD-02` | **Critical** | **OTP Channel & Retry Policy** | Confirm Email-only MVP vs SMS OTP, OTP TTL, and max attempts (`3–5`) before invalidation | `BE-06` |
| `PD-03` | **Critical** | **Law 151/2020 Consent & Category Matrix** | Approve exact 13-category Read/ReadWrite rules, `Consultation` inclusion, and `expiresAt` defaults | `BE-04`, `FE-06` |
| `PD-04` | **Critical** | **Pharmacy Scope & Rx Line Items** | Confirm Pharmacist OTC vs Rx scope, partial-dispense rules, and flat vs line-item `PrescriptionDTO` | `BE-08` |
| `PD-05` | **Critical** | **AI Safety Disclaimers & PHI** | Approve exact EN/AR non-diagnostic disclaimers, opt-in PHI rules, and offline `503` fallback UX | `AI-01`, `FE-09` |
| `PD-06` | **High** | **System Admin (`UserType=4`) Scope** | Define Admin permissions (`Account/Verify`, `/admin/ai` placement) and confirm `Pharmacy Super Admin` deferral | `BE-07` |
| `PD-07` | **High** | **Retention & Account Deletion** | Define soft-delete/anonymization rules for accounts with legal Rx history and AI chat retention TTL | Backend / Legal |
| `PD-08` | **Medium** | **Remaining Figma Extras** | *(Patient registration photo already removed per user `1dbe21f`.)* Decide keep/remove for `EGP 10` step banner, QR ID, Biometrics, and lab provenance badges | `DES-04` |
| `PD-09` | **High** | **Prod Domain, Support Email & Legal URLs** | Confirm final production domain(s) (`pulseideg.com`), support mailbox, and published Privacy/Terms URLs | `BE-02` |

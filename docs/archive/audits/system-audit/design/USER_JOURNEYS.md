# PulseID — Product & System User Journeys

**Document ID:** `DES-DOC-04`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

This document maps the intended user journeys across all **6 roles** identified in Figma, repository docs, and open comments — highlighting every **consent gate**, **cross-role dependency**, and **disconnected/dead-end step**.

| Actor | Journey | Entry → Key Actions → Exit | Consent / Auth Gate | Cross-Role Dependency | Broken Steps & Dead Ends |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Patient** | Onboarding & Auth | `/` → `/auth/role` → Register → OTP → Info → Login → `/patient` | Public → Bearer JWT | Feeds lookup directory | SMS vs Email OTP conflict; `BE-AUTH-02` `503`; no Forgot Password/resend UX in Figma |
| **Patient** | Profile & Medical Info | `/patient` → `/patient/profile/edit` / `/medical-info` / `/records` | Patient JWT | Feeds AI/RAG, Doctor, Pharmacist | Missing photo edit modal & Delete Account modal in Figma; `BE-STR-01/02` `500`s; no QR ID; `EGP 10` steps card has no destination |
| **Patient** | Consent & Access Control | `/patient/access-requests` → Inspect → Approve/Reject/Revoke → History | Patient JWT | Gates Doctor & Pharmacist reads/writes | `583:5341` says Read-Only (5 items) vs Doctor write screens; concurrent multi-doc consent unclear; History detail popup missing |
| **Patient** | AI Companion, OCR & Reminders | `/patient/ai` → Upload Rx → Review/Edit → Save → Chat → Reminders | Own Record + Emergency 123 | Auto-notifies Doctor on DDI (no inbox!) | Missing camera crop, `+ Add Reminder` modal, `See All History`; live `ConfirmAndSave` bypassed (`AI-002`) |
| **Doctor** | Onboarding & Verification | `/auth/*` → Upload Syndicate/License → `/doctor/profile` | Doctor JWT + `verificationStatusId` | Requires Admin approval (`Account/Verify`) | No Pending/Rejected/Resubmit states; `uploadVerificationDocuments()` unwired (`QA-002`) |
| **Doctor** | Lookup, Access & Clinical Chart | `/doctor` → Find Patient → Request Access → Chart → Write Rx/Lab/Dx/Consult | `IPatientAccess` + verification | Triggers Patient consent & Pharmacist Rx queue | Emergency break-glass conflict; no Doctor inbox; no Rx edit/cancel; `Send Verified Rx` lacks pharmacy picker; `BE-PERM-01` `403` |
| **Doctor** | AI Co-Pilot & RAG | `/doctor/patient/[id]` modal or `/doctor/ai` → Query → Copy to Visit Note | Scoped `IPatientAccess` | Reads authorized chart | No Visit Note editor; live call omits `patientId`; hardcoded consent badge (`AI-007`) |
| **Pharmacist** | Onboarding & Auth | `/auth/*` *(0 `WEEB` frames!)* | Pharmacist JWT + `Pharmacy Super Admin`? | Blocks activation until verified | Undocumented `Pharmacy Super Admin` (`REQ-006`); missing `WEEB` auth frames |
| **Pharmacist** | Lookup, Dispense & OTC | `/pharmacist` → Find Patient → Requests → Rx Queue → Dispense / OTC → Activities | `IPatientAccess` + Pharmacist role | Reads Doctor Rx; writes Dispense/OTC | **P1 `QA-001`:** live **Dispense never calls API**; Rx-create vs OTC conflict; no Expired/Out-of-Stock/Receipt UI |
| **Pharmacist** | OCR Review & RAG Gate | `/pharmacist/ai` → Review Rx → Block/Counsel → Dispense/Flag | `IPatientAccess` + OTC Gate | Flag to Prescriber (no inbox!) | Dead-end escalation; Dark-only frame; no OCR upload UI in repo; local-only `gateStatus` |
| **System Admin** | AI Governance & Ops | `/admin/ai` *(unguarded!)* or `admin-console/` | `UserType = 4` (undocumented) | Reads Cloud Run & consent audit | No Admin login, no verification queue UI, no audit export, hardcoded KPIs |
| **Pharmacy Super Admin** | Pharmacy & Staff Approval | **None** | Unspecified | Approves pharmacists | **100% missing** — exists solely in comment `2008717249` |

# PulseID — Backend API Inventory (Live Swagger `v1`)

**Document ID:** `BE-DOC-01`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Backend Base URL:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**OpenAPI Spec:** `3.0.1` · Title: `Clincs Plus API V1` *(typo)* · Version: `v1` · **`208` paths / `208` ops** · **`201` schemas** · **`35` tags** · `GET 81`, `POST 126`, `DELETE 1`, `PUT 0`, `PATCH 0` · **`181` Auth / `27` Public** *(note: `MedicationReminders/ProcessDue` is marked Public in Swagger yet enforces `403` live)* · `11` multipart uploads · `0` `enum` definitions · `0` `operationId`s · `0` `required` arrays · `servers: None`.

## 1. Controller Tag Summary (`35` Tags)

| Tag | Ops | Auth | Public | FE Matched | Unused | Key Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `AIAssistant` | 9 | 9 | 0 | 2 | 7 | `Sessions*` (5) + unversioned aliases (2) unused |
| `Account` | 7 | 7 | 0 | 7 | 0 | `VerificationDocuments` & `Verify` have no FE UI callers |
| `AllergyMenu` | 6 | 6 | 0 | 4 | 2 | `DeleteList`, `getById` unused |
| `Attachments` | 4 | 4 | 0 | 4 | 0 | `getAll`/`download`/`delete` unused in UI (`QA-004`) |
| `BloodType` | 6 | 4 | 2 | 1 | 5 | Seeded `8` rows (`ID 3..10`) |
| `ChronicDiseases` | 6 | 6 | 0 | 4 | 2 | — |
| `Citys` *(typo)* | 6 | 4 | 2 | 1 | 5 | Seeded `107` cities |
| `Consultation` | 5 | 5 | 0 | 5 | 0 | `BE-PERM-01` `403` historically |
| `Countries` | 6 | 4 | 2 | 1 | 5 | Seeded `2` countries (`2` Saudi, `3` Egypt) |
| `CurrentMedications` | 6 | 6 | 0 | 4 | 2 | — |
| `DashBoard` | 4 | 4 | 0 | 4 | 0 | Typo `GetDoctorsPatientsRequets` |
| `DoctorAndPharmacy` | 6 | 6 | 0 | 4 | 2 | Shared Doctor/Pharmacist table (`typeId=2,3`) |
| `EmergencyContact` | 6 | 6 | 0 | 5 | 1 | Typo `relationShip` |
| `Health` | 3 | 2 | 1 | 0 | 3 | `/Health` `200` (`database: true`); `/Email` & `/Storage` `401` |
| `LabTests` | 6 | 6 | 0 | 5 | 1 | — |
| `Login` (`/Users/*`) | 9 | 3 | 6 | 9 | 0 | `BE-AUTH-02` `503` on Login (`2026-12-25`); `BE-AUTH-01` |
| `Lookups` | 4 | 0 | 4 | 4 | 0 | `UserTypes` only lists `1,2,3` (no Admin `4`) |
| `MedicalDiagnoses` | 6 | 6 | 0 | 5 | 1 | `BE-PERM-01` `403` historically |
| `MedicalHistory` | 6 | 6 | 0 | 4 | 2 | Overlaps `PastMedicalHistory` (`BE-014`) |
| `MedicationReminders` | 8 | 7 | 1* | 0 | 8 | `ProcessDue` returns Arabic `403` (`BE-002`, `BE-003`) |
| `Notifications` | 4 | 4 | 0 | 4 | 0 | Polling-only (`GetAll`, `UnreadCount`, `MarkRead`, `MarkAllRead`) |
| `OCR` | 5 | 5 | 0 | 1 | 4 | `ConfirmAndSave` + 3 aliases unused |
| `OTC` | 6 | 6 | 0 | 5 | 1 | `BE-VAL-01` requires `PharmacyDoctorName`; gained `addedByName/Role` |
| `PastMedicalHistory` | 6 | 6 | 0 | 4 | 2 | Overlaps `MedicalHistory` (`BE-014`) |
| `Patient` | 14 | 14 | 0 | 14 | 0 | Owns 3 `/DashBoard/*` routes; only HTTP `DELETE` (`Patient/delete`) |
| `Pharmacy` | 5 | 5 | 0 | 5 | 0 | `Dispense` unwired in FE UI (`QA-001`) |
| `Places` | 6 | 4 | 2 | 1 | 5 | **`totalCount: 0`** (`BE-DATA-01` / `BE-009`) |
| `PlacesType` | 6 | 4 | 2 | 1 | 5 | Seeded `4` rows (`Clinic`, `Pharmacy`, `Lab`, `Hospital`) |
| `Prescription` | 6 | 6 | 0 | 5 | 1 | Flat single-item DTO (`BE-010`); gained `addedByName/Role` |
| `PreviousSurgicalProcedures` | 6 | 6 | 0 | 4 | 2 | — |
| `RadiologyTests` | 6 | 6 | 0 | 5 | 1 | — |
| `Registration` | 1 | 0 | 1 | 1 | 0 | Multipart 22 fields (`409` on conflict) |
| `Requests` | 6 | 6 | 0 | 5 | 1 | `13` allowed `categories`; `Read`/`ReadWrite` |
| `RequestsStatusType` | 6 | 4 | 2 | 1 | 5 | `1` Pending, `2` Approved, `3` Reject *(typo)*, `4` Revoked |
| `States` | 6 | 4 | 2 | 1 | 5 | Seeded `40` (`27` Egypt, `13` Saudi) |

> **Full 208-row operation dump** (every path, method, query/path param, DTO, and response code) is captured in the audit snapshot `scratch/swagger_parsed.json` & `agent3_backend.md` §2.2.

## 2. Live Non-Destructive Probe Highlights (`2026-12-28`, `85` Probes)
- **CORS (`BE-SEC-01` PASS / `BE-001` FAIL):** `evil.example.com` & `localhost:3099` stripped; `localhost:3000` & Cloud Run FE allowed; **`https://pulseideg.com` NOT allowlisted (`ACAO=None`, `ACAC=None`)**.
- **Public Health & Reference Lookups:** `GET /api/v1/Health` → `200` (`database: true`, `version: 1.0.0.0`); `11/11` reference lookups → `200` (`Places/GetAll`: `totalCount: 0`); `BloodType/getById?id=999999` → clean `404`; `PageNumber=0&PageSize=0` clamps safely to `1/50`.
- **Auth Boundary (`54` probes):** `48 × 401` (`WWW-Authenticate: Bearer`), `1 × 403` (`MedicationReminders/ProcessDue` hardcoded Arabic), `5 × 404` (removed backdoors: `/api/Patient/AuthenticatUser`, `/api/Login/send`, `/api/v1/Users/Login/send`, `/api/v1/Attachments/List`, `/api/v1/OCR/Scan`).
- **Missing Defensive Headers (`BE-004`):** `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cache-Control: no-store`.

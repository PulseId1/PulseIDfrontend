# PulseID — Authorization & Permission Matrix

**Date:** `2026-12-30` · **Sources:** `scratch/swagger_latest.json` (`208` ops: `181` Bearer, `27` public), `RoleGuard.tsx`, and live probes `2026-12-29`

---

## 1. Confirmed Authorization Issues

| ID | Side | Severity | Finding & Evidence |
| :--- | :--- | :---: | :--- |
| `AUTHZ-01` | Backend + Product | **Critical** | **Empty `categories: ""` acts as wildcard all-access:** Live `403` error explicitly instructed `"leave Categories empty for all"`, and `Requests/Create` with `categories: ""` granted `Consultation` + all clinical categories once approved. Must decide whether empty means "none" vs "all" and display explicit scope to the Patient. |
| `AUTHZ-02` | Backend | **High** | **`POST /api/v1/MedicationReminders/ProcessDue` has `security: []` (public) in OpenAPI:** Should require `X-Cron-Secret` or Admin role and declare security in Swagger. |
| `AUTHZ-03` | Frontend | **Medium** | **No Next.js `middleware.ts`:** Route protection (`RoleGuard`) runs client-side only; protected HTML shells render briefly before JS hydrates/redirects. |
| `AUTHZ-04` | Frontend + Backend | **Medium** | **`Requests/Update` modifies `note` only:** Swagger states `"Changes the note only. The status changes through DashBoard/PatientsRequetsApprove."` Yet FE `RequestsService.update` still sends `statusId`/`categories`. |
| `BE-07` | Backend | **High** | **Admin role (`typeId: 4`) undocumented in OpenAPI:** `Health/Email`, `Health/Storage`, `Account/PendingVerifications`, `Account/Verify` exist (`403` for `1/2/3`), but Admin token claims/provisioning are undocumented. |

---

## 2. Role & Resource Permission Matrix (Evidence-Backed)

| Resource / Action | Patient (`typeId: 1`) | Doctor (`typeId: 2`) | Pharmacist (`typeId: 3`) | Admin (`typeId: 4`) |
| :--- | :--- | :--- | :--- | :--- |
| **View patient profile** | **Allowed** *(own)* | **Conditional** *(approved request; `403` pre-consent)* | **Conditional** *(`Pharmacy/PatientSummary` when approved; `403` pre-consent)* | **Unknown / Needs Verification** |
| **View allergies** | **Allowed** *(own)* | **Conditional** *(approved + category)* | **Conditional** *(via `PatientSummary` / category)* | **Unknown / Needs Verification** |
| **View medications** | **Allowed** *(own)* | **Conditional** *(approved + category)* | **Conditional** *(via `PatientSummary` / category)* | **Unknown / Needs Verification** |
| **View diagnoses** | **Allowed** *(own)* | **Conditional** *(approved + category)* | **Conditional** *(category-scoped; `403` if omitted)* | **Unknown / Needs Verification** |
| **View lab results** | **Allowed** *(own)* | **Conditional** *(approved + category)* | **Denied / Conditional** *(`403` when `LabTests` omitted from approved categories — live verified)* | **Unknown / Needs Verification** |
| **View radiology** | **Allowed** *(own)* | **Conditional** *(approved + category)* | **Denied / Conditional** *(same category gate)* | **Unknown / Needs Verification** |
| **Create consultation** | **Unknown / Needs Verification** | **Conditional** *(approved + `Consultation` category — live `200` / `403` without category)* | **Unknown / Needs Verification** *(should be Denied)* | **Unknown / Needs Verification** |
| **Create diagnosis** | **Denied** *(`403` live verified)* | **Conditional** *(approved `ReadWrite` + category — live `200`)* | **Unknown / Needs Verification** *(should be Denied)* | **Unknown / Needs Verification** |
| **Create prescription** | **Denied** *(`403` live verified)* | **Conditional** *(approved `ReadWrite` + category — live `200`)* | **Unknown / Needs Verification** *(OTC uses `OTC/Create`, not `Prescription/Create`)* | **Unknown / Needs Verification** |
| **Dispense prescription** | **Denied** *(clinician/pharmacist op)* | **Unknown / Needs Verification** *(should be Denied)* | **Conditional** *(approved patient + `statusId` `1`/`4` → `2`/`4`/`3`; `409` duplicate — live `200`/`409`)* | **Unknown / Needs Verification** |
| **Upload attachments** | **Allowed** *(own records — live `200`)* | **Conditional** *(`ReadWrite` access per Swagger)* | **Conditional** *(`ReadWrite` access per Swagger)* | **Unknown / Needs Verification** |
| **Download attachments** | **Allowed** *(own — live `200`)* | **Conditional** *(access to parent record — Swagger)* | **Conditional** *(access to parent record — Swagger)* | **Unknown / Needs Verification** |
| **Manage access requests** | **Denied** *(`Requests/Create` `403` live verified)* | **Allowed** *(`Requests/Create` — live `200` / `409` dup)* | **Allowed** *(`Requests/Create` — live `200` / `409` dup)* | **Unknown / Needs Verification** |
| **Approve / reject / revoke access** | **Allowed** *(own requests via `DashBoard/PatientsRequetsApprove` — live `200`)* | **Denied** | **Denied** | **Unknown / Needs Verification** |
| **Access AI functionality** | **Conditional** *(Auth Bearer; upstream `503` live)* | **Conditional** *(Auth Bearer; upstream `503` live)* | **Conditional** *(Auth Bearer; upstream `503` live)* | **Unknown / Needs Verification** |
| **Access administration** | **Denied** *(`Health/Email`, `Storage` `403` live)* | **Denied** *(`403` live)* | **Denied** *(`403` live)* | **Allowed** *(Swagger `Account/Verify`, `Health/*`)* |

---

## 3. Access-Request Lifecycle & Category Semantics (Verified)
1. **Create:** Doctor or Pharmacist calls `POST /api/v1/Requests/Create` → always `Pending (1)`. Duplicate Pending/Approved returns `409`.
2. **Categories:** Comma-separated tokens (`AllergyMenu,ChronicDiseases,CurrentMedications,PastMedicalHistory,PreviousSurgicalProcedures,LabTests,RadiologyTests,MedicalDiagnoses,Prescription,Consultation,OTC`). **Critical nuance:** `categories: ""` grants **all** categories (`AUTHZ-01`).
3. **Transition:** Patient calls `POST /api/v1/DashBoard/PatientsRequetsApprove?RequestId=&RequestStatusId=` (`1→2` Approve, `1→3` Reject, `2→4` Revoke). `Requests/Update` edits `note` only (`AUTHZ-04`).
4. **Revocation:** Moving to `4` (Revoked) immediately returns `HTTP 403` on subsequent Doctor API reads (live verified `2026-12-29`).
5. **Unverified Gaps:** `expiresAt` expiration enforcement (`BE-04`), negative IDOR tests on `Attachments/Download?id=` across two unrelated patients, and whether `Read` vs `ReadWrite` strictly blocks `Consultation/Diagnosis/Prescription/Create` remain to be tested.

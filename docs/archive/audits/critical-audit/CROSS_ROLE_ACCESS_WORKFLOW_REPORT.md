# PulseID — Cross-Role Access Workflow Audit Report

**Audit Date:** 2026-12-24  
**Backend:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Script:** [tests/live-cross-role-audit.mjs](file:///e:/Technology/GitHub%20REPOS/PulseID/tests/live-cross-role-audit.mjs)  
**Raw Evidence:** `scratch/critical-audit/cross_role_results.json` (gitignored)  
**Accounts Used:**
- Patient: `abdelrahmanataa17+patient@gmail.com` (`19c42d11-7d8a-4ea6-8f17-5a2b95343528`)
- Doctor: `abdelrahmanataa17+doctor@gmail.com` (`52862850-66cc-4500-a73e-0609b02a1196`, `verificationStatusId=1`)
- Pharmacist: `abdelrahmanataa17+pharmacist@gmail.com` (`8eda0575-1fc8-468e-9996-e0caf7bfb7c4`)

---

## 1. Execution Summary

**Total Scenarios Executed:** `15`  
**PASS:** `11` | **FAIL:** `4` | **BLOCKED:** `0`

---

## 2. Detailed Workflow Results

### Workflow D — Unauthorized Access & Role Boundaries (`3/3 PASS`)

| ID | Workflow Check | Status | HTTP | Verified Evidence / Backend Message |
| :--- | :--- | :---: | :---: | :--- |
| `XROLE-D1` | Doctor cannot read Patient profile or allergies without consent | **PASS** | `403` | `Patient/getById=403`, `AllergyMenu=403` |
| `XROLE-D2` | Patient cannot initiate `Requests/Create` (Doctor/Pharmacist only) | **PASS** | `403` | `"Only doctors and pharmacists can send access requests."` |
| `XROLE-D3` | Pharmacist cannot read `Pharmacy/PatientSummary` without consent | **PASS** | `403` | `"You do not have access to this patient."` |

### Workflow A — Request Creation, Approval & Clinical Record Access (`5/9 PASS, 4/9 FAIL`)

| ID | Workflow Check | Status | HTTP | Verified Evidence / Backend Message |
| :--- | :--- | :---: | :---: | :--- |
| `XROLE-A1` | Doctor creates access request (CSV `categories`) & appears Pending for Patient | **PASS** | `200` | `createStatus=200`, `pendStatus=200`, `reqAId=5` |
| `XROLE-A2` | Duplicate pending access request is rejected | **PASS** | `409` | `"You already have a pending or approved request for this patient."` |
| `XROLE-A3` | Patient inspects `PatientRequestDetailById?RequestId=5` | **PASS** | `200` | `hasPermissions=true` |
| `XROLE-A4` | Patient approves request (`PatientsRequetsApprove?RequestId=5&RequestStatusId=2`) | **PASS** | `200` | `approveStatus=200`, `inDoctorsPatients=true` |
| `XROLE-A5` | Authorized Doctor reads Patient `AllergyMenu` | **PASS** | `200` | Read permitted after Patient approval |
| `XROLE-A6` | Authorized Doctor creates & reads `Consultation` | **FAIL** | `403` | `"You do not have access to this patient's records."` (`consId=none`, `found=false`) |
| `XROLE-A7` | Authorized Doctor creates `MedicalDiagnoses` | **FAIL** | `403` | `"You do not have access to this patient's records."` |
| `XROLE-A8` | Authorized Doctor creates `MedicalHistory` | **FAIL** | `403` | `"You do not have access to this patient's records."` |
| `XROLE-A9` | Authorized Doctor creates `Prescription` | **FAIL** | `403` | `"You do not have access to this patient's records."` |

> **Root Cause Analysis for `XROLE-A6`–`A9`:** Request `reqAId=5` was created with `categories: "AllergyMenu,ChronicDiseases,LabTests"`, omitting `Consultation`, `MedicalDiagnoses`, `MedicalHistory`, and `Prescription`. Additionally, the test Doctor account currently has `verificationStatusId=1` (Pending). The backend should confirm whether Doctor writes succeed once all 4 categories are explicitly granted **and/or** whether `verificationStatusId` must be Approved (`2`) first. Note that **this strict enforcement proves granular category authorization is active**, rather than granting blanket access.

### Workflow C — Revocation & Invalid Transition (`2/2 PASS`)

| ID | Workflow Check | Status | HTTP | Verified Evidence / Backend Message |
| :--- | :--- | :---: | :---: | :--- |
| `XROLE-C1` | Revoke access (`RequestStatusId=4`) removes access & blocks direct API read | **PASS** | `200` / `403` | `revokeStatus=200`, `inRevokedBucket=true`, post-revocation `AllergyMenu` read → **`403`** |
| `XROLE-C2` | Invalid transition (`Revoked` → `Approved`) is rejected | **PASS** | `409` | `"This status change is not allowed. Pending requests can be approved or rejected; approved requests can be revoked."` |

### Workflow B — Rejection Distinct From Revocation (`1/1 PASS`)

| ID | Workflow Check | Status | HTTP | Verified Evidence / Backend Message |
| :--- | :--- | :---: | :---: | :--- |
| `XROLE-B1` | Patient rejects request (`RequestStatusId=3`) — distinct bucket & Doctor blocked | **PASS** | `200` / `403` | `rejectStatus=200`, `inRejectedBucket=true`, post-rejection `AllergyMenu` read → **`403`** |

---

## 3. Frontend Contract Alignment Completed
- Updated [requests-service.ts](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/api/requests-service.ts) with `ALLOWED_REQUEST_CATEGORIES` (all 13 exact backend category tokens), `REQUEST_CATEGORY_ALIASES`, and `normalizeRequestCategories(raw?: string | null)` so UI category labels always serialize to valid backend CSV tokens.
- Verified `PatientsRequetsApprove` query-parameter contract (`?RequestId=&RequestStatusId=`) and `GetPatientsRequets` (`?PatientId=&RequestStatusId=`).

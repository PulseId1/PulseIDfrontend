# PulseID — Access Control & Cross-Role Audit

**Audit Date:** 2026-12-24  
**Accounts Tested:** Patient (`19c42d11-7d8a-4ea6-8f17-5a2b95343528`), Doctor (`52862850-66cc-4500-a73e-0609b02a1196`), Pharmacist (`8eda0575-1fc8-468e-9996-e0caf7bfb7c4`)

---

## 1. Role-Based Authorization Enforcement (Verified Live)

| Test Case | Caller Role | Endpoint | Expected | Actual | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Read patient profile without approval | Doctor | `GET /api/v1/Patient/getById?Id=<pid>` | `403` | **`HTTP 403`** | **PASS** |
| Read patient allergies without approval | Doctor | `GET /api/v1/AllergyMenu/GetAll?PatientId=<pid>` | `403` | **`HTTP 403`** | **PASS** |
| Read patient summary without approval | Pharmacist | `GET /api/v1/Pharmacy/PatientSummary?PatientId=<pid>` | `403` | **`HTTP 403 ("You do not have access to this patient.")`** | **PASS** |
| Call pharmacy endpoint as patient | Patient | `GET /api/v1/Pharmacy/Dashboard` | `403` | **`HTTP 403`** | **PASS** |
| Patient attempts to initiate access request | Patient | `POST /api/v1/Requests/Create` | `403` | **`HTTP 403 ("Only doctors and pharmacists can send access requests.")`** | **PASS** *(Backend enforces Doctor/Pharmacist-initiated flow)* |
| Invalid/expired JWT on `Users/Me` | Any | `GET /api/v1/Users/Me` | `401` | **`HTTP 401`** | **PASS** |

---

## 2. Doctor → Patient Access Request Lifecycle Findings

1. **Doctor Discovery (`GET /api/v1/Doctor/GetAll?Filter.TypeId=2&Filter.SearchWord=QA`):**
   - Returned `HTTP 200` with `results=2`, `foundTestDoc=true` — **PASS**.
2. **Access Request Creation (`POST /api/v1/Requests/Create`):**
   - **Finding 1 (Role Direction):** Only **Doctors and Pharmacists** may call `Requests/Create` (`Patient` receives `403`).
   - **Finding 2 (Payload Sensitivity):** Calling `Requests/Create` with `{ doctorId, patientId, statusId: 1, permissionLevel, categories, reason }` returned `400 ("The parameter field is required.")`, whereas calling with `{ doctorId, patientId, statusId: 1 }` returned **`HTTP 200`** (creating `req2Id=3`).
3. **Approval / Rejection / Revocation (`POST /api/v1/DashBoard/PatientsRequetsApprove`):**
   - Sending JSON body `{ requestId, statusId }` returned `400: "The RequestId field is required."` — indicating the endpoint expects query parameters (`?RequestId=...&StatusId=...`) or form binding rather than camelCase JSON body.
   - Because `PatientsRequetsApprove` rejected the JSON body with `400`, live end-to-end state transitions (`Pending 1 -> Approved 2 -> Revoked 4` and `Pending 1 -> Rejected 3`) remain **PARTIAL / BLOCKED** until query-param binding is verified and updated in `requests-service.ts` / `live-full-crud-audit.mjs`.

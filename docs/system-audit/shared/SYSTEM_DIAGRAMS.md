# PulseID — System Architecture, Workflow & Dependency Diagrams

**Document ID:** `SHARED-DIAG-01`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`  
**Legend:** Solid borders = **Confirmed / Live Verified** · Dashed amber = **Frontend Demo / Contract-Drifted** · Dotted purple/slate = **Proposed / Unknown / Missing**

---

## 1. High-Level System Context Diagram

```mermaid
flowchart LR
    subgraph Users["External Actors"]
        P["Patient (typeId=1)"]
        D["Doctor (typeId=2)"]
        PH["Pharmacist (typeId=3)"]
        ADM["System Admin (typeId=4 TBD)"]
        PSA["Pharmacy Super Admin (Undocumented)"]
    end

    subgraph Edge["Web & Mobile Clients"]
        WEB["Next.js 16.4.6 Portal (48 routes, EN/AR, Light/Dark)"]
        AC["admin-console/ (Standalone Vite 7, Gitignored)"]
    end

    subgraph Cloud["Google Cloud Run (europe-west1)"]
        API["pulseid-api (.NET, 208 ops, Health 200)"]
        DB["Database (Confirmed UP, Engine UNKNOWN)"]
        SMTP["Email/SMTP Provider (BE-AUTH-02 503)"]
        GCS["Object Storage (BE-STR-01/02 500)"]
    end

    subgraph AIServices["Internal AI / OCR / RAG (UNKNOWN via Swagger)"]
        RAG["pulseid-clinical-rag (Figma-only label)"]
        LLM["pulseid-medgemma-ai (Figma-only label)"]
        VLM["medocr-qwen-32b-gpu + 8B (Figma-only label)"]
    end

    P & D & PH --> WEB
    ADM -.->|"/admin/ai UNGUARDED"| WEB
    ADM --> AC
    PSA -.->|"0 Screens / 0 APIs"| WEB

    WEB -->|"HTTPS + Bearer JWT + lang (pulseideg.com CORS MISSING!)"| API
    AC -->|"HTTPS + Bearer JWT"| API
    API --> DB
    API -.->|"503 Outage (2026-12-25)"| SMTP
    API -.->|"500 Crash (2026-12-24)"| GCS
    API -.->|"IAM Status UNKNOWN"| RAG & LLM & VLM
```

---

## 2. Frontend, Backend & AI Architecture Diagram

```mermaid
flowchart TB
    subgraph FE["Next.js App Router (src/) — 306 Files, 189 Client"]
        LAY["app/layout.tsx (Theme + Language + AuthContext)"]
        RG["RoleGuard (Client-Only, NO middleware.ts)"]
        PUB["Public/Legal (8) + Auth (7)"]
        PAT["Patient Portal (14 routes, incl. /patient/ai)"]
        DOC["Doctor Portal (7 routes, incl. /doctor/ai)"]
        PHM["Pharmacist Portal (10 routes, incl. /pharmacist/ai)"]
        AIG["/admin/ai & /ai/safety-states (NO RoleGuard!)"]
        DEMO["Demo Layer (38 non-demo imports!)"]
        APIC["ApiClient (sessionStorage, single-flight refresh, timeout)"]
        SVC["20 Service Modules (130/130 matched paths)"]
    end

    subgraph BE["Live Swagger OpenAPI v1 (208 ops, 35 tags)"]
        AUTH["Users/* + Registration (10 ops)"]
        CLIN["Clinical CRUD (13 resources + Attachments + Consult)"]
        CONS["Requests + DashBoard (14 ops)"]
        PHAPI["Pharmacy (5) + OTC (6) + Prescription (6)"]
        REF["Reference Lookups (7 tags + 4 Lookups)"]
        AIAPI["AIAssistant (9 ops) + OCR (5 ops)"]
        OPS["Health (3) + Notifications (4) + Reminders (8)"]
    end

    LAY --> PUB & RG
    RG --> PAT & DOC & PHM
    LAY --> AIG
    PAT & DOC & PHM & AIG --> SVC --> APIC
    PAT & DOC & PHM & AIG -.->|"Demo Mode / Hardcoded Leaks"| DEMO
    APIC --> AUTH & CLIN & CONS & PHAPI & REF & AIAPI & OPS
```

---

## 3. Role and Permission Overview

```mermaid
flowchart LR
    subgraph Roles["Defined vs Undocumented Roles"]
        R1["Patient (typeId=1)"]
        R2["Doctor (typeId=2)"]
        R3["Pharmacist (typeId=3)"]
        R4["System Admin (UserType=4 TBD)"]
        R5["Pharmacy Super Admin (Comment only)"]
    end

    subgraph Perms["Verified / Disputed Capabilities"]
        P_OWN["Own Profile & Personal Medical Info CRUD"]
        P_CONS["Approve / Reject / Revoke Access Requests"]
        P_DOCW["Clinical Writes: Consultation / Dx / Rx / MH (BE-PERM-01 403)"]
        P_DISP["Dispense Rx (QA-001 Unwired!) / Create OTC"]
        P_AI["AI Chat & OCR (14 Swagger ops, 3 wired)"]
        P_ADM["Verify Providers & Health Diagnostics (Zero-PHI?)"]
        P_PADMIN["Manage Pharmacy Staff (NOT BUILT)"]
    end

    R1 -->|"LIVE VERIFIED"| P_OWN & P_CONS
    R1 -->|"Blocked: 403"| P_DOCW
    R1 -.->|"Contract Drift"| P_AI
    R2 -->|"Requires Consent"| P_DOCW
    R2 -.->|"Omits patientId"| P_AI
    R3 -->|"Requires Consent + BE-VAL-01"| P_DISP
    R3 -.->|"Omits patientId"| P_AI
    R4 -.->|"Role Claim Undocumented"| P_ADM
    R5 -.->|"0 UI / 0 API"| P_PADMIN
```

---

## 4. Patient End-to-End Workflow

```mermaid
flowchart TD
    S["Landing / Role Select"] --> R["Register / Login (BE-AUTH-02: 503 SMTP!)"]
    R --> O["Email OTP Verify (BE-AUTH-01: 1 typo kills OTP)"]
    O --> P["Profile Edit & Emergency Contacts (LIVE VERIFIED)"]
    P --> IMG["Avatar Upload (BE-STR-01: 500!)"]
    P --> MI["Medical Info & Records CRUD (LIVE VERIFIED)"]
    MI --> ATT["File Attachment Upload (BE-STR-02: 500!)"]
    P --> AR["Access Requests: Approve/Reject/Revoke (LIVE VERIFIED)"]
    MI --> AI["/patient/ai Chat & OCR (Contract Drift)"]
    AI --> OCR["Upload Rx Modal (Bypasses ConfirmAndSave — AI-002!)"]
    OCR -->|"BUG: Saves error text to note"| RXDB["Prescription Table"]
    P --> REM["Reminders (8 Backend APIs, 0 FE Wiring)"]
```

---

## 5. Doctor End-to-End Workflow

```mermaid
flowchart TD
    DL["Doctor Login (BE-AUTH-02: 503)"] --> DV["Verification Docs (Account/VerificationDocuments — 0 UI Call Sites!)"]
    DL --> DF["Find Patient (GET Patient/GetAll)"]
    DF --> DR["Create Access Request (5 vs 9 vs 11 vs 13 categories!)"]
    DR --> WAIT["Wait for Patient Approval (StatusId: 1→2)"]
    WAIT -->|"Approved"| VIEW["View Authorized Records (LIVE VERIFIED)"]
    WAIT -->|"Rejected/Revoked"| DENY["HTTP 403 Restricted State (LIVE VERIFIED)"]
    VIEW --> CW["Write Consultation / Dx / MH / Rx (BE-PERM-01: 403!)"]
    VIEW --> DAI["/doctor/ai Co-Pilot (Omits patientId, Hardcoded Consent!)"]
    CW --> NEXT["Rx Sent to Pharmacist Queue (Upstream Blocked)"]
```

---

## 6. Pharmacist End-to-End Workflow

```mermaid
flowchart TD
    PL["Pharmacist Login (0 WEEB Auth Frames; BE-AUTH-02: 503)"] --> PF["Find Patient (/pharmacist/patient/[id] FIXED)"]
    PF --> PR["Request Access (Sends permissionLevel='View' — QA-006)"]
    PR --> PS["View PatientSummary (Auth Blocked; Unauth 403 Verified)"]
    PS --> Q["Incoming Prescriptions (Blocked Upstream by BE-PERM-01)"]
    Q --> DISP["/pharmacist/dispense Confirm (QA-001: NEVER CALLS API!)"]
    PS --> OTC["/pharmacist/otc Create (Requires PharmacyDoctorName — BE-VAL-01)"]
    PS --> PHAI["/pharmacist/ai OCR Gate (Local State Only, Omits patientId)"]
    PHAI -.->|"Flag to Prescriber (NO Doctor Inbox!)"| NOOP["Dead End"]
```

---

## 7. AI Data-Flow & Safety Pipeline Diagram

```mermaid
flowchart LR
    subgraph Inputs["Client Inputs (PHI Unredacted!)"]
        TXT["Free-text Query (EN / Egyptian AR)"]
        RXIMG["Prescription Image Binary (Name/ID/Handwriting)"]
    end

    subgraph FE["Frontend AI Layer (src/features/ai + modals)"]
        SVC["AiOcrService (45s timeout vs 180s Figma claim)"]
        BYP["UploadPrescriptionModal (Bypasses ConfirmAndSave!)"]
    end

    subgraph APIGW["pulseid-api Cloud Run (14 Endpoints, 401 Verified)"]
        CH["POST /v1/AIAssistant/Chat"]
        SC["POST /v1/AIAssistant/ScanAndChat"]
        OC["POST /v1/OCR/ScanPrescription"]
        CF["POST /v1/OCR/ConfirmAndSave (0 FE Callers)"]
        SS["5× Sessions* Endpoints (0 FE Callers)"]
    end

    subgraph Pipeline["Internal AI Pipeline (UNKNOWN Internals)"]
        EMG["Emergency 123 Short-Circuit?"]
        VLM["OCR VLM (Qwen3-VL-32B / 8B?)"]
        RAG["RAG & DailyMed SPL Check (45 rules?)"]
        LLM["LLM Synthesis (MedGemma V2?)"]
    end

    subgraph Output["Validation & Human Review"]
        VAL["DTO Drift: status vs safetyState, sources vs citations"]
        HITL["HITL Sign-off (Missing / Fail-Open SUPPORTED_SPL!)"]
    end

    TXT --> SVC -->|"Sends disallowed 'role', drops sessionId/patientId"| CH
    RXIMG --> SVC --> SC & OC
    RXIMG --> BYP -.->|"Direct Prescription/Create!"| VAL
    CH & SC & OC -.-> EMG -.-> VLM -.-> RAG -.-> LLM
    CH & SC -.-> VAL --> HITL
    CF -.->|"Returns ClinicalSafetyCheckResult"| HITL
```

---

## 8. Cross-Role Data Lifecycle Diagram

```mermaid
flowchart TD
    PAT["Patient Creates Profile + Medical Info"] --> DB[("PulseID Clinical DB")]
    DOC_REQ["Doctor / Pharmacist Requests Access (Requests/Create)"] --> PEND["Status 1: Pending"]
    PEND -->|"Patient Approves"| APP["Status 2: Approved (expiresAt — no Status 5)"]
    PEND -->|"Patient Rejects"| REJ["Status 3: Reject"]
    APP -->|"Patient Revokes"| REV["Status 4: Revoked"]
    APP --> READ["Authorized Reads Allowed (200)"]
    REJ & REV --> BLOCK["Subsequent Reads Blocked (403)"]
    READ -.->|"BE-PERM-01 (403)"| RX["Prescription Created (Flat Header, No Line Items)"]
    RX -.->|"QA-001 Unwired"| DISP["Dispense Status (1→2 / 4 Partial / 3 Cancelled)"]
    READ --> OTC["OTC Record (addedByName / addedByRole)"]
    DISP & OTC & RX --> NOTIF["Notifications (Polling Only, Optimistic Drops Errors)"]
```

---

## 9. Authentication and Authorization Sequence Diagram

```mermaid
sequenceDiagram
    actor U as User (Patient/Doctor/Pharmacist)
    participant FE as Next.js Client (sessionStorage)
    participant API as pulseid-api (Cloud Run)
    participant SMTP as Email/SMTP

    U->>FE: Submit email/phone + password
    FE->>API: POST /api/v1/Users/Login (loginType=1|2, typeId=1|2|3)
    API->>SMTP: Dispatch 5-digit Email OTP
    alt SMTP Healthy
        SMTP-->>U: OTP Email
        API-->>FE: 200 {userId, typeId, success: true}
        U->>FE: Enter 5-digit OTP
        FE->>API: POST /api/v1/Users/SignIn {userId, otp}
        Note over API: BE-AUTH-01: 1 wrong OTP kills valid code
        API-->>FE: 200 {token (1h JWT), refreshToken (30d)}
        FE->>FE: Store tokens in sessionStorage
    else BE-AUTH-02 Outage (2026-12-25)
        SMTP--xAPI: Failure
        API-->>FE: 503 {code: 503, error: "OTP email could not be sent"}
    end

    Note over FE,API: Protected Call & Single-Flight Refresh
    FE->>API: GET /api/v1/Patient/getById (Bearer JWT + lang)
    API-->>FE: 401 Expired
    FE->>API: POST /api/v1/Users/RefreshToken (timeout + lang)
    API-->>FE: 200 New Token Pair (Old Refresh Invalidated)
    FE->>API: Retry Original Request
    API-->>FE: 200 OK
    Note over FE: Logout calls Users/Logout + BroadcastChannel across tabs
```

---

## 10. Integration Dependency Diagram (Release Unblock Chain)

```mermaid
flowchart LR
    B1["BE-AUTH-02 (SMTP 503)"] --> QA_LIVE["Live Authenticated E2E Retest (WF-1,4,7..17)"]
    B2["BE-001 (CORS pulseideg.com)"] --> PROD["Custom Domain Browser Access"]
    B3["BE-STR-01/02 (Storage 500)"] --> UPL["Avatar & Attachment Verification (WF-13,14)"]
    PO["P0 Decisions (Consent, Rx/OTC, AI, Admin)"] --> BEP["BE-PERM-01 + Admin typeId=4 + AI Schemas"]
    BEP --> FE_AI["FE: /admin/ai Guard + AI DTO Sync + ConfirmAndSave"]
    BEP --> FE_DISP["FE: QA-001 Wire Dispense + Category Unification"]
    FE_AI & FE_DISP & UPL & QA_LIVE --> GATE["Release Readiness Re-Evaluation"]
    DES["Design: Auth/Mobile/Dark/Error/RTL Frames"] --> FE_POL["FE: AI i18n/RTL + Missing States"]
    FE_POL --> GATE
```

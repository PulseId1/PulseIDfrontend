# PulseID Backend Authentication, Registration & CORS Audit Report

**Target Backend API:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**API Documentation (Swagger):** `https://pulseid-api-566271518532.europe-west1.run.app/swagger/index.html`  
**OpenAPI Specification:** `https://pulseid-api-566271518532.europe-west1.run.app/swagger/v1/swagger.json`  
**Audit Date:** November 23, 2026  
**Auditor:** PulseID Client Integration & Security Verification Suite  
**Tested Client Origins:**
- `https://pulseideg.com` (Production Web)
- `https://pulseidfrontend-566271518532.europe-west1.run.app` (Cloud Run Staging)
- `http://localhost:3000` (Local Development)

---

## 1. Executive Summary & Severity Scorecard

This audit report documents runtime empirical test findings against the deployed ASP.NET Core backend. Testing evaluated every endpoint associated with User Registration, Authentication/Login, CORS preflights, and Data Security across all three target system roles: **Patient (`TypeId = 1`)**, **Doctor (`TypeId = 2`)**, and **Pharmacist (`TypeId = 3`)**.

Testing revealed critical infrastructure, architectural, and security defects that completely prevent browser-based frontend authentication and introduce severe data protection liabilities.

| Severity | Count | Summary |
| :--- | :---: | :--- |
| **CRITICAL** | 3 | Complete CORS Preflight Failure (Blocks all browser traffic), Universal Auth Bypass Backdoor (`/api/Patient/AuthenticatUser`), Unenforced Authorization on Patient/Doctor Medical Records. |
| **HIGH** | 3 | Plaintext Password Leaked in Registration Response, Unseeded Database Foreign Key Crashes (500 Error on Gender/Blood types), Login Field Contract Ambiguity (Phone vs Email as `userName`). |
| **MEDIUM** | 2 | Redundant & Mislabeled Route Collisions (`/api/Patient`, `/api/Users`), Missing Dedicated Pharmacy Route. |
| **LOW** | 1 | OpenAPI Contract Spelling Typo (`LoginParamterDTO`). |

```mermaid
pie title Issue Severity Breakdown
    "Critical (Immediate Blocker / Data Breach)" : 3
    "High (Core Flow Failure / Credential Leak)" : 3
    "Medium (Route Fragmentation / Misnaming)" : 2
    "Low (Documentation Typo)" : 1
```

---

## 2. Definitive Issue Index

### `AUTH-001` (CRITICAL): Complete CORS Preflight Failure Across All Endpoints
- **Status:** **REPRODUCED IN RUNTIME**
- **Affected Endpoints:** All endpoints (`/api/v1/Users/Login`, `/api/v1/Registration/Registration`, `/api/v1/Patient/Create`, `/api/v1/Doctor/Create`, `/api/Patient`, etc.)
- **Expected Behavior:** An HTTP `OPTIONS` preflight request with `Origin: https://pulseideg.com` (or `http://localhost:3000`) and headers `Access-Control-Request-Method: POST` must return `HTTP 200/204` with `Access-Control-Allow-Origin: <origin>` and appropriate `Access-Control-Allow-Headers`.
- **Actual Behavior:** 
  - `OPTIONS /api/v1/Users/Login` returns **HTTP 415 Unsupported Media Type** with **no** `Access-Control-Allow-Origin` header.
  - `OPTIONS /api/v1/Registration/Registration` returns **HTTP 400 Bad Request** with **no** `Access-Control-Allow-Origin` header.
  - `OPTIONS /api/Patient/AuthenticatUser` returns **HTTP 200**, but **omits** `Access-Control-Allow-Origin`.
- **Client Impact:** Modern browsers (Chrome, Edge, Firefox, Safari) strictly reject every cross-origin API call prior to sending data. The frontend is completely unable to log in or register users from any domain.
- **Root Cause:** In ASP.NET Core `Program.cs`, the CORS middleware (`app.UseCors(...)`) is positioned after endpoint routing (`app.UseRouting()`), or is missing `options.AllowAnyMethod().AllowAnyHeader().AllowCredentials()`.
- **Reproduction:**
```bash
curl -i -X OPTIONS "https://pulseid-api-566271518532.europe-west1.run.app/api/v1/Users/Login" \
  -H "Origin: https://pulseideg.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type, Authorization"
# Returns HTTP/2 415 without Access-Control-Allow-Origin
```

---

### `AUTH-002` (CRITICAL): Universal Authentication Bypass & Backdoor in `/api/Patient/AuthenticatUser`
- **Status:** **REPRODUCED IN RUNTIME**
- **Affected Endpoint:** `POST /api/Patient/AuthenticatUser`
- **Expected Behavior:** Invalid credentials must return `HTTP 401 Unauthorized` or `HTTP 400 Bad Request`.
- **Actual Behavior:** The endpoint returns **HTTP 200 OK** and issues a valid, signed JWT for any request—even with arbitrary usernames, non-existent passwords, or completely empty bodies.
- **Evidence:**
  Calling `POST /api/Patient/AuthenticatUser?userName=ATTACKER&password=WRONG_PASSWORD` returns:
  ```
  eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1laWQiOiIxIiwidW5pcXVlX25hbWUiOiJBZG1pbiIsIlR5cGUiOiIzIiwibmJmIjoxNzk1NDM3OTgyLCJleHAiOjE3OTU0NDE1ODIsImlhdCI6MTc5NTQzNzk4MiwiaXNzIjoiaHR0cDovL3d3dy5Eb2xmLmNvbSIsImF1ZCI6ImFwaTovL2RlZmF1bHQifQ...
  ```
  **Decoded Claims:**
  - `nameid`: `"1"`
  - `unique_name`: `"Admin"`
  - `Type`: `"3"`
  - `iss`: `"http://www.Dolf.com"`
- **Security Vulnerability:** Any anonymous actor on the public internet can generate an active Admin JWT without credentials. Furthermore, the route name contains a typo (`AuthenticatUser` instead of `AuthenticateUser`).
- **Remediation:** Remove this endpoint completely from the production controller.

---

### `AUTH-003` (CRITICAL): Unenforced Authorization on Protected Medical Endpoints
- **Status:** **REPRODUCED IN RUNTIME**
- **Affected Endpoints:**
  - `GET /api/v1/Patient/GetAll`
  - `GET /api/v1/Doctor/GetAll`
  - `GET /api/v1/DashBoard/GetPatients`
- **Expected Behavior:** Unauthenticated calls without a valid Bearer token must be rejected with `HTTP 401 Unauthorized`.
- **Actual Behavior:** All of these endpoints return **HTTP 200 OK** and stream the complete database records of patients and doctors directly to unauthenticated visitors.
- **Evidence:** Calling `curl -i "https://pulseid-api-566271518532.europe-west1.run.app/api/v1/Patient/GetAll"` without any `Authorization` header returned all registered patients, their national IDs, Arabic and English names, home addresses, and medical record arrays.
- **Root Cause:** Controllers lack the ASP.NET Core `[Authorize]` attribute.
- **Remediation:** Add `[Authorize]` to `PatientController`, `DoctorController`, and `DashBoardController`.

---

### `AUTH-004` (HIGH): Plaintext Password Exposure in Registration Response Body
- **Status:** **REPRODUCED IN RUNTIME**
- **Affected Endpoint:** `POST /api/v1/Registration/Registration`
- **Expected Behavior:** Registration responses should return user metadata and tokens. Passwords must never be reflected back.
- **Actual Behavior:** The JSON response body echoes the user's raw password:
  ```json
  {
    "code": 200,
    "data": {
      "userId": null,
      "nameAr": "مستخدم تجريبي",
      "userName": "user_pat_1795437978",
      "password": "AuditPassword@123",
      "email": "pat_1795437978@pulseid.eg"
    }
  }
  ```
- **Remediation:** Clear the password field in the response DTO (`response.Password = null;`) and hash the password using PBKDF2/BCrypt before database persistence.

---

### `AUTH-005` (HIGH): Unseeded Database Foreign Key Crashes on `GenderTypeId` & `BloodTypeId`
- **Status:** **REPRODUCED IN RUNTIME**
- **Affected Endpoints:**
  - `POST /api/v1/Registration/Registration`
  - `POST /api/v1/Patient/Create`
  - `POST /api/v1/Doctor/Create`
- **Expected Behavior:** Passing valid IDs for Gender (`1` for Male, `2` for Female) and Blood Type (`1` through `8`) must be saved without errors.
- **Actual Behavior:** 
  - Submitting `genderTypeId: 1` or `bloodTypeId: 1` triggers an unhandled SQL Foreign Key constraint violation or null navigation reference, returning **HTTP 500 Internal Server Error** (empty body).
  - Omitting both fields allows registration to succeed with **HTTP 200 OK**.
- **Root Cause:** The database tables `GenderTypes` and `BloodTypes` have not been seeded with lookup records, or navigation properties in the Entity Framework model throw null references during entity mapping.
- **Remediation:** Seed `GenderTypes` (`1: Male`, `2: Female`) and `BloodTypes` (`1: A+`, `2: A-`, etc.) in EF Core migration or SQL init script.

---

### `AUTH-006` (HIGH): Login Field Semantic Inconsistency in `/api/v1/Users/Login`
- **Status:** **REPRODUCED IN RUNTIME**
- **Affected Endpoint:** `POST /api/v1/Users/Login`
- **Expected Behavior:** Users should log in using their registered `userName` (or standard email) across all user types.
- **Actual Behavior:**
  - The request DTO has a spelling error: `LoginParamterDTO` (`loginType`, `userName`, `password`).
  - **Patient (`loginType = 1`):** Passing the actual `userName` returns `HTTP 400 {"code":404,"error":"user not found"}`. The backend queries by **Phone Number**! Only passing the phone number in `userName` succeeds.
  - **Doctor (`loginType = 2`) & Pharmacist (`loginType = 3`):** Passing the `userName` or `phone` fails with `user not found`. The backend queries by **Email**!
  - **Universal Fallback (`loginType = 0`):** Matches by email for any account.
- **Remediation:** Unify the query logic in `UserService.Login()`:
  ```csharp
  var user = await _context.Users.FirstOrDefaultAsync(u => 
      (u.UserName == dto.UserName || u.Email == dto.UserName || u.Phone == dto.UserName) 
      && (dto.LoginType == 0 || u.TypeId == dto.LoginType));
  ```

---

### `AUTH-007` (MEDIUM): Redundant & Mislabeled Route Collisions
- **Status:** **VERIFIED FROM OPENAPI & RUNTIME**
- **Findings:**
  1. `POST /api/Patient` is unversioned. Swagger associates it with `LoginParamterDTO` rather than patient creation. In runtime, it behaves as a duplicate login endpoint that returns `user not found`.
  2. `POST /api/Users` is unversioned and also takes `LoginParamterDTO`.
  3. `POST /api/v1/Patient/Login` is a redundant copy of `/api/v1/Users/Login`.
  4. `POST /api/v1/Patient/Create` is disconnected from authentication; it creates patient records with `userId: null`, preventing users from logging into the portal.
- **Remediation:** Deprecate and remove `/api/Patient`, `/api/Users`, and `/api/v1/Patient/Login`. Standardize on `/api/v1/Registration/Registration` and `/api/v1/Users/Login`.

---

### `AUTH-008` (MEDIUM): Missing Dedicated Pharmacist Registration Route
- **Status:** **VERIFIED**
- **Finding:** Swagger documents `/api/v1/Doctor/Create` under tag `DoctorAndPharmacy`, accepting `TypeId: 2` (Doctor) and `TypeId: 3` (Pharmacy). There is no route named `/api/v1/Pharmacist/Create` or `/api/v1/Pharmacy/Create`.
- **Remediation:** Rename the endpoint to `/api/v1/Professional/Create` or add explicit route `/api/v1/Pharmacy/Create`.

---

### `AUTH-009` (LOW): OpenAPI Schema Spelling Typo
- **Finding:** The DTO `LoginParamterDTO` is misspelled (missing `e` in Parameter).
- **Remediation:** Rename to `LoginParameterDTO`.

---

## 3. Runtime Verification Matrix: Working vs Broken Endpoints

| Flow / Endpoint | HTTP Method | Payload Format | Tested Status | Result Summary |
| :--- | :---: | :---: | :---: | :--- |
| **All Endpoints (CORS Preflight)** | `OPTIONS` | None | **415 / 400** | ❌ **FAILED**: No `Access-Control-Allow-Origin` header returned. Modern browsers block all client requests. |
| **Patient Registration** (`/api/v1/Registration/Registration`) | `POST` | Multipart (`TypeId=1`) | **200 OK** | ✅ **SUCCESS**: Works if `GenderTypeId` & `BloodTypeId` are omitted. Leaks raw password in response. |
| **Doctor Registration** (`/api/v1/Registration/Registration`) | `POST` | Multipart (`TypeId=2`) | **200 OK** | ✅ **SUCCESS**: Works if `GenderTypeId` & `BloodTypeId` are omitted. |
| **Pharmacist Registration** (`/api/v1/Registration/Registration`) | `POST` | Multipart (`TypeId=3`) | **200 OK** | ✅ **SUCCESS**: Works if `GenderTypeId` & `BloodTypeId` are omitted. |
| **Patient Registration** (`/api/v1/Patient/Create`) | `POST` | JSON | **200 OK / 500** | ⚠️ **PARTIAL**: Fails if lookup IDs sent; when successful, creates disconnected profile with `userId: null` (cannot log in). |
| **Doctor Registration** (`/api/v1/Doctor/Create`) | `POST` | Multipart | **500 Error** | ❌ **FAILED**: Redundant endpoint crashes on document or lookup mapping. |
| **Patient Login** (`/api/v1/Users/Login`) | `POST` | JSON (`loginType: 1`) | **200 OK** | ✅ **SUCCESS**: Requires **Phone Number** in `userName` field. Returns signed JWT (`exp: 2030`). |
| **Doctor Login** (`/api/v1/Users/Login`) | `POST` | JSON (`loginType: 2`) | **200 OK** | ✅ **SUCCESS**: Requires **Email** in `userName` field. Returns signed JWT (`exp: 2030`). |
| **Pharmacist Login** (`/api/v1/Users/Login`) | `POST` | JSON (`loginType: 3`) | **200 OK** | ✅ **SUCCESS**: Requires **Email** in `userName` field. Returns signed JWT (`exp: 2030`). |
| **Legacy Auth** (`/api/Patient/AuthenticatUser`) | `POST` | Query / Body | **200 OK** | ❌ **CRITICAL BUG**: Unauthenticated backdoor returning Admin JWT for any credentials. |
| **Unversioned Patient** (`/api/Patient`) | `POST` | JSON | **400 Error** | ❌ **FAILED**: Mislabeled login duplicate returning `user not found`. |
| **Patient Records** (`/api/v1/Patient/GetAll`) | `GET` | None | **200 OK** | ❌ **CRITICAL BUG**: Streams patient medical database without requiring authentication. |

---

## 4. Active JWT Claims Inspection

Tokens captured during runtime testing were inspected and validated:

### Patient JWT (`TypeId = 1`)
```json
{
  "header": { "alg": "HS256", "typ": "JWT" },
  "claims": {
    "UserId": "57a50102-0b91-4b5e-ac1a-0032a65c82d5",
    "NameAr": "مستخدم تجريبي PATIENT",
    "NameEn": "Audit Patient User",
    "BirthDate": "01/01/0001 00:00:00",
    "GenderTypeId": "",
    "TypeId": "1",
    "Email": "pat_1795437978@pulseid.eg",
    "NationalId": "2959543797800",
    "Address": "Cairo, Egypt",
    "BloodTypeId": "",
    "UserName": "user_pat_1795437978",
    "exp": 1903437980
  }
}
```

### Doctor JWT (`TypeId = 2`)
```json
{
  "header": { "alg": "HS256", "typ": "JWT" },
  "claims": {
    "UserId": "e4185fd9-823d-4050-bb58-4c6fefed80f3",
    "NameAr": "مستخدم تجريبي DOCTOR",
    "NameEn": "Audit Doctor User",
    "TypeId": "2",
    "Email": "doc_1795437978@pulseid.eg",
    "NationalId": "2859543797800",
    "exp": 1903437981
  }
}
```

### Pharmacist JWT (`TypeId = 3`)
```json
{
  "header": { "alg": "HS256", "typ": "JWT" },
  "claims": {
    "UserId": "9cd3f7be-5e24-4b1e-880c-3828325cabe5",
    "NameAr": "مستخدم تجريبي PHARMACIST",
    "NameEn": "Audit Pharmacist User",
    "TypeId": "3",
    "Email": "pharma_1795437978@pulseid.eg",
    "NationalId": "2909543797800",
    "exp": 1903437982
  }
}
```

---

## 5. Developer Remediation & Action Plan

To enable the frontend to communicate with the backend, the backend team must implement the following changes in the ASP.NET Core codebase:

### 1. Fix CORS Middleware in `Program.cs`
Move `app.UseCors(...)` to execute before routing and endpoints:
```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("PulseIDCorsPolicy", policy =>
    {
        policy.WithOrigins(
            "https://pulseideg.com",
            "https://pulseidfrontend-566271518532.europe-west1.run.app",
            "http://localhost:3000"
        )
        .AllowAnyMethod()
        .AllowAnyHeader()
        .AllowCredentials();
    });
});

var app = builder.Build();

// CRITICAL: UseCors MUST be placed here, before UseRouting / UseAuthentication
app.UseCors("PulseIDCorsPolicy");

app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.Run();
```

### 2. Remove the Backdoor Endpoint
Delete the action method in `PatientController.cs`:
```csharp
// DELETE OR COMMENT OUT THIS METHOD:
// [HttpPost("AuthenticatUser")]
// public IActionResult AuthenticatUser(...) { ... }
```

### 3. Enforce `[Authorize]` Across Protected Endpoints
In `PatientController.cs`, `DoctorController.cs`, and `DashBoardController.cs`:
```csharp
[Authorize]
[ApiController]
[Route("api/v1/[controller]")]
public class PatientController : ControllerBase
{
    // Endpoints here now require a valid Bearer token
}
```
Add `[AllowAnonymous]` explicitly only to registration and login actions.

### 4. Seed Database Lookup Tables
Ensure EF Core seeds `GenderTypes` and `BloodTypes`:
```csharp
modelBuilder.Entity<GenderType>().HasData(
    new GenderType { Id = 1, NameEn = "Male", NameAr = "ذكر" },
    new GenderType { Id = 2, NameEn = "Female", NameAr = "أنثى" }
);

modelBuilder.Entity<BloodType>().HasData(
    new BloodType { Id = 1, Name = "A+" },
    new BloodType { Id = 2, Name = "A-" },
    new BloodType { Id = 3, Name = "B+" },
    new BloodType { Id = 4, Name = "B-" },
    new BloodType { Id = 5, Name = "O+" },
    new BloodType { Id = 6, Name = "O-" },
    new BloodType { Id = 7, Name = "AB+" },
    new BloodType { Id = 8, Name = "AB-" }
);
```

### 5. Standardize Login Query Logic in `UserService`
Allow login using Username, Email, OR Phone number regardless of role:
```csharp
public async Task<AuthResponseDTO> LoginAsync(LoginParameterDTO dto)
{
    var user = await _context.Users.FirstOrDefaultAsync(u => 
        (u.UserName == dto.UserName || u.Email == dto.UserName || u.Phone == dto.UserName)
        && (dto.LoginType == 0 || u.TypeId == dto.LoginType));

    if (user == null || !VerifyPassword(dto.Password, user.PasswordHash))
    {
        return new AuthResponseDTO { Code = 404, Error = "Invalid username or password" };
    }

    var token = GenerateJwtToken(user);
    return new AuthResponseDTO { Code = 200, Data = new UserSessionDTO { Token = token, User = user } };
}
```

---

## 6. Audit Artifacts & Reproduction Scripts

- **Machine-Readable JSON Test Results:** [`docs/backend-audit/auth-test-results.json`](file:///e:/Technology/GitHub%20REPOS/PulseID/docs/backend-audit/auth-test-results.json)
- **Automated Reproduction Test Suite:** [`tests/audit/audit_auth_suite.py`](file:///e:/Technology/GitHub%20REPOS/PulseID/tests/audit/audit_auth_suite.py)
- **Command to Re-run Test Suite:**
  ```bash
  python tests/audit/audit_auth_suite.py
  ```

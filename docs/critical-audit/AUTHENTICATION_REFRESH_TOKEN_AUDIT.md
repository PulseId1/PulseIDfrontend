# PulseID — Authentication & Refresh-Token Lifecycle Audit

**Audit Date:** 2026-12-24  
**Backend:** `https://pulseid-api-566271518532.europe-west1.run.app`  
**Frontend:** `http://localhost:3099` (`next start`, branch `demo/patient-doctor`)  
**Script:** [tests/live-auth-refresh-audit.mjs](file:///e:/Technology/GitHub%20REPOS/PulseID/tests/live-auth-refresh-audit.mjs) + [tests/live-ui-persistence-and-logout.mjs](file:///e:/Technology/GitHub%20REPOS/PulseID/tests/live-ui-persistence-and-logout.mjs)

---

## 1. Verified Backend Auth Contract

| Operation | Method & Endpoint | Request Payload | Verified Response |
| :--- | :--- | :--- | :--- |
| Login Step 1 | `POST /api/v1/Users/Login` | `{ loginType, typeId, userName, password }` | `HTTP 200` `LoginStartResponse` (`userId`, `typeId`, `message: "Email Otp Sent Successfully."`) — **OTP enforced on every login** |
| Login Step 2 (OTP) | `POST /api/v1/Users/SignIn` | `{ userId, otp }` | `HTTP 200` `LoginResponse`: `token` (1h JWT with `exp`, `session_id`, `token_version`, `jti`, `iss`, `aud`), `accessTokenExpiresAt`, `refreshToken` (30d), `refreshTokenExpiresAt` |
| Resend OTP | `POST /api/v1/Users/ResendOTp?UserId={id}` | query `UserId` | `HTTP 200` (`404` for unknown GUID) |
| Session Check | `GET /api/v1/Users/Me` | `Authorization: Bearer <jwt>` | `HTTP 200` (`401` if invalid/missing) |
| Refresh Token | `POST /api/v1/Users/RefreshToken` | `{ refreshToken }` | `HTTP 200` `TokenPair` (rotates BOTH access token & refresh token; old refresh token rejected with **`HTTP 401`**) |
| Logout | `POST /api/v1/Users/Logout` | `{ allDevices: boolean }` + Bearer | `HTTP 200` (revokes refresh token on backend; subsequent refresh returns **`HTTP 401`**) |

> **Security Policy Observation:** Submitting an invalid OTP (`00000`) immediately invalidated the active OTP (`78326` returned `400: "The OTP is not valid."` right after).

---

## 2. Frontend Fixes Implemented & Verified
- **[client.ts](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/api/client.ts):**
  - Fixed `TokenStorage.get()` so an expired JWT clears **only** the expired access token (`clearExpiredAccessTokenOnly()`), preserving `RefreshTokenStorage` for automatic refresh.
  - Added single-flight `refreshSession()` / `tryRefreshAccessToken()` so concurrent `401`s trigger **at most 1** `POST /api/v1/Users/RefreshToken` call; clears `RefreshTokenStorage` on `400`/`401` to prevent infinite loops.
  - Added proactive refresh in both `request()` and `getBlob()` when access token is missing/expired and a refresh token exists; strips stale `Authorization` header on retry.
  - Added `AUTH_TOKEN_REFRESHED_EVENT` and cross-tab `broadcastAuthLogout()` (`BroadcastChannel("pulseid_auth")` + `localStorage` timestamp key `pulseid_auth_logout_at`, zero tokens in `localStorage`).
- **[auth-context.tsx](file:///e:/Technology/GitHub%20REPOS/PulseID/src/lib/auth/auth-context.tsx):**
  - On page reload, restores session by calling `apiClient.refreshSession()` before deciding `unauthenticated` if only `refreshToken` survives.
  - Subscribes to `AUTH_TOKEN_REFRESHED_EVENT`, `BroadcastChannel("pulseid_auth")`, and `"storage"` logout events.
  - Calls `AuthService.logout(false)` whenever a live access OR refresh token exists, then clears storage and broadcasts logout to sibling tabs.

---

## 3. Executed Scenario Results

| ID | Scenario | Status | Verified Evidence |
| :--- | :--- | :---: | :--- |
| `AUTH-01` | Login/SignIn response contract & JWT claims | **PASS** | 1h JWT (`exp`, `session_id`, `token_version`, `jti`, `iss`, `aud`) + 30d `refreshToken` (`accessTokenExpiresAt` / `refreshTokenExpiresAt` present; `iat`/`nbf` absent) |
| `AUTH-02` | Token storage location (`sessionStorage` only) | **PASS** | `tokenInSession=true`, `refreshInSession=true`, `tokenInLocal=false`, `refreshInLocal=false` |
| `AUTH-03` | Page reload restores session & verifies `Users/Me` | **PASS** | `path=/patient`, `GET /Users/Me` → `200` |
| `AUTH-04` | Expired access token auto-refreshes on reload | **PASS** | `refreshCalls=1`, `refreshStatus=200`, `Users/Me=200`, `path=/patient`, `rotated=true` |
| `AUTH-05` | Refresh-token rotation rejects old token reuse | **PASS** | `oldRefreshReuseStatus=401` |
| `AUTH-06` | Single-flight refresh under 5 concurrent calls | **PASS** | `refreshCalls=1`, `protectedCalls=5`, `statuses=[200,200,200,200,200]` on `/patient/medical-info` |
| `AUTH-07` | Invalid refresh token clears session & redirects | **PASS** | `path=/`, `tokenLeft=false`, `refreshLeft=false` |
| `AUTH-08` | Multi-tab logout sync via `BroadcastChannel` | **PASS** | Sibling Tab B cleared (`tokenLeft=false`, `refreshLeft=false`, `path=/`) |
| `AUTH-LOGOUT-PATIENT` | Logout revokes Patient refresh token | **PASS** | `logoutStatus=200`, `postLogoutRefreshStatus=401` |
| `AUTH-LOGOUT-DOCTOR` | Logout revokes Doctor refresh token | **PASS** | `logoutStatus=200`, `postLogoutRefreshStatus=401` |
| `AUTH-LOGOUT-PHARMACIST` | Logout revokes Pharmacist refresh token | **PASS** | `logoutStatus=200`, `postLogoutRefreshStatus=401` |
| `AUTH-GUARD-PATIENT` | Unauthenticated `/patient` redirects | **PASS** | `finalPath=/` |
| `AUTH-GUARD-DOCTOR` | Unauthenticated `/doctor` redirects | **PASS** | `finalPath=/` |
| `AUTH-GUARD-PHARMACIST` | Unauthenticated `/pharmacist` redirects | **PASS** | `finalPath=/` |

---

## 4. Remaining Gaps / Backend Notes
- **`HttpOnly` Cookie Storage:** Backend returns tokens in JSON body rather than `HttpOnly; Secure; SameSite` cookies. Current frontend mitigates persistence risk using in-memory + `sessionStorage` (cleared on tab close).
- **JWT `iat` / `nbf` Claims:** Not included in backend JWT payload (uses `exp` and `accessTokenExpiresAt`).
- **Forgot / Reset / Change Password:** Endpoints implemented in `auth-service.ts` (`Users/{ForgotPassword,ResetPassword,ChangePassword}`), **NOT TESTED** live during this run to avoid altering test account password.

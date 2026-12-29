# PulseID — Test Execution Report (`2026-12-28`)

**Document ID:** `QA-DOC-03`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

## 1. Pre-Fix Baseline Checks (Agent 5 Independent Execution)

| Command | Exit | Exact Output Summary | Tag |
| :--- | :---: | :--- | :---: |
| `pnpm.cmd run typecheck` | **`0`** | Clean, 0 errors | `AUTOMATED/MOCKED` |
| `pnpm.cmd run lint` | **`0`** | `0` errors, `37` warnings (`30` `no-img-element`, `7` `no-unused-vars`) | `AUTOMATED/MOCKED` |
| `pnpm.cmd run test:i18n` | **`0`** | `5/5` pass, `0` fail (`2178ms`) | `AUTOMATED/MOCKED` |
| `node --test tests/api-services.test.mjs` | **`0`** | `14/14` pass (`162ms`) — **static regex assertions, NOT runtime tests** | `AUTOMATED/MOCKED` |
| `pnpm.cmd run build` | **`0`** | **`52/52`** pages (`48` `page.tsx`: `41` static + `7` dynamic `◐`) | `AUTOMATED/MOCKED` |
| `admin-console`: `pnpm.cmd exec tsc --noEmit` | **`0`** | Clean, 0 errors (standalone, gitignored) | `AUTOMATED/MOCKED` |

## 2. Browser Automation Suites (`puppeteer-core` `25.17.0` + Edge)

| Script | Mode | Exit | Result | Tag |
| :--- | :--- | :---: | :--- | :---: |
| `ai-routes-qa.mjs` | Demo Mode | **`0`** | `20/20` pass (`5` routes × light/dark × `1280`/`390`; `10` PNGs at `1280` only) | `AUTOMATED/MOCKED` |
| `dark-mode-and-browser-qa.mjs` | Demo UI + Live CORS | **`0`** | `34/34` dark pass + theme reload persist + live browser CORS (`localhost:3000` `200`, `example.com` blocked) | `AUTOMATED/MOCKED` / `LIVE VERIFIED` (CORS) |
| `figma-visual-qa.mjs` | Demo Mode | **`0`** | `68/68` pass (`17` routes × EN/AR × `1280`/`390`, `0px` overflow, `34` PNGs) | `AUTOMATED/MOCKED` |
| `tests/i18n.browser.mjs` (`test:e2e:i18n`) | Demo E2E | **`1`** | `13/13` public/auth pass; **timed out at line `231` waiting for `/patient`** (`LoginForm.tsx` ignores `?target=demo` — `QA-009`) | `FAIL — REPRODUCED` |

## 3. Live Non-Destructive Backend Probes (`2026-12-28`, `85` Probes)
- `GET /api/v1/Health` → **`200`** (`database: true`, `version: 1.0.0.0`) [`LIVE VERIFIED`]
- `GET /api/v1/Health/Email` & `/Health/Storage` → **`401`** unauth [`LIVE VERIFIED`]
- CORS `BloodType/GetAll` → `evil.example.com` & `localhost:3099` stripped (`BE-SEC-01` **PASS**); `localhost:3000` & Cloud Run FE allowed; **`https://pulseideg.com` MISSING (`BE-001` FAIL)** [`LIVE VERIFIED`]
- `11/11` public references → `200` (`Places/GetAll`: **`totalCount: 0`** [`FAIL — REPRODUCED` `BE-DATA-01`])
- `54` auth-boundary/legacy probes → `48 × 401`, `1 × 403` hardcoded Arabic (`ProcessDue`), `5 × 404` removed legacy routes [`LIVE VERIFIED`]
- `14/14` AI/OCR unauth probes → `401` (`411` edge on `Sessions/{id}/Delete` w/o `Content-Length`) [`LIVE VERIFIED`]

## 4. Post-Fix Verification (Safe Frontend Fixes Applied in This Audit)
- **Fixes applied:** `FE-003`, `FE-004`, `FE-006` (FE half), `FE-007`, `FE-008` (refresh timeout/lang), `FE-011`, `FE-012`, `FE-016`, `FE-025`, `QA-005` (`"otc dispensing"` alias) across `11` source files.
- `pnpm.cmd run typecheck` (`tsc --noEmit`): **`EXIT=0`** (clean, 0 errors) [`AUTOMATED/MOCKED`]
- Targeted `eslint` across all `11` modified files: **`EXIT=0`** (`0` errors, `0` warnings) [`AUTOMATED/MOCKED`]
- `pnpm.cmd run test:i18n` (`node --test tests/i18n.test.mjs`): **`EXIT=0`** (`5/5` pass, `0` fail, `7201ms`) [`AUTOMATED/MOCKED`]
- `node --test tests/api-services.test.mjs`: **`EXIT=0`** (`14/14` pass, `0` fail, `840ms` — static regex assertions) [`AUTOMATED/MOCKED`]
- `pnpm.cmd run build` (`next build`, Turbopack): **`EXIT=0`** (**`52/52`** pages generated: `48` `page.tsx` = `41` static `○` + `7` dynamic PPR `◐` + `/_not-found` + `/icon.svg`, TS `41s`, SSG `5.1s`) [`AUTOMATED/MOCKED`]

## 5. Blocked & Skipped Live Suites (`7` Scripts)
- `live-auth-refresh-audit.mjs`, `live-critical-crud-audit.mjs`, `live-cross-role-audit.mjs`, `live-full-crud-audit.mjs`, `live-ui-persistence-and-logout.mjs`, `live-verify-otp.mjs` → **`BLOCKED — BACKEND`** (`BE-AUTH-02` `503` SMTP outage).
- `live-register-phase.mjs` → **`NOT TESTED`** (destructive account creation intentionally skipped).

# PulseID — Frontend Architecture Report

**Document ID:** `FE-DOC-01`  
**Version:** `1.0`  
**Audit Date:** `2026-12-28`

---

## 1. Stack & Configuration (Verified from `package.json`)

| Layer | Package / Tool | Exact Version | Configuration Notes |
| :--- | :--- | :--- | :--- |
| **Framework** | `next` | `16.4.6` | `output: "standalone"`, `cacheComponents: true`, `partialPrefetching: true`, Turbopack CSS rule |
| **UI Library** | `react` / `react-dom` | `19.3.0` | `306` TS/TSX files in `src/` (**`189` `'use client'` = `61.8%`**) |
| **Language** | `typescript` | `^5` | `strict: true`, `noEmit: true`, excludes `admin-console` |
| **Styling** | `tailwindcss` / `@tailwindcss/turbopack` | `^4` | `@custom-variant dark (&:where(.dark, .dark *));`, Arabic `letter-spacing: 0` reset |
| **Icons / Motion** | `lucide-react` / `motion` | `^1.64.0` / `^14.7.1` | — |
| **Linting / QA** | `eslint` / `eslint-config-next` / `puppeteer-core` | `^9` / `16.4.6` / `^25.17.0` | Flat config; ignores `.next`, `scratch`, `scripts`, `admin-console` |
| **Package Manager** | `pnpm` | `11.6.0` | Windows PowerShell requires `pnpm.cmd` |
| **Separate Sub-App** | `admin-console/` (Vite + React + TW v4) | Vite `^7.0.0`, React `^19.3.0`, TS `^5.9.3` | Standalone Swagger explorer & CRUD studio; **gitignored** (`.gitignore:71`); hardcoded prod URL |

> **Doc Drift:** `AGENTS.md` lists older versions (`16.4.3`, `4.3.3`, `9.39.5`) than `package.json`.

---

## 2. Structural & Cross-Cutting Architecture Findings

### 2.1 Auth, Tokens & Route Protection
- **No `middleware.ts` or `proxy.ts`:** Protected routes ship full HTML/JS shells before client-side `RoleGuard` (`src/components/auth/role-guard.tsx`) checks `AuthContext` and redirects to `/`.
- **Token storage:** Access + refresh tokens stored in-memory backed by `window.sessionStorage` (NOT `HttpOnly` cookies). Multi-tab logout synchronized via `BroadcastChannel("pulseid_auth")` + `localStorage` fallback `pulseid_auth_logout_at`.
- **Unguarded routes:** `src/app/admin/ai/page.tsx` and `src/app/ai/safety-states/page.tsx` have **NO `layout.tsx` and NO `RoleGuard`** (`FE-001` / `QA-007`).
- **Demo Mode in Production:** `LoginForm.tsx:455-568` renders **"Explore Demo Mode"** buttons unconditionally in production (`FE-002`). **`38` non-demo files** import demo fixtures/services (including `3` files inside `src/lib/api/`).
- **Duplicate `AuthContext`:** Active `src/lib/auth/auth-context.tsx` (768 lines) coexists with orphaned legacy `src/features/auth/context/AuthContext.tsx` (223 lines) exported from `src/features/auth/index.ts` (`FE-014`).
- **Temporary Workarounds:** `13` occurrences of `// TEMPORARY — REMOVE AFTER BACKEND LOGIN FIX` remain active (`FE-022`).

### 2.2 Providers, Theme, i18n & Resilience
- **`ThemeProvider` (`theme-context.tsx`):** Reads `localStorage` inside `useState` init (hydration mismatch risk vs `LanguageProvider`'s `useSyncExternalStore`); `layout.tsx:28` hardcodes `viewport.colorScheme = "light"` (`FE-021`).
- **`LanguageProvider` (`language-context.tsx`):** Properly uses `useSyncExternalStore`, sets `lang`/`dir`/`dataset.lang` (`en`/`ar`, `ltr`/`rtl`).
- **Missing AI i18n:** All 5 `src/features/ai/components/` modules contain hardcoded English strings only (`FE-017`).
- **Missing Next.js Boundaries:** `0` `error.tsx`, `0` `global-error.tsx`, `0` `loading.tsx`; `not-found.tsx` shows generic `unexpectedError` copy (`FE-009`).

### 2.3 API Client (`src/lib/api/client.ts`)
- Explicitly requires `NEXT_PUBLIC_API_BASE_URL` (no silent fallback to prod).
- Injects `Authorization: Bearer <token>` and `lang` (`en`/`ar`); omits `Content-Type` for `FormData`.
- Single-flight refresh (`tryRefreshAccessToken`): **patched in this audit** (`FE-008`) to add `AbortController` timeout + dynamic `lang` header.
- Error normalization: handles `FailureResponse` (`503` preserved), ASP.NET validation dictionaries, `400`, `401` (clears token + dispatches logout event), `403` (**patched in this audit** `FE-025` to preserve backend error message), `404`, `>=500`. Note: `409` falls through to `BUSINESS_ERROR`; `503` shares `SERVER_ERROR` with `500`.
- `getBlob()` duplicates auth/refresh logic and leaks raw `AbortError`/`TypeError` (partially remaining from `FE-008`).
- `normalizeSuccessResponse()` unwraps any object with a `data` property, risking stripping sibling metadata (`FE-020`).

### 2.4 Code Hygiene & Maintainability
- `0` `any`, `0` `console.log`, `0` `alert/confirm`, `0` `href="#"`, `2` `dangerouslySetInnerHTML` (FOUC-prevention theme/lang scripts in `layout.tsx`).
- **Monolithic hotspots (`>500` lines):** **`47` files in `src/`** + **`3` in `admin-console/src/`**. Largest: `medical-info-panels.tsx` (**2,676** lines), `pharmacist/dispense/page.tsx` (**1,982** lines), `ClinicianRegisterWizard.tsx` (**1,386** lines), `pharmacist/prescriptions/page.tsx` (**1,058** lines), `use-doctor-profile.ts` (**1,028** lines).

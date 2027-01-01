# AGENTS.md — PulseID Engineering Governance & Agent Guide

Welcome to **PulseID**. This repository hosts the bilingual (EN/AR) PulseID healthcare platform frontend serving **Patients** (`typeId: 1`), **Doctors** (`typeId: 2`), **Pharmacists** (`typeId: 3`), and **Admin** workflows (`UserType=4`, backend verification pending `BE-07`).

> **Authoritative Detailed Rules:**
> - Global standards, 10-step workflow & quality gates: [`.agents/rules/engineering-standards.md`](./.agents/rules/engineering-standards.md)
> - Figma pixel-perfect 5-phase protocol: [`.agents/rules/figma-pixel-perfect.md`](./.agents/rules/figma-pixel-perfect.md)

---

## 1. Technology Stack & Architecture

| Layer | Technology | Version / Notes |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | `16.4.6` (`output: "standalone"`, `cacheComponents: true`, `partialPrefetching: true`, API rewrites in `next.config.ts`) |
| **Runtime / UI** | React / React DOM | `19.3.0` (Server Components by default; leaf `'use client'` only) |
| **Language** | TypeScript | `5.x` (`strict: true`, zero `any`; `admin-console` excluded in `tsconfig.json`) |
| **Styling** | Tailwind CSS | `4.x` (`@tailwindcss/turbopack`, `@theme inline`, `@custom-variant dark` in `src/app/globals.css`) |
| **Fonts** | `Inter` / `IBM Plex Sans Arabic` | Loaded in `src/app/layout.tsx`; `letter-spacing: 0` enforced in Arabic mode |
| **Icons / Motion** | `lucide-react` / `motion` | Use authentic exported Figma SVGs in `public/assets/figma/` for Figma-specified icons |
| **Localization** | Custom EN/AR i18n | `src/lib/i18n/` (`useLanguage()`, dictionaries, LTR/RTL, `<LtrText>`) |
| **Dual Runtime** | Live Backend + Demo Mode | `mode === "backend"` (Cloud Run `.NET` API `v1`) vs isolated `mode === "demo"` (`src/lib/demo/demo-service.ts`) |
| **Package Manager** | `pnpm` | `11.6.0` |

---

## 2. Non-Negotiable Global Rules (Summary of A–J)

Read [`.agents/rules/engineering-standards.md`](./.agents/rules/engineering-standards.md) for the complete enforceable rules:

- **A. Architecture:** Follow Next.js App Router, strict TS (zero `any`), Server Components by default, clear UI / hooks / API separation, zero unapproved dependencies.
- **B. Figma Fidelity:** Follow [`.agents/rules/figma-pixel-perfect.md`](./.agents/rules/figma-pixel-perfect.md) (5-phase protocol, tokens, local assets, breakpoints, visual regression, explicit deviation reporting).
- **C. API Contracts:** Never invent endpoints/DTOs/fields. Verify against Swagger v1, `Lookups/Values`, `src/lib/api/types.ts`, and `src/lib/api/enums.ts`. Never silently substitute mock data in Live Mode.
- **D. Auth, RBAC & Privacy:** `RoleGuard` is client-side only (`AUTHZ-03`); backend RBAC/ACL, patient ownership, category scope, and `Read`/`ReadWrite` are mandatory. Keep Pharmacist (`3`) and Admin (`4`) separate. Store tokens only in memory/`sessionStorage` (`TokenStorage`). Never log secrets or PII.
- **E. Medical Data Integrity:** Preserve record provenance (patient vs doctor vs pharmacist), respect `403` role limits (`OTC` is Pharmacist-only), avoid destructive permanent deletes without backend workflows, and never fabricate clinical data.
- **F. Functional UI/UX:** Zero dead controls. Validate all forms, render loading/empty/success/error states, keep dialogs in `ModalShell` (`z-[120]` above `DemoModeBanner` `z-[100]`).
- **G. Responsive & Accessibility:** Desktop (`1280px`/`1440px`), tablet (`768px`), mobile (`375px`/`390px`), zero horizontal overflow, full EN/AR RTL parity, logical Tailwind classes, `<LtrText>`, semantic HTML, keyboard focus, Light/Dark contrast.
- **H. State & Data:** Single source of truth (URL vs local state), stale-async guards (`AbortController`/cancellation), graceful empty/partial responses, no redundant fetches.
- **I. Git & Safety:** Check `git status --short` before/after. Never discard unrelated user changes, never run destructive Git commands, never commit/push/merge/deploy without explicit approval, never touch backend/DB infra during frontend tasks.
- **J. Documentation:** Update canonical docs under `docs/` (`tracking/`, `handoffs/`, `audits/`, `integration/`, `testing/`, `guides/`) in place; archive superseded files under `docs/archive/`. Never report unverified work as complete.

---

## 3. Repository Structure

```text
PulseID/
├── .agents/
│   ├── rules/                 # engineering-standards.md, figma-pixel-perfect.md
│   ├── skills/                # 16 specialized workflow skills (SKILL.md)
│   └── agents/                # 7 role-specific agent definitions
├── docs/                      # Canonical hub (README.md) + tracking/, handoffs/, audits/, integration/, testing/, guides/, archive/
├── public/assets/figma/       # Local exported Figma assets (never leave temp MCP URLs)
├── scripts/                   # Verification & visual QA runners (verify-*.mjs, test-demo-e2e.mjs)
├── src/
│   ├── app/                   # App Router pages, layouts, (auth)/, patient/, doctor/, pharmacist/, admin/, api/v1/
│   ├── components/            # auth/ (RoleGuard), common/ (Header, Footer), demo/ (DemoModeBanner), shared/, ui/ (ModalShell, LtrText)
│   ├── features/              # ai/, auth/, doctor/, landing/, legal/, patient/, pharmacist/
│   ├── lib/                   # api/ (client, types, enums, 20 services), auth/, demo/, i18n/, server/, theme/
│   └── types/                 # Shared TypeScript interfaces
├── tests/                     # node:test suites (*.test.mjs), puppeteer-core QA & live audits
├── AGENTS.md                  # This file
├── eslint.config.mjs          # Flat ESLint configuration
├── next.config.ts             # Next.js config + API rewrites
├── package.json               # Authoritative scripts & dependencies
└── tsconfig.json              # Strict TypeScript config
```

---

## 4. Mandatory 10-Step Workflow & Quality Gates

1. Understand & inspect existing code/docs/`git status`.
2. Identify affected modules, dependencies, and risks.
3. Inspect Figma nodes and Swagger/OpenAPI contracts when relevant.
4. Produce a concise plan with exact file paths.
5. Assign non-overlapping file ownership (never concurrently edit shared `src/lib/auth/`, `src/components/auth/`, `src/app/**/layout.tsx`, `src/components/common/Header.tsx`, or `src/lib/api/client.ts` / `types.ts` / `enums.ts` without single-owner coordination).
6. Implement in small, focused changes.
7. Run applicable **actual** quality gates:
   - `pnpm run typecheck`
   - `pnpm run lint`
   - `pnpm run test:i18n`
   - `node --test tests/api-services.test.mjs`
   - `node --test tests/stabilization-regressions.test.mjs`
   - `pnpm run build`
   - Browser/E2E: `pnpm run test:e2e:i18n`, `node scripts/test-demo-e2e.mjs`, `node scripts/verify-patient-journey-e2e.mjs`, `node scripts/verify-http-routes.mjs`, `node scripts/verify-mobile-overflow.mjs`, `node tests/figma-visual-qa.mjs`
   - *(Note: `pnpm test`, Jest, Vitest, Playwright, and Cypress are NOT configured.)*
8. Perform independent review (`code-reviewer` / `ui-ux-reviewer`).
9. Integrate fixes and re-run affected checks.
10. Report completed work, verification evidence, deviations, and remaining blockers.

---

## 5. Agent Roster & Skill Invocation

Activate skills on demand by reading `.agents/skills/<skill-name>/SKILL.md` (or invoking `/<skill-name>` when supported).

| Agent (`.agents/agents/`) | Primary Skills | Situational Skills |
| :--- | :--- | :--- |
| `architect.md` *(read-only)* | `architecture-review` | `nextjs-app-router`, `rbac-acl-security`, `medical-data-integrity` |
| `frontend-engineer.md` | `figma-pixel-perfect`, `nextjs-app-router`, `component-engineering`, `typescript-quality`, `responsive-rtl` | `medical-data-integrity` |
| `api-specialist.md` | `api-contract-integration`, `rbac-acl-security`, `auth-flow-debugging`, `typescript-quality` | `medical-data-integrity` |
| `ui-ux-reviewer.md` *(read-only)* | `ui-ux-audit`, `responsive-rtl`, `accessibility-audit` | `figma-pixel-perfect`, `visual-regression-testing` |
| `qa-engineer.md` | `e2e-workflow-testing`, `visual-regression-testing` | `auth-flow-debugging`, `responsive-rtl`, `accessibility-audit` |
| `code-reviewer.md` *(read-only)* | `code-review`, `architecture-review`, `typescript-quality`, `rbac-acl-security` | `medical-data-integrity`, `nextjs-app-router` |
| `documentation-specialist.md` | `documentation-maintenance` | `architecture-review` |


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

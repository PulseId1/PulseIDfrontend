# Contributing to PulseID

Thank you for contributing to **PulseID**. Please follow the workflow, code quality, and security standards below when submitting changes.

---

## 1. Development Setup

- Use **`pnpm` (`11.6.0`)** as the package manager (`pnpm install`). Do not use `npm` or `yarn`, and never commit `package-lock.json` or `yarn.lock`.
- Keep secrets, tokens, `.env*` files, and real patient information (PHI) out of source code, tests, screenshots, and documentation.

---

## 2. Engineering & UI Standards

- **Next.js App Router & React 19:** Default to Server Components; place `'use client'` only on interactive leaf components.
- **TypeScript:** Keep `strict: true` clean with zero `any` types.
- **API & Auth Integrity:**
  - Verify endpoint paths and DTOs against Swagger `v1` and `src/lib/api/types.ts` before integrating.
  - Keep **Live API Mode** and **Demo Mode** (`src/lib/demo/demo-service.ts`) strictly isolated; never silently fall back to mock data in Live Mode.
  - Never weaken role-based guards or bypass backend consent/ACL checks.
- **Bilingual & Responsive:**
  - Keep English (`LTR`) and Arabic (`RTL`) translation keys in exact parity (`src/lib/i18n/dictionaries/`).
  - Use logical CSS/Tailwind properties (`ps-*`, `pe-*`, `ms-*`, `me-*`, `text-start`) and verify desktop, tablet, and mobile viewports with zero horizontal overflow.

---

## 3. Git Workflow & Commit Style

- Branch from `main` or the active integration branch using descriptive names:
  - `feat/<feature-name>`
  - `fix/<issue-name>`
  - `docs/<topic>`
  - `test/<scope>`
- Write atomic commits following **Conventional Commits**:
  ```text
  <type>(<scope>): <short description>
  ```
  Supported types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`.

---

## 4. Required Verification Before Opening a PR

Run all baseline checks and confirm zero errors:

```bash
pnpm run typecheck
pnpm run lint
pnpm run test:i18n
node --test tests/api-services.test.mjs tests/stabilization-regressions.test.mjs
pnpm run build
```

For additional architecture and engineering guidelines, see [docs/guides/CONTRIBUTING.md](./docs/guides/CONTRIBUTING.md) and [AGENTS.md](./AGENTS.md).

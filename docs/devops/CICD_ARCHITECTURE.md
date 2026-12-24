# PulseID CI/CD Architecture

**Source Repository:** `https://github.com/PulseId1/PulseIDfrontend`  
**Container Runtime:** Multi-stage Docker (`Dockerfile`, target `runner`, `node:22-bookworm-slim`, `pnpm@11.6.0`, non-root `nextjs` UID `1001`, port `8080`)  
**Target Deployment Provider:** Google Cloud Run (`DOCKER.md` + `docker-compose.yml` reference `europe-west1` alongside backend `pulseid-api-566271518532.europe-west1.run.app`)

---

## 1. Pipeline Overview

```text
PR / Push (ci.yml)
  ├── Checkout (actions/checkout@v4)
  ├── Setup pnpm@11.6.0 + Node 22 (pinned)
  ├── pnpm install --frozen-lockfile
  ├── pnpm run typecheck
  ├── pnpm run lint
  ├── pnpm run test:i18n
  ├── node --test tests/api-services.test.mjs
  ├── node scripts/test-demo-e2e.mjs
  ├── pnpm run build (standalone)
  ├── Standalone HTTP route smoke check (localhost:3000)
  └── Docker Runner Build Check (PRs / main / release/*, no push)

Manual Release (release-cloudrun.yml -> workflow_dispatch)
  ├── Pre-Release Quality Gates (validates required env vars + runs all gates + build)
  ├── GitHub Environment Approval Gate (`staging` or `production`)
  ├── GCP Auth via Workload Identity Federation (OIDC, no static JSON keys)
  ├── Build & Push Docker image to Artifact Registry
  ├── Deploy to Google Cloud Run (port 8080, release labels)
  └── Post-Deploy HTTP Smoke Verification (GET /, /auth/login, /auth/role -> 200)
```

---

## 2. Trigger Conditions

| Workflow | File | Triggers |
| :--- | :--- | :--- |
| **CI — Quality Gates & Build** | [.github/workflows/ci.yml](file:///e:/Technology/GitHub%20REPOS/PulseID/.github/workflows/ci.yml) | `pull_request` to `main`, `develop`, `release/*`; `push` to `main`, `develop`, `demo/*`, `feature/*`, `fix/*`, `release/*`, `hotfix/*` |
| **CD — Cloud Run Release** | [.github/workflows/release-cloudrun.yml](file:///e:/Technology/GitHub%20REPOS/PulseID/.github/workflows/release-cloudrun.yml) | `workflow_dispatch` with explicit `environment` (`staging` / `production`) and `release_version` |

---

## 3. Quality Gates & External-Service Test Separation

### Mandatory CI Gates (No External Secrets Required)
1. `pnpm install --frozen-lockfile` — enforces deterministic dependency resolution against `pnpm-lock.yaml`.
2. `pnpm run typecheck` — `tsc --noEmit` strict TypeScript validation.
3. `pnpm run lint` — ESLint (`eslint-config-next 16.4.6`).
4. `pnpm run test:i18n` — `tests/i18n.test.mjs` bilingual dictionary parity and directionality tests.
5. `node --test tests/api-services.test.mjs` — API service contract & clinical-safety regression assertions.
6. `node scripts/test-demo-e2e.mjs` — offline Demo Sandbox end-to-end logic suite.
7. `pnpm run build` + standalone server HTTP smoke check.
8. `docker/build-push-action@v6` (`push: false`) on PRs, `main`, and `release/*`.

### Separated Tests Requiring External Infrastructure / QA Credentials
The following suites are **not** run unconditionally in PR CI because they require either a headless browser + running backend or disposable QA credentials with Email OTP inbox access:
- `scripts/verify-live-and-demo-e2e.mjs` — requires headless Chromium/Edge and live backend reachability (also needs Step-2 wizard selector update noted in `REGRESSION_TEST_REPORT.md`).
- `tests/i18n.browser.mjs` — requires headless Chromium/Edge and updated Demo-button trigger.
- **Authenticated Multi-Role Live E2E** — blocked until disposable QA accounts (`QA_PATIENT_PHONE`, `QA_DOCTOR_EMAIL`, `QA_PHARMACIST_EMAIL`, passwords, and OTP inbox/webhook) are provisioned in GitHub Environment Secrets.

---

## 4. Required Environment Variables & Secrets

### Build-Time Configuration (Baked into Next.js Client Bundle)
- `NEXT_PUBLIC_API_BASE_URL`: Explicit backend base URL (`src/lib/api/client.ts` intentionally fails fast if unset; **never** silently falls back to production).
  - In `ci.yml`, defaults to non-routable `https://api-placeholder.pulseid.invalid` if `vars.NEXT_PUBLIC_API_BASE_URL` is unset.
  - In `release-cloudrun.yml`, **fails fast** if `vars.NEXT_PUBLIC_API_BASE_URL` is not explicitly configured on the target GitHub Environment.

### GitHub Environment Variables (`staging` and `production`)
| Variable | Example | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://pulseid-api-...run.app` | Target backend API URL for staging or production |
| `GCP_PROJECT_ID` | `pulseid-prod` | Google Cloud project ID |
| `GCP_REGION` | `europe-west1` | Cloud Run & Artifact Registry region |
| `GCP_AR_REPO` | `pulseid-frontend` | Artifact Registry Docker repository |
| `CLOUD_RUN_SERVICE` | `pulseid-frontend` (or `pulseid-frontend-staging`) | Target Cloud Run service name |

### GitHub Environment Secrets (`staging` and `production`)
| Secret | Purpose |
| :--- | :--- |
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | OIDC Workload Identity Provider resource name (preferred over static JSON keys) |
| `GCP_SERVICE_ACCOUNT` | Least-privileged GCP deploy service account email |

---

## 5. Pipeline Security Controls
- **Least-privilege tokens:** `ci.yml` uses `permissions: contents: read`; `release-cloudrun.yml` adds only `id-token: write` for OIDC.
- **Pinned tooling:** Node `22`, `pnpm@11.6.0` (from `package.json`), and major-pinned GitHub Actions (`@v4`, `@v3`, `@v2`, `@v6`).
- **No secret leakage:** `.env*` is excluded via `.gitignore` and `.dockerignore`; no tokens or passwords appear in workflow files.
- **Non-root container:** `Dockerfile` runner stage executes as `nextjs` (UID `1001`) with a native Node `HEALTHCHECK`.
- **Important:** A green CI build proves code compiles and unit/contract checks pass — **it does not prove live backend integration or production health**.

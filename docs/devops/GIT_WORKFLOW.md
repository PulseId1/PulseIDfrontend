# PulseID Git Workflow & Branching Policy

**Repository:** `github.com/PulseId1/PulseIDfrontend`  
**Primary Stack:** Next.js `16.4.6` (App Router, Turbopack, `output: "standalone"`), React `19.3.0`, TypeScript `5.9.3`, pnpm `11.6.0`

---

## 1. Branch Strategy

PulseID uses a lightweight, maintainable branch model:

| Branch | Purpose | Protection / Rules |
| :--- | :--- | :--- |
| `main` | Stable, release-ready production code | Protected: PR required, CI `quality-gates` + `docker-build-check` required, no direct push, no force push |
| `develop` *(optional)* | Shared integration branch when multiple feature streams run concurrently | Protected: PR required, CI `quality-gates` required |
| `feature/<scope>` | New product capabilities (e.g., `feature/patient-records-ocr`) | Branched from `main` (or `develop`), merged via Squash or Merge PR |
| `fix/<scope>` | Non-urgent bug fixes (e.g., `fix/register-country-state`) | Branched from `main` (or `develop`), merged via PR |
| `release/<version>` | Release candidate stabilization & version bump (e.g., `release/0.2.0`) | Only bug-fix, docs, and version-prep commits; tagged `v<version>` on `main` |
| `hotfix/<scope>` | Urgent production fixes | Branched from `main` (or release tag), merged back to `main` and active integration branches |

### Current Repository Branches (Audited `2026-12-24`)
- `main` (`origin/main`)
- `demo/patient-doctor` (`origin/demo/patient-doctor`) — current active integration branch
- `app` (`origin/app`) & `backup/app-before-main-recovery` — historical branches (preserve, do not force-modify)

---

## 2. Commit Conventions (Conventional Commits)

All commits must follow Conventional Commits:

```text
<type>(<optional-scope>): <imperative summary>
```

Allowed types:
- `feat:` — New user-facing functionality or portal capability
- `fix:` — Bug fix or security/clinical-safety remediation
- `refactor:` — Internal code cleanup without behavior change
- `test:` — Unit, contract, or E2E test additions/updates
- `docs:` — Documentation, audit reports, and runbooks
- `build:` — Build tooling, Dockerfile, or dependency updates
- `ci:` — GitHub Actions workflows and PR templates

### Commit Hygiene Rules
1. **Review diffs before staging** (`git diff --stat` / `git diff <file>`).
2. **Keep commits logical and scoped** — do not bundle unrelated UI, API, and CI changes into one giant commit.
3. **Never commit secrets or local artifacts:** `.env*` (except `.env.example`), JWTs, API keys, `scratch/`, `todo/`, `node_modules/`, `.next/`.
4. **Never rewrite published history** (`git push --force` is forbidden on shared branches).
5. **Pushing to remote branches, merging into protected branches, and publishing releases require explicit user approval.**

---

## 3. Pull Request & Review Rules

1. Every PR targeting `main`, `develop`, or `release/*` uses [.github/PULL_REQUEST_TEMPLATE.md](file:///e:/Technology/GitHub%20REPOS/PulseID/.github/PULL_REQUEST_TEMPLATE.md).
2. Required status checks before merge:
   - `Typecheck, Lint, Unit & Build` (`.github/workflows/ci.yml`)
   - `Docker Runner Image Build Check` (for PRs to `main` and `release/*`)
3. At least 1 peer/Code-Review approval before merging to `main`.
4. Demo Mode and Live Backend API Mode isolation must be verified for any auth or portal change.

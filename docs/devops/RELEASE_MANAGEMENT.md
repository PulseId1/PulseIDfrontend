# PulseID Release Management & Rollback Policy

**Current Version (`package.json`):** `0.1.0`  
**Existing Git Tags:** None (first tagged release pending QA & security sign-off)

---

## 1. Semantic Versioning Policy (`MAJOR.MINOR.PATCH`)

PulseID follows **Semantic Versioning 2.0.0** (`MAJOR.MINOR.PATCH`), synchronized between `package.json` (`"version"`) and Git tags (`vMAJOR.MINOR.PATCH`):

- **`MAJOR` (`X.0.0`):** Breaking architectural shifts, major platform milestones (e.g., `1.0.0` Initial Public Production Launch across Patient, Doctor, and Pharmacist portals), or incompatible API contract migrations.
- **`MINOR` (`0.X.0`):** Backward-compatible new features, new portal workflows, or major backend integration milestones (e.g., `0.2.0` for verified live backend integration).
- **`PATCH` (`0.1.X`):** Backward-compatible bug fixes, security patches, i18n corrections, and hotfixes.

---

## 2. How a Build Becomes a Release

1. **Code Freeze & PR Merge:** All release changes are merged to `main` (or `release/X.Y.Z`) with green CI gates.
2. **Release Candidate Verification:**
   - All automated gates pass (`typecheck`, `lint`, `test:i18n`, `api-services.test.mjs`, `test-demo-e2e.mjs`, `build`, `docker-build-check`).
   - Staging deployment passes live multi-role QA (Patient, Doctor, Pharmacist) including Email OTP, CRUD, file upload/download, and negative cross-role `403` checks.
   - Security blockers (such as backend `[P1]` CORS origin reflection) are resolved and verified.
3. **Version & Tagging (Requires Explicit Approval):**
   - Update `package.json` `"version"` to `X.Y.Z`.
   - Update `CHANGELOG.md` / release notes.
   - Create annotated Git tag `vX.Y.Z` on the verified commit.
4. **Controlled Deployment (`release-cloudrun.yml`):**
   - Trigger `CD — Cloud Run Staging & Production Release` targeting `staging` first, verify smoke checks + live QA, then trigger `production` (blocked by GitHub Environment **Required Reviewers** approval).

---

## 3. Staging vs. Production

| Aspect | Staging | Production |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_BASE_URL` | Staging backend API URL | Production backend API URL |
| Cloud Run Service | Separate staging service | Production Cloud Run service |
| Approval Gate | Optional / Engineering lead | **Mandatory** GitHub Environment Required Reviewer + explicit user approval |
| Test Accounts | Disposable synthetic QA accounts | Real users — **never** test with synthetic mutations in prod |

---

## 4. Deployment Verification & Version Identification

1. **Identify Deployed Version:**
   - Each Cloud Run deployment is tagged with image tag `:<release_version>` and `:<github.sha>`, plus Cloud Run labels `--labels=version=<release_version>,env=<environment>`.
   - Inspect active revision in GCP Console or via:
     ```bash
     gcloud run services describe <CLOUD_RUN_SERVICE> --region <GCP_REGION> --format="value(status.latestReadyRevisionName,spec.template.metadata.labels)"
     ```
2. **Post-Deploy Smoke Verification:**
   - Automated HTTP `200` checks on `/`, `/auth/login`, and `/auth/role`.
   - Manual verification of browser console (zero CORS/CSP errors, zero uncaught exceptions) and EN/AR switching.

---

## 5. Rollback Procedure (Provider-Native Cloud Run Traffic Rollback)

Do **not** use untested custom rollback scripts. Use Google Cloud Run's native immutable revision traffic routing:

1. **List recent healthy revisions:**
   ```bash
   gcloud run revisions list \
     --service=<CLOUD_RUN_SERVICE> \
     --region=<GCP_REGION> \
     --limit=5
   ```
2. **Shift 100% of traffic immediately back to the previous known-good revision:**
   ```bash
   gcloud run services update-traffic <CLOUD_RUN_SERVICE> \
     --region=<GCP_REGION> \
     --to-revisions=<PREVIOUS_HEALTHY_REVISION>=100
   ```
3. **Verify recovery:** Re-run HTTP `200` smoke checks on `/`, `/auth/login`, `/auth/role`, confirm Cloud Run logs are clean, and document the incident before cutting a `hotfix/*` or `PATCH` release.

---

## 6. Release Checklist (Current Status for `v0.2.0` Candidate)

- [x] TypeScript `typecheck`, ESLint, `test:i18n`, `api-services.test.mjs`, `test-demo-e2e.mjs`, and `next build` pass
- [x] `Dockerfile` multi-stage standalone runner verified
- [x] CI/CD workflows (`.github/workflows/ci.yml`, `.github/workflows/release-cloudrun.yml`) implemented
- [ ] **BLOCKER:** Backend `[P1]` CORS arbitrary origin reflection locked down
- [ ] **BLOCKER:** Live multi-role QA (Patient, Doctor, Pharmacist) executed with disposable QA accounts + OTP inbox
- [ ] **BLOCKER:** GitHub Environments (`staging`, `production`) & GCP Workload Identity Federation secrets configured by repo admin
- [ ] **PENDING APPROVAL:** Push branch/commits, tag `v0.2.0`, and authorize production deploy
